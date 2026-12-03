import {useState} from 'react';
import {Frame} from 'lucide-react';

interface PosterVisualProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

function SvgGalleryFrame({
  bgWall,
  frameColor,
  children,
}: {
  bgWall: string;
  frameColor: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center p-[11%] select-none overflow-hidden"
      style={{backgroundColor: bgWall}}
    >
      <div
        className="relative w-full h-full shadow-[0_18px_36px_-14px_rgba(0,0,0,0.28)] p-[5.5%] bg-[#FBF9F5]"
        style={{
          border: `7px solid ${frameColor}`,
        }}
      >
        <div className="w-full h-full overflow-hidden relative">{children}</div>
      </div>
    </div>
  );
}

function renderSvgArtwork(preset: string) {
  switch (preset) {
    case 'svg:tv_chemistry':
      return (
        <SvgGalleryFrame bgWall="#EFECE6" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#EAE4D3" />
            <rect y="270" width="300" height="130" fill="#C98D53" />
            <path d="M0 270 L70 232 L135 256 L220 225 L300 260 L300 270 Z" fill="#9D6238" />
            <circle cx="228" cy="118" r="42" fill="#D9A441" />
            <g transform="translate(40 52)">
              <rect width="74" height="74" fill="#1F5132" />
              <text x="8" y="20" fill="#DDE8D5" fontSize="12" fontFamily="monospace">35</text>
              <text x="15" y="54" fill="#FFFFFF" fontSize="34" fontWeight="700" fontFamily="sans-serif">Br</text>
            </g>
            <g transform="translate(118 118)">
              <rect width="74" height="74" fill="#1F5132" />
              <text x="8" y="20" fill="#DDE8D5" fontSize="12" fontFamily="monospace">56</text>
              <text x="14" y="54" fill="#FFFFFF" fontSize="34" fontWeight="700" fontFamily="sans-serif">Ba</text>
            </g>
            <rect x="64" y="242" width="66" height="28" rx="3" fill="#E4DFD3" stroke="#18181B" strokeWidth="2" />
            <rect x="72" y="248" width="16" height="10" fill="#3B4248" />
            <rect x="94" y="248" width="24" height="10" fill="#3B4248" />
            <circle cx="78" cy="270" r="6" fill="#18181B" />
            <circle cx="116" cy="270" r="6" fill="#18181B" />
            <text x="24" y="346" fill="#18181B" fontSize="18" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              DESERT LAB
            </text>
            <text x="24" y="366" fill="#3F3F46" fontSize="10" letterSpacing="1.5" fontFamily="monospace">
              SERIES MONOGRAPH · 2008–2013
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:tv_detective':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#1F2937">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#161A22" />
            <rect x="78" y="72" width="144" height="226" rx="2" fill="#232833" stroke="#D8D2C5" strokeWidth="2" />
            <path d="M90 120 A60 44 0 0 1 210 120 Z" fill="#D8D2C5" />
            <line x1="150" y1="76" x2="150" y2="120" stroke="#161A22" strokeWidth="2" />
            <rect x="94" y="138" width="48" height="62" fill="#11141B" />
            <rect x="158" y="138" width="48" height="62" fill="#11141B" />
            <circle cx="150" cy="236" r="14" fill="none" stroke="#C59B5F" strokeWidth="3" />
            <text x="150" y="242" textAnchor="middle" fill="#D8D2C5" fontSize="15" fontWeight="700" fontFamily="serif">
              221B
            </text>
            <text x="150" y="344" textAnchor="middle" fill="#F4EFE6" fontSize="16" fontWeight="600" letterSpacing="3" fontFamily="sans-serif">
              BAKER STREET
            </text>
            <text x="150" y="364" textAnchor="middle" fill="#9CA3AF" fontSize="9.5" letterSpacing="2" fontFamily="monospace">
              ARCHIVE EDITION · LONDON
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:custom_studio':
      return (
        <SvgGalleryFrame bgWall="#F0EDE7" frameColor="#9B7B56">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#FAF7F0" />
            <rect x="28" y="28" width="244" height="248" fill="#EFEAE0" />
            <circle cx="150" cy="145" r="64" fill="#D98B6C" opacity="0.88" />
            <path d="M62 248 Q150 152 238 248 Z" fill="#2D3640" />
            <path d="M126 248 Q185 182 252 248 Z" fill="#4A5D52" opacity="0.9" />
            <line x1="28" y1="298" x2="272" y2="298" stroke="#18181B" strokeWidth="1.2" />
            <text x="28" y="328" fill="#18181B" fontSize="17" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              YOUR ARTWORK
            </text>
            <text x="28" y="350" fill="#52525B" fontSize="10.5" fontFamily="monospace">
              CUSTOM ARCHIVAL PRINT · 250 GSM
            </text>
            <text x="28" y="370" fill="#71717A" fontSize="9.5" fontFamily="monospace">
              A4 · A3 · 18×24 GALLERY
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:custom_soundwave':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#111111">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#111111" />
            <g fill="#F4F1EA">
              {[38, 62, 92, 48, 128, 86, 152, 114, 172, 102, 144, 72, 124, 58, 96, 44].map((h, i) => (
                <rect key={i} x={38 + i * 14} y={175 - h / 2} width="7" height={h} rx="3.5" />
              ))}
            </g>
            <line x1="38" y1="294" x2="262" y2="294" stroke="#3F3F46" strokeWidth="1" />
            <text x="150" y="328" textAnchor="middle" fill="#F4F1EA" fontSize="15" fontWeight="600" letterSpacing="2.5" fontFamily="sans-serif">
              SOUNDWAVE MEMORY
            </text>
            <text x="150" y="350" textAnchor="middle" fill="#A1A1AA" fontSize="9.5" letterSpacing="1.6" fontFamily="monospace">
              CUSTOM TRACK · 03:42
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:anime_tokyo':
      return (
        <SvgGalleryFrame bgWall="#EEECE8" frameColor="#141414">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#131624" />
            <circle cx="150" cy="128" r="56" fill="#E04F3E" />
            <rect x="26" y="170" width="38" height="170" fill="#1E2438" />
            <rect x="74" y="128" width="46" height="212" fill="#252C44" />
            <rect x="128" y="152" width="44" height="188" fill="#1B2133" />
            <rect x="180" y="114" width="52" height="226" fill="#232A42" />
            <rect x="240" y="164" width="34" height="176" fill="#1B2133" />
            <rect x="86" y="150" width="8" height="24" fill="#F5B841" />
            <rect x="194" y="138" width="12" height="36" fill="#52D1DC" />
            <rect y="330" width="300" height="70" fill="#0B0D16" />
            <text x="26" y="366" fill="#F5F3EE" fontSize="17" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              NEO-TOKYO
            </text>
            <text x="26" y="384" fill="#E04F3E" fontSize="10" letterSpacing="2" fontFamily="monospace">
              MIDNIGHT DISTRICT · 2099
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:anime_eclipse':
      return (
        <SvgGalleryFrame bgWall="#EFECE6" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F4EFE6" />
            <circle cx="150" cy="148" r="76" fill="#D13B2E" />
            <circle cx="150" cy="148" r="50" fill="#161616" />
            <rect x="78" y="218" width="144" height="10" fill="#161616" />
            <rect x="92" y="236" width="116" height="6" fill="#161616" />
            <rect x="108" y="224" width="12" height="76" fill="#161616" />
            <rect x="180" y="224" width="12" height="76" fill="#161616" />
            <text x="150" y="344" textAnchor="middle" fill="#161616" fontSize="16" fontWeight="700" letterSpacing="2.5" fontFamily="sans-serif">
              CRIMSON ECLIPSE
            </text>
            <text x="150" y="364" textAnchor="middle" fill="#71717A" fontSize="10" letterSpacing="1.8" fontFamily="monospace">
              KYOTO WOODBLOCK SERIES
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:movie_metropolis':
      return (
        <SvgGalleryFrame bgWall="#EAE8E3" frameColor="#1C1917">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#1B1B1E" />
            <polygon points="150,40 40,310 260,310" fill="#D4AF37" opacity="0.22" />
            <polygon points="150,40 92,310 208,310" fill="#E8D8A0" opacity="0.28" />
            <rect x="115" y="130" width="70" height="180" fill="#111113" />
            <rect x="72" y="185" width="43" height="125" fill="#232327" />
            <rect x="185" y="170" width="43" height="140" fill="#232327" />
            <text x="150" y="348" textAnchor="middle" fill="#F5F0E1" fontSize="17" fontWeight="700" letterSpacing="3" fontFamily="sans-serif">
              METROPOLIS
            </text>
            <text x="150" y="368" textAnchor="middle" fill="#D4AF37" fontSize="9.5" letterSpacing="2" fontFamily="monospace">
              SILVER SCREEN ARCHIVE
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:movie_solaris':
      return (
        <SvgGalleryFrame bgWall="#EFECE6" frameColor="#27272A">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F3EFE8" />
            <circle cx="150" cy="156" r="88" fill="none" stroke="#18181B" strokeWidth="1.5" />
            <circle cx="150" cy="156" r="62" fill="none" stroke="#18181B" strokeWidth="1.5" />
            <circle cx="150" cy="156" r="34" fill="#C45335" />
            <circle cx="212" cy="156" r="7" fill="#18181B" />
            <line x1="36" y1="292" x2="264" y2="292" stroke="#18181B" strokeWidth="1.5" />
            <text x="36" y="326" fill="#18181B" fontSize="20" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              SOLARIS
            </text>
            <text x="36" y="348" fill="#52525B" fontSize="10" letterSpacing="1.4" fontFamily="monospace">
              ORBITAL STUDY · 1972 EDITION
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:gaming_arcade':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#171923" />
            <rect x="66" y="54" width="168" height="236" rx="8" fill="#23293A" stroke="#4FD1C5" strokeWidth="2.5" />
            <rect x="82" y="72" width="136" height="96" fill="#0F131D" />
            <rect x="116" y="102" width="16" height="16" fill="#F56565" />
            <rect x="168" y="102" width="16" height="16" fill="#F56565" />
            <rect x="132" y="118" width="36" height="14" fill="#F6E05E" />
            <circle cx="116" cy="212" r="11" fill="#F56565" />
            <circle cx="164" cy="206" r="8" fill="#4FD1C5" />
            <circle cx="188" cy="216" r="8" fill="#F6E05E" />
            <text x="150" y="336" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              ARCADE 1988
            </text>
            <text x="150" y="358" textAnchor="middle" fill="#4FD1C5" fontSize="10" letterSpacing="1.6" fontFamily="monospace">
              INSERT COIN · HIGH SCORE
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:gaming_compass':
      return (
        <SvgGalleryFrame bgWall="#EEECE6" frameColor="#3E3226">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#E8DFCA" />
            <rect x="20" y="20" width="260" height="360" fill="none" stroke="#5B4834" strokeWidth="1.5" />
            <circle cx="150" cy="170" r="82" fill="none" stroke="#3E3226" strokeWidth="2" />
            <circle cx="150" cy="170" r="64" fill="none" stroke="#5B4834" strokeWidth="1" strokeDasharray="4 4" />
            <polygon points="150,74 166,154 246,170 166,186 150,266 134,186 54,170 134,154" fill="#3E3226" />
            <polygon points="150,94 160,160 150,170 140,160" fill="#B65B3A" />
            <text x="150" y="328" textAnchor="middle" fill="#2C2219" fontSize="15" fontWeight="700" letterSpacing="2.5" fontFamily="serif">
              ASTRAL CARTOGRAPHY
            </text>
            <text x="150" y="348" textAnchor="middle" fill="#6E5A45" fontSize="9.5" letterSpacing="1.8" fontFamily="monospace">
              NORTHERN CITADEL SECTOR
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:music_vinyl':
      return (
        <SvgGalleryFrame bgWall="#EFECE6" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F4F0E6" />
            <circle cx="150" cy="160" r="88" fill="#18181B" />
            <circle cx="150" cy="160" r="66" fill="none" stroke="#3F3F46" strokeWidth="1" />
            <circle cx="150" cy="160" r="48" fill="none" stroke="#3F3F46" strokeWidth="1" />
            <circle cx="150" cy="160" r="28" fill="#2563EB" />
            <circle cx="150" cy="160" r="6" fill="#F4F0E6" />
            <text x="32" y="318" fill="#18181B" fontSize="18" fontWeight="700" letterSpacing="1.5" fontFamily="sans-serif">
              VINYL SESSION
            </text>
            <text x="32" y="340" fill="#52525B" fontSize="10" letterSpacing="1.5" fontFamily="monospace">
              33⅓ RPM · STEREO PRESSING
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:music_synth':
      return (
        <SvgGalleryFrame bgWall="#EAEAE6" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#18181B" />
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <path
                key={row}
                d={`M 30 ${90 + row * 34} Q 90 ${58 + row * 34}, 150 ${90 + row * 34} T 270 ${90 + row * 34}`}
                fill="none"
                stroke={row % 2 === 0 ? '#E07A5F' : '#F4F1DE'}
                strokeWidth="2.5"
              />
            ))}
            <text x="30" y="332" fill="#F4F1DE" fontSize="17" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              ANALOG SYNTH
            </text>
            <text x="30" y="352" fill="#A1A1AA" fontSize="10" letterSpacing="1.5" fontFamily="monospace">
              HARMONIC WAVEFORMS · 440HZ
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:aesthetic_bauhaus':
      return (
        <SvgGalleryFrame bgWall="#F0EDE7" frameColor="#B69B7D">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F5F0E8" />
            <rect x="44" y="54" width="102" height="102" fill="#264653" />
            <circle cx="198" cy="105" r="51" fill="#E76F51" />
            <path d="M44 268 A106 106 0 0 1 256 268 Z" fill="#2A9D8F" />
            <rect x="44" y="286" width="212" height="16" fill="#1D1D1B" />
            <text x="44" y="342" fill="#1D1D1B" fontSize="16" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              BAUHAUS NO. 04
            </text>
            <text x="44" y="362" fill="#71717A" fontSize="10" letterSpacing="1.5" fontFamily="monospace">
              GEOMETRIC BALANCE STUDY
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:aesthetic_botanical':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#9B8263">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F6F3EC" />
            <circle cx="150" cy="160" r="84" fill="#DFE4DC" />
            <path
              d="M150 280 C150 210, 150 150, 150 86 M150 210 C110 198, 94 166, 102 134 C122 146, 138 174, 150 210 M150 176 C192 166, 208 134, 198 104 C178 118, 162 144, 150 176"
              fill="none"
              stroke="#2C3E32"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text x="150" y="336" textAnchor="middle" fill="#2C3E32" fontSize="15" fontWeight="600" letterSpacing="2" fontFamily="sans-serif">
              BOTANICAL STUDY
            </text>
            <text x="150" y="356" textAnchor="middle" fill="#6B7280" fontSize="9.5" letterSpacing="1.6" fontFamily="monospace">
              LINE MONOGRAPH · SERIES II
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:kpop_seoul':
      return (
        <SvgGalleryFrame bgWall="#EFECE8" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#1A1625" />
            <circle cx="150" cy="148" r="72" fill="#A78BFA" opacity="0.28" />
            <circle cx="150" cy="148" r="44" fill="#DDD6FE" opacity="0.9" />
            <rect x="142" y="186" width="16" height="92" rx="4" fill="#F4F4F5" />
            <text x="150" y="328" textAnchor="middle" fill="#F4F4F5" fontSize="17" fontWeight="700" letterSpacing="2.5" fontFamily="sans-serif">
              SEOUL ENCORE
            </text>
            <text x="150" y="348" textAnchor="middle" fill="#C4B5FD" fontSize="9.5" letterSpacing="2" fontFamily="monospace">
              STADIUM WORLD TOUR
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:anime_bathhouse':
      return (
        <SvgGalleryFrame bgWall="#ECE9E2" frameColor="#1C1917">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#1D2B3A" />
            <circle cx="150" cy="108" r="46" fill="#F3D999" opacity="0.92" />
            <path d="M24 226 Q150 182 276 226 L276 244 L24 244 Z" fill="#9E2A2B" />
            <rect x="52" y="244" width="14" height="58" fill="#6E1D1E" />
            <rect x="234" y="244" width="14" height="58" fill="#6E1D1E" />
            <ellipse cx="90" cy="186" rx="11" ry="15" fill="#F59E0B" />
            <ellipse cx="210" cy="186" rx="11" ry="15" fill="#F59E0B" />
            <rect y="302" width="300" height="98" fill="#121C26" />
            <line x1="65" y1="316" x2="115" y2="316" stroke="#F59E0B" strokeWidth="2" opacity="0.6" />
            <line x1="185" y1="316" x2="235" y2="316" stroke="#F59E0B" strokeWidth="2" opacity="0.6" />
            <text x="150" y="352" textAnchor="middle" fill="#FAF3E0" fontSize="16" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              LANTERN BRIDGE
            </text>
            <text x="150" y="372" textAnchor="middle" fill="#F3D999" fontSize="9.5" letterSpacing="1.6" fontFamily="monospace">
              SPIRITED NIGHT EDITION
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:anime_mecha':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#1C192B" />
            <path d="M55 290 L82 130 L125 96 L175 96 L218 130 L245 290 Z" fill="#3B2D54" stroke="#84CC16" strokeWidth="2" />
            <polygon points="150,52 162,118 138,118" fill="#84CC16" />
            <polygon points="108,144 138,154 114,166" fill="#FACC15" />
            <polygon points="192,144 162,154 186,166" fill="#FACC15" />
            <rect x="30" y="302" width="240" height="2" fill="#84CC16" opacity="0.7" />
            <text x="30" y="338" fill="#F8FAFC" fontSize="17" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              MECHA UNIT 01
            </text>
            <text x="30" y="358" fill="#A3E635" fontSize="10" letterSpacing="1.8" fontFamily="monospace">
              HANGAR BAY · TOKYO-3
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:cartoon_skate':
      return (
        <SvgGalleryFrame bgWall="#F1EEE8" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#FDE68A" />
            <circle cx="222" cy="86" r="34" fill="#FB7185" stroke="#18181B" strokeWidth="3" />
            <path d="M24 275 Q150 220 276 275 L276 310 L24 310 Z" fill="#38BDF8" stroke="#18181B" strokeWidth="3" />
            <rect x="78" y="218" width="144" height="22" rx="11" fill="#F43F5E" stroke="#18181B" strokeWidth="3" transform="rotate(-12 150 229)" />
            <circle cx="104" cy="252" r="12" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <circle cx="192" cy="234" r="12" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <circle cx="150" cy="146" r="32" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <circle cx="140" cy="142" r="4" fill="#18181B" />
            <circle cx="160" cy="142" r="4" fill="#18181B" />
            <path d="M138 156 Q150 166 162 156" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
            <text x="150" y="348" textAnchor="middle" fill="#18181B" fontSize="17" fontWeight="700" letterSpacing="1.5" fontFamily="sans-serif">
              SAKURA SKATE CREW
            </text>
            <text x="150" y="368" textAnchor="middle" fill="#3F3F46" fontSize="9.5" letterSpacing="1.5" fontFamily="monospace">
              TOON STREET SERIES
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:cartoon_astro':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#1E293B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#0F172A" />
            <circle cx="62" cy="74" r="3" fill="#FDE047" />
            <circle cx="234" cy="96" r="4" fill="#FDE047" />
            <circle cx="212" cy="210" r="3" fill="#38BDF8" />
            <circle cx="150" cy="162" r="64" fill="#38BDF8" opacity="0.2" stroke="#E2E8F0" strokeWidth="3" />
            <circle cx="150" cy="162" r="38" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <ellipse cx="150" cy="170" rx="18" ry="9" fill="#FB923C" stroke="#18181B" strokeWidth="2.5" />
            <circle cx="137" cy="152" r="4" fill="#18181B" />
            <circle cx="163" cy="152" r="4" fill="#18181B" />
            <text x="150" y="328" textAnchor="middle" fill="#F8FAFC" fontSize="16" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              COSMIC DUCKONAUT
            </text>
            <text x="150" y="348" textAnchor="middle" fill="#FDE047" fontSize="9.5" letterSpacing="1.8" fontFamily="monospace">
              SATURDAY TOON · 1994
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:cartoon_ramen':
      return (
        <SvgGalleryFrame bgWall="#F0EDE6" frameColor="#292524">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#FFF7ED" />
            <rect x="28" y="34" width="244" height="48" fill="#DC2626" stroke="#18181B" strokeWidth="3" />
            <text x="150" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700" letterSpacing="3" fontFamily="sans-serif">
              RAMEN BAR
            </text>
            <circle cx="150" cy="156" r="44" fill="#F59E0B" stroke="#18181B" strokeWidth="3" />
            <polygon points="116,126 124,94 142,118" fill="#F59E0B" stroke="#18181B" strokeWidth="3" />
            <polygon points="184,126 176,94 158,118" fill="#F59E0B" stroke="#18181B" strokeWidth="3" />
            <circle cx="136" cy="152" r="4.5" fill="#18181B" />
            <circle cx="164" cy="152" r="4.5" fill="#18181B" />
            <ellipse cx="150" cy="166" rx="14" ry="10" fill="#FEF3C7" />
            <circle cx="150" cy="162" r="4" fill="#18181B" />
            <path d="M84 218 L216 218 L194 278 L106 278 Z" fill="#1D4ED8" stroke="#18181B" strokeWidth="3" />
            <text x="150" y="332" textAnchor="middle" fill="#18181B" fontSize="16" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              SHIBA RAMEN SHOP
            </text>
            <text x="150" y="352" textAnchor="middle" fill="#78716C" fontSize="9.5" letterSpacing="1.5" fontFamily="monospace">
              CARTOON KITCHEN EDITION
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:cartoon_chibi':
      return (
        <SvgGalleryFrame bgWall="#EFECE6" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#F8FAFC" />
            <rect x="24" y="28" width="120" height="122" fill="#EF4444" stroke="#18181B" strokeWidth="3" />
            <rect x="156" y="28" width="120" height="122" fill="#3B82F6" stroke="#18181B" strokeWidth="3" />
            <rect x="24" y="162" width="252" height="126" fill="#FACC15" stroke="#18181B" strokeWidth="3" />
            <circle cx="84" cy="89" r="30" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <circle cx="216" cy="89" r="30" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <circle cx="150" cy="225" r="38" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
            <text x="150" y="336" textAnchor="middle" fill="#18181B" fontSize="16" fontWeight="700" letterSpacing="1.8" fontFamily="sans-serif">
              CHIBI HERO SQUAD
            </text>
            <text x="150" y="356" textAnchor="middle" fill="#52525B" fontSize="9.5" letterSpacing="1.5" fontFamily="monospace">
              COMIC PANEL COLLECTION
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    case 'svg:tv_cartoon':
      return (
        <SvgGalleryFrame bgWall="#ECEAE4" frameColor="#18181B">
          <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
            <rect width="300" height="400" fill="#FAF5EB" />
            <line x1="126" y1="54" x2="150" y2="86" stroke="#18181B" strokeWidth="3" />
            <line x1="174" y1="54" x2="150" y2="86" stroke="#18181B" strokeWidth="3" />
            <rect x="44" y="86" width="212" height="164" rx="18" fill="#D97706" stroke="#18181B" strokeWidth="3.5" />
            <rect x="64" y="106" width="136" height="124" rx="12" fill="#1E293B" stroke="#18181B" strokeWidth="2.5" />
            <rect x="64" y="106" width="34" height="124" fill="#38BDF8" />
            <rect x="98" y="106" width="34" height="124" fill="#FACC15" />
            <rect x="132" y="106" width="34" height="124" fill="#FB7185" />
            <rect x="166" y="106" width="34" height="124" fill="#34D399" />
            <circle cx="226" cy="140" r="12" fill="#FEF3C7" stroke="#18181B" strokeWidth="2.5" />
            <circle cx="226" cy="184" r="12" fill="#FEF3C7" stroke="#18181B" strokeWidth="2.5" />
            <text x="150" y="324" textAnchor="middle" fill="#18181B" fontSize="16" fontWeight="700" letterSpacing="2" fontFamily="sans-serif">
              RETRO TOON TV
            </text>
            <text x="150" y="346" textAnchor="middle" fill="#52525B" fontSize="9.5" letterSpacing="1.6" fontFamily="monospace">
              ANIMATED SERIES · VOL. 1
            </text>
          </svg>
        </SvgGalleryFrame>
      );

    default:
      return null;
  }
}

export function PosterVisual({imageUrl, alt, className = ''}: PosterVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl.startsWith('svg:')) {
    const artwork = renderSvgArtwork(imageUrl);
    if (artwork) {
      return <div className={`w-full h-full ${className}`}>{artwork}</div>;
    }
  }

  if (imgError || !imageUrl) {
    return (
      <div
        className={`w-full h-full bg-[#F2EFE9] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Frame className="w-8 h-8 text-neutral-400 mb-3" strokeWidth={1.5} />
        <p className="text-sm font-medium text-neutral-700 line-clamp-2">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
