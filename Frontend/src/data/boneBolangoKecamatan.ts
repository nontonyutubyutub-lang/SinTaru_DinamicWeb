export interface KecamatanBoneBolango {
  id: string;
  name: string;
  center: [number, number]; // [lat, lng]
  zoom: number;
  areaKm2: number;
  desaCount: number;
  dominantZone: string;
  zoneCode: string;
  category: 'Pemerintahan' | 'Pertanian' | 'Konservasi' | 'Pesisir/Bahari' | 'Pengembangan';
  summary: string;
  landmarks: string[];
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  gsbMin: number;
}

// Data 16 Kecamatan Kabupaten Purworejo sesuai Perda Kabupaten Purworejo Nomor 10 Tahun 2021 (RTRW 2021–2041)
export const KECAMATAN_BONE_BOLANGO: KecamatanBoneBolango[] = [
  {
    id: 'purworejo',
    name: 'Kecamatan Purworejo',
    center: [-7.7105, 110.0080],
    zoom: 14,
    areaKm2: 52.72,
    desaCount: 25,
    dominantZone: 'Pusat Kegiatan Lokal (PKL) & Permukiman Perkotaan',
    zoneCode: 'PK',
    category: 'Pemerintahan',
    summary: 'Ibukota Kabupaten Purworejo dan simpul utama Pusat Kegiatan Lokal (PKL). Menampung pusat pemerintahan, cagar budaya bersejarah, perdagangan jasa, serta permukiman perkotaan.',
    landmarks: ['Alun-Alun Purworejo', 'Kantor Bupati Purworejo', 'Pendopo Agung', 'RSUD Dr. Tjitrowardojo'],
    kdbMax: 70,
    klbMax: 4.5,
    kdhMin: 30,
    gsbMin: 8
  },
  {
    id: 'kutoarjo',
    name: 'Kecamatan Kutoarjo',
    center: [-7.7170, 109.9120],
    zoom: 14,
    areaKm2: 37.59,
    desaCount: 27,
    dominantZone: 'Pusat Kegiatan Lokal (PKL) Perkotaan Kutoarjo',
    zoneCode: 'PK',
    category: 'Pemerintahan',
    summary: 'Pusat pertumbuhan ekonomi barat Kabupaten Purworejo (PKL Perkotaan Kutoarjo) dengan simpul transportasi kereta api regional, terminal penumpang, dan kawasan komersial.',
    landmarks: ['Stasiun Kereta Api Kutoarjo', 'Alun-Alun Kutoarjo', 'Terminal Tipe A/B Kutoarjo'],
    kdbMax: 70,
    klbMax: 4.5,
    kdhMin: 30,
    gsbMin: 8
  },
  {
    id: 'banyuurip',
    name: 'Kecamatan Banyuurip',
    center: [-7.7470, 109.9780],
    zoom: 13,
    areaKm2: 45.08,
    desaCount: 27,
    dominantZone: 'Penyangga PKL Purworejo & Tanaman Pangan (KP2B)',
    zoneCode: 'P-1',
    category: 'Pertanian',
    summary: 'Kawasan penyangga selatan Perkotaan Purworejo dan Pusat Pelayanan Lingkungan (PPL). Didominasi lahan sawah irigasi teknis KP2B serta permukiman terencana.',
    landmarks: ['Sentra Padi Irigasi Banyuurip', 'Kawasan Olahraga & Pendidikan Banyuurip'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'bayan',
    name: 'Kecamatan Bayan',
    center: [-7.7215, 109.9560],
    zoom: 14,
    areaKm2: 43.21,
    desaCount: 26,
    dominantZone: 'Koridor PKL Purworejo–Kutoarjo, KPI & KP2B',
    zoneCode: 'PK',
    category: 'Pengembangan',
    summary: 'Koridor penghubung strategis Perkotaan Purworejo dan Kutoarjo. Memiliki alokasi Kawasan Peruntukan Industri (150 Ha), sawah pangan berkelanjutan, dan jasa perdagangan.',
    landmarks: ['Koridor Jalan Nasional Purworejo–Kutoarjo', 'Kawasan Industri Bayan'],
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 10
  },
  {
    id: 'grabag',
    name: 'Kecamatan Grabag',
    center: [-7.8017, 109.9036],
    zoom: 13,
    areaKm2: 64.92,
    desaCount: 32,
    dominantZone: 'PPK Grabag, Industri (KPI 498 Ha) & Suaka Pesisir',
    zoneCode: 'KPI',
    category: 'Pesisir/Bahari',
    summary: 'Pusat Pelayanan Kawasan (PPK) pesisir selatan barat dengan alokasi Kawasan Peruntukan Industri terbesar (498 Ha), Pelabuhan Perikanan Kertojayan, dan Suaka Pesisir.',
    landmarks: ['PPI Kertojayan Grabag', 'Pantai Ketawang', 'KSK Industri Grabag–Ngombol–Purwodadi'],
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 15
  },
  {
    id: 'ngombol',
    name: 'Kecamatan Ngombol',
    center: [-7.8260, 109.9610],
    zoom: 13,
    areaKm2: 55.27,
    desaCount: 57,
    dominantZone: 'PPL Ngombol, Suaka Pesisir, Mangrove & KPI (294 Ha)',
    zoneCode: 'P-1',
    category: 'Pesisir/Bahari',
    summary: 'Wilayah pesisir selatan tengah dengan ekosistem mangrove, kawasan suaka pesisir, TPI Keburuhan & Pagak, KPI seluas 294 Ha, serta hamparan tanaman pangan KP2B.',
    landmarks: ['Pantai Keburuhan', 'TPI Pagak', 'Kawasan Konservasi Mangrove Ngombol'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 35
  },
  {
    id: 'purwodadi',
    name: 'Kecamatan Purwodadi',
    center: [-7.8105, 110.0110],
    zoom: 13,
    areaKm2: 53.08,
    desaCount: 40,
    dominantZone: 'PPK Purwodadi, KSK Border City YIA & KPI (130 Ha)',
    zoneCode: 'PK',
    category: 'Pengembangan',
    summary: 'Pusat Pelayanan Kawasan (PPK) sekaligus kawasan strategis Border City Bandara YIA. Memadukan kawasan industri (130 Ha), wisata pantai Jatimalang, dan lahan KP2B.',
    landmarks: ['Pantai Dewaruci Jatimalang', 'TPI Jatikontal', 'Koridor Border City Bandara YIA'],
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 15
  },
  {
    id: 'bagelen',
    name: 'Kecamatan Bagelen',
    center: [-7.7980, 110.0560],
    zoom: 13,
    areaKm2: 63.76,
    desaCount: 17,
    dominantZone: 'KSK Border City YIA, KKOP & WIUP Pertambangan Batuan',
    zoneCode: 'PD',
    category: 'Pengembangan',
    summary: 'Gerbang timur Kabupaten Purworejo berbatasan dengan Kulon Progo (DIY). Termasuk kawasan strategis Border City YIA dengan pengendalian KKOP dan WIUP pertambangan batuan 96 Ha.',
    landmarks: ['Gerbang Batas Purworejo–DIY', 'Zona KKOP Bandara YIA', 'Situs Sejarah Bagelen'],
    kdbMax: 65,
    klbMax: 2.5,
    kdhMin: 35,
    gsbMin: 10
  },
  {
    id: 'kaligesing',
    name: 'Kecamatan Kaligesing',
    center: [-7.7370, 110.0920],
    zoom: 13,
    areaKm2: 74.73,
    desaCount: 21,
    dominantZone: 'KSK Pariwisata BOB, Imbuhan Air Tanah & Perkebunan',
    zoneCode: 'LGE-4',
    category: 'Konservasi',
    summary: 'Kawasan Perbukitan Menoreh dengan fungsi lindung imbuhan air tanah karst, kawasan strategis pariwisata Badan Otorita Borobudur (BOB), sentra kambing Kaligesing, dan perkebunan.',
    landmarks: ['Goa Seplawan', 'Hutan Pinus Kalilo', 'Sentra Kambing PE Kaligesing'],
    kdbMax: 20,
    klbMax: 0.2,
    kdhMin: 80,
    gsbMin: 15
  },
  {
    id: 'butuh',
    name: 'Kecamatan Butuh',
    center: [-7.7340, 109.8580],
    zoom: 13,
    areaKm2: 46.08,
    desaCount: 41,
    dominantZone: 'PPL Butuh & Kawasan Tanaman Pangan (KP2B)',
    zoneCode: 'P-1',
    category: 'Pertanian',
    summary: 'Gerbang barat Kabupaten Purworejo berbatasan dengan Kabupaten Kebumen. Lumbung pangan utama dengan sawah beririgasi teknis yang dilindungi dalam KP2B.',
    landmarks: ['Stasiun Butuh', 'Hamparan Sawah Irigasi Butuh', 'Pasar Butuh'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'pituruh',
    name: 'Kecamatan Pituruh',
    center: [-7.6730, 109.8510],
    zoom: 13,
    areaKm2: 77.42,
    desaCount: 49,
    dominantZone: 'PPK Kemiri–Pituruh, PPL Brengkol & Tanaman Pangan',
    zoneCode: 'P-1',
    category: 'Pertanian',
    summary: 'Melayani kawasan barat laut Purworejo melalui PPK Kemiri–Pituruh dan PPL Brengkol. Memadukan lahan pangan produktif KP2B di dataran selatan dan perkebunan di utara.',
    landmarks: ['Bendung irigasi Pituruh', 'Pasar Pituruh', 'Sentra Agro Brengkol'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'kemiri',
    name: 'Kecamatan Kemiri',
    center: [-7.6520, 109.8980],
    zoom: 13,
    areaKm2: 92.05,
    desaCount: 40,
    dominantZone: 'PPK Kemiri–Pituruh, Perkebunan & KPI (42 Ha)',
    zoneCode: 'P-3',
    category: 'Pertanian',
    summary: 'Pusat Pelayanan Kawasan (PPK) utara-barat dengan potensi perkebunan rakyat, hortikultura, hutan produksi, serta alokasi Kawasan Peruntukan Industri seluas 42 Ha.',
    landmarks: ['Pasar Kemiri', 'Sentra Durian & Manggis Kemiri', 'Koridor Agro Kemiri'],
    kdbMax: 40,
    klbMax: 0.5,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'bruno',
    name: 'Kecamatan Bruno',
    center: [-7.5950, 109.9270],
    zoom: 13,
    areaKm2: 108.43,
    desaCount: 18,
    dominantZone: 'PPK Bruno, Hutan Produksi Terbatas & Perkebunan Rakyat',
    zoneCode: 'KHP',
    category: 'Konservasi',
    summary: 'Kecamatan terluas di utara Kabupaten Purworejo dengan topografi pegunungan hulu DAS, hutan produksi terbatas, perkebunan rakyat, dan ekowisata pegunungan.',
    landmarks: ['Curug Gunung Putri', 'Puncak Khayangan Sigendol', 'Hutan Lindung & HPT Bruno'],
    kdbMax: 20,
    klbMax: 0.2,
    kdhMin: 80,
    gsbMin: 15
  },
  {
    id: 'gebang',
    name: 'Kecamatan Gebang',
    center: [-7.6480, 109.9850],
    zoom: 13,
    areaKm2: 71.86,
    desaCount: 25,
    dominantZone: 'PPL Gebang/Winong, Industri (KPI 66 Ha) & Perkebunan',
    zoneCode: 'PD',
    category: 'Pengembangan',
    summary: 'Kawasan penyangga utara PKL Purworejo–Kutoarjo dengan PPL Winong & Gebang, pengembangan perikanan budidaya air tawar, perkebunan, dan KPI seluas 66 Ha.',
    landmarks: ['Sentra Perikanan Budidaya Gebang', 'Bendung Boro/Winong', 'Pasar Gebang'],
    kdbMax: 65,
    klbMax: 2.5,
    kdhMin: 35,
    gsbMin: 8
  },
  {
    id: 'loano',
    name: 'Kecamatan Loano',
    center: [-7.6680, 110.0430],
    zoom: 13,
    areaKm2: 53.65,
    desaCount: 21,
    dominantZone: 'Bagian PKL Purworejo, KSK Pariwisata BOB & Cagar Budaya',
    zoneCode: 'W',
    category: 'Pengembangan',
    summary: 'Koridor strategis jalan nasional Purworejo–Magelang sekaligus bagian KSK Pariwisata Badan Otorita Borobudur (BOB), perikanan budidaya, serta situs cagar budaya bersejarah.',
    landmarks: ['Masjid Sunan Geseng Loano', 'Koridor Jalan Nasional Magelang–Purworejo', 'Wisata Alam Loano'],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'bener',
    name: 'Kecamatan Bener',
    center: [-7.6120, 110.0720],
    zoom: 13,
    areaKm2: 94.08,
    desaCount: 28,
    dominantZone: 'PPK Bener, PSN Bendungan Bener & KSK Pariwisata BOB',
    zoneCode: 'DW',
    category: 'Konservasi',
    summary: 'Lokasi Proyek Strategis Nasional (PSN) Bendungan Bener, kawasan outline Badan Otorita Borobudur (52 Ha), serta kawasan peruntukan industri (62 Ha) dan perkebunan rakyat.',
    landmarks: ['PSN Bendungan Bener', 'Zona Otorita Pariwisata Borobudur (BOB)', 'Puncak Bukit Geger Menjangan'],
    kdbMax: 30,
    klbMax: 0.6,
    kdhMin: 70,
    gsbMin: 50
  }
];

// GeoJSON-like Spatial Zone Polygons for Kabupaten Purworejo Perda No. 10/2021
export interface SpatialPolygonZone {
  id: string;
  name: string;
  code: string;
  category: string;
  color: string;
  fillColor: string;
  fillOpacity: number;
  weight: number;
  description: string;
  coordinates: [number, number][]; // Lat, Lng array
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  gsbMin: number;
}

export const SPATIAL_POLYGONS_BONE_BOLANGO: SpatialPolygonZone[] = [
  {
    id: 'poly-kp2b-purworejo',
    name: 'Kawasan Pertanian Pangan Berkelanjutan / KP2B (29.273 Ha)',
    code: 'P-1',
    category: 'Pertanian Pangan Abadi',
    color: '#EAB308',
    fillColor: '#EAB308',
    fillOpacity: 0.30,
    weight: 2,
    description: 'Hamparan lahan sawah beririgasi teknis KP2B seluas 29.273 Ha yang tersebar di seluruh 16 kecamatan Kabupaten Purworejo. Dilarang dialihfungsikan sesuai ketentuan Perda No. 10/2021.',
    coordinates: [
      [-7.740, 109.860],
      [-7.720, 109.940],
      [-7.765, 109.995],
      [-7.805, 109.960],
      [-7.795, 109.880],
      [-7.740, 109.860]
    ],
    kdbMax: 40,
    klbMax: 0.6,
    kdhMin: 60,
    gsbMin: 10
  },
  {
    id: 'poly-pkl-purworejo-kutoarjo',
    name: 'Pusat Kegiatan Lokal (PKL) Perkotaan Purworejo & Kutoarjo',
    code: 'PK',
    category: 'Permukiman & Pusat Pelayanan',
    color: '#E11D48',
    fillColor: '#E11D48',
    fillOpacity: 0.28,
    weight: 2,
    description: 'Kawasan perkotaan terpadu mencakup Kec. Purworejo, Banyuurip, Bayan, Kutoarjo, Gebang, dan Loano dengan ketentuan KDB maks 70%, KLB maks 4,5, KDH min 30%.',
    coordinates: [
      [-7.695, 109.900],
      [-7.695, 110.025],
      [-7.735, 110.025],
      [-7.735, 109.900],
      [-7.695, 109.900]
    ],
    kdbMax: 70,
    klbMax: 4.5,
    kdhMin: 30,
    gsbMin: 8
  },
  {
    id: 'poly-bendungan-bener-bob',
    name: 'KSK Pariwisata BOB & PSN Bendungan Bener',
    code: 'DW',
    category: 'Strategis Nasional & Pariwisata',
    color: '#3B82F6',
    fillColor: '#3B82F6',
    fillOpacity: 0.30,
    weight: 2,
    description: 'Kawasan sekitar Bendungan Bener (sempadan 50 meter dari muka air pasang tertinggi) serta KSK Pariwisata Badan Otorita Borobudur di Kaligesing, Loano, dan Bener.',
    coordinates: [
      [-7.590, 110.045],
      [-7.590, 110.105],
      [-7.670, 110.115],
      [-7.665, 110.040],
      [-7.590, 110.045]
    ],
    kdbMax: 20,
    klbMax: 0.2,
    kdhMin: 80,
    gsbMin: 50
  },
  {
    id: 'poly-kpi-pesisir-selatan',
    name: 'KSK Industri Purwodadi–Ngombol–Grabag (1.250 Ha)',
    code: 'KPI',
    category: 'Kawasan Peruntukan Industri',
    color: '#A855F7',
    fillColor: '#A855F7',
    fillOpacity: 0.28,
    weight: 2,
    description: 'Kawasan Strategis Kabupaten koridor industri selatan (Grabag 498 Ha, Ngombol 294 Ha, Purwodadi 130 Ha) mendukung rantai pasok Border City YIA.',
    coordinates: [
      [-7.790, 109.890],
      [-7.795, 110.025],
      [-7.825, 110.020],
      [-7.815, 109.885],
      [-7.790, 109.890]
    ],
    kdbMax: 70,
    klbMax: 2.5,
    kdhMin: 30,
    gsbMin: 15
  },
  {
    id: 'poly-suaka-pesisir-selatan',
    name: 'Kawasan Konservasi Suaka Pesisir & Mangrove (±919 Ha)',
    code: 'SP',
    category: 'Kawasan Lindung Pesisir',
    color: '#06B6D4',
    fillColor: '#06B6D4',
    fillOpacity: 0.32,
    weight: 2,
    description: 'Kawasan suaka pesisir (±827 Ha) dan ekosistem mangrove (±92 Ha) dengan sempadan pantai minimal 100 meter di pesisir Grabag, Ngombol, dan Purwodadi.',
    coordinates: [
      [-7.815, 109.885],
      [-7.835, 110.030],
      [-7.848, 110.028],
      [-7.828, 109.882],
      [-7.815, 109.885]
    ],
    kdbMax: 0,
    klbMax: 0,
    kdhMin: 100,
    gsbMin: 100
  }
];
