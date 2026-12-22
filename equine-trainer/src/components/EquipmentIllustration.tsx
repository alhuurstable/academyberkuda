import { ACADEMY_IMAGES } from '../data/curriculum';

export interface EquipmentVisualMeta {
  image: string;
  imageClass: string;
  caption: string;
}

export const EQUIPMENT_VISUALS: Record<string, EquipmentVisualMeta> = {
  helmet: {
    image: ACADEMY_IMAGES.equipRiderKit,
    imageClass: 'object-[18%_28%] scale-[1.08]',
    caption: 'Helm berkuda berstandar keselamatan dengan tali dagu.',
  },
  boots: {
    image: ACADEMY_IMAGES.equipRiderKit,
    imageClass: 'object-[78%_55%] scale-[1.06]',
    caption: 'Sepatu boot kulit berhak rendah 1–2 cm agar aman di sanggurdi.',
  },
  gloves: {
    image: ACADEMY_IMAGES.equipRiderKit,
    imageClass: 'object-[58%_88%] scale-[1.12]',
    caption: 'Sarung tangan kulit tipis ber-grip untuk menjaga kontak tali kekang.',
  },
  breeches: {
    image: ACADEMY_IMAGES.equipRiderKit,
    imageClass: 'object-[22%_85%] scale-[1.12]',
    caption: 'Celana berkuda elastis tanpa jahitan tebal di sisi paha dalam.',
  },
  saddle: {
    image: ACADEMY_IMAGES.equipSaddleDetail,
    imageClass: 'object-[46%_28%] scale-[1.02]',
    caption: 'Pelana English all-purpose di atas alas pelana quilted.',
  },
  'saddle-pad': {
    image: ACADEMY_IMAGES.equipSaddleDetail,
    imageClass: 'object-[52%_68%] scale-[1.04]',
    caption: 'Alas pelana krem tebal untuk menyerap keringat dan meredam gesekan.',
  },
  girth: {
    image: ACADEMY_IMAGES.equipSaddleDetail,
    imageClass: 'object-[72%_72%] scale-[1.1]',
    caption: 'Tali perut kulit dengan gesper ganda untuk mengikat pelana stabil.',
  },
  stirrup: {
    image: ACADEMY_IMAGES.equipSaddleDetail,
    imageClass: 'object-[36%_56%] scale-[1.15]',
    caption: 'Sanggurdi baja tahan karat menggantung simetris di sisi pelana.',
  },
  bridle: {
    image: ACADEMY_IMAGES.equipBridleDetail,
    imageClass: 'object-center',
    caption: 'Bridle kulit dengan bit besi halus (snaffle) dan tali kekang.',
  },
  halter: {
    image: ACADEMY_IMAGES.equipHalterRope,
    imageClass: 'object-center',
    caption: 'Halter kulit dengan pengait kuningan dan tali tuntun berlipat rapi.',
  },
};

export function EquipmentIllustration({ itemId }: { itemId: string }) {
  switch (itemId) {
    case 'helmet':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi posisi aman helm 1 sampai 2 jari di atas alis">
          {/* Head */}
          <ellipse cx="148" cy="76" rx="34" ry="40" fill="#E5B994" />
          {/* Ear */}
          <ellipse cx="116" cy="76" rx="6" ry="10" fill="#DCA982" />
          {/* Helmet shell */}
          <path d="M 106 66 C 106 24, 186 20, 192 60 L 210 66 C 212 69, 204 72, 192 70 L 112 70 Z" fill="#1E293B" />
          {/* Chin strap */}
          <path d="M 122 68 L 138 112 L 160 112" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="145" y="108" width="12" height="8" rx="2" fill="#B45309" />
          {/* Eyebrow */}
          <path d="M 164 78 Q 173 75 180 78" fill="none" stroke="#472D1C" strokeWidth="2.5" strokeLinecap="round" />
          {/* Measurement bracket: 1-2 fingers */}
          <line x1="196" y1="68" x2="216" y2="68" stroke="#059669" strokeWidth="1.5" />
          <line x1="196" y1="78" x2="216" y2="78" stroke="#059669" strokeWidth="1.5" />
          <line x1="210" y1="68" x2="210" y2="78" stroke="#059669" strokeWidth="2" />
          <text x="224" y="75" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[11px] font-semibold">1–2 jari di atas alis</text>
          {/* Strap check label */}
          <line x1="160" y1="112" x2="220" y2="112" stroke="#D97706" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="226" y="115" className="fill-[#92400E] dark:fill-[#FCD34D] text-[11px] font-semibold">Tali dagu terkunci pas</text>
        </svg>
      );

    case 'boots':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Perbandingan hak sepatu boot berkuda aman vs sepatu lari">
          {/* Good riding boot */}
          <g transform="translate(22 14)">
            <rect x="0" y="0" width="148" height="104" rx="10" fill="#059669" fillOpacity="0.1" stroke="#059669" strokeOpacity="0.45" />
            <path d="M 38 22 L 66 22 L 68 72 L 106 76 C 112 78, 112 86, 102 86 L 34 86 L 34 74 Z" fill="#4A2511" />
            {/* Defined heel */}
            <rect x="34" y="84" width="22" height="9" rx="1" fill="#1C1410" />
            <rect x="56" y="84" width="48" height="4" fill="#1C1410" />
            {/* Stirrup iron stop */}
            <rect x="56" y="74" width="7" height="14" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
            <text x="74" y="18" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-bold">✓ AMAN · HAK 1–2 CM</text>
            <text x="74" y="99" textAnchor="middle" className="fill-[#354037] dark:fill-[#C8C4B8] text-[9px]">Menahan kaki di sanggurdi</text>
          </g>
          {/* Bad flat sneaker */}
          <g transform="translate(190 14)">
            <rect x="0" y="0" width="148" height="104" rx="10" fill="#DC2626" fillOpacity="0.08" stroke="#DC2626" strokeOpacity="0.4" />
            <path d="M 34 52 L 64 52 L 104 72 C 112 76, 110 86, 98 86 L 32 86 Z" fill="#64748B" />
            {/* Thick flat tread */}
            <path d="M 32 84 L 104 84 L 104 90 L 32 90 Z" fill="#334155" />
            <line x1="60" y1="68" x2="88" y2="92" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="88" y1="68" x2="60" y2="92" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            <text x="74" y="18" textAnchor="middle" className="fill-[#991B1B] dark:fill-[#FCA5A5] text-[10px] font-bold">! HINDARI · SOL RATA</text>
            <text x="74" y="99" textAnchor="middle" className="fill-[#354037] dark:fill-[#C8C4B8] text-[9px]">Rawan tersangkut masuk</text>
          </g>
        </svg>
      );

    case 'gloves':
      return (
        <svg viewBox="0 0 360 124" className="w-full h-auto" role="img" aria-label="Ilustrasi titik cengkeraman tali kekang pada sarung tangan berkuda">
          {/* Forearm & gloved hand */}
          <rect x="46" y="48" width="66" height="32" rx="6" fill="#1C3A2B" />
          <path d="M 108 42 C 138 36, 174 44, 176 64 C 178 82, 146 88, 108 82 Z" fill="#4A2511" />
          {/* Rein passing softly through fingers */}
          <line x1="158" y1="14" x2="158" y2="112" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
          {/* Grip dots */}
          <circle cx="158" cy="52" r="4" fill="#F59E0B" stroke="#FAF8F4" strokeWidth="1.2" />
          <circle cx="158" cy="68" r="4" fill="#F59E0B" stroke="#FAF8F4" strokeWidth="1.2" />
          <text x="196" y="54" className="fill-[#12271C] dark:fill-[#F3F0E8] text-[11px] font-semibold">Titik grip anti-licin</text>
          <text x="196" y="70" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">Pergelangan tetap lentur</text>
          <text x="196" y="85" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">melindungi telapak dari lecet</text>
        </svg>
      );

    case 'breeches':
      return (
        <svg viewBox="0 0 360 124" className="w-full h-auto" role="img" aria-label="Ilustrasi bantalan lutut halus tanpa jahitan dalam pada celana berkuda">
          {/* Stylized legs */}
          <path d="M 74 16 L 138 16 L 146 108 L 114 108 L 106 54 L 98 108 L 66 108 Z" fill="#EAE3D5" stroke="#9E9484" strokeWidth="1.5" />
          {/* Inner knee grip patches */}
          <ellipse cx="101" cy="70" rx="6" ry="14" fill="#78350F" opacity="0.65" />
          <ellipse cx="111" cy="70" rx="6" ry="14" fill="#78350F" opacity="0.65" />
          {/* Callout */}
          <line x1="118" y1="70" x2="178" y2="70" stroke="#059669" strokeWidth="1.6" strokeDasharray="3 3" />
          <circle cx="118" cy="70" r="3.5" fill="#059669" />
          <text x="186" y="62" className="fill-[#12271C] dark:fill-[#F3F0E8] text-[11px] font-semibold">Tanpa jahitan dalam tebal</text>
          <text x="186" y="78" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">Mencegah lecet gesekan kulit pelana</text>
          <text x="186" y="93" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-medium">Area lutut sedikit ber-grip</text>
        </svg>
      );

    case 'saddle':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi jarak aman rongga depan pelana di atas gumba kuda">
          {/* Horse withers contour */}
          <path d="M 38 108 C 92 104, 148 54, 198 62 C 254 70, 294 74, 326 78" fill="none" stroke="#7C3F20" strokeWidth="18" strokeLinecap="round" />
          {/* Saddle sitting over withers */}
          <path d="M 134 52 C 154 24, 196 42, 232 48 C 254 50, 266 36, 272 28 L 278 52 C 266 72, 200 76, 144 62 Z" fill="#5C2D14" stroke="#3E1E0D" strokeWidth="1.5" />
          {/* Clearance highlight */}
          <line x1="158" y1="40" x2="158" y2="57" stroke="#059669" strokeWidth="2.5" />
          <circle cx="158" cy="48" r="9" fill="none" stroke="#059669" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="48" y="34" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[11px] font-semibold">Ruang lega di atas gumba</text>
          <line x1="126" y1="38" x2="152" y2="46" stroke="#059669" strokeWidth="1.4" />
          <text x="196" y="114" textAnchor="middle" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">Dudukan rata · membagi beban di otot punggung</text>
        </svg>
      );

    case 'saddle-pad':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi menarik alas pelana ke rongga atas agar tidak menekan gumba">
          {/* Horse back arch */}
          <path d="M 60 100 C 120 48, 224 52, 300 84" fill="none" stroke="#7C3F20" strokeWidth="14" strokeLinecap="round" />
          {/* Saddle pad tented up */}
          <path d="M 102 68 C 128 34, 214 38, 246 72 L 236 86 L 106 84 Z" fill="#FAF8F4" stroke="#9E9484" strokeWidth="1.6" />
          {/* Saddle silhouette */}
          <path d="M 122 50 C 148 24, 198 30, 228 48 L 222 60 C 190 66, 150 64, 122 50 Z" fill="#5C2D14" />
          {/* Up arrow showing tenting */}
          <line x1="132" y1="62" x2="132" y2="30" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 126 36 L 132 28 L 138 36" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          <text x="180" y="116" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[11px] font-semibold">Tarik bagian depan ke atas rongga pelana (gullet)</text>
        </svg>
      );

    case 'girth':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi letak tali perut di belakang siku kaki depan kuda">
          {/* Barrel & front leg */}
          <ellipse cx="192" cy="58" rx="88" ry="38" fill="#7C3F20" />
          <path d="M 134 78 L 128 118 L 146 118 L 152 78 Z" fill="#5C2D14" />
          {/* Saddle top */}
          <path d="M 152 24 C 176 12, 212 18, 224 30 L 146 34 Z" fill="#3E1E0D" />
          {/* Girth strap positioned slightly behind front elbow */}
          <rect x="160" y="34" width="14" height="63" rx="3" fill="#26140C" stroke="#D97706" strokeWidth="1.5" />
          {/* Measurement gap behind elbow */}
          <line x1="150" y1="88" x2="160" y2="88" stroke="#059669" strokeWidth="2.5" />
          <text x="18" y="88" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-semibold">Tepat di belakang siku</text>
          <text x="18" y="103" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[9px]">(± 1 telapak tangan)</text>
          <text x="278" y="114" textAnchor="middle" className="fill-[#92400E] dark:fill-[#FCD34D] text-[10px] font-semibold">Cek ulang 2× sebelum naik</text>
        </svg>
      );

    case 'stirrup':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi jarak aman 1 cm di sisi kiri dan kanan sepatu di dalam sanggurdi">
          {/* Top-down stirrup iron frame */}
          <path d="M 96 90 C 96 28, 264 28, 264 90" fill="none" stroke="#64748B" strokeWidth="9" strokeLinecap="round" />
          <rect x="92" y="84" width="176" height="14" rx="4" fill="#475569" />
          {/* Boot sole centered */}
          <path d="M 134 94 C 134 52, 226 52, 226 94 Z" fill="#4A2511" />
          {/* 1 cm clearance indicators */}
          <line x1="100" y1="74" x2="132" y2="74" stroke="#059669" strokeWidth="2.5" />
          <line x1="228" y1="74" x2="260" y2="74" stroke="#059669" strokeWidth="2.5" />
          <text x="116" y="66" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-bold">±1 cm</text>
          <text x="244" y="66" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-bold">±1 cm</text>
          <text x="180" y="118" textAnchor="middle" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">Ruang aman kiri–kanan agar kaki mudah lepas</text>
        </svg>
      );

    case 'bridle':
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Ilustrasi pemeriksaan dua jari pada tali hidung bridle">
          {/* Horse head profile */}
          <path d="M 134 22 C 154 24, 166 48, 152 72 C 136 96, 108 112, 82 108 C 66 106, 62 94, 72 80 C 86 64, 110 38, 134 22 Z" fill="#7C3F20" />
          <path d="M 128 24 L 136 6 L 146 26 Z" fill="#5C2D14" />
          <circle cx="114" cy="54" r="3.5" fill="#181210" />
          {/* Bridle leather straps */}
          <path d="M 136 26 L 84 94" stroke="#2B160C" strokeWidth="4" />
          <path d="M 124 38 L 148 54" stroke="#2B160C" strokeWidth="3.5" />
          {/* Noseband */}
          <path d="M 74 74 L 106 96" stroke="#2B160C" strokeWidth="5.5" strokeLinecap="round" />
          {/* Bit ring */}
          <circle cx="80" cy="96" r="8" fill="none" stroke="#CBD5E1" strokeWidth="2.8" />
          {/* 2-finger check indicator */}
          <circle cx="100" cy="84" r="10" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="3 2" />
          <line x1="112" y1="84" x2="178" y2="84" stroke="#059669" strokeWidth="1.5" />
          <text x="184" y="81" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[11px] font-semibold">Sisakan ruang 2 jari</text>
          <text x="184" y="96" className="fill-[#5E655E] dark:fill-[#C8C4B8] text-[10px]">Tali hidung jangan terlalu ketat</text>
          <text x="184" y="48" className="fill-[#92400E] dark:fill-[#FCD34D] text-[10px] font-semibold">Kontak kekang lembut</text>
        </svg>
      );

    default:
      // halter & lead rope
      return (
        <svg viewBox="0 0 360 132" className="w-full h-auto" role="img" aria-label="Perbandingan memegang tali tuntun terlipat rapi vs melilit di pergelangan tangan">
          <g transform="translate(20 14)">
            <rect x="0" y="0" width="150" height="104" rx="10" fill="#059669" fillOpacity="0.1" stroke="#059669" strokeOpacity="0.45" />
            {/* Safe folded figure-8 rope */}
            <path d="M 38 64 C 24 44, 62 34, 75 56 C 88 78, 126 68, 112 48 C 98 30, 62 42, 75 58 C 88 74, 52 84, 38 64 Z" fill="none" stroke="#1C3A2B" strokeWidth="6" strokeLinecap="round" />
            <text x="75" y="18" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10px] font-bold">✓ LIPAT RAPI</text>
            <text x="75" y="96" textAnchor="middle" className="fill-[#354037] dark:fill-[#C8C4B8] text-[9px]">Mudah dilepas bila kuda kaget</text>
          </g>
          <g transform="translate(190 14)">
            <rect x="0" y="0" width="150" height="104" rx="10" fill="#DC2626" fillOpacity="0.08" stroke="#DC2626" strokeOpacity="0.4" />
            {/* Wrist with wrapped rope */}
            <rect x="30" y="48" width="88" height="20" rx="8" fill="#E5B994" />
            <path d="M 56 44 L 62 72 M 66 44 L 72 72 M 76 44 L 82 72" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
            <text x="75" y="18" textAnchor="middle" className="fill-[#991B1B] dark:fill-[#FCA5A5] text-[10px] font-bold">! JANGAN DILILIT</text>
            <text x="75" y="96" textAnchor="middle" className="fill-[#354037] dark:fill-[#C8C4B8] text-[9px]">Tangan rawan tertarik kencang</text>
          </g>
        </svg>
      );
  }
}
