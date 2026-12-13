import { SpatialZone, ParcelInfo, GisLayer } from '../types/spatial';

export const SPATIAL_ZONES: SpatialZone[] = [
  {
    id: 'zona-konservasi-lindung',
    code: 'SP',
    name: 'Kawasan Konservasi Pesisir, Mangrove & Resapan Air',
    category: 'lindung',
    categoryLabel: 'Kawasan Lindung Geologi & Pesisir',
    description: 'Kawasan Suaka Pesisir (±827 Ha), Ekosistem Mangrove (±92 Ha), dan kawasan imbuhan air tanah karst Menoreh yang dilindungi berdasarkan Perda Kab. Purworejo No. 10 Tahun 2021.',
    allowedUses: ['Perlindungan Ekosistem Mangrove & Suaka Pesisir', 'Penghijauan Zona Imbuhan Air Tanah', 'Penelitian & Pendidikan Konservasi', 'Mitigasi Bencana Gelombang & Abrasi'],
    conditionalUses: ['Ekowisata Alam Terbatas Tanpa Bangunan Permanen', 'Pos Pantau Hidrometeorologi & Keselamatan Pelayaran'],
    prohibitedUses: ['Alih Fungsi Lahan Lindung Menjadi Permukiman', 'Penambangan di Kawasan Karst & Resapan Air', 'Pengeboran Air Tanah Radius < 200m dari Mata Air', 'Pembuangan Limbah ke Badan Air & Pesisir'],
    kdbMax: 0,
    klbMax: 0,
    kdhMin: 100,
    gsbMin: 100,
    maxHeight: 0,
    color: 'from-emerald-700/20 to-teal-800/10',
    accentHex: '#15803D',
    imageUrl: '/src/assets/images/zona_konservasi_pesisir_1796484546240.jpg',
    subZones: [
      { code: 'SP-KONS', name: 'Suaka Pesisir & Mangrove (Grabag–Ngombol–Purwodadi)', specificRules: 'Sempadan pantai minimal 100 meter dari titik pasang tertinggi.' },
      { code: 'LGE-4', name: 'Kawasan Imbuhan Air Tanah & Mata Air (59 Titik)', specificRules: 'Radius 200 meter sekitar mata air dilarang pengeboran dan kegiatan yang mengurangi debit air.' }
    ]
  },
  {
    id: 'zona-kp2b-purworejo',
    code: 'P-1',
    name: 'Kawasan Tanaman Pangan & KP2B (29.273 Ha)',
    category: 'industri',
    categoryLabel: 'Pertanian Pangan Berkelanjutan',
    description: 'Kawasan Tanaman Pangan seluas ±29.785 Ha termasuk Lahan Pertanian Pangan Berkelanjutan (KP2B) ±29.273 Ha yang tersebar di seluruh 16 kecamatan Kabupaten Purworejo.',
    allowedUses: ['Budidaya Tanaman Padi Sawah & Palawija', 'Jaringan Irigasi Teknis & Jalan Usaha Tani', 'Lumbung Pangan & Pengeringan Gabah Petani', 'Infrastruktur Pertanian Pendukung Ketahanan Pangan'],
    conditionalUses: ['Pembangunan di Luar Lahan KP2B (KDB Maks 40%, KLB Maks 0,6, KDH Min 60%)', 'Pengalihan Terbatas Khusus Kepentingan Umum dengan Lahan Pengganti'],
    prohibitedUses: ['Alih Fungsi Lahan KP2B Menjadi Perumahan Klaster', 'Pendirian Pabrik Industri di Lahan Sawah Irigasi', 'Pengurukan Lahan Irigasi Teknis Tanpa Izin'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10,
    maxHeight: 2,
    color: 'from-amber-600/20 to-yellow-600/10',
    accentHex: '#65A30D',
    imageUrl: '/src/assets/images/zona_kp2b_sawah_1796484546468.jpg',
    subZones: [
      { code: 'KP2B', name: 'Lahan Pertanian Pangan Berkelanjutan (16 Kecamatan)', specificRules: 'Dipertahankan abadi untuk ketahanan pangan Kabupaten Purworejo.' },
      { code: 'TP-NON', name: 'Tanaman Pangan Non-KP2B', specificRules: 'Ketentuan intensitas KDB maks 40%, KLB maks 0,6, KDH min 60%.' }
    ]
  },
  {
    id: 'zona-permukiman-purworejo',
    code: 'PK',
    name: 'Kawasan Permukiman Perkotaan & Perdesaan',
    category: 'hunian',
    categoryLabel: 'Pusat Hunian & PKL',
    description: 'Kawasan Permukiman Perkotaan (±9.654 Ha) di PKL Purworejo–Kutoarjo serta Permukiman Perdesaan (±18.863 Ha) di 16 kecamatan dengan infrastruktur sarana prasarana lengkap.',
    allowedUses: ['Rumah Tinggal Tunggal, Deret & Perumahan Terencana', 'Fasilitas Pemerintahan, Pendidikan & Kesehatan', 'Perdagangan, Jasa & RTH Lingkungan', 'Prasarana Utilitas & Transportasi Perkotaan'],
    conditionalUses: ['Kegiatan Komersial Menengah dengan Amdalalin', 'Gudang Non-B3 Skala Lingkungan (Dengan Persyaratan KKOP di Bagelen/Purwodadi)'],
    prohibitedUses: ['Industri Berat Polutif di Tengah Permukiman', 'Tempat Pembuangan Limbah B3 Tanpa Izin', 'Bangunan Melanggar Batas Ketinggian KKOP Bandara YIA'],
    kdbMax: 70,
    klbMax: 4.5,
    kdhMin: 30,
    gsbMin: 8,
    maxHeight: 4,
    color: 'from-purple-700/20 to-emerald-600/10',
    accentHex: '#7E22CE',
    imageUrl: '/src/assets/images/zona_permukiman_purworejo_1796484546601.jpg',
    subZones: [
      { code: 'PK', name: 'Permukiman Perkotaan (9.654 Ha)', specificRules: 'KDB maks 70%, KLB maks 4,5, KDH min 30% (Purworejo, Kutoarjo, Banyuurip, Bayan, Gebang, Loano).' },
      { code: 'PD', name: 'Permukiman Perdesaan (18.863 Ha)', specificRules: 'KDB maks 65%, KLB maks 2,5, KDH min 35% di seluruh wilayah perdesaan.' }
    ]
  },
  {
    id: 'zona-pariwisata-bob',
    code: 'W',
    name: 'Kawasan Pariwisata & KSK Borobudur–Pesisir',
    category: 'komersial',
    categoryLabel: 'Pariwisata Alam, Budaya & Buatan',
    description: 'Kawasan Pariwisata (±343 Ha) meliputi KSK Badan Otorita Borobudur (Kaligesing, Loano, Bener), 40 desa wisata, wisata pantai Jatimalang–Ketawang, serta wisata sejarah Cagar Budaya.',
    allowedUses: ['Pengembangan Daya Tarik Wisata Alam, Budaya & Religi', 'Akomodasi Hotel, Homestay & Desa Wisata', 'Pusat Kuliner & Ekonomi Kreatif UMKM Lokal', 'Ruang Terbuka Hijau & Jalur Interpretasi Wisata'],
    conditionalUses: ['Resor Dataran Tinggi (KDB Maks 20%, KLB 0,2, KDH 80%)', 'Wisata Alam Pantai (KDB Maks 30%, KLB 1, KDH 70%)'],
    prohibitedUses: ['Konstruksi Masif di Lereng Curam Rawan Longsor', 'Bangunan yang Merusak Situs Cagar Budaya & Kawasan Karst', 'Pelanggaran Sempadan Pantai 100 Meter'],
    kdbMax: 40,
    klbMax: 1.0,
    kdhMin: 60,
    gsbMin: 15,
    maxHeight: 3,
    color: 'from-fuchsia-700/20 to-purple-700/10',
    accentHex: '#A21CAF',
    imageUrl: '/src/assets/images/zona_pariwisata_menoreh_1796484547550.jpg',
    subZones: [
      { code: 'W-ALAM', name: 'Pariwisata Alam Dataran Tinggi (Kaligesing–Bener–Loano)', specificRules: 'KDB maks 20%, KLB maks 0,2, KDH min 80% menjaga daya dukung lereng.' },
      { code: 'W-BUAT', name: 'Pariwisata Budaya/Buatan Dataran Rendah', specificRules: 'KDB maks 70%, KLB maks 2,5, KDH min 30% dengan standar arsitektur lokal.' }
    ]
  },
  {
    id: 'zona-kpi-purworejo',
    code: 'KPI',
    name: 'Kawasan Peruntukan Industri (1.250 Ha)',
    category: 'industri',
    categoryLabel: 'Industri & Penyangga Border City YIA',
    description: 'Alokasi Kawasan Peruntukan Industri (KPI) seluas ±1.250 Ha di Grabag (498 Ha), Ngombol (294 Ha), Bayan (150 Ha), Purwodadi (130 Ha), Gebang (66 Ha), Bener (62 Ha), Kemiri (42 Ha), dan Loano (7 Ha).',
    allowedUses: ['Industri Pengolahan Hasil Agro, Perikanan & Manufaktur', 'Pergudangan, Logistik & Terminal Barang Penyangga YIA', 'Instalasi Pengolahan Air Limbah (IPAL) Terpadu', 'Jalan Akses Industri & Area Penyangga Hijau'],
    conditionalUses: ['Fasilitas Komersial Pendukung Kawasan Industri', 'Pembangkit Energi Mandiri Ramah Lingkungan'],
    prohibitedUses: ['Pembuangan Limbah B3 Tanpa Pengolahan IPAL Terstandar', 'Industri yang Mencemari Sumber Air Baku & KP2B Sekitar', 'Pelanggaran Batas Ketinggian KKOP Bandara YIA'],
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 15,
    maxHeight: 4,
    color: 'from-purple-900/20 to-slate-800/10',
    accentHex: '#581C87',
    imageUrl: '/src/assets/images/zona_industri_yia_1796484547097.jpg',
    subZones: [
      { code: 'KPI-SEL', name: 'KSK Industri Purwodadi–Ngombol–Grabag', specificRules: 'KDB maks 70%, KLB maks 2,5, KDH min 30% wajib IPAL terpadu.' },
      { code: 'KPI-UT', name: 'Sentra Industri Bayan–Gebang–Bener–Kemiri', specificRules: 'Mendukung hilirisasi komoditas unggulan perkebunan & pertanian.' }
    ]
  }
];

export const SAMPLE_PARCELS: ParcelInfo[] = [
  {
    id: 'pwr-001',
    parcelNo: 'P-001/PURWOREJO/RTRW-PWR',
    nib: '11.06.06.01.00142',
    address: 'Jl. Proklamasi No. 2, Kompleks Alun-Alun',
    subdistrict: 'Purworejo',
    district: 'Purworejo',
    coordinates: [-7.7105, 110.0080],
    areaM2: 3200,
    currentZoneCode: 'PK',
    zoneName: 'Kawasan Permukiman Perkotaan (PKL Purworejo)',
    statusKesesuaian: 'Sesuai',
    kdbMax: 70,
    klbMax: 4.5,
    kdhMin: 30,
    gsbMin: 8,
    ownerType: 'Pemerintah'
  },
  {
    id: 'pwr-002',
    parcelNo: 'P-042/BANYUURIP/KP2B-PWR',
    nib: '11.06.07.04.00518',
    address: 'Hamparan Sawah Irigasi Teknis Banyuurip',
    subdistrict: 'Banyuurip',
    district: 'Banyuurip',
    coordinates: [-7.7470, 109.9780],
    areaM2: 8500,
    currentZoneCode: 'P-1',
    zoneName: 'Kawasan Tanaman Pangan & KP2B',
    statusKesesuaian: 'Sesuai',
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10,
    ownerType: 'Perorangan'
  },
  {
    id: 'pwr-003',
    parcelNo: 'P-118/GRABAG/KPI-PWR',
    nib: '11.06.01.02.00891',
    address: 'Koridor KSK Industri Selatan, Grabag',
    subdistrict: 'Kertojayan',
    district: 'Grabag',
    coordinates: [-7.8017, 109.9036],
    areaM2: 12000,
    currentZoneCode: 'KPI',
    zoneName: 'Kawasan Peruntukan Industri (KPI)',
    statusKesesuaian: 'Sesuai',
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 15,
    ownerType: 'Badan Usaha'
  },
  {
    id: 'pwr-004',
    parcelNo: 'P-089/BENER/WADUK-PWR',
    nib: '11.06.16.03.00024',
    address: 'Sabuk Sempadan PSN Bendungan Bener',
    subdistrict: 'Guntur',
    district: 'Bener',
    coordinates: [-7.6120, 110.0720],
    areaM2: 4500,
    currentZoneCode: 'DW',
    zoneName: 'Kawasan Sekitar Bendungan / Waduk Bener',
    statusKesesuaian: 'Bersyarat',
    kdbMax: 10,
    klbMax: 0.1,
    kdhMin: 90,
    gsbMin: 50,
    ownerType: 'Pemerintah'
  },
  {
    id: 'pwr-005',
    parcelNo: 'P-302/NGOMBOL/PESISIR-PWR',
    nib: '11.06.02.01.00009',
    address: 'Sabuk Suaka Pesisir & Ekosistem Mangrove',
    subdistrict: 'Pagak',
    district: 'Ngombol',
    coordinates: [-7.8260, 109.9610],
    areaM2: 18000,
    currentZoneCode: 'SP',
    zoneName: 'Kawasan Konservasi Suaka Pesisir & Sempadan Pantai',
    statusKesesuaian: 'Tidak Sesuai',
    kdbMax: 0,
    klbMax: 0,
    kdhMin: 100,
    gsbMin: 100,
    ownerType: 'Pemerintah'
  }
];

export const GIS_LAYERS: GisLayer[] = [
  {
    id: 'layer-pola-ruang',
    name: 'Peta Pola Ruang RTRW Kab. Purworejo',
    description: 'Distribusi kawasan lindung dan kawasan budi daya resmi Perda Kab. Purworejo No. 10 Tahun 2021.',
    type: 'vector',
    active: true,
    opacity: 0.9,
    featuresCount: 16
  },
  {
    id: 'layer-kp2b',
    name: 'Peta Kawasan Pertanian Pangan Berkelanjutan (KP2B)',
    description: 'Lahan sawah produktif seluas 29.273 Ha yang dilindungi di 16 kecamatan Kabupaten Purworejo.',
    type: 'vector',
    active: true,
    opacity: 0.85,
    featuresCount: 494
  },
  {
    id: 'layer-ketentuan-khusus',
    name: 'Ketentuan Khusus (KKOP YIA, Rawan Bencana & Karst)',
    description: 'Zona Keselamatan Operasi Penerbangan YIA di Bagelen–Purwodadi, rawan bencana, dan imbuhan air tanah.',
    type: 'hazard',
    active: false,
    opacity: 0.75,
    featuresCount: 59
  },
  {
    id: 'layer-mask-purworejo',
    name: 'Masking Delimitasi Wilayah Kab. Purworejo',
    description: 'Batas cakupan spasial resmi Kabupaten Purworejo (EPSG:4326 / WGS84).',
    type: 'vector',
    active: true,
    opacity: 1.0,
    featuresCount: 1
  }
];

export const STANDARD_ACTIVITIES = [
  { id: 'act-1', name: 'Rumah Tinggal / Permukiman Perkotaan', category: 'hunian', zoneMatch: 'PK' },
  { id: 'act-2', name: 'Budidaya Tanaman Padi Sawah & Irigasi KP2B', category: 'industri', zoneMatch: 'P-1' },
  { id: 'act-3', name: 'Industri Pengolahan / Pergudangan Penyangga YIA', category: 'industri', zoneMatch: 'KPI' },
  { id: 'act-4', name: 'Akomodasi Pariwisata Alam & Desa Wisata BOB', category: 'komersial', zoneMatch: 'W' },
  { id: 'act-5', name: 'Konservasi Ekosistem Mangrove & Suaka Pesisir', category: 'lindung', zoneMatch: 'SP' },
  { id: 'act-6', name: 'Perdagangan, Jasa & Fasilitas Umum PKL', category: 'hunian', zoneMatch: 'PK' }
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Identifikasi Titik Koordinat Kaveling',
    subtitle: 'Overlay dengan Peta RTRW Purworejo',
    duration: 'Seketika',
    legalBasis: 'Perda Kab. Purworejo No. 10 Tahun 2021',
    desc: 'Pemohon memasukkan koordinat geografis atau memilih lokasi di 16 kecamatan Kabupaten Purworejo untuk dipetakan secara digital.',
    milestones: ['Ekstraksi koordinat batas bidang WGS84', 'Pengecekan batas kecamatan & desa/kelurahan', 'Identifikasi fungsi kawasan pola ruang RTRW']
  },
  {
    step: '02',
    title: 'Validasi KP2B, Lindung & KKOP YIA',
    subtitle: 'Audit Ketentuan Khusus Tata Ruang',
    duration: '< 5 Menit',
    legalBasis: 'Pasal 49 Perda No. 10/2021 & PP No. 21/2021',
    desc: 'Sistem mengecek kesesuaian kaveling terhadap lahan pangan KP2B (29.273 Ha), sempadan pantai/sungai/mata air, kawasan rawan bencana, dan batas KKOP Bandara YIA.',
    milestones: ['Cek proteksi sawah KP2B Purworejo', 'Audit radius sempadan mata air (200m) & sungai', 'Verifikasi ketahanan lingkungan & KKOP']
  },
  {
    step: '03',
    title: 'Rekomendasi Kesesuaian Tata Ruang',
    subtitle: 'Dasar Penerbitan KKPR & PBG',
    duration: 'Instan',
    legalBasis: 'RTRW Kab. Purworejo 2021–2041',
    desc: 'Penerbitan lembar informasi tata ruang dan rekomendasi intensitas bangunan (KDB, KLB, KDH) sebagai acuan perizinan berusaha OSS-RBA dan PBG.',
    milestones: ['Penerbitan telaah spasial digital', 'Rekomendasi intensitas kaveling (KDB/KLB/KDH)', 'Panduan ketentuan umum peraturan zonasi']
  }
];

export const FAQ_ITEMS = [
  {
    question: 'Apa dasar hukum utama penataan ruang Kabupaten Purworejo pada sistem ini?',
    answer: 'Seluruh aturan zonasi, pola ruang, dan intensitas bangunan pada sistem ini mengacu pada Peraturan Daerah (Perda) Kabupaten Purworejo Nomor 10 Tahun 2021 tentang Rencana Tata Ruang Wilayah (RTRW) Kabupaten Purworejo Tahun 2021–2041 yang mencakup 16 kecamatan (469 desa dan 25 kelurahan).'
  },
  {
    question: 'Apakah lahan sawah KP2B di Purworejo boleh dialihfungsikan untuk perumahan atau industri?',
    answer: 'Tidak diperbolehkan. Kawasan Pertanian Pangan Berkelanjutan (KP2B) seluas ±29.273 Ha yang tersebar di 16 kecamatan dilindungi ketat untuk menjaga ketahanan pangan daerah. Pembangunan di kawasan tanaman pangan hanya dapat dipertimbangkan di luar lahan KP2B sesuai KDB maks 40%, KLB maks 0,6, dan KDH min 60%.'
  },
  {
    question: 'Bagaimana ketentuan bangunan di wilayah timur Purworejo yang berbatasan dengan Bandara YIA?',
    answer: 'Wilayah Kecamatan Purwodadi dan Bagelen masuk dalam Kawasan Strategis Kabupaten (KSK) Border City YIA sekaligus memiliki ketentuan khusus Kawasan Keselamatan Operasi Penerbangan (KKOP) sesuai Kepmenhub KP 1994/2018 yang membatasi ketinggian bangunan serta mengatur sempadan pantai minimal 100 meter di zona suaka pesisir.'
  },
  {
    question: 'Bagaimana cara mengecek status pola ruang dan aturan intensitas (KDB/KLB/KDH) di Purworejo?',
    answer: 'Gunakan fitur Cek ITR (WebGIS) atau Kalkulator KKPR pada platform ini untuk memilih kecamatan/titik koordinat, memantau informasi ketentuan pemanfaatan ruang (Diperbolehkan, Bersyarat, Dilarang), serta menghitung kecocokan luas tapak bangunan sesuai Perda No. 10 Tahun 2021.'
  }
];
