export const POSTER_CATEGORIES = [
  'Anime Posters',
  'Movie Posters',
  'Gaming Posters',
  'Music Posters',
  'Aesthetic Posters',
  'K-pop Posters',
  'TV Series Posters',
  'Custom Posters',
] as const;

export type PosterCategory = (typeof POSTER_CATEGORIES)[number];

export interface SizeOption {
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  name: string;
  category: PosterCategory | string;
  price: number;
  description: string;
  imageUrl: string;
  sizes: SizeOption[];
  inStock: boolean;
  stockCount: number;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  createdAt?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: string;
  imageUrl: string;
  size: string;
  unitPrice: number;
  quantity: number;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  imageUrl: string;
  size: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  fulfillmentStatus: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentConfig {
  configured: boolean;
  mode: 'test' | 'live' | 'unconfigured';
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export const CATEGORY_SHOWCASE: {
  name: PosterCategory;
  imageUrl: string;
}[] = [
  {
    name: 'Anime Posters',
    imageUrl: '/src/assets/images/poster_anime_1796287437370.jpg',
  },
  {
    name: 'Movie Posters',
    imageUrl: '/src/assets/images/poster_movie_1796287438182.jpg',
  },
  {
    name: 'Gaming Posters',
    imageUrl: '/src/assets/images/poster_gaming_1796287437874.jpg',
  },
  {
    name: 'Music Posters',
    imageUrl: '/src/assets/images/poster_music_1796287438751.jpg',
  },
  {
    name: 'Aesthetic Posters',
    imageUrl: '/src/assets/images/poster_aesthetic_1796287438963.jpg',
  },
  {
    name: 'K-pop Posters',
    imageUrl: '/src/assets/images/poster_kpop_1796287439697.jpg',
  },
  {
    name: 'TV Series Posters',
    imageUrl: 'svg:tv_chemistry',
  },
  {
    name: 'Custom Posters',
    imageUrl: 'svg:custom_studio',
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
