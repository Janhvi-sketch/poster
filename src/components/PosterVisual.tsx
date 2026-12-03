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

    default: {
      if (preset.startsWith('svg:sheet_')) {
        return renderSheetArtwork(preset.slice('svg:sheet_'.length));
      }
      return null;
    }
  }
}

interface SheetSpec {
  bg: string;
  accent: string;
  secondary: string;
  ink: string;
  label: string;
  sub: string;
  motif:
    | 'samurai'
    | 'sunset'
    | 'astronaut'
    | 'lotus'
    | 'arcade'
    | 'train'
    | 'wave'
    | 'city'
    | 'sakura'
    | 'eyes'
    | 'dragon'
    | 'whale'
    | 'deer'
    | 'gamepad'
    | 'cinema'
    | 'orbit'
    | 'vinyl'
    | 'sax'
    | 'typo'
    | 'lines'
    | 'floral'
    | 'torii'
    | 'film'
    | 'car'
    | 'castle'
    | 'desert'
    | 'mountain'
    | 'cat'
    | 'mind'
    | 'radio'
    | 'zen'
    | 'hero'
    | 'lake'
    | 'abstract'
    | 'kpop'
    | 'cricket'
    | 'football'
    | 'notes'
    | 'guitar'
    | 'piano'
    | 'tv'
    | 'stranger'
    | 'hat'
    | 'mugs'
    | 'sherlock'
    | 'cards'
    | 'robot'
    | 'alien'
    | 'starmap'
    | 'clock'
    | 'moon'
    | 'autumn'
    | 'tropical'
    | 'coral'
    | 'leaf'
    | 'waterfall'
    | 'circles'
    | 'bauhaus'
    | 'stripes'
    | 'panda'
    | 'fox'
    | 'penguin'
    | 'boba'
    | 'clouds'
    | 'house'
    | 'doggo';
}

const SHEET_SPECS: Record<string, SheetSpec> = {
  samurai_neon: {bg: '#161326', accent: '#EF4444', secondary: '#F43F5E', ink: '#F8FAFC', label: 'NEON SAMURAI', sub: 'ANIME EDITION', motif: 'samurai'},
  dreamscape: {bg: '#2D2A4A', accent: '#FB923C', secondary: '#C084FC', ink: '#FDF4FF', label: 'DREAMSCAPE', sub: 'AESTHETIC SERIES', motif: 'sunset'},
  pixel_astronaut: {bg: '#172554', accent: '#60A5FA', secondary: '#FDE047', ink: '#FFFFFF', label: 'PIXEL GALAXY', sub: '8-BIT EXPLORER', motif: 'astronaut'},
  lotus: {bg: '#132A24', accent: '#F472B6', secondary: '#34D399', ink: '#FAF5FF', label: 'LOTUS SERENITY', sub: 'BOTANICAL CALM', motif: 'lotus'},
  retro_arcade: {bg: '#1E1B4B', accent: '#FACC15', secondary: '#EC4899', ink: '#FFFFFF', label: 'RETRO ARCADE', sub: 'GAME OVER · 1986', motif: 'arcade'},
  midnight_train: {bg: '#1A1F36', accent: '#F59E0B', secondary: '#6366F1', ink: '#FEF3C7', label: 'MIDNIGHT TRAIN', sub: 'STATION NO. 09', motif: 'train'},
  wave_rider: {bg: '#F4EFE4', accent: '#1E3A8A', secondary: '#3B82F6', ink: '#1E293B', label: 'WAVE RIDER', sub: 'KANAGAWA STUDY', motif: 'wave'},
  cyber_city: {bg: '#0F172A', accent: '#22D3EE', secondary: '#D946EF', ink: '#F8FAFC', label: 'CYBER CITY', sub: 'DISTRICT 2088', motif: 'city'},
  space_voyager: {bg: '#FDF2F8', accent: '#EC4899', secondary: '#1E293B', ink: '#1E293B', label: 'SPACE VOYAGER', sub: 'SAKURA ORBIT', motif: 'sakura'},
  retro_sunset: {bg: '#1E1B2E', accent: '#F97316', secondary: '#FACC15', ink: '#FFFBEB', label: 'RETRO SUNSET', sub: 'HORIZON STUDY', motif: 'sunset'},
  manga_eyes: {bg: '#FAFAFA', accent: '#18181B', secondary: '#52525B', ink: '#18181B', label: 'MANGA EYES', sub: 'INK MONOGRAPH', motif: 'eyes'},
  dragon: {bg: '#18181B', accent: '#EA580C', secondary: '#FACC15', ink: '#FEF3C7', label: "DRAGON'S ROAR", sub: 'CRIMSON INK', motif: 'dragon'},
  whale: {bg: '#0C4A6E', accent: '#38BDF8', secondary: '#BAE6FD', ink: '#F0F9FF', label: 'OCEAN DEPTHS', sub: 'DEEP BLUE STUDY', motif: 'whale'},
  forest_spirit: {bg: '#143326', accent: '#F59E0B', secondary: '#6EE7B7', ink: '#ECFDF5', label: 'FOREST SPIRIT', sub: 'EMERALD WOODS', motif: 'deer'},
  neon_controller: {bg: '#17153B', accent: '#38BDF8', secondary: '#C084FC', ink: '#F8FAFC', label: 'NEON DREAMS', sub: 'PRO CONTROLLER', motif: 'gamepad'},
  vintage_cinema: {bg: '#F5EFE2', accent: '#B45309', secondary: '#1C1917', ink: '#1C1917', label: 'VINTAGE CINEMA', sub: '35MM PROJECTOR', motif: 'cinema'},
  galactic_orbit: {bg: '#0F172A', accent: '#818CF8', secondary: '#F472B6', ink: '#F8FAFC', label: 'GALACTIC ORBIT', sub: 'EXOPLANET IX', motif: 'orbit'},
  sakura_street: {bg: '#272030', accent: '#FDA4AF', secondary: '#F59E0B', ink: '#FFF1F2', label: 'SAKURA STREET', sub: 'KYOTO EVENING', motif: 'sakura'},
  vinyl_vibes: {bg: '#EA580C', accent: '#18181B', secondary: '#FEF3C7', ink: '#18181B', label: 'VINYL VIBES', sub: '33⅓ RPM GROOVE', motif: 'vinyl'},
  jazz_night: {bg: '#1C1917', accent: '#F59E0B', secondary: '#FB7185', ink: '#FEF3C7', label: 'JAZZ NIGHT', sub: 'BLUE BRASS CLUB', motif: 'sax'},
  good_vibes: {bg: '#D97706', accent: '#18181B', secondary: '#FEF3C7', ink: '#18181B', label: 'GOOD VIBES', sub: 'BOLD TYPOGRAPHY', motif: 'typo'},
  minimal_lines: {bg: '#F3EDE2', accent: '#18181B', secondary: '#A8A29E', ink: '#18181B', label: 'MINIMAL LINES', sub: 'CONTINUOUS INK', motif: 'lines'},
  floral: {bg: '#F4EFE6', accent: '#D97706', secondary: '#3F6212', ink: '#1C1917', label: 'FLORAL WHISPERS', sub: 'BOTANICAL PRESS', motif: 'floral'},
  samurai_sunset: {bg: '#7C2D12', accent: '#FBBF24', secondary: '#18181B', ink: '#FEF3C7', label: 'SAMURAI SUNSET', sub: 'SHRINE GATE', motif: 'torii'},
  city_lights: {bg: '#1E1B4B', accent: '#38BDF8', secondary: '#F472B6', ink: '#F8FAFC', label: 'CITY LIGHTS', sub: 'ANIME METROPOLIS', motif: 'city'},
  retro_film: {bg: '#F4EFE4', accent: '#B45309', secondary: '#1C1917', ink: '#1C1917', label: 'RETRO FILM', sub: 'SILVER SCREEN', motif: 'film'},
  horizon_chase: {bg: '#2E1065', accent: '#F43F5E', secondary: '#FBBF24', ink: '#FFFBEB', label: 'HORIZON CHASE', sub: 'OUTRUN TURBO', motif: 'car'},
  magic_realm: {bg: '#1E3A8A', accent: '#93C5FD', secondary: '#FDE047', ink: '#F8FAFC', label: 'MAGIC REALM', sub: 'TWILIGHT SPIRES', motif: 'castle'},
  desert_wind: {bg: '#FDE68A', accent: '#B45309', secondary: '#166534', ink: '#1C1917', label: 'DESERT WIND', sub: 'SAGUARO VALLEY', motif: 'desert'},
  tokyo_nights: {bg: '#0F172A', accent: '#EF4444', secondary: '#38BDF8', ink: '#F8FAFC', label: 'TOKYO NIGHTS', sub: 'TOWER DISTRICT', motif: 'city'},
  street_art: {bg: '#E5E7EB', accent: '#EF4444', secondary: '#2563EB', ink: '#111827', label: 'STREET ART', sub: 'URBAN MURAL', motif: 'typo'},
  vintage_car: {bg: '#F3EFE6', accent: '#DC2626', secondary: '#1E293B', ink: '#18181B', label: 'VINTAGE CAR', sub: 'CLASSIC ROADSTER', motif: 'car'},
  mountain_trail: {bg: '#E2E8F0', accent: '#334155', secondary: '#15803D', ink: '#0F172A', label: 'MOUNTAIN TRAIL', sub: 'ALPINE PASS', motif: 'mountain'},
  cosmic_cat: {bg: '#0F172A', accent: '#38BDF8', secondary: '#F472B6', ink: '#FFFFFF', label: 'COSMIC CAT', sub: 'SPACE NEKO', motif: 'cat'},
  galaxy_mind: {bg: '#1E1B4B', accent: '#A855F7', secondary: '#22D3EE', ink: '#F8FAFC', label: 'GALAXY MIND', sub: 'NEURAL COSMOS', motif: 'mind'},
  retro_radio: {bg: '#F5EFE4', accent: '#9A3412', secondary: '#18181B', ink: '#18181B', label: 'RETRO RADIO', sub: 'ANALOG FM', motif: 'radio'},
  zen_garden: {bg: '#E7E5E4', accent: '#44403C', secondary: '#65A30D', ink: '#1C1917', label: 'ZEN GARDEN', sub: 'STONE BALANCE', motif: 'zen'},
  fantasy_castle: {bg: '#312E81', accent: '#FBBF24', secondary: '#93C5FD', ink: '#FFFBEB', label: 'FANTASY CASTLE', sub: 'CITADEL KEEP', motif: 'castle'},
  heroic_pose: {bg: '#7C2D12', accent: '#F59E0B', secondary: '#18181B', ink: '#FEF3C7', label: 'HEROIC POSE', sub: 'SOLAR WARRIOR', motif: 'hero'},
  natures_calm: {bg: '#DBEAFE', accent: '#0369A1', secondary: '#15803D', ink: '#0F172A', label: "NATURE'S CALM", sub: 'DAWN REFLECTION', motif: 'lake'},
  game_on: {bg: '#0F172A', accent: '#22D3EE', secondary: '#4ADE80', ink: '#F8FAFC', label: 'GAME ON', sub: 'RETRO HANDHELD', motif: 'gamepad'},
  abstract_flow: {bg: '#F5EFE6', accent: '#EA580C', secondary: '#0F766E', ink: '#18181B', label: 'ABSTRACT FLOW', sub: 'ORGANIC STUDY', motif: 'abstract'},
  kpop_vibes: {bg: '#2E1065', accent: '#C084FC', secondary: '#38BDF8', ink: '#F8FAFC', label: 'K-POP VIBES', sub: 'ARENA LIGHTSTICK', motif: 'kpop'},
  seoul_skyline: {bg: '#3B0764', accent: '#E879F9', secondary: '#38BDF8', ink: '#FAF5FF', label: 'SEOUL SKYLINE', sub: 'NAMSAN NIGHT', motif: 'city'},
  cricket: {bg: '#ECFDF5', accent: '#15803D', secondary: '#DC2626', ink: '#14532D', label: 'CRICKET FEVER', sub: 'PITCH EDITION', motif: 'cricket'},
  football: {bg: '#064E3B', accent: '#FFFFFF', secondary: '#FACC15', ink: '#ECFDF5', label: 'FOOTBALL LIFE', sub: 'STADIUM NIGHT', motif: 'football'},
  music_notes: {bg: '#FAF8F5', accent: '#18181B', secondary: '#D97706', ink: '#18181B', label: 'MUSIC NOTES', sub: 'SYMPHONY SHEET', motif: 'notes'},
  guitar: {bg: '#F59E0B', accent: '#18181B', secondary: '#78350F', ink: '#18181B', label: 'GUITAR DREAMS', sub: 'ACOUSTIC SUNSET', motif: 'guitar'},
  piano: {bg: '#FAF8F5', accent: '#18181B', secondary: '#71717A', ink: '#18181B', label: 'PIANO MELODY', sub: '88 KEYS STUDY', motif: 'piano'},
  retro_tv: {bg: '#F3EFE6', accent: '#0F766E', secondary: '#B45309', ink: '#18181B', label: 'RETRO TV', sub: 'BROADCAST 1968', motif: 'tv'},
  stranger: {bg: '#18181B', accent: '#DC2626', secondary: '#991B1B', ink: '#FCA5A5', label: 'HAWKINS 1983', sub: 'UPSIDE DOWN', motif: 'stranger'},
  breaking_bad: {bg: '#F59E0B', accent: '#18181B', secondary: '#78350F', ink: '#18181B', label: 'DESERT CHEMIST', sub: 'SAY MY NAME', motif: 'hat'},
  friends: {bg: '#FEF2F2', accent: '#DC2626', secondary: '#78350F', ink: '#18181B', label: 'COFFEE HOUSE', sub: 'CLASSIC SITCOM', motif: 'mugs'},
  sherlock: {bg: '#1E293B', accent: '#D97706', secondary: '#E2E8F0', ink: '#F8FAFC', label: 'SHERLOCK', sub: 'BAKER ST. MYSTERY', motif: 'sherlock'},
  house_cards: {bg: '#18181B', accent: '#F8FAFC', secondary: '#DC2626', ink: '#F8FAFC', label: 'HOUSE OF CARDS', sub: 'DRAMA ARCHIVE', motif: 'cards'},
  cosmic_journey: {bg: '#090D16', accent: '#60A5FA', secondary: '#A855F7', ink: '#F8FAFC', label: 'COSMIC JOURNEY', sub: 'DEEP NEBULA', motif: 'orbit'},
  robot: {bg: '#F3EFE6', accent: '#475569', secondary: '#EF4444', ink: '#1E293B', label: 'ROBOT DREAMS', sub: 'TIN COMPANION', motif: 'robot'},
  future_tech: {bg: '#0F172A', accent: '#06B6D4', secondary: '#3B82F6', ink: '#ECFEFF', label: 'FUTURE TECH', sub: 'CYBER MATRIX', motif: 'mind'},
  space_odyssey: {bg: '#0B1120', accent: '#38BDF8', secondary: '#F8FAFC', ink: '#F8FAFC', label: 'SPACE ODYSSEY', sub: 'ORBITAL VIEW', motif: 'astronaut'},
  alien: {bg: '#052E16', accent: '#4ADE80', secondary: '#14532D', ink: '#DCFCE7', label: 'ALIEN WORLD', sub: 'AREA 51 FILE', motif: 'alien'},
  star_map: {bg: '#0F172A', accent: '#E2E8F0', secondary: '#60A5FA', ink: '#F8FAFC', label: 'STAR MAP', sub: 'CONSTELLATIONS', motif: 'starmap'},
  planetary: {bg: '#090D16', accent: '#3B82F6', secondary: '#FDE047', ink: '#F8FAFC', label: 'PLANETARY VIEW', sub: 'SOLAR HORIZON', motif: 'orbit'},
  lunar_clock: {bg: '#EDE4D3', accent: '#1C1917', secondary: '#9A3412', ink: '#1C1917', label: 'LUNAR ECLIPSE', sub: 'ASTRAL DIAL', motif: 'clock'},
  nebula_moon: {bg: '#0F172A', accent: '#FDE68A', secondary: '#818CF8', ink: '#F8FAFC', label: 'NEBULA DREAM', sub: 'CRESCENT NIGHT', motif: 'moon'},
  calm_waters: {bg: '#E0F2FE', accent: '#0284C7', secondary: '#0F172A', ink: '#0F172A', label: 'CALM WATERS', sub: 'FJORD MORNING', motif: 'lake'},
  autumn_path: {bg: '#431407', accent: '#F97316', secondary: '#FACC15', ink: '#FFEDD5', label: 'AUTUMN PATH', sub: 'MAPLE AVENUE', motif: 'autumn'},
  snowy_peak: {bg: '#F1F5F9', accent: '#1E3A8A', secondary: '#94A3B8', ink: '#0F172A', label: 'SNOWY PEAK', sub: 'SUMMIT RIDGE', motif: 'mountain'},
  tropical: {bg: '#FEF3C7', accent: '#0D9488', secondary: '#EA580C', ink: '#134E4A', label: 'TROPICAL VIBES', sub: 'PALM COAST', motif: 'tropical'},
  coral_reef: {bg: '#083344', accent: '#FB7185', secondary: '#FACC15', ink: '#ECFEFF', label: 'CORAL REEF', sub: 'MARINE STUDY', motif: 'coral'},
  leaf_study: {bg: '#F4EFE4', accent: '#15803D', secondary: '#3F6212', ink: '#14532D', label: 'LEAF STUDY', sub: 'HERBARIUM', motif: 'leaf'},
  desert_dunes: {bg: '#FFEDD5', accent: '#C2410C', secondary: '#EA580C', ink: '#431407', label: 'DESERT DUNES', sub: 'GOLDEN SANDS', motif: 'desert'},
  forest_path: {bg: '#052E16', accent: '#84CC16', secondary: '#16A34A', ink: '#ECFCCB', label: 'FOREST PATH', sub: 'SUNLIT PINES', motif: 'autumn'},
  waterfall: {bg: '#ECFDF5', accent: '#0284C7', secondary: '#15803D', ink: '#0F172A', label: 'WATERFALL', sub: 'MOSSY CASCADE', motif: 'waterfall'},
  minimal_circle: {bg: '#F5EFE6', accent: '#D97706', secondary: '#9A3412', ink: '#1C1917', label: 'MINIMAL CIRCLE', sub: 'SPHERE STUDY', motif: 'circles'},
  geometric: {bg: '#F8FAFC', accent: '#2563EB', secondary: '#EF4444', ink: '#0F172A', label: 'GEOMETRIC ART', sub: 'FORM & COLOR', motif: 'bauhaus'},
  modern_shapes: {bg: '#FAF7F0', accent: '#0F766E', secondary: '#E11D48', ink: '#18181B', label: 'MODERN SHAPES', sub: 'PRISM STUDY', motif: 'abstract'},
  color_blocks: {bg: '#FAF8F5', accent: '#1D4ED8', secondary: '#F59E0B', ink: '#18181B', label: 'COLOR BLOCKS', sub: 'MINIMAL GRID', motif: 'bauhaus'},
  fluid_forms: {bg: '#1E1B4B', accent: '#EC4899', secondary: '#38BDF8', ink: '#FFFFFF', label: 'FLUID FORMS', sub: 'CHROMA WAVE', motif: 'abstract'},
  bold_stripes: {bg: '#FEF3C7', accent: '#E11D48', secondary: '#7C3AED', ink: '#18181B', label: 'BOLD STRIPES', sub: 'DIAGONAL STUDY', motif: 'stripes'},
  bauhaus_grid: {bg: '#F3EDE2', accent: '#DC2626', secondary: '#EAB308', ink: '#18181B', label: 'BAUHAUS STYLE', sub: 'WEIMAR GRID', motif: 'bauhaus'},
  retro_shapes: {bg: '#FAF5EB', accent: '#EA580C', secondary: '#0F766E', ink: '#18181B', label: 'RETRO SHAPES', sub: '1970 ARCHES', motif: 'circles'},
  artistic_blend: {bg: '#FFFFFF', accent: '#3B82F6', secondary: '#F43F5E', ink: '#18181B', label: 'ARTISTIC BLEND', sub: 'COLOR VENN', motif: 'circles'},
  kawaii_cat: {bg: '#FFF1F2', accent: '#FB7185', secondary: '#18181B', ink: '#18181B', label: 'KAWAII CAT', sub: 'CUTE EDITION', motif: 'cat'},
  panda: {bg: '#F7FEE7', accent: '#18181B', secondary: '#65A30D', ink: '#18181B', label: 'PANDA LOVE', sub: 'BAMBOO FRIEND', motif: 'panda'},
  little_fox: {bg: '#FFF7ED', accent: '#EA580C', secondary: '#18181B', ink: '#18181B', label: 'LITTLE FOX', sub: 'WOODLAND TOON', motif: 'fox'},
  penguin: {bg: '#F0F9FF', accent: '#0F172A', secondary: '#F59E0B', ink: '#0F172A', label: 'HAPPY PENGUIN', sub: 'CHILLY BUDDY', motif: 'penguin'},
  boba: {bg: '#FDF2F8', accent: '#F472B6', secondary: '#92400E', ink: '#18181B', label: 'BUBBLE TEA', sub: 'BOBA CLUB', motif: 'boba'},
  clouds: {bg: '#E0F2FE', accent: '#FFFFFF', secondary: '#FDE047', ink: '#0F172A', label: 'DREAMY CLOUDS', sub: 'SKY DAYDREAM', motif: 'clouds'},
  starry_cute: {bg: '#1E1B4B', accent: '#FDE047', secondary: '#93C5FD', ink: '#FFFFFF', label: 'STARRY NIGHT', sub: 'SLEEPY MOON', motif: 'moon'},
  cozy_home: {bg: '#FEFCE8', accent: '#F43F5E', secondary: '#38BDF8', ink: '#18181B', label: 'COZY HOME', sub: 'COTTAGE TOON', motif: 'house'},
  doggo: {bg: '#FEF3C7', accent: '#D97706', secondary: '#18181B', ink: '#18181B', label: 'HAPPY DOGGO', sub: 'SHIBA SMILE', motif: 'doggo'},
};

function renderSheetMotif(spec: SheetSpec) {
  switch (spec.motif) {
    case 'samurai':
    case 'hero':
      return (
        <>
          <circle cx="150" cy="135" r="72" fill={spec.accent} opacity="0.85" />
          <path d="M126 270 L138 148 L150 132 L162 148 L174 270 Z" fill="#09090B" />
          <circle cx="150" cy="118" r="14" fill="#09090B" />
          <line x1="92" y1="210" x2="212" y2="144" stroke="#F8FAFC" strokeWidth="4" />
        </>
      );
    case 'wave':
      return (
        <>
          <circle cx="210" cy="96" r="28" fill="#DC2626" opacity="0.85" />
          <path d="M20 265 Q80 120 170 175 Q125 188 148 228 Q205 185 280 245 L280 285 L20 285 Z" fill={spec.accent} />
          <path d="M40 265 Q95 165 155 198" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case 'astronaut':
      return (
        <>
          <circle cx="65" cy="70" r="3" fill={spec.secondary} />
          <circle cx="235" cy="85" r="4" fill={spec.secondary} />
          <circle cx="150" cy="145" r="54" fill={spec.accent} opacity="0.25" />
          <rect x="118" y="138" width="64" height="84" rx="20" fill="#F8FAFC" stroke="#18181B" strokeWidth="3" />
          <circle cx="150" cy="118" r="32" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <rect x="128" y="104" width="44" height="24" rx="10" fill="#1E293B" />
        </>
      );
    case 'lotus':
      return (
        <>
          <ellipse cx="150" cy="238" rx="85" ry="18" fill={spec.secondary} opacity="0.6" />
          <path d="M150 96 Q182 152 150 226 Q118 152 150 96 Z" fill={spec.accent} />
          <path d="M150 226 Q94 185 88 134 Q130 156 150 226 Z" fill={spec.accent} opacity="0.85" />
          <path d="M150 226 Q206 185 212 134 Q170 156 150 226 Z" fill={spec.accent} opacity="0.85" />
        </>
      );
    case 'arcade':
    case 'gamepad':
      return (
        <>
          <rect x="72" y="64" width="156" height="205" rx="14" fill="#0F172A" stroke={spec.accent} strokeWidth="3" />
          <rect x="92" y="88" width="116" height="86" rx="6" fill="#1E293B" />
          <circle cx="122" cy="212" r="14" fill={spec.secondary} />
          <circle cx="176" cy="204" r="9" fill={spec.accent} />
          <circle cx="196" cy="222" r="9" fill={spec.secondary} />
        </>
      );
    case 'train':
    case 'city':
      return (
        <>
          <rect x="38" y="86" width="40" height="190" fill={spec.secondary} opacity="0.45" />
          <rect x="90" y="54" width="52" height="222" fill={spec.accent} opacity="0.55" />
          <rect x="154" y="98" width="44" height="178" fill={spec.secondary} opacity="0.4" />
          <rect x="210" y="72" width="48" height="204" fill={spec.accent} opacity="0.45" />
          <rect x="108" y="138" width="84" height="118" rx="10" fill={spec.accent} stroke="#09090B" strokeWidth="2.5" />
          <rect x="122" y="156" width="56" height="36" rx="4" fill="#FEF3C7" />
        </>
      );
    case 'sakura':
    case 'floral':
    case 'leaf':
      return (
        <>
          <circle cx="150" cy="142" r="68" fill={spec.accent} opacity="0.28" />
          <path d="M150 264 Q146 185 150 94" stroke={spec.secondary} strokeWidth="4" fill="none" />
          <circle cx="120" cy="128" r="22" fill={spec.accent} />
          <circle cx="178" cy="142" r="20" fill={spec.accent} />
          <circle cx="148" cy="100" r="24" fill={spec.accent} />
          <circle cx="148" cy="164" r="18" fill={spec.accent} opacity="0.85" />
        </>
      );
    case 'eyes':
      return (
        <>
          <path d="M36 165 Q150 86 264 165 Q150 236 36 165 Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="5" />
          <circle cx="150" cy="162" r="38" fill="#18181B" />
          <circle cx="136" cy="148" r="10" fill="#FFFFFF" />
          <circle cx="164" cy="176" r="5" fill="#FFFFFF" />
        </>
      );
    case 'dragon':
      return (
        <>
          <circle cx="150" cy="150" r="82" fill={spec.accent} opacity="0.22" />
          <path d="M84 246 C62 162, 224 198, 206 108 C192 66, 118 68, 108 118" fill="none" stroke={spec.accent} strokeWidth="22" strokeLinecap="round" />
          <circle cx="108" cy="116" r="18" fill={spec.secondary} />
        </>
      );
    case 'whale':
      return (
        <>
          <path d="M52 178 Q128 112 224 162 Q248 134 268 130 Q254 170 236 184 Q162 232 52 178 Z" fill={spec.secondary} />
          <circle cx="102" cy="166" r="4" fill="#0C4A6E" />
        </>
      );
    case 'deer':
    case 'mountain':
    case 'autumn':
    case 'lake':
    case 'waterfall':
      return (
        <>
          <circle cx="206" cy="96" r="32" fill={spec.accent} opacity="0.85" />
          <polygon points="24,254 114,124 202,254" fill={spec.secondary} />
          <polygon points="108,254 198,112 276,254" fill={spec.accent} opacity="0.85" />
          <rect x="24" y="254" width="252" height="28" fill={spec.secondary} opacity="0.5" />
        </>
      );
    case 'cinema':
    case 'film':
      return (
        <>
          <circle cx="116" cy="120" r="42" fill="none" stroke={spec.accent} strokeWidth="8" />
          <circle cx="192" cy="126" r="34" fill="none" stroke={spec.accent} strokeWidth="8" />
          <rect x="86" y="168" width="128" height="72" rx="8" fill={spec.secondary} />
        </>
      );
    case 'orbit':
    case 'starmap':
    case 'moon':
      return (
        <>
          <circle cx="150" cy="154" r="56" fill={spec.accent} />
          <ellipse cx="150" cy="154" rx="108" ry="24" fill="none" stroke={spec.secondary} strokeWidth="4" transform="rotate(-18 150 154)" />
          <circle cx="72" cy="86" r="5" fill={spec.secondary} />
          <circle cx="228" cy="214" r="4" fill={spec.secondary} />
        </>
      );
    case 'vinyl':
    case 'radio':
      return (
        <>
          <circle cx="150" cy="154" r="82" fill={spec.accent} />
          <circle cx="150" cy="154" r="54" fill="none" stroke={spec.secondary} strokeWidth="2" opacity="0.5" />
          <circle cx="150" cy="154" r="24" fill={spec.secondary} />
          <circle cx="150" cy="154" r="6" fill={spec.accent} />
        </>
      );
    case 'sax':
    case 'guitar':
    case 'notes':
    case 'piano':
      return (
        <>
          <circle cx="150" cy="154" r="74" fill={spec.accent} opacity="0.2" />
          <rect x="142" y="72" width="16" height="106" rx="6" fill={spec.accent} />
          <circle cx="150" cy="204" r="42" fill={spec.accent} />
          <circle cx="150" cy="204" r="14" fill={spec.bg} />
        </>
      );
    case 'typo':
      return (
        <>
          <rect x="38" y="64" width="224" height="196" fill={spec.accent} />
          <text x="150" y="152" textAnchor="middle" fill={spec.secondary} fontSize="42" fontWeight="800" fontFamily="sans-serif">
            GOOD
          </text>
          <text x="150" y="204" textAnchor="middle" fill={spec.secondary} fontSize="42" fontWeight="800" fontFamily="sans-serif">
            VIBES
          </text>
        </>
      );
    case 'lines':
      return (
        <path
          d="M110 245 C98 180, 96 116, 148 92 C196 74, 214 134, 190 176 C172 208, 134 212, 132 174 C130 144, 166 138, 174 162"
          fill="none"
          stroke={spec.accent}
          strokeWidth="4"
          strokeLinecap="round"
        />
      );
    case 'torii':
      return (
        <>
          <circle cx="150" cy="136" r="76" fill={spec.accent} />
          <rect x="64" y="144" width="172" height="14" fill={spec.secondary} />
          <rect x="82" y="170" width="136" height="8" fill={spec.secondary} />
          <rect x="98" y="144" width="16" height="122" fill={spec.secondary} />
          <rect x="186" y="144" width="16" height="122" fill={spec.secondary} />
        </>
      );
    case 'car':
      return (
        <>
          <circle cx="150" cy="122" r="56" fill={spec.secondary} opacity="0.3" />
          <rect x="64" y="176" width="172" height="44" rx="14" fill={spec.accent} />
          <path d="M96 176 L118 140 L182 140 L204 176 Z" fill={spec.accent} />
          <circle cx="102" cy="222" r="18" fill="#18181B" />
          <circle cx="198" cy="222" r="18" fill="#18181B" />
        </>
      );
    case 'castle':
      return (
        <>
          <rect x="86" y="138" width="128" height="132" fill={spec.accent} opacity="0.85" />
          <polygon points="86,138 106,86 126,138" fill={spec.secondary} />
          <polygon points="130,120 150,58 170,120" fill={spec.secondary} />
          <polygon points="174,138 194,86 214,138" fill={spec.secondary} />
          <rect x="132" y="212" width="36" height="58" rx="18" fill="#18181B" />
        </>
      );
    case 'desert':
      return (
        <>
          <circle cx="204" cy="96" r="34" fill={spec.accent} opacity="0.8" />
          <path d="M24 220 Q100 184 176 220 Q232 246 276 210 L276 280 L24 280 Z" fill={spec.accent} />
          <rect x="92" y="128" width="18" height="92" rx="9" fill={spec.secondary} />
          <rect x="74" y="156" width="22" height="14" rx="7" fill={spec.secondary} />
        </>
      );
    case 'cat':
    case 'panda':
    case 'fox':
    case 'doggo':
      return (
        <>
          <polygon points="94,132 104,76 138,112" fill={spec.accent} stroke="#18181B" strokeWidth="3" />
          <polygon points="206,132 196,76 162,112" fill={spec.accent} stroke="#18181B" strokeWidth="3" />
          <circle cx="150" cy="166" r="58" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <circle cx="130" cy="156" r="6" fill="#18181B" />
          <circle cx="170" cy="156" r="6" fill="#18181B" />
          <ellipse cx="150" cy="172" rx="9" ry="6" fill={spec.accent} />
        </>
      );
    case 'penguin':
      return (
        <>
          <ellipse cx="150" cy="176" rx="56" ry="74" fill={spec.accent} />
          <ellipse cx="150" cy="186" rx="36" ry="52" fill="#FFFFFF" />
          <circle cx="136" cy="144" r="5" fill="#FFFFFF" />
          <circle cx="164" cy="144" r="5" fill="#FFFFFF" />
          <polygon points="140,154 160,154 150,168" fill={spec.secondary} />
        </>
      );
    case 'boba':
      return (
        <>
          <rect x="142" y="64" width="16" height="58" fill={spec.secondary} />
          <path d="M98 118 L202 118 L188 258 L112 258 Z" fill={spec.accent} stroke="#18181B" strokeWidth="3" />
          <circle cx="132" cy="234" r="9" fill="#18181B" />
          <circle cx="152" cy="238" r="9" fill="#18181B" />
          <circle cx="170" cy="232" r="9" fill="#18181B" />
        </>
      );
    case 'clouds':
      return (
        <>
          <circle cx="110" cy="158" r="36" fill={spec.accent} />
          <circle cx="150" cy="140" r="46" fill={spec.accent} />
          <circle cx="192" cy="158" r="34" fill={spec.accent} />
          <circle cx="136" cy="150" r="4" fill="#18181B" />
          <circle cx="164" cy="150" r="4" fill="#18181B" />
        </>
      );
    case 'house':
      return (
        <>
          <polygon points="72,158 150,86 228,158" fill={spec.accent} stroke="#18181B" strokeWidth="3" />
          <rect x="92" y="158" width="116" height="96" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <rect x="134" y="198" width="32" height="56" fill={spec.secondary} stroke="#18181B" strokeWidth="2.5" />
        </>
      );
    case 'bauhaus':
    case 'circles':
    case 'abstract':
    case 'stripes':
      return (
        <>
          <rect x="46" y="62" width="96" height="96" fill={spec.accent} />
          <circle cx="204" cy="110" r="48" fill={spec.secondary} />
          <circle cx="118" cy="210" r="54" fill={spec.secondary} opacity="0.75" />
          <rect x="150" y="176" width="104" height="84" fill={spec.accent} opacity="0.8" />
        </>
      );
    case 'sunset':
      return (
        <>
          <circle cx="150" cy="148" r="68" fill={spec.accent} />
          <rect x="30" y="164" width="240" height="8" fill={spec.bg} />
          <rect x="30" y="182" width="240" height="10" fill={spec.bg} />
          <path d="M24 236 Q95 196 165 228 Q225 248 276 218 L276 278 L24 278 Z" fill={spec.secondary} />
        </>
      );
    case 'tv':
      return (
        <>
          <line x1="126" y1="64" x2="150" y2="96" stroke={spec.ink} strokeWidth="4" />
          <line x1="174" y1="64" x2="150" y2="96" stroke={spec.ink} strokeWidth="4" />
          <rect x="52" y="96" width="196" height="148" rx="16" fill={spec.accent} stroke={spec.ink} strokeWidth="3" />
          <rect x="72" y="114" width="128" height="112" rx="10" fill="#1E293B" />
          <circle cx="222" cy="146" r="10" fill={spec.secondary} />
          <circle cx="222" cy="186" r="10" fill={spec.secondary} />
        </>
      );
    case 'stranger':
      return (
        <>
          <rect x="40" y="64" width="220" height="196" fill="#09090B" />
          <circle cx="150" cy="134" r="58" fill={spec.accent} opacity="0.35" />
          <line x1="60" y1="168" x2="240" y2="168" stroke={spec.accent} strokeWidth="3" />
          <circle cx="102" cy="212" r="10" fill="#18181B" />
          <circle cx="134" cy="206" r="11" fill="#18181B" />
          <circle cx="166" cy="208" r="11" fill="#18181B" />
          <circle cx="198" cy="212" r="10" fill="#18181B" />
        </>
      );
    case 'hat':
    case 'sherlock':
      return (
        <>
          <circle cx="150" cy="146" r="68" fill={spec.accent} opacity="0.22" />
          <ellipse cx="150" cy="154" rx="84" ry="18" fill={spec.accent} />
          <path d="M98 152 L112 96 Q150 86 188 96 L202 152 Z" fill={spec.accent} />
          <rect x="104" y="136" width="92" height="10" fill={spec.secondary} />
        </>
      );
    case 'mugs':
      return (
        <>
          <rect x="74" y="128" width="60" height="82" rx="8" fill={spec.accent} stroke={spec.ink} strokeWidth="3" />
          <rect x="166" y="128" width="60" height="82" rx="8" fill={spec.secondary} stroke={spec.ink} strokeWidth="3" />
          <path d="M94 114 Q102 96 94 82 M196 114 Q204 96 196 82" fill="none" stroke={spec.ink} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'cards':
      return (
        <>
          <rect x="86" y="88" width="76" height="114" rx="8" fill="#FFFFFF" stroke={spec.secondary} strokeWidth="3" transform="rotate(-10 124 145)" />
          <rect x="136" y="96" width="76" height="114" rx="8" fill="#FFFFFF" stroke={spec.secondary} strokeWidth="3" transform="rotate(8 174 153)" />
          <polygon points="174,132 188,154 174,176 160,154" fill={spec.secondary} />
        </>
      );
    case 'cricket':
      return (
        <>
          <rect x="128" y="82" width="22" height="112" rx="6" fill="#D97706" transform="rotate(18 139 138)" />
          <rect x="116" y="182" width="10" height="44" rx="4" fill="#18181B" transform="rotate(18 121 204)" />
          <circle cx="192" cy="194" r="18" fill={spec.secondary} />
          <line x1="178" y1="184" x2="206" y2="204" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 3" />
        </>
      );
    case 'football':
      return (
        <>
          <circle cx="150" cy="156" r="74" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
          <polygon points="150,126 178,146 168,178 132,178 122,146" fill="#18181B" />
          <circle cx="150" cy="156" r="74" fill="none" stroke={spec.secondary} strokeWidth="4" opacity="0.65" />
        </>
      );
    case 'kpop':
      return (
        <>
          <circle cx="150" cy="132" r="64" fill={spec.accent} opacity="0.25" />
          <circle cx="150" cy="132" r="38" fill={spec.secondary} />
          <rect x="142" y="168" width="16" height="92" rx="6" fill="#F8FAFC" />
        </>
      );
    case 'robot':
      return (
        <>
          <line x1="150" y1="68" x2="150" y2="96" stroke={spec.ink} strokeWidth="4" />
          <circle cx="150" cy="64" r="7" fill={spec.secondary} />
          <rect x="92" y="96" width="116" height="96" rx="14" fill={spec.accent} stroke={spec.ink} strokeWidth="3" />
          <circle cx="128" cy="136" r="12" fill="#FFFFFF" />
          <circle cx="172" cy="136" r="12" fill="#FFFFFF" />
          <rect x="122" y="164" width="56" height="12" rx="4" fill="#18181B" />
        </>
      );
    case 'alien':
      return (
        <>
          <path d="M150 86 C100 86, 86 140, 114 196 C132 228, 168 228, 186 196 C214 140, 200 86, 150 86 Z" fill={spec.accent} />
          <ellipse cx="126" cy="148" rx="16" ry="24" fill="#09090B" transform="rotate(-18 126 148)" />
          <ellipse cx="174" cy="148" rx="16" ry="24" fill="#09090B" transform="rotate(18 174 148)" />
        </>
      );
    case 'clock':
      return (
        <>
          <circle cx="150" cy="156" r="82" fill="#FAF8F5" stroke={spec.ink} strokeWidth="5" />
          <circle cx="150" cy="156" r="68" fill="none" stroke={spec.secondary} strokeWidth="1.5" strokeDasharray="4 6" />
          <line x1="150" y1="156" x2="150" y2="104" stroke={spec.ink} strokeWidth="4" strokeLinecap="round" />
          <line x1="150" y1="156" x2="188" y2="176" stroke={spec.secondary} strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'mind':
      return (
        <>
          <circle cx="150" cy="148" r="68" fill={spec.accent} opacity="0.28" />
          <circle cx="150" cy="148" r="44" fill="none" stroke={spec.secondary} strokeWidth="3" />
          <circle cx="150" cy="148" r="20" fill={spec.accent} />
          <line x1="76" y1="148" x2="224" y2="148" stroke={spec.secondary} strokeWidth="2" />
          <line x1="150" y1="74" x2="150" y2="222" stroke={spec.secondary} strokeWidth="2" />
        </>
      );
    case 'tropical':
    case 'coral':
      return (
        <>
          <circle cx="204" cy="100" r="36" fill={spec.secondary} opacity="0.85" />
          <path d="M110 258 Q126 184 148 126" fill="none" stroke={spec.accent} strokeWidth="10" strokeLinecap="round" />
          <path d="M148 126 Q102 108 78 134 M148 126 Q192 104 216 132 M148 126 Q142 82 174 80" fill="none" stroke={spec.accent} strokeWidth="7" strokeLinecap="round" />
          <rect x="24" y="250" width="252" height="28" fill={spec.accent} opacity="0.35" />
        </>
      );
    case 'zen':
      return (
        <>
          <circle cx="150" cy="146" r="72" fill={spec.secondary} opacity="0.2" />
          <ellipse cx="150" cy="232" rx="56" ry="18" fill={spec.accent} />
          <ellipse cx="150" cy="196" rx="42" ry="15" fill={spec.accent} opacity="0.85" />
          <ellipse cx="150" cy="166" rx="28" ry="12" fill={spec.accent} opacity="0.7" />
        </>
      );
    default:
      return (
        <>
          <circle cx="150" cy="148" r="76" fill={spec.accent} opacity="0.85" />
          <circle cx="178" cy="176" r="44" fill={spec.secondary} opacity="0.8" />
        </>
      );
  }
}

function renderSheetArtwork(key: string) {
  const spec: SheetSpec = SHEET_SPECS[key] || {
    bg: '#EFECE4',
    accent: '#D97706',
    secondary: '#1E293B',
    ink: '#18181B',
    label: key.replace(/_/g, ' ').toUpperCase(),
    sub: 'GALLERY PRINT',
    motif: 'abstract',
  };

  return (
    <SvgGalleryFrame bgWall="#EFECE6" frameColor="#18181B">
      <svg viewBox="0 0 300 400" className="w-full h-full" aria-hidden="true">
        <rect width="300" height="400" fill={spec.bg} />
        {renderSheetMotif(spec)}
        <text
          x="150"
          y="336"
          textAnchor="middle"
          fill={spec.ink}
          fontSize="17"
          fontWeight="700"
          letterSpacing="2"
          fontFamily="sans-serif"
        >
          {spec.label}
        </text>
        <text
          x="150"
          y="358"
          textAnchor="middle"
          fill={spec.ink}
          opacity="0.72"
          fontSize="9.5"
          letterSpacing="1.6"
          fontFamily="monospace"
        >
          {spec.sub}
        </text>
      </svg>
    </SvgGalleryFrame>
  );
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
