import type { GameMode } from '../game/types';

const B = import.meta.env.BASE_URL;

export const ACADEMY_IMAGES = {
  heroArena: B + 'src/assets/images/horas_hero_arena_1797868327060.jpg',
  tackRoom: B + 'src/assets/images/horas_tack_equipment_1797868328238.jpg',
  approachBonding: B + 'src/assets/images/horas_approach_bonding_1797868326217.jpg',
  ridingGait: B + 'src/assets/images/horas_riding_gait_1797868329058.jpg',
  sliderStallion: B + 'src/assets/images/horas_slider_stallion_dark_1797871054078.jpg',
  sliderShowjump: B + 'src/assets/images/horas_slider_showjump_1797871053327.jpg',
  sliderGallopRidge: B + 'src/assets/images/horas_slider_gallop_ridge_1797871054714.jpg',
  sliderDressage: B + 'src/assets/images/horas_slider_dressage_1797894357286.jpg',
  sliderWaterCrossing: B + 'src/assets/images/horas_slider_water_crossing_1797894356790.jpg',
  sliderBondStable: B + 'src/assets/images/horas_slider_bond_stable_1797894358086.jpg',
  tackAnatomy: B + 'src/assets/images/curriculum_tack_anatomy_1797903115435.jpg',
  horseEars: B + 'src/assets/images/curriculum_horse_ears_1797903114462.jpg',
  balancedSeat: B + 'src/assets/images/curriculum_balanced_seat_1797903116951.jpg',
  approach45: B + 'src/assets/images/curriculum_approach_45_1797903117520.jpg',
  equipRiderKit: B + 'src/assets/images/equip_rider_kit_1797903738351.jpg',
  equipSaddleDetail: B + 'src/assets/images/equip_saddle_detail_1797903738344.jpg',
  equipBridleDetail: B + 'src/assets/images/equip_bridle_detail_1797903739664.jpg',
  equipHalterRope: B + 'src/assets/images/equip_halter_rope_1797903738977.jpg',
} as const;

export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  action: 'LESSON' | 'SIMULATOR' | 'EQUIPMENT';
  targetId?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'prestige',
    image: ACADEMY_IMAGES.sliderStallion,
    alt: 'Penunggang dan kuda jantan gagah di bawah cahaya pagi hutan pinus',
    kicker: 'Academy Berkuda · Al-Huur Stable, Kab. Bandung',
    title: 'Ketegasan. Kehormatan. Kendali.',
    subtitle: 'Akademi berkuda eksklusif dengan kurikulum terstruktur.',
    ctaLabel: 'Mulai Akademi',
    action: 'LESSON',
    targetId: 'alat-berkuda',
  },
  {
    id: 'dressage',
    image: ACADEMY_IMAGES.sliderDressage,
    alt: 'Penunggang berjas hijau tua melakukan trot terkumpul bersama kuda mahoni di arena berkabut',
    kicker: 'Elegansi & Keseimbangan',
    title: 'Wibawa dalam Setiap Langkah.',
    subtitle: 'Kuasai ritme Walk, Trot, hingga Canter dengan postur sempurna.',
    ctaLabel: 'Pelajari Tempo',
    action: 'LESSON',
    targetId: 'irama-belok',
  },
  {
    id: 'showjump',
    image: ACADEMY_IMAGES.sliderShowjump,
    alt: 'Kuda warmblood hitam melompati rintangan kayu dengan anggun saat senja',
    kicker: 'Presisi & Irama',
    title: 'Menyatu di Setiap Lompatan.',
    subtitle: 'Latih timing, posisi two-point, dan transisi langkah mulus.',
    ctaLabel: 'Coba Simulasi',
    action: 'SIMULATOR',
  },
  {
    id: 'water-crossing',
    image: ACADEMY_IMAGES.sliderWaterCrossing,
    alt: 'Penunggang memacu kuda menembus sungai dangkal saat matahari terbit',
    kicker: 'Ketangguhan Alam Terbuka',
    title: 'Tenang di Tengah Arus.',
    subtitle: 'Jaga kendali kekang dan kepercayaan diri melintasi rintangan air.',
    ctaLabel: 'Masuk Arena',
    action: 'SIMULATOR',
  },
  {
    id: 'stable-bond',
    image: ACADEMY_IMAGES.sliderBondStable,
    alt: 'Penunggang mengusap lembut pipi kuda cokelat keemasan di dalam kandang kayu klasik',
    kicker: 'Kemitraan Sejati',
    title: 'Hormati Sebelum Menunggangi.',
    subtitle: 'Pelajari etika kandang, bahasa tubuh, dan bonding yang tulus.',
    ctaLabel: 'Mulai Bonding',
    action: 'LESSON',
    targetId: 'bonding-kuda',
  },
  {
    id: 'horizon',
    image: ACADEMY_IMAGES.sliderGallopRidge,
    alt: 'Penunggang memacu kuda melintasi punggung bukit berkabut saat fajar',
    kicker: 'Disiplin Sejati',
    title: 'Bangun Kepercayaan Sebelum Kecepatan.',
    subtitle: 'Dari pengenalan alat hingga kendali penuh di alam terbuka.',
    ctaLabel: 'Jelajahi Alat',
    action: 'EQUIPMENT',
  },
];

export type EquipmentCategory = 'PENUNGGANG' | 'KUDA';

export interface EquipmentItem {
  id: string;
  name: string;
  englishName: string;
  category: EquipmentCategory;
  shortDesc: string;
  functionText: string;
  safetyCheck: string;
  beginnerTip: string;
}

export const EQUIPMENT_ITEMS: EquipmentItem[] = [
  {
    id: 'helmet',
    name: 'Helm Berkuda',
    englishName: 'Riding Helmet',
    category: 'PENUNGGANG',
    shortDesc: 'Pelindung kepala wajib setiap kali berada di dekat atau di atas kuda.',
    functionText:
      'Menyerap benturan jika terjadi jatuh atau tersenggol rintangan. Helm berkuda dirancang khusus berbeda dari helm sepeda biasa.',
    safetyCheck:
      'Pastikan tali dagu terkunci pas, bagian depan sejajar 1–2 jari di atas alis, dan helm tidak goyang saat kepala digelengkan.',
    beginnerTip:
      'Jangan pernah menggunakan helm yang pernah menerima benturan keras karena busa pelindungnya bisa retak di dalam.',
  },
  {
    id: 'boots',
    name: 'Sepatu Boot Berhak',
    englishName: 'Riding Boots',
    category: 'PENUNGGANG',
    shortDesc: 'Sepatu kulit dengan hak rendah 1–2 cm agar kaki aman di sanggurdi.',
    functionText:
      'Hak sepatu mencegah kaki masuk terlalu dalam dan tersangkut di sanggurdi (stirrup). Sol yang rata menjaga kestabilan tumit saat turun.',
    safetyCheck:
      'Hindari sepatu lari ber-sol tebal dan bergerigi dalam karena rawan tersangkut saat kondisi darurat.',
    beginnerTip:
      'Pemula boleh memakai sepatu paddock boots pendek dipadukan dengan half-chaps agar betis terlindungi dari gesekan kulit pelana.',
  },
  {
    id: 'gloves',
    name: 'Sarung Tangan Berkuda',
    englishName: 'Riding Gloves',
    category: 'PENUNGGANG',
    shortDesc: 'Melindungi telapak tangan dari lecet dan menjaga cengkeraman tali kekang.',
    functionText:
      'Memberikan grip yang nyaman dan konsisten pada tali kekang, baik saat tangan berkeringat maupun saat cuaca gerimis.',
    safetyCheck:
      'Pilih ukuran yang pas di jari sehingga gerakan pergelangan tangan tetap lentur dan tidak kaku.',
    beginnerTip:
      'Gunakan sarung tangan berbahan kulit tipis atau katun bertitik grip di telapak.',
  },
  {
    id: 'breeches',
    name: 'Celana Berkuda',
    englishName: 'Breeches / Jodhpurs',
    category: 'PENUNGGANG',
    shortDesc: 'Celana elastis tanpa jahitan dalam tebal agar nyaman di atas pelana.',
    functionText:
      'Mencegah kulit paha dan lutut lecet saat kuda melangkah dalam Trot atau Canter, serta membantu duduk tetap stabil.',
    safetyCheck:
      'Pastikan celana tidak licin berlebihan dan tidak menghambat tekukan lutut.',
    beginnerTip:
      'Untuk latihan pertama, celana olahraga panjang yang lentur dan nyaman sudah cukup baik sebelum membeli breeches.',
  },
  {
    id: 'saddle',
    name: 'Pelana',
    englishName: 'Saddle',
    category: 'KUDA',
    shortDesc: 'Dudukan penunggang yang mendistribusikan berat badan secara merata.',
    functionText:
      'Melindungi tulang punggung kuda dari tekanan langsung serta membantu penunggang menjaga keseimbangan tubuh.',
    safetyCheck:
      'Pastikan ada ruang lega di atas gumba (withers) dan pelana tidak miring ke kiri atau kanan saat ditekan.',
    beginnerTip:
      'Pelana model all-purpose sangat cocok untuk pemula yang belajar duduk dasar, trot, dan lompatan kecil.',
  },
  {
    id: 'saddle-pad',
    name: 'Alas Pelana',
    englishName: 'Saddle Pad / Numnah',
    category: 'KUDA',
    shortDesc: 'Bantalan kain penyerap keringat di antara punggung kuda dan pelana.',
    functionText:
      'Menjaga kulit punggung kuda tetap nyaman, menyerap keringat selama latihan, dan menjaga bagian bawah pelana tetap bersih.',
    safetyCheck:
      'Tarik bagian depan alas sedikit ke atas rongga pelana (gullet) agar tidak menekan punggung kuda.',
    beginnerTip:
      'Cuci alas pelana secara rutin karena keringat kering dapat menyebabkan iritasi kulit.',
  },
  {
    id: 'girth',
    name: 'Tali Perut',
    englishName: 'Girth',
    category: 'KUDA',
    shortDesc: 'Sabuk pengikat bawah dada untuk menahan posisi pelana tetap mantap.',
    functionText:
      'Menjaga pelana agar tidak bergeser atau berputar ke samping ketika Anda naik ke pelana maupun saat kuda berbelok.',
    safetyCheck:
      'Periksa kekencangan girth dua kali: sebelum naik dan setelah berjalan 2–3 menit (kuda sering menahan napas saat dipasang pertama).',
    beginnerTip:
      'Tarik kaki depan kuda lurus sebentar ke depan jika kulit di sekitar ketiak kuda tampak terlipat oleh tali perut.',
  },
  {
    id: 'stirrup',
    name: 'Sanggurdi',
    englishName: 'Stirrup & Leather',
    category: 'KUDA',
    shortDesc: 'Pijakan kaki logam yang menggantung di sisi kiri dan kanan pelana.',
    functionText:
      'Mendukung keseimbangan penunggang, membantu naik ke pelana, dan menahan tumpuan saat posisi half-seat atau two-point.',
    safetyCheck:
      'Sisakan ruang sekitar 1 cm di kiri dan kanan telapak sepatu agar kaki mudah terlepas jika dibutuhkan.',
    beginnerTip:
      'Ukur panjang awal tali sanggurdi sepanjang lengan Anda dari ketiak sampai ujung jari menyentuh gesper.',
  },
  {
    id: 'bridle',
    name: 'Kekang & Tali Kekang',
    englishName: 'Bridle, Bit & Reins',
    category: 'KUDA',
    shortDesc: 'Alat komunikasi lembut di kepala kuda untuk arah, tempo, dan berhenti.',
    functionText:
      'Bridle menahan bit (besi kendali halus) di mulut kuda, sedangkan reins (tali kekang) menyampaikan sinyal tangan yang lembut.',
    safetyCheck:
      'Pastikan tali hidung (noseband) masih bisa disisipi 2 jari tegak dan tidak terlalu ketat.',
    beginnerTip:
      'Komunikasi dengan tali kekang bukan dengan menarik keras, melainkan sentuhan ringan dan pelepasan yang tepat waktu.',
  },
  {
    id: 'halter',
    name: 'Halter & Tali Tuntun',
    englishName: 'Halter & Lead Rope',
    category: 'KUDA',
    shortDesc: 'Perlengkapan harian untuk menuntun dan mengikat kuda dengan aman di kandang.',
    functionText:
      'Digunakan saat mendekati, merawat (grooming), memandikan, dan menuntun kuda sebelum bridle dipasang.',
    safetyCheck:
      'Jangan pernah melilitkan tali tuntun ke pergelangan tangan Anda; lipat rapi membentuk angka delapan atau gulungan longgar.',
    beginnerTip:
      'Selalu lepaskan halter dengan tenang setelah kuda masuk kandang dan gunakan ikatan simpul lepas cepat (quick-release knot).',
  },
];

export interface LessonSection {
  title: string;
  body: string;
  points?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  level: 'Pemula' | 'Dasar' | 'Menengah';
  durationLabel: string;
  coverImage?: string;
  summary: string;
  objectives: string[];
  sections: LessonSection[];
  checklist: string[];
  interactiveWidget?:
    | 'EQUIPMENT_LINK'
    | 'SAFETY_ZONE'
    | 'APPROACH_DIAGRAM'
    | 'BONDING_GUIDE'
    | 'POSTURE_DIAGRAM'
    | 'GAIT_VISUALIZER';
  practiceMode?: {
    mode: GameMode;
    label: string;
    description: string;
  };
  quiz: QuizQuestion[];
}

export const CURRICULUM_MODULES: LessonModule[] = [
  {
    id: 'alat-berkuda',
    number: '01',
    title: 'Pengenalan Alat Berkuda',
    subtitle: 'Fungsi helm, boot, pelana, kekang, dan perlengkapan dasar',
    level: 'Pemula',
    durationLabel: '5 menit',
    coverImage: ACADEMY_IMAGES.tackRoom,
    summary:
      'Kenali perlengkapan wajib penunggang dan kuda (tack) agar setiap sesi latihan terasa aman, nyaman, dan tertib.',
    objectives: [
      'Memahami perlengkapan keselamatan wajib bagi penunggang.',
      'Mengenali nama dan fungsi utama bagian pelana serta tali kekang.',
      'Mengetahui pemeriksaan singkat sebelum memasang alat ke kuda.',
    ],
    sections: [
      {
        title: 'Perlengkapan Utama Penunggang',
        body: 'Keselamatan selalu dimulai dari diri Anda sebelum menyentuh tali kekang. Tiga perlengkapan yang tidak boleh dilewatkan pemula adalah:',
        points: [
          'Helm berkuda berstandar keselamatan dengan tali dagu terkunci pas.',
          'Sepatu boot berhak rendah (1–2 cm) agar kaki tidak tersangkut sanggurdi.',
          'Sarung tangan tipis untuk melindungi telapak tangan dan menjaga kontak lembut.',
        ],
      },
      {
        title: 'Perlengkapan Dasar Kuda (Tack)',
        body: 'Semua alat yang menempel di tubuh kuda dirancang untuk melindungi punggung dan memudahkan komunikasi tanpa menyakiti.',
        points: [
          'Saddle Pad & Saddle: alas penyerap keringat dan dudukan yang mendistribusikan beban.',
          'Girth (Tali Perut): mengikat pelana; selalu cek ulang sebelum naik.',
          'Bridle & Reins: kepala kekang dan tali pengarah menuju tangan penunggang.',
          'Halter & Lead Rope: dipakai untuk menuntun dan bonding sebelum latihan dimulai.',
        ],
      },
    ],
    checklist: [
      'Helm terpasang rata 1–2 jari di atas alis dan terkunci rapat.',
      'Sepatu memiliki hak jelas dan bukan sepatu lari bersol tebal.',
      'Tali perut (girth) sudah dicek ulang setelah kuda berjalan sebentar.',
    ],
    interactiveWidget: 'EQUIPMENT_LINK',
    quiz: [
      {
        id: 'q-tack-1',
        question: 'Mengapa sepatu berkuda harus memiliki hak rendah sekitar 1–2 cm?',
        options: [
          'Agar terlihat lebih tinggi di atas pelana',
          'Mencegah kaki masuk terlalu dalam dan tersangkut di sanggurdi',
          'Supaya suara langkah kaki lebih nyaring',
        ],
        correctIndex: 1,
        explanation:
          'Hak sepatu menahan posisi kaki di sanggurdi sehingga kaki mudah lepas apabila penunggang kehilangan keseimbangan.',
      },
      {
        id: 'q-tack-2',
        question: 'Bagian perlengkapan mana yang menahan pelana agar tidak bergeser ke samping?',
        options: ['Saddle pad', 'Bridle', 'Girth (tali perut)'],
        correctIndex: 2,
        explanation:
          'Girth mengikat pelana melingkari dada kuda tepat di belakang siku depan agar tetap stabil.',
      },
      {
        id: 'q-tack-3',
        question: 'Kapan waktu terbaik memeriksa kembali kekencangan girth?',
        options: [
          'Hanya sekali saat di dalam kandang',
          'Setelah latihan selesai',
          'Sebelum naik dan setelah kuda berjalan 2–3 menit',
        ],
        correctIndex: 2,
        explanation:
          'Banyak kuda secara alami menggembungkan perut saat girth pertama dipasang, sehingga girth bisa sedikit longgar setelah beberapa langkah.',
      },
    ],
  },
  {
    id: 'bahasa-kuda',
    number: '02',
    title: 'Bahasa Tubuh & Zona Aman',
    subtitle: 'Membaca telinga, ekor, dan mengenali titik buta kuda',
    level: 'Pemula',
    durationLabel: '5 menit',
    coverImage: ACADEMY_IMAGES.horseEars,
    summary:
      'Kuda adalah hewan mangsa yang sangat peka. Memahami arah pandang dan sinyal telinga membantu Anda tetap aman dan tenang.',
    objectives: [
      'Mengetahui dua titik buta utama pada penglihatan kuda.',
      'Membedakan ekspresi telinga kuda yang rileks, penasaran, dan tidak nyaman.',
      'Menjaga suara dan gerak tubuh agar tidak mengagetkan kuda.',
    ],
    sections: [
      {
        title: 'Membaca Sinyal Telinga Kuda',
        body: 'Telinga kuda berfungsi seperti kompas suasana hati dan perhatiannya:',
        points: [
          'Mengarah ke depan dengan rileks: kuda tertarik, ramah, dan memperhatikan sesuatu.',
          'Satu telinga mengarah ke Anda: kuda mendengarkan suara atau aba-aba penunggang.',
          'Telinga rebah rata ke belakang (pinned ears): tanda kesal, takut, atau peringatan untuk memberi ruang.',
        ],
      },
      {
        title: 'Mengenal Zona Penglihatan & Titik Buta',
        body: 'Karena mata kuda berada di sisi samping kepala, kuda dapat melihat hampir 350° di sekelilingnya — tetapi memiliki dua area titik buta tepat di depan hidung dan tepat di belakang ekor.',
      },
    ],
    checklist: [
      'Selalu bersuara pelan saat berjalan di sekitar kuda.',
      'Hindari berdiri atau lewat mendadak tepat di belakang ekor.',
      'Perhatikan posisi telinga sebelum menyentuh bagian tubuh kuda.',
    ],
    interactiveWidget: 'SAFETY_ZONE',
    quiz: [
      {
        id: 'q-body-1',
        question: 'Di mana saja letak titik buta utama pada penglihatan kuda?',
        options: [
          'Di sisi kiri dan kanan bahu',
          'Tepat di depan hidung dan tepat di belakang ekor',
          'Di bagian atas kepala saja',
        ],
        correctIndex: 1,
        explanation:
          'Mata di sisi kepala memberi penglihatan luas ke samping, namun meninggalkan celah buta tepat di depan moncong dan belakang ekor.',
      },
      {
        id: 'q-body-2',
        question: 'Apa arti kedua telinga kuda yang rebah rata ke belakang menempel ke leher?',
        options: [
          'Kuda sedang sangat mengantuk',
          'Kuda siap berlari cepat dengan gembira',
          'Tanda tidak nyaman, marah, atau peringatan agar diberi ruang',
        ],
        correctIndex: 2,
        explanation:
          'Telinga yang rebah rata adalah sinyal peringatan serius. Hentikan langkah dan beri jarak aman dengan tenang.',
      },
    ],
  },
  {
    id: 'mendekati-kuda',
    number: '03',
    title: 'Cara Mendekati Kuda',
    subtitle: 'Langkah tenang dari sudut bahu kiri agar kuda merasa aman',
    level: 'Pemula',
    durationLabel: '4 menit',
    coverImage: ACADEMY_IMAGES.approach45,
    summary:
      'Cara Anda melangkah mendekat menentukan apakah kuda merasa percaya atau waspada sejak detik pertama.',
    objectives: [
      'Melakukan pendekatan aman dari sudut 45° ke arah bahu kiri.',
      'Menggunakan salam suara lembut sebelum menyentuh.',
      'Membiarkan kuda mengenali aroma tangan Anda terlebih dahulu.',
    ],
    sections: [
      {
        title: 'Lima Langkah Mendekati Kuda',
        body: 'Lakukan urutan sederhana ini setiap kali masuk ke paddock atau kandang:',
        points: [
          '1. Berhenti sejenak dan sapa dengan suara tenang agar kuda menyadari kehadiran Anda.',
          '2. Berjalan melengkung pelan menuju sudut bahu kiri (sekitar 45° dari depan), bukan lurus ke hidung atau dari belakang.',
          '3. Jaga bahu rileks, tangan di bawah, dan jangan menatap tajam terus-menerus.',
          '4. Dekatkan punggung tangan perlahan agar kuda bisa mengendus dan mengenal aroma Anda.',
          '5. Sentuh bahu atau pangkal leher terlebih dahulu dengan usapan mantap dan lembut.',
        ],
      },
    ],
    checklist: [
      'Sapa kuda dengan suara lembut sebelum masuk jarak 2 meter.',
      'Mendekat dari sudut bahu kiri (bukan belakang ekor).',
      'Tunggu kuda mengendus tangan sebelum mengusap wajah.',
    ],
    interactiveWidget: 'APPROACH_DIAGRAM',
    practiceMode: {
      mode: 'BONDING',
      label: 'Praktik di Game Bonding',
      description: 'Latih langkah mendekati bahu kuda dengan tenang tanpa membuatnya terkejut.',
    },
    quiz: [
      {
        id: 'q-approach-1',
        question: 'Dari arah mana posisi paling aman untuk mendekati kuda?',
        options: [
          'Lurus tepat dari depan hidung sambil berlari kecil',
          'Dari belakang ekor agar kuda tidak melihat',
          'Sudut serong 45° menuju bahu kiri dengan suara tenang',
        ],
        correctIndex: 2,
        explanation:
          'Sudut bahu kiri berada tepat di zona penglihatan terbaik kuda dan merupakan sisi standar dalam pelatihan berkuda.',
      },
      {
        id: 'q-approach-2',
        question: 'Bagian tubuh mana yang sebaiknya Anda sentuh terlebih dahulu setelah kuda mengendus?',
        options: ['Ujung moncong dengan jari', 'Bahu atau sisi leher', 'Telinga dan ekor'],
        correctIndex: 1,
        explanation:
          'Menyentuh bahu atau leher terasa paling nyaman bagi kuda dibandingkan langsung memegang hidung atau telinga yang sensitif.',
      },
    ],
  },
  {
    id: 'bonding-kuda',
    number: '04',
    title: 'Bonding & Perawatan Dasar',
    subtitle: 'Mengusap wajah, menyikat bulu, dan memberi makan aman',
    level: 'Pemula',
    durationLabel: '5 menit',
    coverImage: ACADEMY_IMAGES.approachBonding,
    summary:
      'Kepercayaan dibangun lewat sentuhan yang tenang, perawatan rutin sebelum latihan, serta cara memberi camilan yang aman.',
    objectives: [
      'Mengetahui area usapan favorit kuda (bahu, leher, dahi).',
      'Memahami dasar menyikat (grooming) searah pertumbuhan bulu.',
      'Memberikan wortel atau apel dengan telapak tangan terbuka rata.',
    ],
    sections: [
      {
        title: 'Mengusap & Membangun Kepercayaan',
        body: 'Usapan yang lambat dan stabil menenangkan detak jantung kuda. Sebaliknya, tepukan cepat sering membuat kuda bingung atau kaget.',
        points: [
          'Usap perlahan area dahi, pipi samping, dan leher searah bulu.',
          'Hindari mencolek lubang hidung, mata, atau dalam telinga.',
          'Berhenti sejenak saat kuda menurunkan kepala atau mengembuskan napas panjang — itu tanda ia mulai rileks.',
        ],
      },
      {
        title: 'Cara Aman Memberi Makan Camilan',
        body: 'Bibir kuda sangat lembut tetapi giginya kuat. Selalu sajikan potongan wortel atau apel dengan benar:',
        points: [
          'Buka telapak tangan rata sepenuhnya seperti piring datar.',
          'Rapatkan semua jari dan sembunyikan ibu jari agar tidak ikut tergigit.',
          'Berikan secukupnya setelah tugas atau latihan kecil sebagai apresiasi positif.',
        ],
      },
    ],
    checklist: [
      'Usap bahu dan wajah perlahan searah bulu.',
      'Saat memberi wortel/apel, posisi telapak tangan terbuka rata.',
      'Periksa tubuh kuda dari debu atau kerikil kecil sebelum memasang pelana.',
    ],
    interactiveWidget: 'BONDING_GUIDE',
    practiceMode: {
      mode: 'BONDING',
      label: 'Mulai Simulasi Bonding Kuda',
      description: 'Praktikkan 4 tahap lengkap: mendekati, mengusap wajah, memberi makan, dan naik ke pelana.',
    },
    quiz: [
      {
        id: 'q-bond-1',
        question: 'Bagaimana posisi tangan yang benar saat memberi makan wortel ke kuda?',
        options: [
          'Menjepit ujung wortel dengan dua jari',
          'Telapak tangan rata terbuka dengan jari dirapatkan',
          'Menggenggam wortel di dalam kepalan tangan',
        ],
        correctIndex: 1,
        explanation:
          'Telapak tangan datar memastikan bibir kuda bisa mengambil camilan dengan lembut tanpa risiko menggigit jari Anda.',
      },
      {
        id: 'q-bond-2',
        question: 'Tanda bahwa kuda mulai merasa rileks saat diajak bonding adalah...',
        options: [
          'Mengembuskan napas tenang dan sedikit menurunkan kepala',
          'Menghentakkan kaki keras berulang-ulang',
          'Menjauh sambil menegakkan kepala setinggi mungkin',
        ],
        correctIndex: 0,
        explanation:
          'Kepala sedikit turun, bibir rileks, dan embusan napas lembut menandakan rasa percaya dan nyaman.',
      },
    ],
  },
  {
    id: 'naik-pelana',
    number: '05',
    title: 'Naik ke Pelana & Postur Duduk',
    subtitle: 'Langkah naik dari sisi kiri dan garis keseimbangan bahu–pinggul–tumit',
    level: 'Dasar',
    durationLabel: '5 menit',
    coverImage: ACADEMY_IMAGES.balancedSeat,
    summary:
      'Cara naik yang lembut menjaga punggung kuda tetap sehat, sementara postur duduk yang lurus membuat Anda menyatu dengan gerak kuda.',
    objectives: [
      'Menggunakan mounting block saat naik ke pelana.',
      'Memahami garis keseimbangan vertikal: telinga–bahu–pinggul–tumit.',
      'Menjaga tangan tetap rileks dan pandangan lurus ke depan.',
    ],
    sections: [
      {
        title: 'Cara Naik ke Pelana dengan Lembut',
        body: 'Selalu naik dari sisi kiri kuda menggunakan balok pijakan (mounting block) agar punggung kuda tidak tertarik berat ke satu sisi.',
        points: [
          'Pastikan kuda berdiri tenang dan tali kekang kiri sedikit lebih pendek agar kuda tidak melangkah maju.',
          'Masukkan kaki kiri ke sanggurdi, pegang leher/pommel pelana (jangan menarik cantle belakang).',
          'Ayunkan kaki kanan dengan ringan melewati punggung kuda dan duduk pelan di tengah pelana.',
        ],
      },
      {
        title: 'Postur Duduk Dasar (Balanced Seat)',
        body: 'Keseimbangan yang baik membuat kuda lebih mudah memahami sinyal Anda:',
        points: [
          'Tarik garis bayangan lurus dari telinga, bahu, pinggul, hingga tumit.',
          'Tekan tumit sedikit ke bawah sebagai peredam guncangan alami.',
          'Arahkan pandangan jauh ke lintasan di depan, jangan terus menunduk ke leher kuda.',
        ],
      },
    ],
    checklist: [
      'Cek ulang girth sebelum menginjak sanggurdi.',
      'Duduk lembut tanpa menjatuhkan badan keras ke punggung kuda.',
      'Pastikan bahu, pinggul, dan tumit berada dalam satu garis tegak.',
    ],
    interactiveWidget: 'POSTURE_DIAGRAM',
    practiceMode: {
      mode: 'SIDE',
      label: 'Latih Postur di Lompat & Tempo',
      description: 'Rasakan perbedaan posisi duduk seimbang, tegak tahan kekang, dan condong ke depan (two-point).',
    },
    quiz: [
      {
        id: 'q-mount-1',
        question: 'Mengapa sangat disarankan memakai mounting block saat naik ke pelana?',
        options: [
          'Agar lebih cepat naik saat kuda berlari',
          'Mengurangi tarikan beban ke samping pada punggung kuda',
          'Karena sanggurdi tidak bisa dipakai sama sekali',
        ],
        correctIndex: 1,
        explanation:
          'Mounting block menjaga kesehatan tulang punggung dan bahu kuda serta mencegah pelana mudah berputar miring.',
      },
      {
        id: 'q-mount-2',
        question: 'Susunan garis lurus keseimbangan penunggang dari atas ke bawah adalah...',
        options: [
          'Telinga – bahu – pinggul – tumit',
          'Dagu – siku – lutut – ujung jari kaki',
          'Leher – dada – lutut – belakang sanggurdi',
        ],
        correctIndex: 0,
        explanation:
          'Garis vertikal telinga–bahu–pinggul–tumit menjaga pusat gravitasi tetap di tengah punggung kuda.',
      },
    ],
  },
  {
    id: 'irama-belok',
    number: '06',
    title: 'Irama Langkah & Teknik Belok',
    subtitle: 'Membedakan Walk, Trot, Canter, Gallop serta kendali kekang halus',
    level: 'Menengah',
    durationLabel: '6 menit',
    coverImage: ACADEMY_IMAGES.ridingGait,
    summary:
      'Setiap gaya langkah kuda memiliki jumlah ketukan kaki dan ayunan punggung berbeda. Coba visualisasi interaktif di bawah lalu praktikkan langsung di arena.',
    objectives: [
      'Membedakan ketukan kaki Walk (4), Trot (2), Canter (3), dan Gallop (4).',
      'Menyesuaikan posisi duduk penunggang pada tiap tempo.',
      'Mengarahkan belok kiri/kanan dengan tarikan kekang bertahap dan lembut.',
    ],
    sections: [
      {
        title: 'Empat Gaya Langkah Dasar Kuda',
        body: 'Gunakan tombol pada simulator visual di bawah untuk mengamati pola kaki dan suara ketukan masing-masing tempo:',
        points: [
          'Walk (4 ketukan): langkah santai tanpa fase melayang, pinggul bergoyang kiri-kanan lembut.',
          'Trot (2 ketukan diagonal): kaki depan-kanan & belakang-kiri bergerak bersamaan; penunggang naik-turun mengikuti irama (posting trot).',
          'Canter (3 ketukan): gerakan mengayun seperti kuda goyang dengan satu fase melayang singkat.',
          'Gallop (4 ketukan cepat): tubuh memanjang penuh lalu terlipat rapat di udara, penunggang condong rendah (two-point).',
        ],
      },
      {
        title: 'Teknik Belok Halus (Direct Rein)',
        body: 'Saat ingin berbelok, lihat lebih dulu ke arah tujuan. Beri sentuhan ringan pada tali kekang sisi tujuan, jaga bahu tetap tenang, dan lepaskan tekanan begitu kuda mulai mengikuti lintasan.',
      },
    ],
    checklist: [
      'Ubah tempo bertahap satu tingkat demi satu tingkat (Walk → Trot → Canter).',
      'Hindari menarik tali kekang secara mendadak dan terlalu tajam.',
      'Condongkan badan sedikit ke depan (two-point) saat mendekati lompatan.',
    ],
    interactiveWidget: 'GAIT_VISUALIZER',
    practiceMode: {
      mode: 'DRONE',
      label: 'Latih Belok di Drone View',
      description: 'Uji kemudi belok halus kiri-kanan melewati gerbang slalom dengan tombol atau sensor miring HP.',
    },
    quiz: [
      {
        id: 'q-gait-1',
        question: 'Berapa jumlah ketukan kaki pada gaya langkah Trot?',
        options: ['2 ketukan diagonal', '3 ketukan mengayun', '5 ketukan cepat'],
        correctIndex: 0,
        explanation:
          'Pada Trot, pasangan kaki diagonal (depan-kanan bersama belakang-kiri, lalu sebaliknya) menapak bersamaan sehingga terdengar 2 ketukan.',
      },
      {
        id: 'q-gait-2',
        question: 'Gaya langkah mana yang memiliki irama khas 3 ketukan seperti ayunan kuda goyang?',
        options: ['Walk', 'Trot', 'Canter'],
        correctIndex: 2,
        explanation:
          'Canter memiliki urutan kaki belakang luar → pasangan diagonal → kaki depan dalam sehingga berirama 3 ketukan.',
      },
      {
        id: 'q-gait-3',
        question: 'Saat berbelok dengan tali kekang, tindakan terbaik adalah...',
        options: [
          'Menarik sekuat tenaga ke samping hingga leher kuda tertekuk tajam',
          'Melihat ke arah tujuan lalu memberi tarikan ringan dan bertahap',
          'Menutup mata dan melepaskan semua tali kekang',
        ],
        correctIndex: 1,
        explanation:
          'Arah pandangan memindahkan keseimbangan tubuh penunggang secara alami, sementara sentuhan kekang ringan memberi arahan yang jelas bagi kuda.',
      },
    ],
  },
];
