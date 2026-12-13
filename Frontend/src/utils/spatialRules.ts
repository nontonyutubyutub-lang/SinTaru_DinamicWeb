import { KecamatanBoneBolango, KECAMATAN_BONE_BOLANGO } from '../data/boneBolangoKecamatan';
import { KKPRCalculationResult, SpatialZone } from '../types/spatial';

export interface AturanZonasiItem {
  kodeZona: string;
  namaKawasan: string;
  luasTotal: string;
  rujukanLuas: string;
  lokasi: string;
  rujukanPemanfaatan: string;
  ketentuanPemanfaatan: {
    diperbolehkan?: string[];
    diperbolehkanBersyarat?: string[];
    dilarang?: string[];
    wajib?: string[];
    pengecualian?: string[];
    intensitas?: string;
    jarakAman?: string;
  };
  intensitasBangunan?: {
    kdbMax: number;
    klbMax: number;
    kdhMin: number;
    gsbMin: number;
  };
  color: string;
  borderColor: string;
  category: 'Kawasan Lindung' | 'Kawasan Budi Daya';
}

export interface PolaRuangClassifiedResult {
  code: string;
  subCode?: string;
  name: string;
  category: 'lindung' | 'budidaya';
  color: string;
  borderColor: string;
  dashArray?: string;
  colorLabel: string;
  patternLabel?: string;
  icon?: string;
  description: string;
}

// DATABASE INFORMASI ZONASI (Berdasarkan PERDA Kabupaten Purworejo No. 10 Tahun 2021)
export const aturanZonasi: Record<string, AturanZonasiItem> = {
  SP: {
    kodeZona: 'SP',
    namaKawasan: 'Kawasan Suaka Pesisir, Mangrove & Sempadan Pantai',
    luasTotal: '± 919 Hektar (827 Ha Suaka Pesisir, 92 Ha Mangrove)',
    rujukanLuas: 'Pasal 21 & 24, Perda No. 10/2021',
    lokasi: 'Pesisir Selatan Kab. Purworejo (Kec. Grabag, Kec. Ngombol, Kec. Purwodadi).',
    rujukanPemanfaatan: 'Pasal 43 & 44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: [
        'Pelindung pantai dan penanaman vegetasi mangrove',
        'Penelitian, pendidikan konservasi & mitigasi bencana pesisir'
      ],
      diperbolehkanBersyarat: [
        'Wisata alam pesisir terbatas tanpa bangunan permanen',
        'Fasilitas keselamatan pelayaran dan dermaga nelayan tradisional'
      ],
      dilarang: [
        'Mendirikan bangunan permukiman permanen di sempadan pantai',
        'Penambangan pasir pantai dan perusakan ekosistem mangrove'
      ],
      jarakAman: 'Sempadan pantai minimal 100 meter dari titik pasang tertinggi.'
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 100, gsbMin: 100 },
    color: '#46b4be',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  EM: {
    kodeZona: 'EM',
    namaKawasan: 'Kawasan Ekosistem Mangrove',
    luasTotal: '± 92 Hektar',
    rujukanLuas: 'Pasal 21 & 24, Perda No. 10/2021',
    lokasi: 'Pesisir Selatan Kab. Purworejo (Kec. Grabag, Kec. Ngombol, Kec. Purwodadi).',
    rujukanPemanfaatan: 'Pasal 43 & 44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: [
        'Pelestarian dan penanaman vegetasi mangrove pelindung pantai',
        'Penelitian, pendidikan konservasi & mitigasi abrasi pesisir'
      ],
      diperbolehkanBersyarat: [
        'Ekowisata mangrove terbatas dengan struktur non-permanen'
      ],
      dilarang: [
        'Penebangan, reklamasi, dan alih fungsi ekosistem mangrove menjadi permukiman atau industri'
      ],
      jarakAman: 'Wajib menjaga kelestarian sabuk hijau mangrove pesisir.'
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 100, gsbMin: 100 },
    color: '#2d966e',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  SPS: {
    kodeZona: 'SPS',
    namaKawasan: 'Suaka Pesisir',
    luasTotal: '± 827 Hektar',
    rujukanLuas: 'Pasal 21 & 24, Perda No. 10/2021',
    lokasi: 'Pesisir Selatan Kab. Purworejo (Kec. Grabag, Kec. Ngombol, Kec. Purwodadi).',
    rujukanPemanfaatan: 'Pasal 43 & 44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: [
        'Konservasi habitat pesisir, perlindungan penyu & vegetasi pantai',
        'Penelitian, pendidikan konservasi & mitigasi bencana tsunami'
      ],
      diperbolehkanBersyarat: [
        'Wisata alam pesisir terbatas tanpa bangunan permanen',
        'Fasilitas keselamatan pelayaran dan dermaga nelayan tradisional'
      ],
      dilarang: [
        'Mendirikan bangunan permukiman permanen di suaka pesisir',
        'Penambangan pasir pantai tanpa izin'
      ],
      jarakAman: 'Sempadan pantai minimal 100 meter dari titik pasang tertinggi.'
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 100, gsbMin: 100 },
    color: '#46b4be',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  BA: {
    kodeZona: 'BA',
    namaKawasan: 'Badan Air (Sungai, Waduk & Perairan Darat)',
    luasTotal: 'Koridor Sungai Bogowonto–Jali–Wawar & Badan Air',
    rujukanLuas: 'Pasal 21, Perda No. 10/2021',
    lokasi: 'Sungai utama, embung, dan perairan darat tersebar di 16 Kecamatan Kabupaten Purworejo.',
    rujukanPemanfaatan: 'Pasal 43, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Prasarana pengendalian banjir, intake air baku, dan jaringan irigasi'],
      diperbolehkanBersyarat: ['Jembatan penyeberangan dan wisata air non-permanen'],
      dilarang: ['Reklamasi badan air tanpa izin', 'Pembuangan limbah cair atau sampah ke perairan']
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 100, gsbMin: 50 },
    color: '#97dbf2',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  HL: {
    kodeZona: 'HL',
    namaKawasan: 'Kawasan Lindung & Konservasi Ekologis',
    luasTotal: '± 1.150 Hektar',
    rujukanLuas: 'Pasal 20–24, Perda No. 10/2021',
    lokasi: 'Perbukitan Menoreh (Kaligesing, Bener, Loano, Bagelen) dan Pegunungan Utara (Bruno, Kemiri).',
    rujukanPemanfaatan: 'Pasal 43–44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Kegiatan konservasi, reboisasi, dan perlindungan tata air DAS'],
      diperbolehkanBersyarat: ['Wisata alam terbatas', 'Penelitian kehutanan dan lingkungan hidup'],
      dilarang: [
        'Penebangan liar dan alih fungsi kawasan lindung menjadi permukiman',
        'Penambangan yang merusak struktur tanah & akuifer'
      ]
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 100, gsbMin: 30 },
    color: '#166534',
    borderColor: '#14532d',
    category: 'Kawasan Lindung'
  },
  PK: {
    kodeZona: 'PK',
    namaKawasan: 'Kawasan Permukiman Perkotaan (PKL)',
    luasTotal: '± 9.654 Hektar',
    rujukanLuas: 'Pasal 33, Perda No. 10/2021',
    lokasi: 'Kec. Purworejo, Kutoarjo, Banyuurip, Bayan, Gebang, Loano, Purwodadi, Grabag.',
    rujukanPemanfaatan: 'Pasal 46, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Hunian perkotaan, fasilitas pemerintahan, pendidikan, kesehatan, perdagangan dan jasa'],
      diperbolehkanBersyarat: ['Kegiatan komersial menengah dengan Amdalalin & batas ketinggian KKOP YIA'],
      wajib: ['Penyediaan Ruang Terbuka Hijau (RTH) minimal 30%'],
      intensitas: 'KDB Maks 70%, KLB Maks 4,5, KDH Min 30%.'
    },
    intensitasBangunan: { kdbMax: 70, klbMax: 4.5, kdhMin: 30, gsbMin: 8 },
    color: '#f59b1e',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'P-1': {
    kodeZona: 'P-1',
    namaKawasan: 'Kawasan Tanaman Pangan & KP2B',
    luasTotal: '± 29.785 Hektar (KP2B: 29.273 Ha)',
    rujukanLuas: 'Pasal 28, Perda No. 10/2021',
    lokasi: 'Tersebar di seluruh 16 Kecamatan Kabupaten Purworejo (termasuk Banyuurip, Butuh, Pituruh, Ngombol, Grabag, Purwodadi).',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Pertanian tanaman pangan', 'Jaringan irigasi teknis & jalan usaha tani'],
      dilarang: [
        'Alih fungsi Lahan Pertanian Pangan Berkelanjutan (KP2B)',
        'Pembangunan perumahan atau industri di lahan sawah irigasi'
      ],
      pengecualian: [
        'Pembangunan non-pertanian hanya di luar KP2B (KDB maks 40%, KLB maks 0,6, KDH min 60%) atau kepentingan umum dengan lahan pengganti'
      ]
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.6, kdhMin: 60, gsbMin: 10 },
    color: '#c8f546',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  MN: {
    kodeZona: 'MN',
    namaKawasan: 'Kawasan Pertambangan Mineral Logam / Batuan',
    luasTotal: '± 96 Hektar (WIUP Batuan)',
    rujukanLuas: 'Pasal 31, Perda No. 10/2021',
    lokasi: 'Kecamatan Bagelen dan zona WIUP batuan berizin sesuai RTRW.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Eksplorasi dan eksploitasi batuan berizin resmi'],
      dilarang: [
        'Penambangan tanpa izin',
        'Penambangan di zona imbuhan air tanah karst & rawan longsor',
        'Tanpa reklamasi pasca tambang'
      ],
      jarakAman: 'Wajib menjaga jarak aman dari permukiman warga dan sempadan sungai/mata air.'
    },
    intensitasBangunan: { kdbMax: 30, klbMax: 0.5, kdhMin: 70, gsbMin: 25 },
    color: '#5f7391',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  SS: {
    kodeZona: 'SS',
    namaKawasan: 'Sempadan Sungai & DAS Bogowonto–Jali–Wawar',
    luasTotal: '± 3.210 Hektar',
    rujukanLuas: 'Pasal 21, Perda No. 10/2021',
    lokasi: 'Koridor Sungai Bogowonto, Sungai Jali, Sungai Wawar, dan Sungai Lereng di seluruh kecamatan.',
    rujukanPemanfaatan: 'Pasal 43, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Reboisasi bantaran sungai', 'Tanggul pengendali banjir dan bangunan intake air baku'],
      diperbolehkanBersyarat: ['Jalan inspeksi sungai dan jembatan'],
      dilarang: ['Mendirikan hunian di bantaran sungai', 'Pembuangan limbah cair atau sampah ke badan sungai']
    },
    intensitasBangunan: { kdbMax: 5, klbMax: 0.1, kdhMin: 95, gsbMin: 50 },
    color: '#0ea5e9',
    borderColor: '#0369a1',
    category: 'Kawasan Lindung'
  },
  DW: {
    kodeZona: 'DW',
    namaKawasan: 'Kawasan Sekitar Waduk / PSN Bendungan Bener',
    luasTotal: '± 355 Hektar',
    rujukanLuas: 'Pasal 21, Perda No. 10/2021',
    lokasi: 'Kecamatan Bener (Proyek Strategis Nasional Bendungan Bener) dan embung wilayah.',
    rujukanPemanfaatan: 'Pasal 43, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Konservasi sempadan waduk', 'RTH sabuk hijau tepian bendungan'],
      diperbolehkanBersyarat: ['Wisata tirta terbatas & fasilitas observasi hidrologi'],
      dilarang: ['Bangunan permanen dalam sempadan 50m dari muka air pasang tertinggi', 'Pencemaran badan air waduk']
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 90, gsbMin: 50 },
    color: '#60a5fa',
    borderColor: '#2563eb',
    category: 'Kawasan Lindung'
  },
  'LGE-4': {
    kodeZona: 'LGE-4',
    namaKawasan: 'Kawasan Imbuhan Air Tanah & Sempadan Mata Air',
    luasTotal: '59 Titik Mata Air & Karst Menoreh',
    rujukanLuas: 'Pasal 22–23, Perda No. 10/2021',
    lokasi: 'Perbukitan Menoreh (Kaligesing, Loano, Bagelen) dan 59 titik mata air tersebar di Purworejo.',
    rujukanPemanfaatan: 'Pasal 44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Sumur resapan, penghijauan pohon penyerap air, dan konservasi karst'],
      dilarang: [
        'Pengeboran air tanah atau pembangunan dalam radius 200m sekitar mata air',
        'Penutupan lahan oleh lapisan kedap air'
      ]
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 90, gsbMin: 20 },
    color: '#fef08a',
    borderColor: '#ca8a04',
    category: 'Kawasan Lindung'
  },
  CB: {
    kodeZona: 'CB',
    namaKawasan: 'Kawasan Cagar Budaya Kabupaten Purworejo',
    luasTotal: '17 Titik Situs & Bangunan Cagar Budaya',
    rujukanLuas: 'Pasal 23, Perda No. 10/2021',
    lokasi: 'Kec. Purworejo, Kutoarjo, Loano, Bagelen, Kaligesing, Banyuurip.',
    rujukanPemanfaatan: 'Pasal 44, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Pelestarian cagar budaya, penelitian sejarah, dan wisata budaya'],
      dilarang: ['Merusak struktur peninggalan sejarah', 'Mendirikan bangunan yang mengganggu nilai visual situs']
    },
    intensitasBangunan: { kdbMax: 20, klbMax: 0.2, kdhMin: 80, gsbMin: 15 },
    color: '#b45309',
    borderColor: '#78350f',
    category: 'Kawasan Lindung'
  },
  KHP: {
    kodeZona: 'KHP',
    namaKawasan: 'Kawasan Hutan Produksi (HPT / HP)',
    luasTotal: '± 3.749 Hektar (HPT 2.863 Ha, HP 886 Ha)',
    rujukanLuas: 'Pasal 26, Perda No. 10/2021',
    lokasi: 'Kec. Bruno, Kemiri, Pituruh, Bener, Bagelen, Loano, Kaligesing.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Pemanfaatan hasil hutan kayu/non-kayu berizin & agroforestri'],
      diperbolehkanBersyarat: ['Perhutanan sosial dan wisata alam hutan'],
      dilarang: ['Penebangan liar (illegal logging) dan pembakaran lahan hutan']
    },
    intensitasBangunan: { kdbMax: 5, klbMax: 0.05, kdhMin: 95, gsbMin: 25 },
    color: '#4b9b37',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'P-2': {
    kodeZona: 'P-2',
    namaKawasan: 'Kawasan Hortikultura',
    luasTotal: '± 12.900 Hektar',
    rujukanLuas: 'Pasal 28, Perda No. 10/2021',
    lokasi: 'Kec. Kaligesing, Kemiri, Bruno, Loano, Gebang, Pituruh, Bener.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Budidaya buah unggulan (durian, manggis, dukuh), sayuran, dan agrowisata hortikultura'],
      dilarang: ['Pembukaan lahan di lereng curam tanpa terasering', 'Pencemaran sumber air baku']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.6, kdhMin: 60, gsbMin: 10 },
    color: '#e6ff4b',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  KR: {
    kodeZona: 'KR',
    namaKawasan: 'Kawasan Perkebunan Rakyat',
    luasTotal: '± 25.002 Hektar',
    rujukanLuas: 'Pasal 28, Perda No. 10/2021',
    lokasi: 'Kec. Bruno, Kemiri, Kaligesing, Bener, Loano, Gebang, Pituruh, Bagelen.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Budidaya kelapa, cengkeh, kopi, kakao & agroforestri perkebunan rakyat'],
      dilarang: ['Pembukaan lahan di lereng curam tanpa terasering', 'Pencemaran sumber air baku']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.6, kdhMin: 60, gsbMin: 10 },
    color: '#9bdc9b',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'P-3': {
    kodeZona: 'P-3',
    namaKawasan: 'Kawasan Perkebunan & Hortikultura',
    luasTotal: '± 37.902 Hektar (Perkebunan 25.002 Ha, Hortikultura 12.900 Ha)',
    rujukanLuas: 'Pasal 28, Perda No. 10/2021',
    lokasi: 'Kec. Bruno, Kemiri, Kaligesing, Bener, Loano, Gebang, Pituruh, Bagelen.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Budidaya kelapa, cengkeh, kopi, kakao, durian, manggis & agroforestri'],
      dilarang: ['Pembukaan lahan di lereng curam tanpa terasering', 'Pencemaran sumber air baku']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.6, kdhMin: 60, gsbMin: 10 },
    color: '#9bdc9b',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'P-4': {
    kodeZona: 'P-4',
    namaKawasan: 'Kawasan Peternakan',
    luasTotal: 'Sentra Kambing PE Kaligesing & Ternak Rakyat',
    rujukanLuas: 'Pasal 28, Perda No. 10/2021',
    lokasi: 'Kec. Kaligesing, Kemiri, Bruno, Loano, Bener.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Budidaya kambing Peranakan Etawa (PE), sapi potong, dan biogas limbah ternak'],
      dilarang: ['Pembuangan limbah ternak langsung ke badan sungai tanpa pengolahan']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.6, kdhMin: 60, gsbMin: 15 },
    color: '#78350f',
    borderColor: '#451a03',
    category: 'Kawasan Budi Daya'
  },
  'IK-2': {
    kodeZona: 'IK-2',
    namaKawasan: 'Kawasan Perikanan Tangkap & Budidaya',
    luasTotal: '± 332 Hektar',
    rujukanLuas: 'Pasal 29–30, Perda No. 10/2021',
    lokasi: 'Pesisir Grabag–Ngombol–Purwodadi (PPI Kertojayan, TPI Pagak, Keburuhan, Jatimalang) serta Gebang & Loano.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Tambak perikanan ramah lingkungan, TPI/PPI, dan balai benih ikan'],
      dilarang: ['Penggunaan bahan kimia terlarang dan perusakan sempadan pantai']
    },
    intensitasBangunan: { kdbMax: 30, klbMax: 0.3, kdhMin: 70, gsbMin: 15 },
    color: '#82b9d2',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  PTL: {
    kodeZona: 'PTL',
    namaKawasan: 'Kawasan Infrastruktur Ketenagalistrikan',
    luasTotal: 'Gardu Induk & Koridor SUTT/SUTET',
    rujukanLuas: 'Pasal 16, Perda No. 10/2021',
    lokasi: 'Gardu Induk Purworejo/Kutoarjo dan jalur transmisi SUTT 150 kV serta SUTET 500 kV.',
    rujukanPemanfaatan: 'Pasal 45, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Fasilitas gardu induk dan koridor transmisi SUTT/SUTET'],
      dilarang: ['Mendirikan hunian di ruang bebas (ROW) jaringan transmisi tegangan tinggi']
    },
    intensitasBangunan: { kdbMax: 50, klbMax: 1.0, kdhMin: 30, gsbMin: 20 },
    color: '#eab308',
    borderColor: '#ca8a04',
    category: 'Kawasan Budi Daya'
  },
  KPI: {
    kodeZona: 'KPI',
    namaKawasan: 'Kawasan Peruntukan Industri (KPI)',
    luasTotal: '± 1.250 Hektar',
    rujukanLuas: 'Pasal 32, Perda No. 10/2021',
    lokasi: 'Grabag (498 Ha), Ngombol (294 Ha), Bayan (150 Ha), Purwodadi (130 Ha), Gebang (66 Ha), Bener (62 Ha), Kemiri (42 Ha), Loano (7 Ha).',
    rujukanPemanfaatan: 'Pasal 46, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Industri pengolahan agro, perikanan, manufaktur ramah lingkungan, dan pergudangan'],
      wajib: ['Penyediaan IPAL terpadu dan sabuk hijau penyangga (KDB Maks 70%, KLB Maks 2,5, KDH Min 30%)'],
      dilarang: ['Industri polutif tanpa dokumen lingkungan dan pengelolaan limbah B3']
    },
    intensitasBangunan: { kdbMax: 70, klbMax: 2.5, kdhMin: 30, gsbMin: 15 },
    color: '#690000',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  W: {
    kodeZona: 'W',
    namaKawasan: 'Kawasan Pariwisata & KSK Borobudur (BOB)',
    luasTotal: '± 343 Hektar (40 Desa Wisata & Outline BOB 52 Ha)',
    rujukanLuas: 'Pasal 34, Perda No. 10/2021',
    lokasi: 'Kaligesing, Loano, Bener (BOB), Pesisir Jatimalang–Ketawang, serta destinasi sejarah Purworejo.',
    rujukanPemanfaatan: 'Pasal 46, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Daya tarik wisata alam/budaya/buatan, akomodasi wisata, dan sentra UMKM'],
      intensitas: 'Dataran tinggi: KDB Maks 20%, KLB 0,2, KDH Min 80%. Dataran rendah: KDB Maks 70%, KLB 2,5, KDH Min 30%.',
      dilarang: ['Pembangunan yang merusak stabilitas lereng, cagar budaya, dan sempadan pantai']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 1.0, kdhMin: 60, gsbMin: 15 },
    color: '#ffa5ff',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  PD: {
    kodeZona: 'PD',
    namaKawasan: 'Kawasan Permukiman Perdesaan',
    luasTotal: '± 18.863 Hektar',
    rujukanLuas: 'Pasal 33, Perda No. 10/2021',
    lokasi: 'Tersebar di 469 desa pada 16 kecamatan Kabupaten Purworejo.',
    rujukanPemanfaatan: 'Pasal 46, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Hunian perdesaan, fasilitas sosial/kesehatan/pendidikan desa, dan UMKM'],
      intensitas: 'KDB Maks 65%, KLB Maks 2,5, KDH Min 35%.',
      dilarang: ['Alih fungsi lahan KP2B tanpa izin dan pencemaran mata air warga']
    },
    intensitasBangunan: { kdbMax: 65, klbMax: 2.5, kdhMin: 35, gsbMin: 5 },
    color: '#eb9b3c',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  HK: {
    kodeZona: 'HK',
    namaKawasan: 'Kawasan Pertahanan dan Keamanan',
    luasTotal: '± 94 Hektar',
    rujukanLuas: 'Pasal 35, Perda No. 10/2021',
    lokasi: 'Yonif Mekanis Raider 412/BES (Purworejo), Makodim 0708, Polres, Pos AL Ngombol, & lapangan tembak.',
    rujukanPemanfaatan: 'Pasal 46, Perda No. 10/2021',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Instalasi pertahanan TNI AD, TNI AL, dan fasilitas keamanan Polri'],
      dilarang: ['Aktivitas sipil tanpa izin di kawasan steril pertahanan negara']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 1.0, kdhMin: 40, gsbMin: 20 },
    color: '#9b00ff',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  // --- ZONA RDTR PERKOTAAN PURWOREJO–KUTOARJO ---
  BJ: {
    kodeZona: 'BJ',
    namaKawasan: 'Badan Jalan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor jaringan jalan arteri, kolektor, lokal, dan lingkungan Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RDTR Perkotaan',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Prasarana lalu lintas dan angkutan jalan', 'Jaringan utilitas bawah tanah / saluran drainase terpadu'],
      diperbolehkanBersyarat: ['Halte, RTH jalur hijau median jalan, dan jembatan penyeberangan'],
      dilarang: ['Bangunan gedung permanen di atas ruang milik jalan (Rumija)']
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 10, gsbMin: 0 },
    color: '#eb1e1e',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  PS: {
    kodeZona: 'PS',
    namaKawasan: 'Zona Perlindungan Setempat',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Sempadan sungai, saluran irigasi, dan zona perlindungan setempat Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Zona Lindung RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['RTH sempadan, jalur hijau pengendali banjir, dan jalan inspeksi'],
      diperbolehkanBersyarat: ['Prasarana pengendali banjir dan jembatan penyeberangan'],
      dilarang: ['Pendirian bangunan permanen komersial/hunian di garis sempadan']
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 90, gsbMin: 15 },
    color: '#00d28c',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-1': {
    kodeZona: 'RTH-1',
    namaKawasan: 'Rimba Kota',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Kawasan penyangga ekologis dan hutan kota di Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Konservasi vegetasi peneduh, resapan air hujan, dan jalur pejalan kaki'],
      diperbolehkanBersyarat: ['Sarana penunjang edukasi lingkungan non-masif'],
      dilarang: ['Alih fungsi RTH menjadi bangunan komersial atau hunian tertutup']
    },
    intensitasBangunan: { kdbMax: 5, klbMax: 0.05, kdhMin: 95, gsbMin: 10 },
    color: '#0f6e0f',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-2': {
    kodeZona: 'RTH-2',
    namaKawasan: 'Taman Kota',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Taman skala kota dan ruang terbuka publik utama di Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Taman kota, alun-alun, jalur pejalan kaki, dan area resapan air'],
      diperbolehkanBersyarat: ['Kios UMKM terbatas dan fasilitas penunjang kegiatan publik'],
      dilarang: ['Bangunan komersial masif yang mengurangi tutupan vegetasi < 80%']
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 85, gsbMin: 10 },
    color: '#3ca028',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-3': {
    kodeZona: 'RTH-3',
    namaKawasan: 'Taman Kecamatan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Taman aktif skala kecamatan dan ruang publik terbuka Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Taman kota/kecamatan, lapangan olahraga terbuka, dan jalur pedestrian'],
      diperbolehkanBersyarat: ['Kios UMKM terbatas, gazebo, dan fasilitas sanitasi publik'],
      dilarang: ['Bangunan komersial permanen yang mengurangi tutupan vegetasi < 80%']
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 85, gsbMin: 10 },
    color: '#46aa32',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-6': {
    kodeZona: 'RTH-6',
    namaKawasan: 'Pemakaman',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Tersebar di wilayah Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Pemakaman RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Area pemakaman umum, penghijauan peneduh, dan jalan setapak'],
      diperbolehkanBersyarat: ['Rumah jaga, musala kecil, dan tempat parkir pengunjung'],
      dilarang: ['Pembangunan hunian atau industri di dalam zona pemakaman']
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 80, gsbMin: 10 },
    color: '#5ae678',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-7': {
    kodeZona: 'RTH-7',
    namaKawasan: 'Jalur Hijau',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor penyangga jalan, rel kereta api, dan sempadan utilitas Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Jalur Hijau RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Tanaman peneduh, penahan bising, dan jalur resapan air'],
      dilarang: ['Pendirian bangunan komersial atau hunian permanen']
    },
    intensitasBangunan: { kdbMax: 0, klbMax: 0, kdhMin: 95, gsbMin: 10 },
    color: '#64c832',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'R-2': {
    kodeZona: 'R-2',
    namaKawasan: 'Perumahan Kepadatan Tinggi',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Kawasan pusat permukiman padat Perkotaan Purworejo dan Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perumahan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Rumah tinggal tunggal/deret, rumah susun, dan fasilitas lingkungan'],
      diperbolehkanBersyarat: ['Usaha perdagangan skala lingkungan, kos/penginapan, dan klinik'],
      dilarang: ['Industri besar/polutif dan pergudangan berat B3']
    },
    intensitasBangunan: { kdbMax: 70, klbMax: 2.1, kdhMin: 20, gsbMin: 5 },
    color: '#ffaa00',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'R-3': {
    kodeZona: 'R-3',
    namaKawasan: 'Perumahan Kepadatan Sedang',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Kawasan permukiman terencana kepadatan sedang Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perumahan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Rumah tunggal/kopel, klaster perumahan, dan RTH privat/publik'],
      diperbolehkanBersyarat: ['Toko/jasa skala lokal, PAUD/TK, dan tempat ibadah'],
      dilarang: ['Industri pengolahan limbah/kimia dan aktivitas berisiko tinggi']
    },
    intensitasBangunan: { kdbMax: 60, klbMax: 1.8, kdhMin: 30, gsbMin: 6 },
    color: '#ffd000',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'R-4': {
    kodeZona: 'R-4',
    namaKawasan: 'Perumahan Kepadatan Rendah',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Kawasan pinggiran perkotaan berkepadatan rendah dengan pekarangan luas.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perumahan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Rumah tinggal tunggal berpekarangan luas dan taman lingkungan'],
      diperbolehkanBersyarat: ['Usaha mikro rumah tangga dan fasilitas pelayanan lingkungan'],
      dilarang: ['Bangunan komersial masif dan kegiatan industri polutif']
    },
    intensitasBangunan: { kdbMax: 50, klbMax: 1.0, kdhMin: 40, gsbMin: 8 },
    color: '#ffff73',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'K-1': {
    kodeZona: 'K-1',
    namaKawasan: 'Perdagangan dan Jasa Skala Kota',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor utama perdagangan, pusat bisnis, dan pasar skala kota Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perdagangan & Jasa RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Pusat perbelanjaan, ruko, perbankan, hotel, restoran, dan perkantoran jasa'],
      diperbolehkanBersyarat: ['Apartemen/hunian vertikal di atas lantai komersial dengan parkir memadai'],
      dilarang: ['Industri manufaktur berat dan penimbunan limbah B3']
    },
    intensitasBangunan: { kdbMax: 75, klbMax: 3.5, kdhMin: 20, gsbMin: 8 },
    color: '#ff3232',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'K-2': {
    kodeZona: 'K-2',
    namaKawasan: 'Perdagangan dan Jasa Skala WP',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor jalan kolektor dan pusat aktivitas Wilayah Perencanaan (WP).',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perdagangan & Jasa RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Pertokoan modern/tradisional, jasa profesional, dan kuliner'],
      diperbolehkanBersyarat: ['Hunian campuran (ruko) dan bengkel skala menengah'],
      dilarang: ['Industri berat dan pergudangan kendaraan angkutan berat']
    },
    intensitasBangunan: { kdbMax: 70, klbMax: 2.8, kdhMin: 25, gsbMin: 8 },
    color: '#ff6464',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'K-3': {
    kodeZona: 'K-3',
    namaKawasan: 'Perdagangan dan Jasa Skala SWP',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Pusat layanan perdagangan skala Sub Wilayah Perencanaan (SWP).',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perdagangan & Jasa RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Minimarket, toko kelontong, jasa harian, dan pasar lingkungan'],
      diperbolehkanBersyarat: ['Rumah toko (ruko) dan klinik pratama'],
      dilarang: ['Pusat grosir berkapasitas truk besar di jalan lingkungan']
    },
    intensitasBangunan: { kdbMax: 65, klbMax: 2.0, kdhMin: 25, gsbMin: 6 },
    color: '#ff9696',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  KT: {
    kodeZona: 'KT',
    namaKawasan: 'Zona Perkantoran',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Kawasan perkantoran pemerintahan kabupaten, kecamatan, dan instansi layanan publik.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perkantoran RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Gedung perkantoran pemerintahan, swasta, dan pelayanan publik terpadu'],
      diperbolehkanBersyarat: ['Kantin, aula pertemuan, koperasi, dan fasilitas parkir bertingkat'],
      dilarang: ['Kegiatan industri dan pergudangan barang curah']
    },
    intensitasBangunan: { kdbMax: 60, klbMax: 2.4, kdhMin: 30, gsbMin: 10 },
    color: '#9b9b9b',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'C-1': {
    kodeZona: 'C-1',
    namaKawasan: 'Zona Campuran Intensitas Tinggi',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor campuran perdagangan, jasa, perkantoran, dan hunian berkepadatan tinggi.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Campuran RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Bangunan fungsi campuran (mixed-use), hotel, perkantoran, dan komersial'],
      diperbolehkanBersyarat: ['Hunian vertikal dan pusat konvensi dengan kajian Amdalalin'],
      dilarang: ['Industri berat dan kegiatan berisiko pencemaran lingkungan']
    },
    intensitasBangunan: { kdbMax: 75, klbMax: 3.5, kdhMin: 20, gsbMin: 8 },
    color: '#ff6e00',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'C-2': {
    kodeZona: 'C-2',
    namaKawasan: 'Zona Campuran Intensitas Menengah/Sedang',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor jalan kolektor campuran hunian, perdagangan, dan jasa menengah.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Campuran RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Ruko, perumahan terpadu komersial, perkantoran jasa, dan kuliner'],
      diperbolehkanBersyarat: ['Fasilitas pendidikan, kesehatan, dan industri rumah tangga bersih'],
      dilarang: ['Industri polutif dan pergudangan skala besar']
    },
    intensitasBangunan: { kdbMax: 65, klbMax: 2.4, kdhMin: 25, gsbMin: 8 },
    color: '#ff9632',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'SPU-1': {
    kodeZona: 'SPU-1',
    namaKawasan: 'Sarana Pelayanan Umum Skala Kota',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Fasilitas pendidikan tinggi/menengah, RSUD, stadion, dan masjid agung skala kabupaten.',
    rujukanPemanfaatan: 'Ketentuan Zonasi SPU RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Rumah sakit rujukan, kampus/sekolah, gedung olahraga, dan fasilitas sosial kota'],
      diperbolehkanBersyarat: ['Kantin, apotek, dan area komersial penunjang di dalam tapak SPU'],
      dilarang: ['Kegiatan komersial bebas yang mengganggu layanan publik']
    },
    intensitasBangunan: { kdbMax: 60, klbMax: 2.4, kdhMin: 30, gsbMin: 10 },
    color: '#aa00aa',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'SPU-2': {
    kodeZona: 'SPU-2',
    namaKawasan: 'Sarana Pelayanan Umum Skala Kecamatan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Puskesmas, sekolah menengah, kantor pelayanan, dan balai pertemuan kecamatan.',
    rujukanPemanfaatan: 'Ketentuan Zonasi SPU RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Puskesmas, SMP/SMA, balai kecamatan, dan fasilitas ibadah'],
      diperbolehkanBersyarat: ['Koperasi layanan dan lapangan olahraga terbuka'],
      dilarang: ['Industri, pergudangan, dan komersial non-penunjang']
    },
    intensitasBangunan: { kdbMax: 60, klbMax: 1.8, kdhMin: 30, gsbMin: 8 },
    color: '#c832c8',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'SPU-3': {
    kodeZona: 'SPU-3',
    namaKawasan: 'Sarana Pelayanan Umum Skala Kelurahan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'SD/PAUD, posyandu, balai kelurahan/desa, dan tempat ibadah lingkungan.',
    rujukanPemanfaatan: 'Ketentuan Zonasi SPU RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Sekolah dasar, puskesmas pembantu, kantor kelurahan, dan balai warga'],
      diperbolehkanBersyarat: ['Taman bermain anak dan sarana olahraga lingkungan'],
      dilarang: ['Aktivitas komersial berisik atau industri']
    },
    intensitasBangunan: { kdbMax: 55, klbMax: 1.5, kdhMin: 35, gsbMin: 6 },
    color: '#e664e6',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  IPA: {
    kodeZona: 'IPA',
    namaKawasan: 'Instalasi Pengolahan Air Minum (IPAM)',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Fasilitas instalasi pengolahan air minum PDAM di Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Prasarana Infrastruktur Perkotaan',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Instalasi pengolahan air bersih, bak penampung (reservoir), dan rumah pompa'],
      dilarang: ['Pembuangan limbah dan aktivitas yang mencemari sumber air baku']
    },
    intensitasBangunan: { kdbMax: 50, klbMax: 1.0, kdhMin: 30, gsbMin: 10 },
    color: '#0070ff',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  PP: {
    kodeZona: 'PP',
    namaKawasan: 'Zona Pengelolaan Persampahan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Fasilitas TPS3R / pengelolaan persampahan perkotaan.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Prasarana Persampahan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['TPS3R, fasilitas daur ulang sampah, dan zona penyangga hijau'],
      dilarang: ['Pendirian permukiman dan usaha pangan di dalam radius zona persampahan']
    },
    intensitasBangunan: { kdbMax: 40, klbMax: 0.8, kdhMin: 40, gsbMin: 15 },
    color: '#8c5a2b',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  PG: {
    kodeZona: 'PG',
    namaKawasan: 'Zona Pergudangan',
    luasTotal: 'RDTR Perkotaan Purworejo–Kutoarjo',
    rujukanLuas: 'RDTR Perkotaan Purworejo–Kutoarjo',
    lokasi: 'Koridor logistik dan pergudangan Perkotaan Purworejo–Kutoarjo.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Pergudangan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Gudang logistik, distribusi barang non-B3, dan bongkar muat terpadu'],
      diperbolehkanBersyarat: ['Kantor pengelola logistik dan parkir kendaraan angkutan'],
      dilarang: ['Penimbunan bahan peledak/B3 tanpa izin khusus dan permukiman padat']
    },
    intensitasBangunan: { kdbMax: 65, klbMax: 1.8, kdhMin: 25, gsbMin: 15 },
    color: '#785050',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  // --- ZONA TAMBAHAN RDTR PERBATASAN SEKITAR YIA ---
  'IK-1': {
    kodeZona: 'IK-1',
    namaKawasan: 'Kawasan Perikanan Tangkap',
    luasTotal: 'RDTR Perbatasan Sekitar YIA',
    rujukanLuas: 'RDTR Perbatasan Sekitar YIA',
    lokasi: 'Kawasan pesisir selatan dan sentra pendaratan perikanan tangkap Perbatasan Sekitar YIA.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Perikanan RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Prasarana perikanan tangkap, TPI/PPI, dan tambat perahu nelayan'],
      diperbolehkanBersyarat: ['Fasilitas pengolahan hasil laut skala kecil dan rantai dingin'],
      dilarang: ['Pencemaran perairan pantai dan pendirian permukiman padat di sempadan pantai']
    },
    intensitasBangunan: { kdbMax: 30, klbMax: 0.6, kdhMin: 60, gsbMin: 15 },
    color: '#66b2cc',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  },
  'RTH-4': {
    kodeZona: 'RTH-4',
    namaKawasan: 'Taman Kelurahan',
    luasTotal: 'RDTR Perbatasan Sekitar YIA',
    rujukanLuas: 'RDTR Perbatasan Sekitar YIA',
    lokasi: 'Ruang terbuka hijau taman skala kelurahan/desa di kawasan Perbatasan Sekitar YIA.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Taman lingkungan, ruang interaksi publik terbuka, dan jalur pejalan kaki'],
      diperbolehkanBersyarat: ['Gazebo dan sarana bermain anak non-permanen'],
      dilarang: ['Alih fungsi taman menjadi bangunan komersial atau hunian permanen']
    },
    intensitasBangunan: { kdbMax: 10, klbMax: 0.1, kdhMin: 85, gsbMin: 6 },
    color: '#50be32',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-5': {
    kodeZona: 'RTH-5',
    namaKawasan: 'Taman RW',
    luasTotal: 'RDTR Perbatasan Sekitar YIA',
    rujukanLuas: 'RDTR Perbatasan Sekitar YIA',
    lokasi: 'Ruang terbuka hijau taman skala RW di kawasan Perbatasan Sekitar YIA.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Taman RW, area resapan air hujan, dan lapangan terbuka warga'],
      diperbolehkanBersyarat: ['Sarana bermain anak dan tempat duduk taman'],
      dilarang: ['Pendirian bangunan permanen yang menutup tutupan hijau']
    },
    intensitasBangunan: { kdbMax: 5, klbMax: 0.05, kdhMin: 90, gsbMin: 5 },
    color: '#5ad23c',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  'RTH-8': {
    kodeZona: 'RTH-8',
    namaKawasan: 'Taman RT',
    luasTotal: 'RDTR Perbatasan Sekitar YIA',
    rujukanLuas: 'RDTR Perbatasan Sekitar YIA',
    lokasi: 'Ruang terbuka hijau taman skala RT di kawasan Perbatasan Sekitar YIA.',
    rujukanPemanfaatan: 'Ketentuan Zonasi RTH Publik RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Taman RT, penanaman vegetasi peneduh, dan sumur resapan'],
      dilarang: ['Alih fungsi RTH skala RT menjadi bangunan tertutup']
    },
    intensitasBangunan: { kdbMax: 5, klbMax: 0.05, kdhMin: 90, gsbMin: 3 },
    color: '#6edc46',
    borderColor: 'transparent',
    category: 'Kawasan Lindung'
  },
  TR: {
    kodeZona: 'TR',
    namaKawasan: 'Zona Transportasi',
    luasTotal: 'RDTR Perbatasan Sekitar YIA',
    rujukanLuas: 'RDTR Perbatasan Sekitar YIA',
    lokasi: 'Simpul dan koridor prasarana transportasi kawasan perbatasan sekitar Bandara YIA.',
    rujukanPemanfaatan: 'Ketentuan Zonasi Transportasi RDTR',
    ketentuanPemanfaatan: {
      diperbolehkan: ['Terminal, stasiun, lahan parkir terpadu, dan prasarana penunjang transportasi'],
      diperbolehkanBersyarat: ['Fasilitas komersial penunjang penumpang dan ruang tunggu terintegrasi'],
      dilarang: ['Hunian liar dan aktivitas yang menghambat sirkulasi angkutan umum']
    },
    intensitasBangunan: { kdbMax: 60, klbMax: 1.8, kdhMin: 25, gsbMin: 10 },
    color: '#d92626',
    borderColor: 'transparent',
    category: 'Kawasan Budi Daya'
  }
};

export const getAturanZonasi = (rawCodeOrFeature: any): AturanZonasiItem => {
  let code = '';
  let fallbackName = '';
  if (typeof rawCodeOrFeature === 'string') {
    code = rawCodeOrFeature.trim().toUpperCase();
  } else if (rawCodeOrFeature && typeof rawCodeOrFeature === 'object') {
    const props = rawCodeOrFeature.properties || rawCodeOrFeature;
    const extracted =
      props.kode_zona ??
      props.KODE_ZONA ??
      props.kode ??
      props.KODE ??
      props.zona ??
      props.ZONA ??
      props.NAMOBJ ??
      '';
    code = String(extracted ?? '').trim().toUpperCase();
    fallbackName = String(props.NAMOBJ ?? '').trim().toUpperCase();
  }

  const lookup = (candidate: string): AturanZonasiItem | null => {
    if (!candidate) return null;
    if (aturanZonasi[candidate]) return aturanZonasi[candidate];
    if (candidate === 'BJ' || candidate.includes('BADAN JALAN')) return aturanZonasi['BJ'];
    if (candidate === 'PS' || candidate.includes('PERLINDUNGAN SETEMPAT')) return aturanZonasi['PS'];
    if (candidate === 'RTH-1' || candidate.includes('RIMBA KOTA')) return aturanZonasi['RTH-1'];
    if (candidate === 'RTH-2' || candidate.includes('TAMAN KOTA')) return aturanZonasi['RTH-2'];
    if (candidate === 'RTH-3' || candidate.includes('TAMAN KECAMATAN')) return aturanZonasi['RTH-3'];
    if (candidate === 'RTH-4' || candidate.includes('TAMAN KELURAHAN')) return aturanZonasi['RTH-4'];
    if (candidate === 'RTH-5' || candidate.includes('TAMAN RW')) return aturanZonasi['RTH-5'];
    if (candidate === 'RTH-8' || candidate.includes('TAMAN RT')) return aturanZonasi['RTH-8'];
    if (candidate === 'RTH-6' || candidate.includes('PEMAKAMAN')) return aturanZonasi['RTH-6'];
    if (candidate === 'RTH-7' || candidate.includes('JALUR HIJAU')) return aturanZonasi['RTH-7'];
    if (candidate === 'TR' || candidate.includes('TRANSPORTASI')) return aturanZonasi['TR'];
    if (candidate === 'R-2' || candidate.includes('PERUMAHAN KEPADATAN TINGGI')) return aturanZonasi['R-2'];
    if (candidate === 'R-3' || candidate.includes('PERUMAHAN KEPADATAN SEDANG')) return aturanZonasi['R-3'];
    if (candidate === 'R-4' || candidate.includes('PERUMAHAN KEPADATAN RENDAH')) return aturanZonasi['R-4'];
    if (candidate === 'K-1' || candidate.includes('PERDAGANGAN DAN JASA SKALA KOTA')) return aturanZonasi['K-1'];
    if (candidate === 'K-2' || candidate.includes('PERDAGANGAN DAN JASA SKALA WP')) return aturanZonasi['K-2'];
    if (candidate === 'K-3' || candidate.includes('PERDAGANGAN DAN JASA SKALA SWP')) return aturanZonasi['K-3'];
    if (candidate === 'KT' || candidate.includes('PERKANTORAN')) return aturanZonasi['KT'];
    if (candidate === 'C-1' || candidate.includes('CAMPURAN INTENSITAS TINGGI')) return aturanZonasi['C-1'];
    if (candidate === 'C-2' || candidate.includes('CAMPURAN INTENSITAS MENENGAH')) return aturanZonasi['C-2'];
    if (candidate === 'SPU-1' || candidate.includes('SPU SKALA KOTA')) return aturanZonasi['SPU-1'];
    if (candidate === 'SPU-2' || candidate.includes('SPU SKALA KECAMATAN')) return aturanZonasi['SPU-2'];
    if (candidate === 'SPU-3' || candidate.includes('SPU SKALA KELURAHAN')) return aturanZonasi['SPU-3'];
    if (candidate === 'IPA' || candidate.includes('IPAM') || candidate.includes('PENGOLAHAN AIR MINUM')) return aturanZonasi['IPA'];
    if (candidate === 'PP' || candidate.includes('PERSAMPAHAN')) return aturanZonasi['PP'];
    if (candidate === 'PG' || candidate.includes('PERGUDANGAN')) return aturanZonasi['PG'];
    if (candidate === 'BA' || candidate.includes('BADAN AIR')) return aturanZonasi['BA'];
    if (candidate === 'EM' || candidate.includes('MANGROVE')) return aturanZonasi['EM'];
    if (candidate === 'SPS' || candidate.includes('SUAKA PESISIR')) return aturanZonasi['SPS'];
    if (candidate === 'SP' || candidate.includes('SEMPADAN PANTAI') || candidate.includes('PANTAI') || candidate.includes('PESISIR')) return aturanZonasi['SP'];
    if (candidate === 'HL' || candidate.includes('HUTAN LINDUNG')) return aturanZonasi['HL'];
    if (candidate === 'PK' || candidate.includes('PERMUKIMAN PERKOTAAN')) return aturanZonasi['PK'];
    if (candidate === 'P-1' || candidate === 'P1' || candidate.includes('KP2B') || candidate.includes('LP2B') || candidate.includes('TANAMAN PANGAN') || candidate.includes('SAWAH')) return aturanZonasi['P-1'];
    if (candidate === 'MBT' || candidate === 'MN' || candidate.includes('TAMBANG') || candidate.includes('MINERAL') || candidate.includes('BATUAN')) return aturanZonasi['MN'];
    if (candidate === 'SS' || candidate.includes('SUNGAI')) return aturanZonasi['SS'];
    if (candidate === 'DW' || candidate.includes('DANAU') || candidate.includes('WADUK') || candidate.includes('BENDUNGAN')) return aturanZonasi['DW'];
    if (candidate.includes('LGE') || candidate.includes('AIR TANAH') || candidate.includes('RESAPAN') || candidate.includes('MATA AIR') || candidate.includes('KARST')) return aturanZonasi['LGE-4'];
    if (candidate === 'CB' || candidate.includes('CAGAR')) return aturanZonasi['CB'];
    if (candidate === 'KHP' || candidate === 'HP' || candidate === 'HPT' || candidate.startsWith('HPT/') || candidate.includes('HUTAN PRODUKSI')) return aturanZonasi['KHP'];
    if (candidate === 'P-2' || candidate.includes('HORTIKULTURA')) return aturanZonasi['P-2'];
    if (candidate === 'KR' || candidate.includes('PERKEBUNAN')) return aturanZonasi['KR'];
    if (candidate === 'P-3') return aturanZonasi['P-3'];
    if (candidate === 'P-4' || candidate.includes('PETERNAKAN')) return aturanZonasi['P-4'];
    if (candidate === 'IK-1' || candidate.includes('PERIKANAN TANGKAP')) return aturanZonasi['IK-1'];
    if (candidate.startsWith('IK') || candidate.includes('PERIKANAN')) return aturanZonasi['IK-2'];
    if (candidate === 'PTL' || candidate.includes('LISTRIK')) return aturanZonasi['PTL'];
    if (candidate === 'KPI' || candidate.includes('INDUSTRI')) return aturanZonasi['KPI'];
    if (candidate === 'W' || candidate.includes('PARIWISATA') || candidate.includes('WISATA')) return aturanZonasi['W'];
    if (candidate === 'PD' || candidate.includes('PERDESAAN')) return aturanZonasi['PD'];
    if (candidate === 'HK' || candidate.includes('HANKAM') || candidate.includes('PERTAHANAN')) return aturanZonasi['HK'];
    return null;
  };

  return lookup(code) || lookup(fallbackName) || aturanZonasi['PK'];
};

export const classifyPolaRuangFeature = (feature: any): PolaRuangClassifiedResult => {
  const p = feature?.properties || {};
  const n = String(p.NAMOBJ ?? '').toLowerCase();
  const j = String(p.JNSSPR ?? '').toLowerCase();
  const o1 = String(p.ORDE01 ?? '').toLowerCase();
  const kz = String(p.kode_zona ?? p.KODE_ZONA ?? '').trim().toLowerCase();

  if (kz === 'ba' || n.includes('badan air')) {
    return {
      code: 'BA',
      name: 'Badan Air',
      category: 'lindung',
      color: '#97dbf2',
      borderColor: 'transparent',
      colorLabel: 'Biru Cerah (QGIS R:151 G:219 B:242)',
      description: 'Badan air sungai, waduk, dan jaringan perairan darat Kabupaten Purworejo.'
    };
  }

  if (kz === 'hl' || n.includes('hutan lindung') || n.includes('lindung setempat') || (o1.includes('lindung') && n.includes('hutan') && !n.includes('produksi'))) {
    return {
      code: 'HL',
      name: 'Kawasan Lindung & Konservasi Ekologis',
      category: 'lindung',
      color: '#166534',
      borderColor: '#14532d',
      colorLabel: 'Hijau Tua',
      description: 'Perlindungan kawasan resapan air, lereng curam Perbukitan Menoreh & Pegunungan Serayu Selatan.'
    };
  }

  if (kz === 'em' || n.includes('mangrove')) {
    return {
      code: 'EM',
      name: 'Kawasan Ekosistem Mangrove',
      category: 'lindung',
      color: '#2d966e',
      borderColor: 'transparent',
      colorLabel: 'Hijau Mangrove (QGIS R:45 G:150 B:110)',
      description: 'Kawasan perlindungan ekosistem mangrove pesisir selatan Purworejo (±92 Ha).'
    };
  }

  if (kz === 'sps' || n.includes('suaka pesisir')) {
    return {
      code: 'SPS',
      name: 'Suaka Pesisir',
      category: 'lindung',
      color: '#46b4be',
      borderColor: 'transparent',
      colorLabel: 'Biru Tosca (QGIS R:70 G:180 B:190)',
      description: 'Kawasan suaka pesisir selatan Kabupaten Purworejo (±827 Ha).'
    };
  }

  if (kz === 'sp' || n.includes('sempadan pantai') || n.includes('pantai')) {
    return {
      code: 'SP',
      name: 'Sempadan Pantai & Pesisir',
      category: 'lindung',
      color: '#46b4be',
      borderColor: 'transparent',
      colorLabel: 'Biru Tosca (Pesisir)',
      description: 'Sempadan garis pantai selatan Kabupaten Purworejo.'
    };
  }

  if (kz === 'ss' || n.includes('sempadan sungai') || n === 'sungai') {
    return {
      code: 'SS',
      name: 'Sempadan Sungai',
      category: 'lindung',
      color: '#0ea5e9',
      borderColor: '#0369a1',
      colorLabel: 'Biru Muda di sepanjang sungai',
      description: 'Sempadan koridor sungai DAS Bogowonto, Jali, Cokroyasan, dan Wawar.'
    };
  }

  if (kz === 'dw' || n.includes('danau') || n.includes('waduk') || n.includes('bendungan')) {
    return {
      code: 'DW',
      name: 'Kawasan Sekitar Waduk / Bendungan',
      category: 'lindung',
      color: '#60a5fa',
      borderColor: '#2563eb',
      colorLabel: 'Biru Muda',
      description: 'Kawasan perlindungan sempadan PSN Bendungan Bener dan badan air waduk.'
    };
  }

  if (kz === 'lge-4' || n.includes('cagar alam geologi') || n.includes('geologi') || n.includes('karst') || n.includes('resapan air') || n.includes('mata air') || n.includes('imbuhan')) {
    return {
      code: 'LGE-4',
      name: 'Cagar Alam Geologi & Sekitar Mata Air',
      category: 'lindung',
      color: '#fef08a',
      borderColor: '#ca8a04',
      dashArray: '4, 2',
      colorLabel: 'Kuning Pucat (Pola Tertentu)',
      description: 'Perlindungan 59 mata air, bentang alam karst Kaligesing, dan kawasan imbuhan air tanah.'
    };
  }

  if (kz === 'cb' || n.includes('cagar budaya') || n.includes('situs')) {
    return {
      code: 'CB',
      name: 'Cagar Budaya',
      category: 'lindung',
      color: '#b45309',
      borderColor: '#78350f',
      icon: '🏛️',
      colorLabel: 'Simbol Khusus (Titik/Ikon Cagar Budaya)',
      description: 'Kawasan dan 17 situs cagar budaya Kabupaten Purworejo.'
    };
  }

  if (kz === 'hpt' || kz.startsWith('hpt/') || n.includes('hutan produksi terbatas')) {
    return {
      code: 'KHP',
      subCode: 'HPT',
      name: 'Kawasan Hutan Produksi Terbatas',
      category: 'budidaya',
      color: '#4b9b37',
      borderColor: 'transparent',
      colorLabel: 'Hijau Hutan Gelap (QGIS R:75 G:155 B:55)',
      description: 'Kawasan Hutan Produksi Terbatas (±2.863 Ha).'
    };
  }
  if (kz === 'hp' || kz === 'khp' || n.includes('hutan produksi')) {
    return {
      code: 'KHP',
      subCode: 'HP',
      name: 'Kawasan Hutan Produksi Tetap',
      category: 'budidaya',
      color: '#69b437',
      borderColor: 'transparent',
      colorLabel: 'Hijau Hutan Terang (QGIS R:105 G:180 B:55)',
      description: 'Kawasan Hutan Produksi Tetap (±886 Ha).'
    };
  }

  if (kz === 'p-1' || n.includes('tanaman pangan') || n.includes('lahan pangan') || n.includes('sawah') || n.includes('kp2b') || n.includes('lp2b')) {
    return {
      code: 'P-1',
      name: 'Kawasan Tanaman Pangan',
      category: 'budidaya',
      color: '#c8f546',
      borderColor: 'transparent',
      colorLabel: 'Hijau Limau Terang (QGIS R:200 G:245 B:70)',
      description: 'Kawasan Pertanian Pangan Berkelanjutan (KP2B ±29.273 Ha).'
    };
  }

  if (kz === 'p-2' || n.includes('hortikultura')) {
    return {
      code: 'P-2',
      name: 'Kawasan Hortikultura',
      category: 'budidaya',
      color: '#e6ff4b',
      borderColor: 'transparent',
      colorLabel: 'Kuning Limau Cerah (QGIS R:230 G:255 B:75)',
      description: 'Kawasan hortikultura unggulan daerah (±12.900 Ha).'
    };
  }

  if (kz === 'kr' || n.includes('perkebunan')) {
    return {
      code: 'KR',
      name: 'Kawasan Perkebunan Rakyat',
      category: 'budidaya',
      color: '#9bdc9b',
      borderColor: 'transparent',
      colorLabel: 'Hijau Pastel (QGIS R:155 G:220 B:155)',
      description: 'Kawasan perkebunan rakyat Kabupaten Purworejo (±25.002 Ha).'
    };
  }

  if (kz === 'p-3') {
    return {
      code: 'P-3',
      name: 'Kawasan Perkebunan',
      category: 'budidaya',
      color: '#9bdc9b',
      borderColor: 'transparent',
      colorLabel: 'Hijau Pastel',
      description: 'Kawasan perkebunan Kabupaten Purworejo.'
    };
  }

  if (kz === 'p-4' || n.includes('peternakan')) {
    return {
      code: 'P-4',
      name: 'Kawasan Peternakan',
      category: 'budidaya',
      color: '#78350f',
      borderColor: '#451a03',
      colorLabel: 'Cokelat',
      description: 'Sentra peternakan Kambing PE Kaligesing & ternak produktif (±405 Ha).'
    };
  }

  if (kz === 'ik-1' || n.includes('perikanan tangkap')) {
    return {
      code: 'IK-1',
      name: 'Perikanan Tangkap',
      category: 'budidaya',
      color: '#66b2cc',
      borderColor: 'transparent',
      colorLabel: 'Biru Laut Cerah (RDTR)',
      description: 'Zona perikanan tangkap kawasan pesisir selatan & perbatasan sekitar YIA.'
    };
  }

  if (kz === 'ik-2' || n.includes('perikanan') || n.includes('ikan')) {
    return {
      code: 'IK-2',
      name: 'Kawasan Perikanan Budi Daya',
      category: 'budidaya',
      color: '#82b9d2',
      borderColor: 'transparent',
      colorLabel: 'Biru Baja Muda (QGIS R:130 G:185 B:210)',
      description: 'Kawasan perikanan tangkap & budidaya tambak pesisir (±1.137 Ha).'
    };
  }

  if (kz === 'mbt' || kz === 'mn' || n.includes('pertambangan') || n.includes('mineral') || n.includes('batuan')) {
    return {
      code: 'MN',
      subCode: 'MBT',
      name: 'Kawasan Peruntukan Pertambangan Batuan',
      category: 'budidaya',
      color: '#5f7391',
      borderColor: 'transparent',
      colorLabel: 'Abu-abu Kebiruan (QGIS R:95 G:115 B:145)',
      description: 'Wilayah peruntukan pertambangan batuan berizin (±96 Ha di Kec. Bagelen).'
    };
  }

  if (kz === 'ptl' || n.includes('pembangkit') || n.includes('listrik') || n.includes('plta') || n.includes('pltm')) {
    return {
      code: 'PTL',
      name: 'Kawasan Pembangkit Tenaga Listrik',
      category: 'budidaya',
      color: '#eab308',
      borderColor: '#ca8a04',
      icon: '⚡',
      colorLabel: 'Simbol Khusus (Ikon Listrik ⚡)',
      description: 'Infrastruktur Gardu Induk 150 kV dan jaringan kelistrikan.'
    };
  }

  if (kz === 'kpi' || n.includes('industri')) {
    return {
      code: 'KPI',
      name: 'Kawasan Peruntukan Industri',
      category: 'budidaya',
      color: '#690000',
      borderColor: 'transparent',
      colorLabel: 'Merah Marun Gelap (QGIS R:105 G:0 B:0)',
      description: 'Kawasan Peruntukan Industri (±1.250 Ha) koridor selatan Purworejo.'
    };
  }

  if (kz === 'w' || n.includes('wisata') || n.includes('pariwisata')) {
    return {
      code: 'W',
      name: 'Kawasan Pariwisata',
      category: 'budidaya',
      color: '#ffa5ff',
      borderColor: 'transparent',
      colorLabel: 'Merah Muda Magenta (QGIS R:255 G:165 B:255)',
      description: 'Kawasan pariwisata strategis BOB Menoreh, Goa Seplawan, & pesisir selatan.'
    };
  }

  if (kz === 'pk' || n.includes('permukiman perkotaan') || n.includes('perkotaan')) {
    return {
      code: 'PK',
      name: 'Kawasan Permukiman Perkotaan',
      category: 'budidaya',
      color: '#f59b1e',
      borderColor: 'transparent',
      colorLabel: 'Oranye Cerah (QGIS R:245 G:155 B:30)',
      description: 'Kawasan permukiman perkotaan PKL Purworejo, PKL Kutoarjo, dan Border City YIA.'
    };
  }

  if (kz === 'pd' || n.includes('permukiman perdesaan') || n.includes('perdesaan')) {
    return {
      code: 'PD',
      name: 'Kawasan Permukiman Perdesaan',
      category: 'budidaya',
      color: '#eb9b3c',
      borderColor: 'transparent',
      colorLabel: 'Oranye Hangat (QGIS R:235 G:155 B:60)',
      description: 'Kawasan permukiman perdesaan Kabupaten Purworejo (±18.863 Ha).'
    };
  }

  if (kz === 'hk' || n.includes('pertahanan') || n.includes('keamanan') || n.includes('hankam') || n.includes('militer')) {
    return {
      code: 'HK',
      name: 'Kawasan Pertahanan dan Keamanan',
      category: 'budidaya',
      color: '#9b00ff',
      borderColor: 'transparent',
      colorLabel: 'Ungu Terang (QGIS R:155 G:0 B:255)',
      description: 'Kawasan pertahanan dan keamanan TNI/Polri Kabupaten Purworejo (±71 Ha).'
    };
  }

  if (kz === 'bj' || n.includes('badan jalan')) {
    return {
      code: 'BJ',
      name: 'Badan Jalan',
      category: 'budidaya',
      color: '#eb1e1e',
      borderColor: 'transparent',
      colorLabel: 'Merah Terang (RDTR)',
      description: 'Ruang milik jalan pada RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'ps' || n.includes('perlindungan setempat')) {
    return {
      code: 'PS',
      name: 'Perlindungan Setempat',
      category: 'lindung',
      color: '#00d28c',
      borderColor: 'transparent',
      colorLabel: 'Hijau Tosca Cerah (RDTR)',
      description: 'Zona perlindungan setempat dan sempadan di RDTR Perkotaan.'
    };
  }
  if (kz === 'rth-1' || n.includes('rimba kota')) {
    return {
      code: 'RTH-1',
      name: 'Rimba Kota',
      category: 'lindung',
      color: '#0f6e0f',
      borderColor: 'transparent',
      colorLabel: 'Hijau Hutan Kota (RDTR)',
      description: 'Zona Rimba Kota RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'rth-2' || n.includes('taman kota')) {
    return {
      code: 'RTH-2',
      name: 'Taman Kota',
      category: 'lindung',
      color: '#3ca028',
      borderColor: 'transparent',
      colorLabel: 'Hijau Taman Kota (RDTR)',
      description: 'Zona Taman Kota RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'rth-3' || n.includes('taman kecamatan')) {
    return {
      code: 'RTH-3',
      name: 'Taman Kecamatan',
      category: 'lindung',
      color: '#46aa32',
      borderColor: 'transparent',
      colorLabel: 'Hijau Taman (RDTR)',
      description: 'Zona Taman Kecamatan RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'rth-4' || n.includes('taman kelurahan')) {
    return {
      code: 'RTH-4',
      name: 'Taman Kelurahan',
      category: 'lindung',
      color: '#50be32',
      borderColor: 'transparent',
      colorLabel: 'Hijau Taman Kelurahan (RDTR)',
      description: 'Zona Taman Kelurahan RDTR Perbatasan Sekitar YIA.'
    };
  }
  if (kz === 'rth-5' || n.includes('taman rw')) {
    return {
      code: 'RTH-5',
      name: 'Taman RW',
      category: 'lindung',
      color: '#5ad23c',
      borderColor: 'transparent',
      colorLabel: 'Hijau Taman RW (RDTR)',
      description: 'Zona Taman RW RDTR Perbatasan Sekitar YIA.'
    };
  }
  if (kz === 'rth-8' || n.includes('taman rt')) {
    return {
      code: 'RTH-8',
      name: 'Taman RT',
      category: 'lindung',
      color: '#6edc46',
      borderColor: 'transparent',
      colorLabel: 'Hijau Taman RT (RDTR)',
      description: 'Zona Taman RT RDTR Perbatasan Sekitar YIA.'
    };
  }
  if (kz === 'rth-6' || n.includes('pemakaman')) {
    return {
      code: 'RTH-6',
      name: 'Pemakaman',
      category: 'lindung',
      color: '#5ae678',
      borderColor: 'transparent',
      colorLabel: 'Hijau Cerah (RDTR)',
      description: 'Zona RTH Pemakaman RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'rth-7' || n.includes('jalur hijau')) {
    return {
      code: 'RTH-7',
      name: 'Jalur Hijau',
      category: 'lindung',
      color: '#64c832',
      borderColor: 'transparent',
      colorLabel: 'Hijau Jalur (RDTR)',
      description: 'Zona RTH Jalur Hijau RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'r-2' || n.includes('perumahan kepadatan tinggi')) {
    return {
      code: 'R-2',
      name: 'Perumahan Kepadatan Tinggi',
      category: 'budidaya',
      color: '#ffaa00',
      borderColor: 'transparent',
      colorLabel: 'Oranye Kuning (RDTR)',
      description: 'Zona Perumahan Kepadatan Tinggi RDTR Perkotaan.'
    };
  }
  if (kz === 'r-3' || n.includes('perumahan kepadatan sedang')) {
    return {
      code: 'R-3',
      name: 'Perumahan Kepadatan Sedang',
      category: 'budidaya',
      color: '#ffd000',
      borderColor: 'transparent',
      colorLabel: 'Kuning Emas (RDTR)',
      description: 'Zona Perumahan Kepadatan Sedang RDTR Perkotaan.'
    };
  }
  if (kz === 'r-4' || n.includes('perumahan kepadatan rendah')) {
    return {
      code: 'R-4',
      name: 'Perumahan Kepadatan Rendah',
      category: 'budidaya',
      color: '#ffff73',
      borderColor: 'transparent',
      colorLabel: 'Kuning Pucat (RDTR)',
      description: 'Zona Perumahan Kepadatan Rendah RDTR Perkotaan.'
    };
  }
  if (kz === 'k-1' || n.includes('perdagangan dan jasa skala kota')) {
    return {
      code: 'K-1',
      name: 'Perdagangan dan Jasa Skala Kota',
      category: 'budidaya',
      color: '#ff3232',
      borderColor: 'transparent',
      colorLabel: 'Merah Komersial (RDTR)',
      description: 'Zona Perdagangan dan Jasa Skala Kota RDTR Perkotaan.'
    };
  }
  if (kz === 'k-2' || n.includes('perdagangan dan jasa skala wp')) {
    return {
      code: 'K-2',
      name: 'Perdagangan dan Jasa Skala WP',
      category: 'budidaya',
      color: '#ff6464',
      borderColor: 'transparent',
      colorLabel: 'Merah Muda Komersial (RDTR)',
      description: 'Zona Perdagangan dan Jasa Skala WP RDTR Perkotaan.'
    };
  }
  if (kz === 'k-3' || n.includes('perdagangan dan jasa skala swp')) {
    return {
      code: 'K-3',
      name: 'Perdagangan dan Jasa Skala SWP',
      category: 'budidaya',
      color: '#ff9696',
      borderColor: 'transparent',
      colorLabel: 'Merah Pastel Komersial (RDTR)',
      description: 'Zona Perdagangan dan Jasa Skala SWP RDTR Perkotaan.'
    };
  }
  if (kz === 'kt' || n.includes('perkantoran')) {
    return {
      code: 'KT',
      name: 'Perkantoran',
      category: 'budidaya',
      color: '#9b9b9b',
      borderColor: 'transparent',
      colorLabel: 'Abu-abu Perkantoran (RDTR)',
      description: 'Zona Perkantoran RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'c-1' || n.includes('campuran intensitas tinggi')) {
    return {
      code: 'C-1',
      name: 'Campuran Intensitas Tinggi',
      category: 'budidaya',
      color: '#ff6e00',
      borderColor: 'transparent',
      colorLabel: 'Oranye Tua Campuran (RDTR)',
      description: 'Zona Campuran Intensitas Tinggi RDTR Perkotaan.'
    };
  }
  if (kz === 'c-2' || n.includes('campuran intensitas menengah')) {
    return {
      code: 'C-2',
      name: 'Campuran Intensitas Menengah/Sedang',
      category: 'budidaya',
      color: '#ff9632',
      borderColor: 'transparent',
      colorLabel: 'Oranye Sedang Campuran (RDTR)',
      description: 'Zona Campuran Intensitas Menengah/Sedang RDTR Perkotaan.'
    };
  }
  if (kz === 'spu-1' || n.includes('spu skala kota')) {
    return {
      code: 'SPU-1',
      name: 'SPU Skala Kota',
      category: 'budidaya',
      color: '#aa00aa',
      borderColor: 'transparent',
      colorLabel: 'Magenta Tua SPU (RDTR)',
      description: 'Sarana Pelayanan Umum Skala Kota RDTR Perkotaan.'
    };
  }
  if (kz === 'spu-2' || n.includes('spu skala kecamatan')) {
    return {
      code: 'SPU-2',
      name: 'SPU Skala Kecamatan',
      category: 'budidaya',
      color: '#c832c8',
      borderColor: 'transparent',
      colorLabel: 'Ungu Magenta SPU (RDTR)',
      description: 'Sarana Pelayanan Umum Skala Kecamatan RDTR Perkotaan.'
    };
  }
  if (kz === 'spu-3' || n.includes('spu skala kelurahan')) {
    return {
      code: 'SPU-3',
      name: 'SPU Skala Kelurahan',
      category: 'budidaya',
      color: '#e664e6',
      borderColor: 'transparent',
      colorLabel: 'Ungu Muda SPU (RDTR)',
      description: 'Sarana Pelayanan Umum Skala Kelurahan RDTR Perkotaan.'
    };
  }
  if (kz === 'ipa' || n.includes('ipam') || n.includes('pengolahan air minum')) {
    return {
      code: 'IPA',
      name: 'Instalasi Pengolahan Air Minum (IPAM)',
      category: 'budidaya',
      color: '#0070ff',
      borderColor: 'transparent',
      colorLabel: 'Biru Infrastruktur (RDTR)',
      description: 'Zona Instalasi Pengolahan Air Minum (IPAM) RDTR Perkotaan.'
    };
  }
  if (kz === 'pp' || n.includes('persampahan')) {
    return {
      code: 'PP',
      name: 'Pengelolaan Persampahan',
      category: 'budidaya',
      color: '#8c5a2b',
      borderColor: 'transparent',
      colorLabel: 'Cokelat Infrastruktur (RDTR)',
      description: 'Zona Pengelolaan Persampahan RDTR Perkotaan.'
    };
  }
  if (kz === 'pg' || n.includes('pergudangan')) {
    return {
      code: 'PG',
      name: 'Pergudangan',
      category: 'budidaya',
      color: '#785050',
      borderColor: 'transparent',
      colorLabel: 'Cokelat Keabuan (RDTR)',
      description: 'Zona Pergudangan RDTR Perkotaan Purworejo–Kutoarjo.'
    };
  }
  if (kz === 'tr' || n.includes('transportasi')) {
    return {
      code: 'TR',
      name: 'Transportasi',
      category: 'budidaya',
      color: '#d92626',
      borderColor: 'transparent',
      colorLabel: 'Merah Transportasi (RDTR)',
      description: 'Zona Transportasi RDTR Perbatasan Sekitar YIA.'
    };
  }

  const isLindungFallback = j === '1' || j.includes('lindung');
  return {
    code: isLindungFallback ? 'HL' : 'PD',
    name: p.NAMOBJ || 'Pola Ruang Lainnya',
    category: isLindungFallback ? 'lindung' : 'budidaya',
    color: '#d0f2b8',
    borderColor: '#6e6e6e',
    colorLabel: 'Hijau Pucat Lainnya (QGIS R:208 G:242 B:184)',
    description: typeof p.JNSSPR === 'string' ? p.JNSSPR : 'Kawasan peruntukan pola ruang RTRW.'
  };
};

export const normalizeKecamatanName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/^kecamatan\s+|^kec\.?\s+/i, '')
    .replace(/[^a-z0-9]/g, '');

export const getKecamatanColor = (adm3_name: string): string => {
  const norm = normalizeKecamatanName(adm3_name);
  if (norm === 'purworejo') return '#FFB6C1';
  if (norm === 'kutoarjo') return '#FA8072';
  if (norm === 'banyuurip') return '#D4E157';
  if (norm === 'bayan') return '#AFEEEE';
  if (norm === 'grabag') return '#F5DEB3';
  if (norm === 'ngombol') return '#FFFACD';
  if (norm === 'purwodadi') return '#FFDAB9';
  if (norm === 'bagelen') return '#87CEEB';
  if (norm === 'kaligesing') return '#6B8E23';
  if (norm === 'butuh') return '#FFFF99';
  if (norm === 'pituruh') return '#C1FFC1';
  if (norm === 'kemiri') return '#98FB98';
  if (norm === 'bruno') return '#8FBC8F';
  if (norm === 'gebang') return '#B4CDA0';
  if (norm === 'loano') return '#FFA07A';
  if (norm === 'bener') return '#E6E6FA';
  return '#B4CDA0';
};

export const getPolaRuangColor = (adm3_name: string): { color: string; label: string } => {
  const norm = normalizeKecamatanName(adm3_name);
  if (norm === 'kaligesing' || norm === 'bruno' || norm === 'bener') {
    return { color: '#4b9b37', label: 'HPT/HP & W (Hutan Produksi, Resapan Menoreh & Bendungan Bener)' };
  }
  if (norm === 'grabag' || norm === 'ngombol' || norm === 'purwodadi') {
    return { color: '#690000', label: 'KPI & SPS (KSK Industri Selatan & Suaka Pesisir)' };
  }
  if (norm === 'purworejo' || norm === 'kutoarjo' || norm === 'bayan') {
    return { color: '#f59b1e', label: 'PK (Permukiman Perkotaan PKL)' };
  }
  return { color: '#c8f546', label: 'P-1 (Kawasan Tanaman Pangan KP2B)' };
};

export const getStrukturRuangColor = (adm3_name: string): { color: string; label: string } => {
  const norm = normalizeKecamatanName(adm3_name);
  if (norm === 'purworejo' || norm === 'kutoarjo') {
    return { color: '#4f46e5', label: 'Pusat Kegiatan Lokal (PKL)' };
  }
  if (norm === 'purwodadi' || norm === 'grabag' || norm === 'kemiri' || norm === 'pituruh' || norm === 'bruno' || norm === 'bener') {
    return { color: '#7c3aed', label: 'Pusat Pelayanan Kawasan (PPK)' };
  }
  return { color: '#475569', label: 'Pusat Pelayanan Lingkungan (PPL)' };
};

export const findMatchingKecamatanPreset = (
  adm3_name: string,
  list: KecamatanBoneBolango[] = KECAMATAN_BONE_BOLANGO
): KecamatanBoneBolango => {
  const cleanName = normalizeKecamatanName(adm3_name);
  const exact = list.find((k) => normalizeKecamatanName(k.name) === cleanName);
  if (exact) return exact;
  const partial = list.find((k) => {
    const kClean = normalizeKecamatanName(k.name);
    return cleanName.includes(kClean) || kClean.includes(cleanName);
  });
  return partial || list[0];
};

export interface ExtractedAdminFeatureProps {
  admName: string;
  areaKm2: number | undefined;
  areaLabel: string;
  pcode: string;
}

export const extractAdminFeatureProps = (
  rawProps: Record<string, any> | undefined,
  fallbackPreset?: KecamatanBoneBolango
): ExtractedAdminFeatureProps => {
  const props = rawProps || {};
  const admName = String(
    props.adm3_name ||
      props.WADMKC ||
      props.KECAMATAN ||
      props.NAMOBJ ||
      fallbackPreset?.name ||
      'Purworejo'
  );

  let areaKm2: number | undefined;
  if (typeof props.area_sqkm === 'number' || (props.area_sqkm && !Number.isNaN(Number(props.area_sqkm)))) {
    areaKm2 = Number(Number(props.area_sqkm).toFixed(2));
  } else if (typeof props.LUASWH === 'number' || (props.LUASWH && !Number.isNaN(Number(props.LUASWH)))) {
    areaKm2 = Number(Number(props.LUASWH).toFixed(2));
  } else if (typeof props.Shape_Area === 'number' || (props.Shape_Area && !Number.isNaN(Number(props.Shape_Area)))) {
    areaKm2 = Number((Number(props.Shape_Area) / 1_000_000).toFixed(2));
  } else if (fallbackPreset?.areaKm2) {
    areaKm2 = fallbackPreset.areaKm2;
  }

  const areaLabel = areaKm2 !== undefined ? `${areaKm2.toFixed(2)} km²` : '';

  const rawCode =
    props.adm3_pcode ??
    props.KDPBPS ??
    props.OBJECTID ??
    props.OBJECTID_1 ??
    fallbackPreset?.id ??
    '';

  return {
    admName,
    areaKm2,
    areaLabel,
    pcode: rawCode !== '' && rawCode !== undefined && rawCode !== null ? String(rawCode) : '-'
  };
};

export const toDMS = (dec: number, isLat: boolean): string => {
  const dir = isLat ? (dec >= 0 ? 'N' : 'S') : dec >= 0 ? 'E' : 'W';
  const abs = Math.abs(dec);
  const deg = Math.floor(abs);
  const minDec = (abs - deg) * 60;
  const min = Math.floor(minDec);
  const sec = Math.round((minDec - min) * 60);
  return `${deg}°${min}'${sec}"${dir}`;
};

export interface KkprFeasibilityParams {
  zone: SpatialZone;
  selectedActivity: string;
  landAreaM2: number;
  footprintM2: number;
  totalFloorAreaM2: number;
  greenSpaceM2: number;
  frontSetbackM: number;
  recommendationCode?: string;
}

export const calculateKkprFeasibility = ({
  zone,
  selectedActivity,
  landAreaM2,
  footprintM2,
  totalFloorAreaM2,
  greenSpaceM2,
  frontSetbackM,
  recommendationCode
}: KkprFeasibilityParams): KKPRCalculationResult => {
  const safeLandArea = landAreaM2 > 0 ? landAreaM2 : 1;
  const kdbAchieved = Number(((footprintM2 / safeLandArea) * 100).toFixed(1));
  const klbAchieved = Number((totalFloorAreaM2 / safeLandArea).toFixed(2));
  const kdhAchieved = Number(((greenSpaceM2 / safeLandArea) * 100).toFixed(1));

  const isKdbValid = kdbAchieved <= zone.kdbMax;
  const isKlbValid = klbAchieved <= zone.klbMax;
  const isKdhValid = kdhAchieved >= zone.kdhMin;
  const isGsbValid = frontSetbackM >= zone.gsbMin;

  const actLower = selectedActivity.toLowerCase();
  const isProhibited = zone.prohibitedUses.some(
    (p) => actLower.includes(p.toLowerCase()) || p.toLowerCase().includes(actLower)
  );
  const isConditional = zone.conditionalUses.some(
    (c) => actLower.includes(c.toLowerCase()) || c.toLowerCase().includes(actLower)
  );

  let status: 'SESUAI' | 'BERSYARAT' | 'TIDAK_SESUAI' = 'SESUAI';
  const notes: string[] = [];
  const requiredStudies: string[] = [];

  if (isProhibited || !isKdbValid || !isKlbValid) {
    status = 'TIDAK_SESUAI';
    if (!isKdbValid) {
      notes.push(
        `Luas tapak bangunan melebihi KDB maksimum (${kdbAchieved}% > ${zone.kdbMax}%). Kurangi luas lantai dasar.`
      );
    }
    if (!isKlbValid) {
      notes.push(
        `Koefisien Lantai Bangunan melebihi batas (${klbAchieved} > ${zone.klbMax}). Kurangi total lantai.`
      );
    }
    if (isProhibited) {
      notes.push(`Kegiatan '${selectedActivity}' dilarang pada peruntukan ${zone.name}.`);
    }
  } else if (isConditional || !isKdhValid || !isGsbValid) {
    status = 'BERSYARAT';
    if (!isKdhValid) {
      notes.push(
        `Area hijau berpori kurang dari batas minimum (${kdhAchieved}% < ${zone.kdhMin}%). Tambahkan area taman resapan.`
      );
    }
    if (!isGsbValid) {
      notes.push(`Jarak sempadan depan kurang dari standar (${frontSetbackM}m < ${zone.gsbMin}m).`);
    }
    if (isConditional) {
      notes.push(
        `Kegiatan masuk kategori bersyarat (B). Wajib melampirkan persetujuan lingkungan atau kajian teknis khusus.`
      );
    }
    requiredStudies.push('Kajian Pengelolaan Air Larian (Zero Run-Off)', 'Analisis Bangunan Hijau (BGH)');
  } else {
    status = 'SESUAI';
    notes.push('Seluruh indikator intensitas dan pola pemanfaatan ruang memenuhi standar RTRW Purworejo.');
    requiredStudies.push('Dokumen Standar SPPL / UKL-UPL', 'Pengajuan Persetujuan Bangunan Gedung (PBG)');
  }

  return {
    isFeasible: status !== 'TIDAK_SESUAI',
    status,
    kdbAchieved,
    kdbStatus: isKdbValid,
    klbAchieved,
    klbStatus: isKlbValid,
    kdhAchieved,
    kdhStatus: isKdhValid,
    gsbStatus: isGsbValid,
    notes,
    requiredStudies,
    recommendationCode: recommendationCode || `KKPR-REC-${zone.code}-2026`
  };
};

export interface BuildingIntensityInput {
  planName: string;
  zoneLabel: string;
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  kdbDisplay: string;
  klbDisplay: string;
  kdhDisplay: string;
  isTd?: boolean;
  landAreaM2: number;
  footprintM2: number;
  buildingFloors: number;
  greenSpaceM2: number;
}

export interface BuildingIntensityResult {
  status: 'SESUAI' | 'BERSYARAT' | 'TIDAK_SESUAI';
  isFeasible: boolean;
  isTd: boolean;
  kdbAchieved: number;
  kdbStatus: boolean;
  klbAchieved: number;
  klbStatus: boolean;
  totalFloorAreaM2: number;
  kdhAchieved: number;
  kdhStatus: boolean;
  notes: string[];
}

export const calculateIntensitasBangunan = ({
  planName,
  zoneLabel,
  kdbMax,
  klbMax,
  kdhMin,
  kdbDisplay,
  klbDisplay,
  kdhDisplay,
  isTd = false,
  landAreaM2,
  footprintM2,
  buildingFloors,
  greenSpaceM2,
}: BuildingIntensityInput): BuildingIntensityResult => {
  const safeLandArea = landAreaM2 > 0 ? landAreaM2 : 1;
  const safeFloors = Math.max(1, buildingFloors);
  const safeFootprint = Math.max(0, footprintM2);
  const safeGreenSpace = Math.max(0, greenSpaceM2);

  const totalFloorAreaM2 = Number((safeFootprint * safeFloors).toFixed(2));
  const kdbAchieved = Number(((safeFootprint / safeLandArea) * 100).toFixed(1));
  const klbAchieved = Number(((safeFootprint * safeFloors) / safeLandArea).toFixed(2));
  const kdhAchieved = Number(((safeGreenSpace / safeLandArea) * 100).toFixed(1));

  if (isTd) {
    return {
      status: 'TIDAK_SESUAI',
      isFeasible: false,
      isTd: true,
      kdbAchieved,
      kdbStatus: false,
      klbAchieved,
      klbStatus: false,
      totalFloorAreaM2,
      kdhAchieved,
      kdhStatus: false,
      notes: [
        `Pembangunan gedung pada zona/subzona "${zoneLabel}" (${planName}) berstatus TD (Tidak Diizinkan).`,
      ],
    };
  }

  const kdbStatus = kdbAchieved <= kdbMax;
  const klbStatus = klbAchieved <= klbMax;
  const kdhStatus = kdhAchieved >= kdhMin;

  let status: 'SESUAI' | 'BERSYARAT' | 'TIDAK_SESUAI' = 'SESUAI';
  const notes: string[] = [];

  if (!kdbStatus || !klbStatus) {
    status = 'TIDAK_SESUAI';
    if (!kdbStatus) {
      notes.push(
        `Luas tapak dasar melebihi KDB maksimum (${kdbAchieved}% > ${kdbDisplay}). Kurangi luas tapak dasar bangunan.`
      );
    }
    if (!klbStatus) {
      notes.push(
        `KLB hasil simulasi melebihi batas maksimum (${klbAchieved} > ${klbDisplay}). Kurangi luas tapak dasar atau jumlah lantai bangunan.`
      );
    }
    if (!kdhStatus) {
      notes.push(
        `Area hijau / resapan kurang dari KDH minimum (${kdhAchieved}% < ${kdhDisplay}). Tambahkan area taman resapan.`
      );
    }
  } else if (!kdhStatus) {
    status = 'BERSYARAT';
    notes.push(
      `Area hijau / resapan kurang dari batas minimum (${kdhAchieved}% < ${kdhDisplay}). Tambahkan area taman resapan.`
    );
  } else {
    status = 'SESUAI';
    notes.push(
      `Seluruh indikator intensitas bangunan (KDB, KLB, dan KDH) memenuhi ketentuan "${zoneLabel}" pada ${planName}.`
    );
  }

  return {
    status,
    isFeasible: status !== 'TIDAK_SESUAI',
    isTd: false,
    kdbAchieved,
    kdbStatus,
    klbAchieved,
    klbStatus,
    totalFloorAreaM2,
    kdhAchieved,
    kdhStatus,
    notes,
  };
};
