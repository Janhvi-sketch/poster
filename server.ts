import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import jwt from 'jsonwebtoken';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DB_PATH = path.resolve(ROOT_DIR, 'poster_hub.db');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, {recursive: true});
}

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : EPHEMERAL_FALLBACK_KEY;

const JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16
    ? process.env.JWT_SECRET
    : SESSION_SECRET;

const DELIVERY_FEE_INR = 49;
const FREE_DELIVERY_THRESHOLD_INR = 499;

const ALLOWED_CATEGORIES = [
  'Anime Posters',
  'Movie Posters',
  'Gaming Posters',
  'Music Posters',
  'Aesthetic Posters',
  'K-pop Posters',
  'TV Series Posters',
  'Custom Posters',
] as const;

const ALLOWED_FULFILLMENT_STATUSES = [
  'Pending Payment',
  'Processing',
  'Printed',
  'Shipped',
  'Delivered',
] as const;

interface ProductSizeOption {
  label: string;
  priceDelta: number;
}

interface ProductRow {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  sizes_json: string;
  in_stock: number;
  stock_count: number;
  created_at: string;
}

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  password_hash: string;
  created_at: string;
}

interface OrderRow {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  items_json: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_status: string;
  fulfillment_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}

interface OrderItemInput {
  productId: string;
  size: string;
  quantity: number;
}

interface OrderItemSnapshot {
  productId: string;
  name: string;
  imageUrl: string;
  size: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface AuthenticatedUserRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    sizes_json TEXT NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1,
    stock_count INTEGER NOT NULL DEFAULT 25,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    pin_code TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pin_code TEXT NOT NULL,
    items_json TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    payment_status TEXT NOT NULL,
    fulfillment_status TEXT NOT NULL,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    failure_reason TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

function ensureSchemaMigrations() {
  const productCols = db.prepare('PRAGMA table_info(products)').all() as {name: string}[];
  if (!productCols.some((c) => c.name === 'stock_count')) {
    db.exec('ALTER TABLE products ADD COLUMN stock_count INTEGER NOT NULL DEFAULT 25');
  }

  const orderCols = db.prepare('PRAGMA table_info(orders)').all() as {name: string}[];
  if (!orderCols.some((c) => c.name === 'user_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN user_id TEXT');
  }
}

ensureSchemaMigrations();

const DEFAULT_SIZES: ProductSizeOption[] = [
  {label: 'A4 (8.3 × 11.7 in)', priceDelta: 0},
  {label: 'A3 (11.7 × 16.5 in)', priceDelta: 100},
  {label: '18 × 24 in Gallery', priceDelta: 220},
];

const SEED_PRODUCTS = [
  {
    id: 'anime-wanderers-path',
    name: "The Wanderer's Path",
    category: 'Anime Posters',
    price: 199,
    stockCount: 24,
    description:
      'Museum-grade 250gsm archival matte print featuring a lone samurai beneath vermilion torii gates at twilight.',
    image_url: '/src/assets/images/poster_anime_1796287437370.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'anime-neotokyo-skyline',
    name: 'Neo-Tokyo Midnight',
    category: 'Anime Posters',
    price: 179,
    stockCount: 18,
    description:
      'High-contrast architectural nightscape print with Japanese katakana typography on heavyweight matte cotton paper.',
    image_url: 'svg:anime_tokyo',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'anime-crimson-eclipse',
    name: 'Crimson Shrine Eclipse',
    category: 'Anime Posters',
    price: 199,
    stockCount: 14,
    description:
      'Minimalist woodblock-inspired anime composition balancing deep charcoal ink with vermilion sun geometry.',
    image_url: 'svg:anime_eclipse',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'anime-spirited-bathhouse',
    name: 'Spirited Lantern Bridge',
    category: 'Anime Posters',
    price: 219,
    stockCount: 16,
    description:
      'Warm nocturnal fantasy anime bridge glowing with paper lanterns over calm river reflections.',
    image_url: 'svg:anime_bathhouse',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'anime-mecha-hangar',
    name: 'Mecha Unit 01 Hangar',
    category: 'Anime Posters',
    price: 229,
    stockCount: 12,
    description:
      'Bold mecha blueprint and silhouette anime print inspired by classic 1990s studio animation.',
    image_url: 'svg:anime_mecha',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'cartoon-sakura-skate',
    name: 'Sakura Skatepark Crew',
    category: 'Anime Posters',
    price: 169,
    stockCount: 22,
    description:
      'Playful retro cartoon street-style character print in crisp ink outlines and sunny pastel tones.',
    image_url: 'svg:cartoon_skate',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'cartoon-cosmic-duckonaut',
    name: 'Cosmic Duckonaut 1994',
    category: 'Anime Posters',
    price: 159,
    stockCount: 20,
    description:
      'Saturday-morning cartoon space explorer print with bold halftone stars and vintage comic typography.',
    image_url: 'svg:cartoon_astro',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'cartoon-shiba-ramen',
    name: 'Shiba Ramen Shop',
    category: 'Anime Posters',
    price: 179,
    stockCount: 25,
    description:
      'Cozy cartoon Shiba Inu noodle bar artwork printed on rich 250gsm warm archival paper.',
    image_url: 'svg:cartoon_ramen',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'cartoon-chibi-hero',
    name: 'Pixel Chibi Hero Squad',
    category: 'Anime Posters',
    price: 149,
    stockCount: 5,
    description:
      'Dynamic comic-panel chibi cartoon trio print designed for study desks, bedrooms, and gift packs.',
    image_url: 'svg:cartoon_chibi',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'movie-canyon-horizon',
    name: 'Canyon Horizon 1974',
    category: 'Movie Posters',
    price: 199,
    stockCount: 19,
    description:
      'Mid-century cinema art print with warm desert canyon layers and burnt crimson sun on archival rag paper.',
    image_url: '/src/assets/images/poster_movie_1796287438182.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'movie-metropolis-nocturne',
    name: 'Metropolis Nocturne',
    category: 'Movie Posters',
    price: 189,
    stockCount: 15,
    description:
      'Art-deco silver screen tribute inspired by classic 1920s expressionist cinema and spotlight geometry.',
    image_url: 'svg:movie_metropolis',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'movie-solaris-orbit',
    name: 'Solaris Orbital Study',
    category: 'Movie Posters',
    price: 219,
    stockCount: 11,
    description:
      'Swiss modernist sci-fi film poster featuring concentric orbital rings and crisp editorial credits layout.',
    image_url: 'svg:movie_solaris',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'gaming-eternal-citadel',
    name: 'The Eternal Citadel',
    category: 'Gaming Posters',
    price: 219,
    stockCount: 17,
    description:
      'Atmospheric dark-fantasy concept art print depicting an ancient alpine citadel and lantern-bearing traveler.',
    image_url: '/src/assets/images/poster_gaming_1796287437874.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'gaming-pixel-arcade',
    name: 'Pixel Arcade 1988',
    category: 'Gaming Posters',
    price: 149,
    stockCount: 28,
    description:
      'Crisp geometric retro arcade cabinet tribute printed with fade-resistant pigment inks.',
    image_url: 'svg:gaming_arcade',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'gaming-astral-compass',
    name: 'Astral Realm Cartography',
    category: 'Gaming Posters',
    price: 189,
    stockCount: 13,
    description:
      'Hand-inked style fantasy world compass and constellation map designed for desk setups and game rooms.',
    image_url: 'svg:gaming_compass',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'music-sounds-rhythms',
    name: 'Sounds & Rhythms (Cobalt & Sienna)',
    category: 'Music Posters',
    price: 199,
    stockCount: 20,
    description:
      'Bauhaus-inspired jazz and indie vinyl print pairing cobalt blue, burnt sienna, and charcoal brass geometry.',
    image_url: '/src/assets/images/poster_music_1796287438751.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'music-blue-note-session',
    name: 'Late Night Vinyl Session',
    category: 'Music Posters',
    price: 169,
    stockCount: 24,
    description:
      'Minimalist acoustic record sleeve study celebrating analog warmth and timeless rhythm section grooves.',
    image_url: 'svg:music_vinyl',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'music-analog-synth',
    name: 'Analog Synth Waveforms',
    category: 'Music Posters',
    price: 179,
    stockCount: 16,
    description:
      'Clean harmonic frequency grid print inspired by modular synthesizers and classic album liner art.',
    image_url: 'svg:music_synth',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'aesthetic-mediterranean-arch',
    name: 'Travertine & Form Study',
    category: 'Aesthetic Posters',
    price: 199,
    stockCount: 22,
    description:
      'Warm contemporary abstract organic forms on soft ivory paper, curated for sunlit modern interiors.',
    image_url: '/src/assets/images/poster_aesthetic_1796287438963.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'aesthetic-bauhaus-04',
    name: 'Bauhaus Balance No. 04',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 25,
    description:
      'Balanced modernist geometry in limestone, slate, and terracotta on heavyweight 250gsm archival stock.',
    image_url: 'svg:aesthetic_bauhaus',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'aesthetic-botanical-press',
    name: 'Botanical Line Monograph',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 30,
    description:
      'Fine continuous-line botanical silhouette print with subtle paper grain and calm neutral framing.',
    image_url: 'svg:aesthetic_botanical',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'kpop-stardust-tour',
    name: 'Stardust Live Tour Edition',
    category: 'K-pop Posters',
    price: 199,
    stockCount: 21,
    description:
      'Editorial concert spotlight poster print in silver and twilight violet on heavyweight satin stock.',
    image_url: '/src/assets/images/poster_kpop_1796287439697.jpg',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'kpop-seoul-stage',
    name: 'Seoul Encore Night',
    category: 'K-pop Posters',
    price: 179,
    stockCount: 19,
    description:
      'Sleek typographic concert setlist and stage light geometry poster inspired by arena tour aesthetics.',
    image_url: 'svg:kpop_seoul',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'tv-desert-chemistry',
    name: 'Albuquerque Lab Monograph',
    category: 'TV Series Posters',
    price: 199,
    stockCount: 18,
    description:
      'Minimalist periodic-element & RV desert horizon collector print crafted for prestige drama fans.',
    image_url: 'svg:tv_chemistry',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'tv-baker-street',
    name: '221B Baker St. Archive',
    category: 'TV Series Posters',
    price: 179,
    stockCount: 16,
    description:
      'Architectural London townhouse doorway and mystery dossier print in crisp charcoal and cream.',
    image_url: 'svg:tv_detective',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'tv-saturday-cartoons',
    name: 'Retro Toon Television Vol. 1',
    category: 'TV Series Posters',
    price: 169,
    stockCount: 20,
    description:
      'Classic animated TV broadcast test-card and cartoon screen collector poster print.',
    image_url: 'svg:tv_cartoon',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'custom-gallery-print',
    name: 'Custom Photo & Typography Print',
    category: 'Custom Posters',
    price: 299,
    stockCount: 50,
    description:
      'Bespoke archival print tailored with your personal artwork, milestone date, or custom quote typography.',
    image_url: 'svg:custom_studio',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'custom-soundwave-print',
    name: 'Custom Soundwave Memory Print',
    category: 'Custom Posters',
    price: 279,
    stockCount: 50,
    description:
      'Minimalist personalized audio waveform poster capturing your favorite song or voice message.',
    image_url: 'svg:custom_soundwave',
    sizes: DEFAULT_SIZES,
  },
  // Full catalog imported from attached poster sheet
  {
    id: 'sheet-neon-samurai',
    name: 'Neon Samurai',
    category: 'Anime Posters',
    price: 199,
    stockCount: 20,
    description: 'Bold neon silhouette samurai poster print on 250gsm archival matte paper.',
    image_url: 'svg:sheet_samurai_neon',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-dreamscape',
    name: 'Dreamscape',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 24,
    description: 'Twilight pastel mountain dreamscape wall art print with calm horizon gradients.',
    image_url: 'svg:sheet_dreamscape',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-pixel-galaxy',
    name: 'Pixel Galaxy',
    category: 'Gaming Posters',
    price: 149,
    stockCount: 30,
    description: 'Retro 8-bit astronaut explorer artwork printed on crisp matte stock.',
    image_url: 'svg:sheet_pixel_astronaut',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-lotus-serenity',
    name: 'Lotus Serenity',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 28,
    description: 'Tranquil blooming lotus over dark calm water for serene bedroom and studio walls.',
    image_url: 'svg:sheet_lotus',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-arcade',
    name: 'Retro Arcade',
    category: 'Gaming Posters',
    price: 159,
    stockCount: 22,
    description: 'Classic Game Over arcade cabinet poster with vibrant CRT pixel glow.',
    image_url: 'svg:sheet_retro_arcade',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-midnight-train',
    name: 'Midnight Train',
    category: 'Anime Posters',
    price: 189,
    stockCount: 22,
    description: 'Atmospheric anime station platform at dusk with warm glowing commuter cars.',
    image_url: 'svg:sheet_midnight_train',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-wave-rider',
    name: 'Wave Rider',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Classic Japanese woodblock ocean wave study in deep indigo and warm cream.',
    image_url: 'svg:sheet_wave_rider',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-cyber-city',
    name: 'Cyber City',
    category: 'Gaming Posters',
    price: 199,
    stockCount: 20,
    description: 'Futuristic rain-slicked neon skyline poster for gaming setups and desks.',
    image_url: 'svg:sheet_cyber_city',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-space-voyager',
    name: 'Space Voyager',
    category: 'Aesthetic Posters',
    price: 219,
    stockCount: 18,
    description: 'Cherry blossom moonlit sky with serene orbital vista on heavy archival paper.',
    image_url: 'svg:sheet_space_voyager',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-sunset',
    name: 'Retro Sunset',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 30,
    description: 'Warm synth-horizon striped sun over silhouetted pines and lake.',
    image_url: 'svg:sheet_retro_sunset',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-manga-eyes',
    name: 'Manga Eyes',
    category: 'Anime Posters',
    price: 169,
    stockCount: 26,
    description: 'Sharp monochrome manga ink close-up illustration on pure crisp ivory stock.',
    image_url: 'svg:sheet_manga_eyes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-dragons-roar',
    name: "Dragon's Roar",
    category: 'Anime Posters',
    price: 199,
    stockCount: 20,
    description: 'Fierce Eastern dragon framed in crimson embers and dark ink brush strokes.',
    image_url: 'svg:sheet_dragon',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-ocean-depths',
    name: 'Ocean Depths',
    category: 'Aesthetic Posters',
    price: 189,
    stockCount: 20,
    description: 'Deep cobalt ocean humpback whale silhouette bathed in sunlit water rays.',
    image_url: 'svg:sheet_whale',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-forest-spirit',
    name: 'Forest Spirit',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 26,
    description: 'Golden woodland stag standing inside a sunlit emerald pine clearing.',
    image_url: 'svg:sheet_forest_spirit',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-neon-dreams',
    name: 'Neon Dreams',
    category: 'Gaming Posters',
    price: 149,
    stockCount: 28,
    description: 'Glowing electric gamepad print tailored for modern gaming rooms.',
    image_url: 'svg:sheet_neon_controller',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-vintage-cinema',
    name: 'Vintage Cinema',
    category: 'Movie Posters',
    price: 169,
    stockCount: 24,
    description: 'Warm amber 35mm cinema projector tribute on textured cotton rag paper.',
    image_url: 'svg:sheet_vintage_cinema',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-galactic-orbit',
    name: 'Galactic Orbit',
    category: 'Movie Posters',
    price: 199,
    stockCount: 20,
    description: 'Ringed cosmic exoplanet and starfield sci-fi cinema print.',
    image_url: 'svg:sheet_galactic_orbit',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-sakura-street',
    name: 'Sakura Street',
    category: 'Anime Posters',
    price: 179,
    stockCount: 30,
    description: 'Traditional Kyoto lantern street lined with blooming cherry blossoms.',
    image_url: 'svg:sheet_sakura_street',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-vinyl-vibes',
    name: 'Vinyl Vibes',
    category: 'Music Posters',
    price: 169,
    stockCount: 24,
    description: 'Bold burnt-orange mid-century vinyl turntable sleeve study.',
    image_url: 'svg:sheet_vinyl_vibes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-jazz-night',
    name: 'Jazz Night',
    category: 'Music Posters',
    price: 179,
    stockCount: 22,
    description: 'Warm golden brass saxophone poster celebrating late-night jazz clubs.',
    image_url: 'svg:sheet_jazz_night',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-bold-typography',
    name: 'Good Vibes Typography',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 28,
    description: 'High-impact mustard and charcoal GOOD VIBES typographic wall print.',
    image_url: 'svg:sheet_good_vibes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-minimal-lines',
    name: 'Minimal Lines',
    category: 'Aesthetic Posters',
    price: 129,
    stockCount: 30,
    description: 'Single continuous-line portrait art print on soft warm oatmeal paper.',
    image_url: 'svg:sheet_minimal_lines',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-floral-whispers',
    name: 'Floral Whispers',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Botanical wildflower stem study in terracotta and sage green.',
    image_url: 'svg:sheet_floral',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-samurai-sunset',
    name: 'Samurai Sunset',
    category: 'Anime Posters',
    price: 199,
    stockCount: 20,
    description: 'Crimson dusk torii gate silhouette framed against a blazing setting sun.',
    image_url: 'svg:sheet_samurai_sunset',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-city-lights',
    name: 'City Lights',
    category: 'Anime Posters',
    price: 179,
    stockCount: 24,
    description: 'Dazzling anime metropolis avenue with violet and cyan reflections.',
    image_url: 'svg:sheet_city_lights',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-film',
    name: 'Retro Film Reel',
    category: 'Movie Posters',
    price: 169,
    stockCount: 22,
    description: 'Minimalist golden film reel and classic cinema typography poster.',
    image_url: 'svg:sheet_retro_film',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-horizon-chase',
    name: 'Horizon Chase',
    category: 'Gaming Posters',
    price: 199,
    stockCount: 20,
    description: 'Outrun sports coupe racing toward a neon-lit coastal sunset.',
    image_url: 'svg:sheet_horizon_chase',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-magic-realm',
    name: 'Magic Realm',
    category: 'Gaming Posters',
    price: 199,
    stockCount: 20,
    description: 'Enchanted twilight spires rising above misty blue peaks.',
    image_url: 'svg:sheet_magic_realm',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-desert-wind',
    name: 'Desert Wind',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 26,
    description: 'Warm minimalist saguaro cactus and terracotta canyon dunes.',
    image_url: 'svg:sheet_desert_wind',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-tokyo-nights',
    name: 'Tokyo Nights',
    category: 'Anime Posters',
    price: 199,
    stockCount: 22,
    description: 'Illuminated Tokyo Tower rising above midnight indigo skyscrapers.',
    image_url: 'svg:sheet_tokyo_nights',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-street-art',
    name: 'Street Art',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 30,
    description: 'Expressive urban graffiti stencil wall print in bold primary colors.',
    image_url: 'svg:sheet_street_art',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-vintage-car',
    name: 'Vintage Car',
    category: 'Movie Posters',
    price: 179,
    stockCount: 24,
    description: 'Classic crimson roadster parked along a retro coastal highway.',
    image_url: 'svg:sheet_vintage_car',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-mountain-trail',
    name: 'Mountain Trail',
    category: 'Aesthetic Posters',
    price: 189,
    stockCount: 20,
    description: 'Crisp alpine valley trail leading toward snow-dusted peaks.',
    image_url: 'svg:sheet_mountain_trail',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-cosmic-cat',
    name: 'Cosmic Cat',
    category: 'Anime Posters',
    price: 169,
    stockCount: 26,
    description: 'Adorable space-suited anime kitty floating among distant stars.',
    image_url: 'svg:sheet_cosmic_cat',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-galaxy-mind',
    name: 'Galaxy Mind',
    category: 'Aesthetic Posters',
    price: 199,
    stockCount: 22,
    description: 'Surreal neural constellation silhouette glowing in deep cosmic violet.',
    image_url: 'svg:sheet_galaxy_mind',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-radio',
    name: 'Retro Radio',
    category: 'Music Posters',
    price: 149,
    stockCount: 28,
    description: 'Mid-century analog FM receiver illustration on warm parchment paper.',
    image_url: 'svg:sheet_retro_radio',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-zen-garden',
    name: 'Zen Garden',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 24,
    description: 'Balanced river stones and misty bamboo ripples for calm focus.',
    image_url: 'svg:sheet_zen_garden',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-fantasy-castle',
    name: 'Fantasy Castle',
    category: 'Gaming Posters',
    price: 219,
    stockCount: 18,
    description: 'Grand stone RPG fortress perched above golden cloud valleys.',
    image_url: 'svg:sheet_fantasy_castle',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-heroic-pose',
    name: 'Heroic Pose',
    category: 'Anime Posters',
    price: 189,
    stockCount: 22,
    description: 'Dramatic shonen warrior silhouette framed against a blazing amber sky.',
    image_url: 'svg:sheet_heroic_pose',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-natures-calm',
    name: "Nature's Calm",
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Still mirror lake reflecting quiet pine hills at dawn.',
    image_url: 'svg:sheet_natures_calm',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-game',
    name: 'Game On Retro',
    category: 'Gaming Posters',
    price: 179,
    stockCount: 24,
    description: 'Bold GAME ON handheld console tribute in crisp arcade typography.',
    image_url: 'svg:sheet_game_on',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-abstract-flow',
    name: 'Abstract Flow',
    category: 'Aesthetic Posters',
    price: 159,
    stockCount: 28,
    description: 'Fluid warm terracotta and sage organic waves on matte paper.',
    image_url: 'svg:sheet_abstract_flow',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-kpop-vibes',
    name: 'K-POP Vibes',
    category: 'K-pop Posters',
    price: 199,
    stockCount: 24,
    description: 'Glowing concert lightstick poster in lavender and electric violet.',
    image_url: 'svg:sheet_kpop_vibes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-seoul-skyline',
    name: 'Seoul Skyline',
    category: 'K-pop Posters',
    price: 179,
    stockCount: 22,
    description: 'Namsan Tower rising over violet twilight Seoul city lights.',
    image_url: 'svg:sheet_seoul_skyline',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-cricket-fever',
    name: 'Cricket Fever',
    category: 'Gaming Posters',
    price: 149,
    stockCount: 26,
    description: 'Minimalist willow bat, red leather ball, and wickets wall print.',
    image_url: 'svg:sheet_cricket',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-football-life',
    name: 'Football Life',
    category: 'Gaming Posters',
    price: 199,
    stockCount: 20,
    description: 'Floodlit stadium pitch and classic match ball artwork.',
    image_url: 'svg:sheet_football',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-music-notes',
    name: 'Music Notes',
    category: 'Music Posters',
    price: 149,
    stockCount: 28,
    description: 'Clean ink treble clef and rhythmic melody sheet print.',
    image_url: 'svg:sheet_music_notes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-guitar-dreams',
    name: 'Guitar Dreams',
    category: 'Music Posters',
    price: 169,
    stockCount: 26,
    description: 'Warm sunset acoustic guitar silhouette on deep amber tones.',
    image_url: 'svg:sheet_guitar',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-piano-melody',
    name: 'Piano Melody',
    category: 'Music Posters',
    price: 179,
    stockCount: 24,
    description: 'High-contrast overhead ivory and ebony grand piano keys study.',
    image_url: 'svg:sheet_piano',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-tv',
    name: 'Retro TV',
    category: 'TV Series Posters',
    price: 169,
    stockCount: 22,
    description: 'Mid-century wooden CRT television collector illustration.',
    image_url: 'svg:sheet_retro_tv',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-stranger-things',
    name: 'Hawkins Midnight',
    category: 'TV Series Posters',
    price: 199,
    stockCount: 20,
    description: 'Crimson 80s supernatural bicycle silhouette under dark forest pines.',
    image_url: 'svg:sheet_stranger',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-breaking-bad',
    name: 'Heisenberg Hat Study',
    category: 'TV Series Posters',
    price: 189,
    stockCount: 22,
    description: 'Iconic desert amber pork-pie hat and sunglasses tribute print.',
    image_url: 'svg:sheet_breaking_bad',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-friends-forever',
    name: 'Central Coffee Mugs',
    category: 'TV Series Posters',
    price: 169,
    stockCount: 18,
    description: 'Cozy sitcom coffeehouse mugs illustration on warm cafe cream.',
    image_url: 'svg:sheet_friends',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-sherlock-holmes',
    name: 'Sherlock Detective',
    category: 'TV Series Posters',
    price: 179,
    stockCount: 22,
    description: 'Classic Victorian deerstalker silhouette amidst London fog.',
    image_url: 'svg:sheet_sherlock',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-house-of-cards',
    name: 'Paper Office & Cards',
    category: 'TV Series Posters',
    price: 199,
    stockCount: 20,
    description: 'Sharp monochrome drama and desk mug collector print.',
    image_url: 'svg:sheet_house_cards',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-cosmic-journey',
    name: 'Cosmic Journey',
    category: 'Movie Posters',
    price: 219,
    stockCount: 18,
    description: 'Lone stargazer beneath a luminous blue spiral nebula.',
    image_url: 'svg:sheet_cosmic_journey',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-robot-dreams',
    name: 'Robot Dreams',
    category: 'Movie Posters',
    price: 189,
    stockCount: 20,
    description: 'Charming retro-futuristic tin companion portrait on clean ivory.',
    image_url: 'svg:sheet_robot',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-future-tech',
    name: 'Future Tech',
    category: 'Movie Posters',
    price: 169,
    stockCount: 24,
    description: 'Illuminated cyan holographic sci-fi interface study.',
    image_url: 'svg:sheet_future_tech',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-space-odyssey',
    name: 'Space Odyssey',
    category: 'Movie Posters',
    price: 199,
    stockCount: 22,
    description: 'Classic helmet reflection overlooking a distant blue planet.',
    image_url: 'svg:sheet_space_odyssey',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-alien-world',
    name: 'Alien World',
    category: 'Movie Posters',
    price: 179,
    stockCount: 26,
    description: 'Retro pulp sci-fi visitor portrait in emerald and obsidian.',
    image_url: 'svg:sheet_alien',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-star-map',
    name: 'Star Map',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 28,
    description: 'Deep navy celestial constellation chart with crisp white lines.',
    image_url: 'svg:sheet_star_map',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-planetary-view',
    name: 'Planetary View',
    category: 'Movie Posters',
    price: 199,
    stockCount: 24,
    description: 'Orbital horizon curve lit by solar flare over deep space.',
    image_url: 'svg:sheet_planetary',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-lunar-eclipse',
    name: 'Lunar Eclipse',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 22,
    description: 'Antique celestial dial and astronomical moon phase study.',
    image_url: 'svg:sheet_lunar_clock',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-nebula-dream',
    name: 'Nebula Dream',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Crescent moon rising through a quiet indigo starfield.',
    image_url: 'svg:sheet_nebula_moon',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-calm-waters',
    name: 'Calm Waters',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 28,
    description: 'Serene alpine fjord landscape with soft morning mist.',
    image_url: 'svg:sheet_calm_waters',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-autumn-path',
    name: 'Autumn Path',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 26,
    description: 'Golden amber maple avenue bathed in late afternoon sun.',
    image_url: 'svg:sheet_autumn_path',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-snowy-peak',
    name: 'Snowy Peak',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 24,
    description: 'Crisp winter mountain summit framed in cool slate blue.',
    image_url: 'svg:sheet_snowy_peak',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-tropical-vibes',
    name: 'Tropical Vibes',
    category: 'Aesthetic Posters',
    price: 199,
    stockCount: 20,
    description: 'Sun-drenched coastal palm silhouettes over turquoise surf.',
    image_url: 'svg:sheet_tropical',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-coral-reef',
    name: 'Coral Reef',
    category: 'Aesthetic Posters',
    price: 189,
    stockCount: 26,
    description: 'Vibrant marine reef fish and swaying sea anemones print.',
    image_url: 'svg:sheet_coral_reef',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-leaf-study',
    name: 'Leaf Study',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Pressed botanical specimen study on warm natural archival paper.',
    image_url: 'svg:sheet_leaf_study',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-desert-dunes',
    name: 'Desert Dunes',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 22,
    description: 'Sculpted golden sand dunes under a warm minimalist sky.',
    image_url: 'svg:sheet_desert_dunes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-forest-path',
    name: 'Forest Path',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 22,
    description: 'Sunbeams filtering through tall emerald woodland trunks.',
    image_url: 'svg:sheet_forest_path',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-waterfall',
    name: 'Waterfall Mist',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Lush mossy canyon cascade in tranquil slate and emerald.',
    image_url: 'svg:sheet_waterfall',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-minimal-circle',
    name: 'Minimal Circle',
    category: 'Aesthetic Posters',
    price: 129,
    stockCount: 30,
    description: 'Overlapping warm ochre and burnt sienna translucent spheres.',
    image_url: 'svg:sheet_minimal_circle',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-geometric-art',
    name: 'Geometric Art',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 28,
    description: 'Playful mid-century abstract circles and cobalt triangles.',
    image_url: 'svg:sheet_geometric',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-modern-shapes',
    name: 'Modern Shapes',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 26,
    description: 'Crisp stacked triangular color study in teal, crimson, and amber.',
    image_url: 'svg:sheet_modern_shapes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-color-blocks',
    name: 'Color Blocks',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Minimalist primary color-field blocks on crisp gallery paper.',
    image_url: 'svg:sheet_color_blocks',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-fluid-forms',
    name: 'Fluid Forms',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 28,
    description: 'Smooth undulating psychedelic ribbon waves in coral and cobalt.',
    image_url: 'svg:sheet_fluid_forms',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-bold-stripes',
    name: 'Bold Stripes',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Diagonal warm sunset stripes in magenta, ochre, and violet.',
    image_url: 'svg:sheet_bold_stripes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-bauhaus-style',
    name: 'Bauhaus Style',
    category: 'Aesthetic Posters',
    price: 169,
    stockCount: 24,
    description: 'Structured grid study in black, crimson, ochre, and cream.',
    image_url: 'svg:sheet_bauhaus_grid',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-retro-shapes',
    name: 'Retro Shapes',
    category: 'Aesthetic Posters',
    price: 179,
    stockCount: 24,
    description: '70s geometric arches and warm burnt-orange blocks.',
    image_url: 'svg:sheet_retro_shapes',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-artistic-blend',
    name: 'Artistic Blend',
    category: 'Aesthetic Posters',
    price: 149,
    stockCount: 26,
    description: 'Soft overlapping primary color spheres on clean studio white.',
    image_url: 'svg:sheet_artistic_blend',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-kawaii-cat',
    name: 'Kawaii Cat',
    category: 'Anime Posters',
    price: 149,
    stockCount: 28,
    description: 'Cute pastel cartoon kitty face print for cozy study desks and rooms.',
    image_url: 'svg:sheet_kawaii_cat',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-panda-love',
    name: 'Panda Love',
    category: 'Anime Posters',
    price: 169,
    stockCount: 26,
    description: 'Adorable monochrome cartoon panda holding bamboo on soft cream.',
    image_url: 'svg:sheet_panda',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-little-fox',
    name: 'Little Fox',
    category: 'Anime Posters',
    price: 179,
    stockCount: 24,
    description: 'Charming illustrated cartoon red fox portrait on warm ivory paper.',
    image_url: 'svg:sheet_little_fox',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-happy-penguin',
    name: 'Happy Penguin',
    category: 'Anime Posters',
    price: 149,
    stockCount: 22,
    description: 'Cheerful waddling cartoon penguin poster print on crisp off-white.',
    image_url: 'svg:sheet_penguin',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-bubble-tea',
    name: 'Bubble Tea',
    category: 'Anime Posters',
    price: 169,
    stockCount: 26,
    description: 'Cute blushing cartoon boba milk tea cup illustration.',
    image_url: 'svg:sheet_boba',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-dreamy-clouds',
    name: 'Dreamy Clouds',
    category: 'Anime Posters',
    price: 149,
    stockCount: 26,
    description: 'Soft smiling cartoon clouds floating across a pastel sky.',
    image_url: 'svg:sheet_clouds',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-starry-night',
    name: 'Starry Night Cute',
    category: 'Anime Posters',
    price: 149,
    stockCount: 24,
    description: 'Dreamy cartoon crescent moon and twinkling stars on midnight blue.',
    image_url: 'svg:sheet_starry_cute',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-cozy-home',
    name: 'Cozy Home',
    category: 'Anime Posters',
    price: 169,
    stockCount: 24,
    description: 'Storybook pastel cottage cartoon illustration with warm windows.',
    image_url: 'svg:sheet_cozy_home',
    sizes: DEFAULT_SIZES,
  },
  {
    id: 'sheet-happy-doggo',
    name: 'Happy Doggo',
    category: 'Anime Posters',
    price: 149,
    stockCount: 26,
    description: 'Cheerful cartoon Shiba puppy portrait on soft sunshine cream.',
    image_url: 'svg:sheet_doggo',
    sizes: DEFAULT_SIZES,
  },
];

function seedAndSyncCatalog() {
  const versionRow = db
    .prepare("SELECT value FROM admin_config WHERE key = 'catalog_seed_version'")
    .get() as {value: string} | undefined;

  if (versionRow?.value === 'v3_full_sheet_catalog') return;

  const upsert = db.prepare(`
    INSERT INTO products (id, name, category, price, description, image_url, sizes_json, in_stock, stock_count, created_at)
    VALUES (@id, @name, @category, @price, @description, @image_url, @sizes_json, 1, @stock_count, @created_at)
    ON CONFLICT(id) DO UPDATE SET
      price = excluded.price,
      sizes_json = excluded.sizes_json,
      stock_count = CASE WHEN products.stock_count = 25 OR products.stock_count IS NULL THEN excluded.stock_count ELSE products.stock_count END
  `);

  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    for (const item of SEED_PRODUCTS) {
      upsert.run({
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        description: item.description,
        image_url: item.image_url,
        sizes_json: JSON.stringify(item.sizes),
        stock_count: item.stockCount,
        created_at: now,
      });
    }
    db.prepare(
      "INSERT OR REPLACE INTO admin_config (key, value) VALUES ('catalog_seed_version', 'v3_full_sheet_catalog')",
    ).run();
  });
  tx();
}

seedAndSyncCatalog();

function serializeProduct(row: ProductRow) {
  let sizes: ProductSizeOption[] = DEFAULT_SIZES;
  try {
    const parsed = JSON.parse(row.sizes_json);
    if (Array.isArray(parsed) && parsed.length > 0) {
      sizes = parsed;
    }
  } catch {
    sizes = DEFAULT_SIZES;
  }

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    description: row.description,
    imageUrl: row.image_url,
    sizes,
    inStock: row.in_stock === 1,
    stockCount: Math.max(0, Number(row.stock_count ?? 0)),
    createdAt: row.created_at,
  };
}

function serializeUser(row: UserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pinCode: row.pin_code,
    createdAt: row.created_at,
  };
}

function serializeOrder(row: OrderRow) {
  let items: OrderItemSnapshot[] = [];
  try {
    items = JSON.parse(row.items_json);
  } catch {
    items = [];
  }
  return {
    id: row.id,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pinCode: row.pin_code,
    items,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    totalAmount: row.total_amount,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    failureReason: row.failure_reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signAdminToken(): string {
  return jwt.sign({role: 'admin'}, SESSION_SECRET, {expiresIn: '12h'});
}

function verifyAdminToken(token: string): boolean {
  try {
    const decoded = jwt.verify(token, SESSION_SECRET) as {role?: string};
    return decoded.role === 'admin';
  } catch {
    return false;
  }
}

function signUserJwt(user: {id: string; email: string}): string {
  return jwt.sign({sub: user.id, email: user.email, role: 'customer'}, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function verifyUserJwt(token: string): {id: string; email: string} | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      sub?: string;
      email?: string;
      role?: string;
    };
    if (decoded.role === 'customer' && decoded.sub && decoded.email) {
      return {id: decoded.sub, email: decoded.email};
    }
    return null;
  } catch {
    return null;
  }
}

function requireUser(req: AuthenticatedUserRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({error: 'Please sign in to view your account.'});
    return;
  }
  const token = authHeader.slice(7).trim();
  const user = verifyUserJwt(token);
  if (!user) {
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
    return;
  }
  req.user = user;
  next();
}

function getOptionalUser(req: Request): {id: string; email: string} | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifyUserJwt(authHeader.slice(7).trim());
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({error: 'Admin authentication required.'});
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({error: 'Admin session expired or invalid. Please sign in again.'});
    return;
  }
  next();
}

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('svg:') && /^svg:[a-z0-9_]+$/i.test(trimmed)) return true;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'poster'}-${suffix}`;
}

function validateCustomerInput(body: Record<string, unknown>) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.replace(/\s+/g, '').trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  const state = typeof body.state === 'string' ? body.state.trim() : '';
  const pinCode = typeof body.pinCode === 'string' ? body.pinCode.trim() : '';

  if (fullName.length < 2 || fullName.length > 100) {
    return {error: 'Please enter your full name (at least 2 characters).'};
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return {error: 'Please enter a valid email address.'};
  }
  const normalizedPhone = phone.startsWith('+91') ? phone.slice(3) : phone;
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return {error: 'Please enter a valid 10-digit Indian mobile number.'};
  }
  if (address.length < 6 || address.length > 250) {
    return {error: 'Please enter a complete delivery street address.'};
  }
  if (city.length < 2 || city.length > 80) {
    return {error: 'Please enter a valid city name.'};
  }
  if (state.length < 2 || state.length > 80) {
    return {error: 'Please select or enter a valid state.'};
  }
  if (!/^\d{6}$/.test(pinCode)) {
    return {error: 'Please enter a valid 6-digit Indian PIN code.'};
  }

  return {
    data: {
      fullName,
      email,
      phone: normalizedPhone,
      address,
      city,
      state,
      pinCode,
    },
  };
}

function getRazorpayCredentials() {
  const requestedMode = (process.env.RAZORPAY_MODE || 'test').trim().toLowerCase();

  if (requestedMode === 'live') {
    const liveId = (process.env.RAZORPAY_LIVE_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
    const liveSecret = (
      process.env.RAZORPAY_LIVE_KEY_SECRET ||
      process.env.RAZORPAY_KEY_SECRET ||
      ''
    ).trim();
    if (!liveId || !liveSecret) return null;
    return {keyId: liveId, keySecret: liveSecret};
  }

  const testId = (process.env.RAZORPAY_TEST_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  const testSecret = (
    process.env.RAZORPAY_TEST_KEY_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    ''
  ).trim();
  if (!testId || !testSecret) {
    return null;
  }
  return {keyId: testId, keySecret: testSecret};
}

async function createApp() {
  const app = express();
  app.use(express.json({limit: '4mb'}));

  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public catalog endpoints
  app.get('/api/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

    let sql = 'SELECT * FROM products WHERE in_stock = 1';
    const params: unknown[] = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY price ASC, created_at DESC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY price DESC, created_at DESC';
    } else {
      sql += ' ORDER BY rowid ASC';
    }

    const rows = db.prepare(sql).all(...params) as ProductRow[];
    let products = rows.map(serializeProduct);

    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search),
      );
    }

    res.json({products});
  });

  app.get('/api/products/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
      | ProductRow
      | undefined;
    if (!row) {
      res.status(404).json({error: 'Poster not found.'});
      return;
    }
    res.json({product: serializeProduct(row)});
  });

  // Customer JWT Authentication
  app.post('/api/auth/signup', (req, res) => {
    const body = (req.body || {}) as {
      fullName?: string;
      email?: string;
      password?: string;
    };

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({error: 'Please enter your full name (at least 2 characters).'});
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      res.status(400).json({error: 'Please enter a valid email address.'});
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({error: 'Password must be at least 8 characters long.'});
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email) as
      | {id: string}
      | undefined;
    if (existing) {
      res.status(409).json({error: 'An account with this email already exists. Please sign in.'});
      return;
    }

    const id = `usr_${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, full_name, email, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, fullName, email, passwordHash, now);

    const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow;
    const token = signUserJwt({id: created.id, email: created.email});
    res.status(201).json({token, user: serializeUser(created)});
  });

  app.post('/api/auth/login', (req, res) => {
    const body = (req.body || {}) as {email?: string; password?: string};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({error: 'Email and password are required.'});
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email) as
      | UserRow
      | undefined;
    if (!user || !verifyPasswordHash(password, user.password_hash)) {
      res.status(401).json({error: 'Invalid email or password.'});
      return;
    }

    const token = signUserJwt({id: user.id, email: user.email});
    res.json({token, user: serializeUser(user)});
  });

  app.get('/api/account/profile', requireUser, (req: AuthenticatedUserRequest, res) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as
      | UserRow
      | undefined;
    if (!user) {
      res.status(404).json({error: 'Account not found.'});
      return;
    }
    res.json({user: serializeUser(user)});
  });

  app.put('/api/account/profile', requireUser, (req: AuthenticatedUserRequest, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.replace(/\s+/g, '').trim() : '';
    const address = typeof body.address === 'string' ? body.address.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const state = typeof body.state === 'string' ? body.state.trim() : '';
    const pinCode = typeof body.pinCode === 'string' ? body.pinCode.trim() : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({error: 'Full name must be at least 2 characters.'});
      return;
    }
    const cleanPhone = phone.startsWith('+91') ? phone.slice(3) : phone;
    if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      res.status(400).json({error: 'Enter a valid 10-digit Indian mobile number.'});
      return;
    }
    if (pinCode && !/^\d{6}$/.test(pinCode)) {
      res.status(400).json({error: 'Enter a valid 6-digit PIN code.'});
      return;
    }

    db.prepare(`
      UPDATE users
      SET full_name = ?, phone = ?, address = ?, city = ?, state = ?, pin_code = ?
      WHERE id = ?
    `).run(fullName, cleanPhone, address.slice(0, 250), city.slice(0, 80), state.slice(0, 80), pinCode, req.user!.id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as UserRow;
    res.json({user: serializeUser(updated)});
  });

  app.get('/api/account/orders', requireUser, (req: AuthenticatedUserRequest, res) => {
    const rows = db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.user!.id) as OrderRow[];
    res.json({orders: rows.map(serializeOrder)});
  });

  // Public payment config indicator (no secret ever exposed)
  app.get('/api/payments/config', (_req, res) => {
    const creds = getRazorpayCredentials();
    res.json({
      configured: Boolean(creds),
      mode: creds ? (creds.keyId.startsWith('rzp_live_') ? 'live' : 'test') : 'unconfigured',
      deliveryFee: DELIVERY_FEE_INR,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD_INR,
    });
  });

  // Create Razorpay Order securely on server (with inventory verification)
  app.post('/api/payments/create-order', async (req, res) => {
    try {
      const creds = getRazorpayCredentials();
      if (!creds) {
        res.status(503).json({
          error:
            'Razorpay API credentials are not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as {
        items?: OrderItemInput[];
        customer?: Record<string, unknown>;
      };

      if (!Array.isArray(body.items) || body.items.length === 0) {
        res.status(400).json({error: 'Your shopping cart is empty.'});
        return;
      }

      if (!body.customer || typeof body.customer !== 'object') {
        res.status(400).json({error: 'Customer delivery details are required.'});
        return;
      }

      const customerValidation = validateCustomerInput(body.customer);
      if ('error' in customerValidation) {
        res.status(400).json({error: customerValidation.error});
        return;
      }
      const customer = customerValidation.data;
      const optionalUser = getOptionalUser(req);

      const selectProduct = db.prepare('SELECT * FROM products WHERE id = ? AND in_stock = 1');
      const authoritativeItems: OrderItemSnapshot[] = [];
      const qtyByProduct = new Map<string, {name: string; stockCount: number; qty: number}>();
      let subtotal = 0;

      for (const rawItem of body.items) {
        if (
          !rawItem ||
          typeof rawItem.productId !== 'string' ||
          typeof rawItem.size !== 'string' ||
          typeof rawItem.quantity !== 'number' ||
          !Number.isInteger(rawItem.quantity) ||
          rawItem.quantity < 1 ||
          rawItem.quantity > 25
        ) {
          res.status(400).json({error: 'Invalid cart item quantity or size.'});
          return;
        }

        const productRow = selectProduct.get(rawItem.productId) as ProductRow | undefined;
        if (!productRow) {
          res.status(400).json({error: 'One or more posters in your cart are no longer available.'});
          return;
        }

        const product = serializeProduct(productRow);
        const currentBucket = qtyByProduct.get(product.id) || {
          name: product.name,
          stockCount: product.stockCount,
          qty: 0,
        };
        currentBucket.qty += rawItem.quantity;
        qtyByProduct.set(product.id, currentBucket);

        if (product.stockCount <= 0) {
          res.status(400).json({error: `"${product.name}" is currently out of stock.`});
          return;
        }
        if (currentBucket.qty > product.stockCount) {
          res.status(400).json({
            error: `Only ${product.stockCount} unit(s) of "${product.name}" available in stock.`,
          });
          return;
        }

        const selectedSize =
          product.sizes.find((s) => s.label === rawItem.size) || product.sizes[0];
        const unitPrice = product.price + (selectedSize ? selectedSize.priceDelta : 0);
        const lineTotal = unitPrice * rawItem.quantity;

        subtotal += lineTotal;
        authoritativeItems.push({
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          size: selectedSize.label,
          unitPrice,
          quantity: rawItem.quantity,
          lineTotal,
        });
      }

      const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD_INR ? 0 : DELIVERY_FEE_INR;
      const totalAmount = subtotal + deliveryFee;
      const amountInPaise = totalAmount * 100;

      const orderId = `PH-${Date.now().toString().slice(-6)}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

      const basicAuth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${basicAuth}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: orderId,
          notes: {
            storeOrderId: orderId,
            customerName: customer.fullName,
            city: customer.city,
          },
        }),
      });

      const rzpPayload = (await rzpRes.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: {description?: string; reason?: string};
      };

      if (!rzpRes.ok || !rzpPayload.id) {
        res.status(502).json({
          error:
            rzpPayload.error?.description ||
            'Unable to initialize Razorpay payment order. Verify your Razorpay API keys.',
        });
        return;
      }

      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO orders (
          id, user_id, customer_name, customer_email, customer_phone, address, city, state, pin_code,
          items_json, subtotal, delivery_fee, total_amount, payment_status, fulfillment_status,
          razorpay_order_id, razorpay_payment_id, razorpay_signature, failure_reason, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?)
      `).run(
        orderId,
        optionalUser?.id || null,
        customer.fullName,
        customer.email,
        customer.phone,
        customer.address,
        customer.city,
        customer.state,
        customer.pinCode,
        JSON.stringify(authoritativeItems),
        subtotal,
        deliveryFee,
        totalAmount,
        'pending',
        'Pending Payment',
        rzpPayload.id,
        now,
        now,
      );

      // Save customer's latest address back to their profile if signed in & profile address is empty
      if (optionalUser) {
        db.prepare(`
          UPDATE users
          SET phone = CASE WHEN phone = '' THEN ? ELSE phone END,
              address = CASE WHEN address = '' THEN ? ELSE address END,
              city = CASE WHEN city = '' THEN ? ELSE city END,
              state = CASE WHEN state = '' THEN ? ELSE state END,
              pin_code = CASE WHEN pin_code = '' THEN ? ELSE pin_code END
          WHERE id = ?
        `).run(
          customer.phone,
          customer.address,
          customer.city,
          customer.state,
          customer.pinCode,
          optionalUser.id,
        );
      }

      res.json({
        orderId,
        razorpayOrderId: rzpPayload.id,
        amount: amountInPaise,
        currency: 'INR',
        keyId: creds.keyId,
        subtotal,
        deliveryFee,
        totalAmount,
        mode: creds.keyId.startsWith('rzp_live_') ? 'live' : 'test',
      });
    } catch (err) {
      console.error('Create order error:', err);
      res.status(500).json({error: 'Failed to create payment order. Please try again.'});
    }
  });

  // Verify Razorpay Signature on Backend and decrement stock atomically
  app.post('/api/payments/verify', (req, res) => {
    const creds = getRazorpayCredentials();
    if (!creds) {
      res.status(503).json({error: 'Razorpay credentials are not configured.'});
      return;
    }

    const body = (req.body || {}) as {
      orderId?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const {orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature} = body;
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400).json({error: 'Missing payment verification details.'});
      return;
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
      | OrderRow
      | undefined;
    if (!order) {
      res.status(404).json({error: 'Order not found.'});
      return;
    }

    if (order.razorpay_order_id !== razorpay_order_id) {
      res.status(400).json({error: 'Razorpay order ID mismatch.'});
      return;
    }

    const expectedSignature = crypto
      .createHmac('sha256', creds.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isSignatureValid = safeEqualStrings(expectedSignature, razorpay_signature);
    const now = new Date().toISOString();

    if (!isSignatureValid) {
      db.prepare(`
        UPDATE orders
        SET payment_status = 'failed', failure_reason = ?, updated_at = ?
        WHERE id = ? AND payment_status != 'paid'
      `).run('Invalid Razorpay payment signature.', now, orderId);

      res.status(400).json({
        verified: false,
        error: 'Payment signature verification failed. Order was not confirmed.',
      });
      return;
    }

    if (order.payment_status !== 'paid') {
      const items = JSON.parse(order.items_json) as OrderItemSnapshot[];
      const decrementStock = db.prepare(`
        UPDATE products
        SET stock_count = MAX(0, stock_count - ?)
        WHERE id = ?
      `);

      const confirmTx = db.transaction(() => {
        for (const item of items) {
          decrementStock.run(item.quantity, item.productId);
        }
        db.prepare(`
          UPDATE orders
          SET payment_status = 'paid',
              fulfillment_status = CASE WHEN fulfillment_status = 'Pending Payment' THEN 'Processing' ELSE fulfillment_status END,
              razorpay_payment_id = ?,
              razorpay_signature = ?,
              failure_reason = NULL,
              updated_at = ?
          WHERE id = ?
        `).run(razorpay_payment_id, razorpay_signature, now, orderId);
      });
      confirmTx();
    }

    const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as OrderRow;
    res.json({
      verified: true,
      order: serializeOrder(updatedOrder),
    });
  });

  // Record payment failure cleanly (never overrides a verified paid order)
  app.post('/api/payments/fail', (req, res) => {
    const body = (req.body || {}) as {orderId?: string; reason?: string};
    if (!body.orderId) {
      res.status(400).json({error: 'Missing orderId.'});
      return;
    }
    const reason =
      typeof body.reason === 'string' && body.reason.trim()
        ? body.reason.trim().slice(0, 240)
        : 'Payment was cancelled or declined.';
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE orders
      SET payment_status = 'failed', failure_reason = ?, updated_at = ?
      WHERE id = ? AND payment_status = 'pending'
    `).run(reason, now, body.orderId);

    res.json({recorded: true});
  });

  // Fetch verified order receipt
  app.get('/api/orders/:orderId', (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.orderId) as
      | OrderRow
      | undefined;
    if (!order) {
      res.status(404).json({error: 'Order not found.'});
      return;
    }
    res.json({order: serializeOrder(order)});
  });

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    const envCode = (process.env.ADMIN_ACCESS_CODE || process.env.ADMIN_PASSWORD || '').trim();
    if (envCode) {
      res.json({configured: true, source: 'env'});
      return;
    }
    const dbRow = db
      .prepare("SELECT value FROM admin_config WHERE key = 'password_hash'")
      .get() as {value: string} | undefined;
    res.json({configured: Boolean(dbRow), source: dbRow ? 'db' : 'none'});
  });

  // Unified mobile-friendly admin access (accepts simple 4+ character code; claims first-run code automatically)
  app.post('/api/admin/access', (req, res) => {
    const rawCode =
      typeof req.body?.code === 'string'
        ? req.body.code
        : typeof req.body?.password === 'string'
          ? req.body.password
          : '';
    const code = rawCode.trim();

    if (code.length < 4 || code.length > 128) {
      res.status(400).json({error: 'Enter an admin code of at least 4 characters.'});
      return;
    }

    const envCode = (process.env.ADMIN_ACCESS_CODE || process.env.ADMIN_PASSWORD || '').trim();
    if (envCode) {
      if (!safeEqualStrings(code, envCode)) {
        res.status(401).json({error: 'Incorrect admin access code.'});
        return;
      }
      res.json({token: signAdminToken()});
      return;
    }

    const dbRow = db
      .prepare("SELECT value FROM admin_config WHERE key = 'password_hash'")
      .get() as {value: string} | undefined;

    if (!dbRow) {
      const hash = hashPassword(code);
      db.prepare("INSERT INTO admin_config (key, value) VALUES ('password_hash', ?)").run(hash);
      res.json({token: signAdminToken(), claimed: true});
      return;
    }

    if (!verifyPasswordHash(code, dbRow.value)) {
      res.status(401).json({error: 'Incorrect admin access code.'});
      return;
    }

    res.json({token: signAdminToken()});
  });

  // Legacy admin setup endpoint (supports 4+ char simple code)
  app.post('/api/admin/setup', (req, res) => {
    const envCode = (process.env.ADMIN_ACCESS_CODE || process.env.ADMIN_PASSWORD || '').trim();
    if (envCode) {
      res.status(409).json({error: 'Admin code is already configured via environment secrets.'});
      return;
    }
    const existing = db
      .prepare("SELECT value FROM admin_config WHERE key = 'password_hash'")
      .get() as {value: string} | undefined;
    if (existing) {
      res.status(409).json({error: 'Admin code has already been set. Please sign in.'});
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({error: 'Choose an admin code between 4 and 128 characters.'});
      return;
    }

    const hash = hashPassword(password);
    db.prepare("INSERT INTO admin_config (key, value) VALUES ('password_hash', ?)").run(hash);

    res.json({token: signAdminToken()});
  });

  // Legacy admin login endpoint
  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({error: 'Please enter the admin code.'});
      return;
    }

    const envCode = (process.env.ADMIN_ACCESS_CODE || process.env.ADMIN_PASSWORD || '').trim();
    if (envCode) {
      if (!safeEqualStrings(password, envCode)) {
        res.status(401).json({error: 'Incorrect admin access code.'});
        return;
      }
      res.json({token: signAdminToken()});
      return;
    }

    const dbRow = db
      .prepare("SELECT value FROM admin_config WHERE key = 'password_hash'")
      .get() as {value: string} | undefined;

    if (!dbRow) {
      const hash = hashPassword(password);
      db.prepare("INSERT INTO admin_config (key, value) VALUES ('password_hash', ?)").run(hash);
      res.json({token: signAdminToken()});
      return;
    }

    if (!verifyPasswordHash(password, dbRow.value)) {
      res.status(401).json({error: 'Incorrect admin access code.'});
      return;
    }

    res.json({token: signAdminToken()});
  });

  // Protected Admin Product & Inventory Management
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC, rowid ASC').all() as ProductRow[];
    res.json({products: rows.map(serializeProduct)});
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({error: 'Please upload a valid PNG, JPG, or WebP image.'});
      return;
    }

    const mime = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({error: 'Image must be 2MB or smaller.'});
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `poster_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({error: 'Invalid upload path.'});
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.json({imageUrl: `/uploads/${fileName}`});
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = (req.body || {}) as {
      name?: string;
      category?: string;
      price?: number;
      description?: string;
      imageUrl?: string;
      sizes?: ProductSizeOption[];
      inStock?: boolean;
      stockCount?: number;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const price = Number(body.price);
    const stockCount = body.stockCount !== undefined ? Number(body.stockCount) : 20;
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({error: 'Product name must be 2 to 100 characters.'});
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category as (typeof ALLOWED_CATEGORIES)[number])) {
      res.status(400).json({error: 'Please select a valid category.'});
      return;
    }
    if (!Number.isFinite(price) || price < 49 || price > 100000) {
      res.status(400).json({error: 'Price must be between ₹49 and ₹100,000.'});
      return;
    }
    if (!Number.isInteger(stockCount) || stockCount < 0 || stockCount > 100000) {
      res.status(400).json({error: 'Stock count must be a whole number (0 or greater).'});
      return;
    }
    if (description.length < 6 || description.length > 500) {
      res.status(400).json({error: 'Description must be 6 to 500 characters.'});
      return;
    }
    if (!isValidImageUrl(imageUrl)) {
      res.status(400).json({error: 'Please provide a valid image URL or upload an image.'});
      return;
    }

    const sizes =
      Array.isArray(body.sizes) && body.sizes.length > 0
        ? body.sizes
            .filter(
              (s) =>
                s &&
                typeof s.label === 'string' &&
                s.label.trim().length > 0 &&
                Number.isFinite(Number(s.priceDelta)),
            )
            .map((s) => ({label: s.label.trim(), priceDelta: Math.round(Number(s.priceDelta))}))
        : DEFAULT_SIZES;

    const id = slugifyId(name);
    const now = new Date().toISOString();
    const inStock = body.inStock === false ? 0 : 1;

    db.prepare(`
      INSERT INTO products (id, name, category, price, description, image_url, sizes_json, in_stock, stock_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      category,
      Math.round(price),
      description,
      imageUrl,
      JSON.stringify(sizes.length > 0 ? sizes : DEFAULT_SIZES),
      inStock,
      stockCount,
      now,
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow;
    res.status(201).json({product: serializeProduct(created)});
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
      | ProductRow
      | undefined;
    if (!existing) {
      res.status(404).json({error: 'Poster not found.'});
      return;
    }

    const body = (req.body || {}) as {
      name?: string;
      category?: string;
      price?: number;
      description?: string;
      imageUrl?: string;
      sizes?: ProductSizeOption[];
      inStock?: boolean;
      stockCount?: number;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : existing.name;
    const category = typeof body.category === 'string' ? body.category.trim() : existing.category;
    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const stockCount =
      body.stockCount !== undefined ? Number(body.stockCount) : existing.stock_count;
    const description =
      typeof body.description === 'string' ? body.description.trim() : existing.description;
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : existing.image_url;
    const inStock = body.inStock !== undefined ? (body.inStock ? 1 : 0) : existing.in_stock;

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({error: 'Product name must be 2 to 100 characters.'});
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category as (typeof ALLOWED_CATEGORIES)[number])) {
      res.status(400).json({error: 'Please select a valid category.'});
      return;
    }
    if (!Number.isFinite(price) || price < 49 || price > 100000) {
      res.status(400).json({error: 'Price must be between ₹49 and ₹100,000.'});
      return;
    }
    if (!Number.isInteger(stockCount) || stockCount < 0 || stockCount > 100000) {
      res.status(400).json({error: 'Stock count must be a whole number (0 or greater).'});
      return;
    }
    if (description.length < 6 || description.length > 500) {
      res.status(400).json({error: 'Description must be 6 to 500 characters.'});
      return;
    }
    if (!isValidImageUrl(imageUrl)) {
      res.status(400).json({error: 'Please provide a valid image URL or upload an image.'});
      return;
    }

    let sizesJson = existing.sizes_json;
    if (Array.isArray(body.sizes) && body.sizes.length > 0) {
      const cleaned = body.sizes
        .filter(
          (s) =>
            s &&
            typeof s.label === 'string' &&
            s.label.trim().length > 0 &&
            Number.isFinite(Number(s.priceDelta)),
        )
        .map((s) => ({label: s.label.trim(), priceDelta: Math.round(Number(s.priceDelta))}));
      if (cleaned.length > 0) {
        sizesJson = JSON.stringify(cleaned);
      }
    }

    db.prepare(`
      UPDATE products
      SET name = ?, category = ?, price = ?, description = ?, image_url = ?, sizes_json = ?, in_stock = ?, stock_count = ?
      WHERE id = ?
    `).run(
      name,
      category,
      Math.round(price),
      description,
      imageUrl,
      sizesJson,
      inStock,
      stockCount,
      req.params.id,
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as ProductRow;
    res.json({product: serializeProduct(updated)});
  });

  app.patch('/api/admin/products/:id/stock', requireAdmin, (req, res) => {
    const stockCount = Number(req.body?.stockCount);
    if (!Number.isInteger(stockCount) || stockCount < 0 || stockCount > 100000) {
      res.status(400).json({error: 'Stock count must be a whole number (0 or greater).'});
      return;
    }
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as
      | ProductRow
      | undefined;
    if (!existing) {
      res.status(404).json({error: 'Poster not found.'});
      return;
    }
    db.prepare('UPDATE products SET stock_count = ? WHERE id = ?').run(stockCount, req.params.id);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as ProductRow;
    res.json({product: serializeProduct(updated)});
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
      res.status(404).json({error: 'Poster not found.'});
      return;
    }
    res.json({deleted: true});
  });

  // Protected Admin Order Management
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as OrderRow[];
    res.json({orders: rows.map(serializeOrder)});
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const status = typeof req.body?.fulfillmentStatus === 'string' ? req.body.fulfillmentStatus : '';
    if (
      !ALLOWED_FULFILLMENT_STATUSES.includes(
        status as (typeof ALLOWED_FULFILLMENT_STATUSES)[number],
      )
    ) {
      res.status(400).json({error: 'Invalid fulfillment status.'});
      return;
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as
      | OrderRow
      | undefined;
    if (!order) {
      res.status(404).json({error: 'Order not found.'});
      return;
    }
    if (order.payment_status !== 'paid' && status !== 'Pending Payment') {
      res.status(400).json({error: 'Only verified paid orders can advance in fulfillment.'});
      return;
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE orders SET fulfillment_status = ?, updated_at = ? WHERE id = ?').run(
      status,
      now,
      req.params.id,
    );

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as OrderRow;
    res.json({order: serializeOrder(updated)});
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`POSTER HUB server running on http://localhost:${PORT}`);
  });
}

createApp();
