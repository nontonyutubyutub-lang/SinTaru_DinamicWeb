import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { soundEffects } from '../utils/audio';
import {
  PmtilesVectorLayerController,
  PmtilesFeatureStub
} from '../utils/pmtilesLayer';
import {
  getStrukturRuangLineStyle,
  classifyStrukturPerkotaanPoint
} from '../utils/strukturRuangStyle';
import {
  AturanZonasiItem,
  PolaRuangClassifiedResult,
  aturanZonasi,
  getAturanZonasi,
  classifyPolaRuangFeature,
  findMatchingKecamatanPreset,
  extractAdminFeatureProps,
  toDMS
} from '../utils/spatialRules';
import {
  KETENTUAN_PEMANFAATAN_RTRW_CSV_DATA,
  RtrwKetentuanRow,
  parseKetentuanPemanfaatanCsv,
  getKetentuanPemanfaatanForRtrwZone
} from '../utils/ketentuanPemanfaatanRtrw';
import {
  INTENSITAS_PWJ_KTA_FALLBACK,
  INTENSITAS_BORDER_YIA_FALLBACK,
  RdtrIntensitasRow,
  parseRdtrIntensitasCsv,
  resolveRdtrIntensitas
} from '../utils/rdtrIntensitas';
import {
  IntersectApiResponse,
  TARGET_LAYER_OPTIONS,
  TargetLayerKey
} from '../types/intersect';
import {
  downloadIntersectResult,
  uploadAndIntersectPolygon
} from '../utils/intersectApi';
import { IntersectResultPanel } from './IntersectResultPanel';
export {
  aturanZonasi,
  getAturanZonasi,
  classifyPolaRuangFeature
};
export type { AturanZonasiItem, PolaRuangClassifiedResult };
import {
  ArrowLeft,
  Compass,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Printer,
  ChevronRight,
  X,
  Layers,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Navigation,
  Landmark,
  Trees,
  Network,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  MapPin,
  Ruler,
  RotateCcw,
  Home,
  UploadCloud,
  FileCheck,
  Sliders,
  Check,
  Search,
  BookOpen,
  FolderTree,
  Sparkles,
  LocateFixed,
  Info,
  ExternalLink,
  Loader2,
  BarChart3
} from 'lucide-react';

interface CekItrPageProps {
  onBackToHome: () => void;
  onOpenKkprCalc: (zoneCode?: string, sourceLayer?: string, subZoneName?: string) => void;
}

export type DrawerTab = 'basemap' | 'legenda' | 'layer';
export type MapTheme = 'administrasi' | 'pola_ruang' | 'struktur_ruang';

// Konfigurasi sumber <iframe> Ketentuan ITBX per sub-layer RDTR
const RDTR_ITBX_IFRAME_CONFIG = {
  pwjKta: {
    title: 'Ketentuan ITBX — RDTR Perkotaan Purworejo-Kutoarjo',
    subtitle: 'Matriks Kegiatan dan Ketentuan Pemanfaatan Ruang (ITBX)',
    src: '/ITBX_Purworejo_Kutoarjo.html?embed=1',
  },
  borderYia: {
    title: 'Ketentuan ITBX — RDTR Perbatasan Sekitar YIA',
    subtitle: 'Matriks Kegiatan dan Ketentuan Pemanfaatan Ruang (ITBX)',
    src: '/ITBX_Perbatasan_YIA.html?embed=1',
  },
} as const;


interface ClickedItrResult {
  lat: number;
  lng: number;
  desaName?: string;
  kecamatanName: string;
  kodeWilayah?: string;
  luasKm2?: number;
  zoneCode: string;
  zoneName: string;
  category: string;
  status: 'SESUAI' | 'BERSYARAT' | 'TIDAK_DIIZINKAN';
  statusLabel: string;
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  kdbDisplay?: string;
  klbDisplay?: string;
  kdhDisplay?: string;
  intensitasNote?: string;
  description: string;
  permitRecommendations: string[];
  aturan?: AturanZonasiItem;
  polygonProps?: any;
  isOutsideBoneBolango?: boolean;
  sourceLayer?: string;
}

// 16 Kecamatan Kabupaten Purworejo (Perda No. 10 Tahun 2021 tentang RTRW 2021–2041)
export interface LegendKecamatanItem {
  name: string;
  codeName: string;
  colorHex: string;
  colorLabel: string;
}

export const RTRW_HAL_106_KECAMATAN_COLORS: LegendKecamatanItem[] = [
  { name: 'Kec. Purworejo', codeName: 'Purworejo', colorHex: '#FFB6C1', colorLabel: 'Merah Muda/Pink Pastel' },
  { name: 'Kec. Kutoarjo', codeName: 'Kutoarjo', colorHex: '#FA8072', colorLabel: 'Merah Bata Muda/Salmon' },
  { name: 'Kec. Banyuurip', codeName: 'Banyuurip', colorHex: '#D4E157', colorLabel: 'Hijau Lime' },
  { name: 'Kec. Bayan', codeName: 'Bayan', colorHex: '#AFEEEE', colorLabel: 'Hijau Tosca Muda' },
  { name: 'Kec. Grabag', codeName: 'Grabag', colorHex: '#F5DEB3', colorLabel: 'Krem/Cokelat Muda' },
  { name: 'Kec. Ngombol', codeName: 'Ngombol', colorHex: '#FFFACD', colorLabel: 'Kuning Pucat' },
  { name: 'Kec. Purwodadi', codeName: 'Purwodadi', colorHex: '#FFDAB9', colorLabel: 'Oranye Pastel' },
  { name: 'Kec. Bagelen', codeName: 'Bagelen', colorHex: '#87CEEB', colorLabel: 'Biru Langit Cerah' },
  { name: 'Kec. Kaligesing', codeName: 'Kaligesing', colorHex: '#6B8E23', colorLabel: 'Hijau Tua/Forest Green' },
  { name: 'Kec. Butuh', codeName: 'Butuh', colorHex: '#FFFF99', colorLabel: 'Kuning Cerah' },
  { name: 'Kec. Pituruh', codeName: 'Pituruh', colorHex: '#C1FFC1', colorLabel: 'Hijau Pupus' },
  { name: 'Kec. Kemiri', codeName: 'Kemiri', colorHex: '#98FB98', colorLabel: 'Hijau Muda Pastel' },
  { name: 'Kec. Bruno', codeName: 'Bruno', colorHex: '#8FBC8F', colorLabel: 'Hijau Zaitun Muda' },
  { name: 'Kec. Gebang', codeName: 'Gebang', colorHex: '#B4CDA0', colorLabel: 'Hijau Teh' },
  { name: 'Kec. Loano', codeName: 'Loano', colorHex: '#FFA07A', colorLabel: 'Oranye Terracotta' },
  { name: 'Kec. Bener', codeName: 'Bener', colorHex: '#E6E6FA', colorLabel: 'Ungu Lavender' },
];

export interface PolaRuangCategoryStandard {
  code: string;
  subCode?: string;
  name: string;
  category: 'lindung' | 'budidaya';
  color: string;
  borderColor: string;
  colorLabel: string;
  patternLabel?: string;
  icon?: string;
  featureCount?: number;
  subcategories?: {
    code: string;
    name: string;
    color: string;
    borderColor: string;
    colorLabel: string;
    featureCount?: number;
  }[];
  description: string;
}

export const POLA_RUANG_LINDUNG_STANDAR: PolaRuangCategoryStandard[] = [
  {
    code: 'BA',
    name: 'Badan Air (Sungai & Perairan Darat)',
    category: 'lindung',
    color: '#97dbf2',
    borderColor: 'transparent',
    colorLabel: 'Biru Cerah (R:151 G:219 B:242)',
    description: 'Badan air sungai, waduk, dan perairan darat Kabupaten Purworejo.'
  },
  {
    code: 'HL',
    name: 'Kawasan Lindung & Konservasi Ekologis',
    category: 'lindung',
    color: '#166534',
    borderColor: '#14532d',
    colorLabel: 'Hijau Tua',
    description: 'Perlindungan kawasan resapan air, lereng curam Perbukitan Menoreh & Pegunungan Serayu Selatan.'
  },
  {
    code: 'EM',
    name: 'Kawasan Ekosistem Mangrove (±92 Ha)',
    category: 'lindung',
    color: '#2d966e',
    borderColor: 'transparent',
    colorLabel: 'Hijau Mangrove (R:45 G:150 B:110)',
    description: 'Pelindungan ekosistem vegetasi mangrove pesisir selatan Kabupaten Purworejo.'
  },
  {
    code: 'SPS',
    name: 'Suaka Pesisir (±827 Ha)',
    category: 'lindung',
    color: '#46b4be',
    borderColor: 'transparent',
    colorLabel: 'Biru Tosca (R:70 G:180 B:190)',
    description: 'Suaka pesisir dan perlindungan habitat pesisir selatan Kabupaten Purworejo.'
  },
  {
    code: 'SS',
    name: 'Sempadan Sungai (Bogowonto, Jali, Wawar)',
    category: 'lindung',
    color: '#0ea5e9',
    borderColor: '#0369a1',
    colorLabel: 'Biru Muda di sepanjang sungai',
    description: 'Perlindungan koridor sungai besar dan kecil (DAS Bogowonto, Jali, Cokroyasan, Wawar).'
  },
  {
    code: 'DW',
    name: 'Kawasan Sekitar Waduk / Bendungan Bener',
    category: 'lindung',
    color: '#60a5fa',
    borderColor: '#2563eb',
    colorLabel: 'Biru Muda',
    description: 'Zona perlindungan sempadan PSN Bendungan Bener (Kec. Bener) dan embung strategis.'
  },
  {
    code: 'LGE-4',
    name: 'Cagar Alam Geologi & Sekitar Mata Air',
    category: 'lindung',
    color: '#fef08a',
    borderColor: '#ca8a04',
    colorLabel: 'Kuning Pucat',
    patternLabel: 'Pola garis aksen resapan',
    description: 'Pelindungan 59 titik mata air, bentang alam karst Kaligesing, dan kawasan imbuhan air tanah.'
  },
  {
    code: 'CB',
    name: 'Kawasan Cagar Budaya (17 Situs)',
    category: 'lindung',
    color: '#b45309',
    borderColor: '#78350f',
    colorLabel: 'Simbol khusus (titik/ikon)',
    icon: '🏛️',
    description: '17 situs cagar budaya Kabupaten Purworejo (Masjid Agung, Museum Tosan Aji, Pendopo, dll.).'
  }
];

export const POLA_RUANG_BUDIDAYA_STANDAR: PolaRuangCategoryStandard[] = [
  {
    code: 'KHP',
    name: 'Kawasan Hutan Produksi',
    category: 'budidaya',
    color: '#4b9b37',
    borderColor: 'transparent',
    colorLabel: 'Hijau Hutan (HPT & HP)',
    subcategories: [
      {
        code: 'HPT',
        name: 'Kawasan Hutan Produksi Terbatas (±2.863 Ha)',
        color: '#4b9b37',
        borderColor: 'transparent',
        colorLabel: 'Hijau Hutan Gelap (R:75 G:155 B:55)'
      },
      {
        code: 'HP',
        name: 'Kawasan Hutan Produksi Tetap (±886 Ha)',
        color: '#69b437',
        borderColor: 'transparent',
        colorLabel: 'Hijau Hutan Terang (R:105 G:180 B:55)'
      }
    ],
    description: 'Hutan Produksi Terbatas (2.863 Ha) dan Hutan Produksi Tetap (886 Ha) di wilayah perbukitan utara & timur.'
  },
  {
    code: 'P-1',
    name: 'Kawasan Tanaman Pangan (KP2B ±29.273 Ha)',
    category: 'budidaya',
    color: '#c8f546',
    borderColor: 'transparent',
    colorLabel: 'Hijau Limau Terang (R:200 G:245 B:70)',
    description: 'Kawasan Pertanian Pangan Berkelanjutan (KP2B ±29.273 Ha dari ±29.785 Ha tanaman pangan) di 16 kecamatan.'
  },
  {
    code: 'P-2',
    name: 'Kawasan Hortikultura (±12.900 Ha)',
    category: 'budidaya',
    color: '#e6ff4b',
    borderColor: 'transparent',
    colorLabel: 'Kuning Limau Cerah (R:230 G:255 B:75)',
    description: 'Kawasan hortikultura unggulan daerah (durian, manggis, dukuh, sayuran) di perbukitan & dataran tengah.'
  },
  {
    code: 'KR',
    name: 'Kawasan Perkebunan Rakyat (±25.002 Ha)',
    category: 'budidaya',
    color: '#9bdc9b',
    borderColor: 'transparent',
    colorLabel: 'Hijau Pastel (R:155 G:220 B:155)',
    description: 'Kawasan perkebunan rakyat (kelapa, cengkeh, kopi, kakao & agroforestri) di Purworejo.'
  },
  {
    code: 'P-4',
    name: 'Kawasan Peternakan (±405 Ha)',
    category: 'budidaya',
    color: '#78350f',
    borderColor: '#451a03',
    colorLabel: 'Cokelat',
    description: 'Sentra peternakan Kambing Peranakan Etawa (Kaligesing) dan ternak unggulan di Loano & Pituruh.'
  },
  {
    code: 'IK-2',
    name: 'Kawasan Perikanan Budi Daya (±1.137 Ha)',
    category: 'budidaya',
    color: '#82b9d2',
    borderColor: 'transparent',
    colorLabel: 'Biru Baja Muda (R:130 G:185 B:210)',
    description: 'Tambak udang & budidaya ikan pesisir selatan serta PPI Kertojayan Grabag.'
  },
  {
    code: 'MN',
    name: 'Kawasan Pertambangan Batuan (±96 Ha)',
    category: 'budidaya',
    color: '#5f7391',
    borderColor: 'transparent',
    colorLabel: 'Abu-abu Kebiruan (R:95 G:115 B:145)',
    description: 'Wilayah Izin Usaha Pertambangan (WIUP) komoditas batuan di Kecamatan Bagelen sesuai Perda 10/2021.'
  },
  {
    code: 'PTL',
    name: 'Kawasan Pembangkit Tenaga Listrik',
    category: 'budidaya',
    color: '#eab308',
    borderColor: '#ca8a04',
    colorLabel: 'Simbol khusus (ikon listrik)',
    icon: '⚡',
    description: 'Gardu Induk Purworejo 150 kV, PLTM/PLTA Bendungan Bener, dan jaringan SUTT.'
  },
  {
    code: 'KPI',
    name: 'Kawasan Peruntukan Industri (±1.250 Ha)',
    category: 'budidaya',
    color: '#690000',
    borderColor: 'transparent',
    colorLabel: 'Merah Marun Gelap (R:105 G:0 B:0)',
    description: 'KSK Industri selatan (Grabag 498 Ha, Ngombol 294 Ha, Bayan 150 Ha, Purwodadi 130 Ha, dll.).'
  },
  {
    code: 'W',
    name: 'Kawasan Pariwisata & KSPN BOB',
    category: 'budidaya',
    color: '#ffa5ff',
    borderColor: 'transparent',
    colorLabel: 'Merah Muda Magenta (R:255 G:165 B:255)',
    description: 'Otorita Pariwisata Borobudur (BOB) Perbukitan Menoreh, Goa Seplawan, & Pantai Jatimalang–Ketawang.'
  },
  {
    code: 'PK',
    name: 'Permukiman Perkotaan (±9.654 Ha)',
    category: 'budidaya',
    color: '#f59b1e',
    borderColor: 'transparent',
    colorLabel: 'Oranye Cerah (R:245 G:155 B:30)',
    description: 'Kawasan permukiman perkotaan PKL Purworejo, PKL Kutoarjo, dan koridor Bayan–Purwodadi (Border City YIA).'
  },
  {
    code: 'PD',
    name: 'Permukiman Perdesaan (±18.863 Ha)',
    category: 'budidaya',
    color: '#eb9b3c',
    borderColor: 'transparent',
    colorLabel: 'Oranye Hangat (R:235 G:155 B:60)',
    description: 'Kawasan permukiman perdesaan tersebar di 469 desa pada 16 kecamatan Kabupaten Purworejo.'
  },
  {
    code: 'HK',
    name: 'Kawasan Pertahanan dan Keamanan (±71 Ha)',
    category: 'budidaya',
    color: '#9b00ff',
    borderColor: 'transparent',
    colorLabel: 'Ungu Terang (R:155 G:0 B:255)',
    description: 'Instalasi TNI/Polri (Yonif Mekanis 412, Secata Rindam IV/Diponegoro, Kodim 0708, Polres Purworejo).'
  }
];


export const CekItrPage: React.FC<CekItrPageProps> = ({
  onBackToHome,
  onOpenKkprCalc,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const inspectionMarkerRef = useRef<L.Marker | null>(null);
  const measureLineRef = useRef<L.Polyline | null>(null);
  const uploadedLayerRef = useRef<L.GeoJSON | null>(null);
  const intersectLayerRef = useRef<L.GeoJSON | null>(null);

  const desaGeoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const selectedDesaLayerRef = useRef<L.Path | null>(null);
  const desaLabelsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const desaLabelEntriesRef = useRef<Array<{ name: string; latlng: L.LatLng; area: number; marker: L.Marker }>>([]);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Pola Ruang (PMTiles) & Struktur Ruang (PMTiles) Layer Refs
  const polaRuangPmtilesRef = useRef<PmtilesVectorLayerController | null>(null);
  const rdtrPwjKtaPmtilesRef = useRef<PmtilesVectorLayerController | null>(null);
  const rdtrYiaPmtilesRef = useRef<PmtilesVectorLayerController | null>(null);
  const strukturRuangPmtilesRef = useRef<PmtilesVectorLayerController | null>(null);
  const strukturPerkotaanPmtilesRef = useRef<PmtilesVectorLayerController | null>(null);
  const polaRuangLayerRef = useRef<L.GeoJSON | null>(null);
  const rdtrPwjKtaLayerRef = useRef<L.GeoJSON | null>(null);
  const rdtrYiaLayerRef = useRef<L.GeoJSON | null>(null);
  const strukturRuangLayerRef = useRef<L.GeoJSON | null>(null);
  const strukturPerkotaanLayerRef = useRef<L.GeoJSON | null>(null);
  const strukturPerkotaanLoadingRef = useRef<boolean>(false);
  const strukturRoadTooltipRef = useRef<L.Tooltip | null>(null);

  // UI State matching Modern GIS Portal Reference
  const [activeDrawer, setActiveDrawer] = useState<DrawerTab | null>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 'layer' : null
  );
  const [selectedBasemap, setSelectedBasemap] = useState<'osm' | 'satelit' | 'positron' | 'topo'>('osm');

  // Layer Controls State (Administrasi: Batas Desa & Label Nama Desa)
  const [showAdministrasi, setShowAdministrasi] = useState<boolean>(true);
  const [adminOpacity, setAdminOpacity] = useState<number>(0.75);
  const [showBatasDesa, setShowBatasDesa] = useState<boolean>(true);
  const [showLabelDesa, setShowLabelDesa] = useState<boolean>(true);
  const [isAdminLayersLoaded, setIsAdminLayersLoaded] = useState<boolean>(false);
  const showAdministrasiRef = useRef<boolean>(true);
  const showLabelDesaRef = useRef<boolean>(true);

  useEffect(() => {
    showAdministrasiRef.current = showAdministrasi;
  }, [showAdministrasi]);

  useEffect(() => {
    showLabelDesaRef.current = showLabelDesa;
  }, [showLabelDesa]);

  // Pola Ruang Layer & 3 Sub-Layers State (dimuat dari .pmtiles via HTTP Range Request)
  const [showPolaRuang, setShowPolaRuang] = useState<boolean>(false);
  const [showPolaRtrw, setShowPolaRtrw] = useState<boolean>(false);
  const [showPolaRdtrPwjKta, setShowPolaRdtrPwjKta] = useState<boolean>(false);
  const [showPolaRdtrYia, setShowPolaRdtrYia] = useState<boolean>(false);
  const showPolaRuangRef = useRef<boolean>(false);
  const showPolaRtrwRef = useRef<boolean>(false);
  const showPolaRdtrPwjKtaRef = useRef<boolean>(false);
  const showPolaRdtrYiaRef = useRef<boolean>(false);

  useEffect(() => {
    showPolaRuangRef.current = showPolaRuang;
  }, [showPolaRuang]);
  useEffect(() => {
    showPolaRtrwRef.current = showPolaRtrw;
  }, [showPolaRtrw]);
  useEffect(() => {
    showPolaRdtrPwjKtaRef.current = showPolaRdtrPwjKta;
  }, [showPolaRdtrPwjKta]);
  useEffect(() => {
    showPolaRdtrYiaRef.current = showPolaRdtrYia;
  }, [showPolaRdtrYia]);

  const [polaRuangOpacity, setPolaRuangOpacity] = useState<number>(0.75);
  const [isPolaRuangLoaded, setIsPolaRuangLoaded] = useState<boolean>(false);
  const [polaRuangFileName, setPolaRuangFileName] = useState<string>('Pola_Ruang_Purworejo_WGS84 (erase).pmtiles');
  const [polaRuangTotalFeatures, setPolaRuangTotalFeatures] = useState<number>(0);
  const [isRdtrPwjKtaLoaded, setIsRdtrPwjKtaLoaded] = useState<boolean>(false);
  const [rdtrPwjKtaFileName, setRdtrPwjKtaFileName] = useState<string>('RDTR_PWJ-KTA.pmtiles');
  const [rdtrPwjKtaTotalFeatures, setRdtrPwjKtaTotalFeatures] = useState<number>(0);
  const [isRdtrYiaLoaded, setIsRdtrYiaLoaded] = useState<boolean>(false);
  const [rdtrYiaFileName, setRdtrYiaFileName] = useState<string>('RDTR_Border.pmtiles');
  const [rdtrYiaTotalFeatures, setRdtrYiaTotalFeatures] = useState<number>(0);
  const [polaRuangSearch, setPolaRuangSearch] = useState<string>('');
  const [selectedPolaCodeFilter, setSelectedPolaCodeFilter] = useState<string | null>(null);
  const [polaRuangCounts, setPolaRuangCounts] = useState<Record<string, number>>({});
  const polaRuangCountsLoadedRef = useRef<boolean>(false);

  // Struktur Ruang Layer & 2 Sub-Layers State (dimuat dari .pmtiles via HTTP Range Request)
  const [showStrukturRuang, setShowStrukturRuang] = useState<boolean>(false);
  const [showStrukturTransportasi, setShowStrukturTransportasi] = useState<boolean>(false);
  const [showStrukturPerkotaan, setShowStrukturPerkotaan] = useState<boolean>(false);
  const [strukturRuangOpacity, setStrukturRuangOpacity] = useState<number>(0.9);
  const showStrukturRuangRef = useRef<boolean>(false);
  const showStrukturTransportasiRef = useRef<boolean>(false);
  const strukturRuangOpacityRef = useRef<number>(0.9);
  useEffect(() => {
    showStrukturRuangRef.current = showStrukturRuang;
  }, [showStrukturRuang]);
  useEffect(() => {
    showStrukturTransportasiRef.current = showStrukturTransportasi;
  }, [showStrukturTransportasi]);
  useEffect(() => {
    strukturRuangOpacityRef.current = strukturRuangOpacity;
  }, [strukturRuangOpacity]);
  const [isStrukturRuangLoaded, setIsStrukturRuangLoaded] = useState<boolean>(false);
  const [isStrukturRuangLoading, setIsStrukturRuangLoading] = useState<boolean>(false);
  const [strukturRuangFileName, setStrukturRuangFileName] = useState<string>('struktur_ruang.pmtiles');
  const [strukturRuangTotalFeatures, setStrukturRuangTotalFeatures] = useState<number>(0);
  const [isStrukturPerkotaanLoaded, setIsStrukturPerkotaanLoaded] = useState<boolean>(false);
  const [isStrukturPerkotaanLoading, setIsStrukturPerkotaanLoading] = useState<boolean>(false);
  const [strukturPerkotaanFileName, setStrukturPerkotaanFileName] = useState<string>('STRUKTUR_PERKOTAAN.pmtiles');
  const [strukturPerkotaanTotalFeatures, setStrukturPerkotaanTotalFeatures] = useState<number>(0);
  const [strukturRuangSearch, setStrukturRuangSearch] = useState<string>('');

  const [activeLegendSubtab, setActiveLegendSubtab] = useState<'administrasi' | 'pola_ruang' | 'struktur_ruang'>('administrasi');

  // Measure / Tool Mode
  const [isMeasuring, setIsMeasuring] = useState<boolean>(false);
  const [measurePoints, setMeasurePoints] = useState<L.LatLng[]>([]);
  const [measureDistance, setMeasureDistance] = useState<number | null>(null);

  // Live Coordinates at bottom right (Kabupaten Purworejo)
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number }>({
    lat: -7.7075,
    lng: 110.0153,
  });

  // Selected ITR & Modals
  const [selectedKecamatanName, setSelectedKecamatanName] = useState<string>('');
  const [selectedItr, setSelectedItr] = useState<ClickedItrResult | null>(null);
  const [coordQuery, setCoordQuery] = useState<string>('');
  const [coordSearchError, setCoordSearchError] = useState<string | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [isItbxModalOpen, setIsItbxModalOpen] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isIntersecting, setIsIntersecting] = useState<boolean>(false);
  const [selectedTargetLayers, setSelectedTargetLayers] = useState<TargetLayerKey[]>([
    'pola_ruang',
    'rdtr_pwj_kta',
    'rdtr_border',
  ]);
  const [intersectResult, setIntersectResult] = useState<IntersectApiResponse | null>(null);
  const [showIntersectPanel, setShowIntersectPanel] = useState<boolean>(false);
  const [downloadingFormat, setDownloadingFormat] = useState<'geojson' | 'shp' | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [rtrwKetentuanRows, setRtrwKetentuanRows] = useState<RtrwKetentuanRow[]>(
    KETENTUAN_PEMANFAATAN_RTRW_CSV_DATA
  );
  const rdtrPwjIntensitasRef = useRef<RdtrIntensitasRow[]>(INTENSITAS_PWJ_KTA_FALLBACK);
  const rdtrBorderIntensitasRef = useRef<RdtrIntensitasRow[]>(INTENSITAS_BORDER_YIA_FALLBACK);

  const getRdtrItbxConfig = (sourceLayer?: string) => {
    const lower = (sourceLayer || '').toLowerCase();
    if (!lower.includes('rdtr')) return null;
    if (lower.includes('yia') || lower.includes('perbatasan') || lower.includes('border')) {
      return RDTR_ITBX_IFRAME_CONFIG.borderYia;
    }
    return RDTR_ITBX_IFRAME_CONFIG.pwjKta;
  };

  const handleOpenItbxModal = () => {
    soundEffects.playClick();
    setIsItbxModalOpen(true);
  };

  const enablePolaRuangLayer = () => {
    setShowPolaRuang(true);
    if (!showPolaRtrw && !showPolaRdtrPwjKta && !showPolaRdtrYia) {
      setShowPolaRtrw(true);
      if (isRdtrPwjKtaLoaded) setShowPolaRdtrPwjKta(true);
      if (isRdtrYiaLoaded) setShowPolaRdtrYia(true);
    }
  };

  const getDesaFeatureStyle = (): L.PathOptions => {
    return {
      color: '#facc15',
      weight: 1.5,
      dashArray: '5, 5',
      opacity: Math.min(1, adminOpacity + 0.2),
      fillColor: '#ffffff',
      fillOpacity: 0
    };
  };

  const clearSelectedDesaHighlight = () => {
    if (selectedDesaLayerRef.current && desaGeoJsonLayerRef.current) {
      try {
        desaGeoJsonLayerRef.current.resetStyle(selectedDesaLayerRef.current);
      } catch {
        // Ignore if layer was removed
      }
    }
    selectedDesaLayerRef.current = null;
  };

  const escapeHtml = (value: string): string =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const computeRingAreaAndCentroid = (ring: number[][]): { area: number; lng: number; lat: number } => {
    if (!ring || ring.length < 3) return { area: 0, lng: 0, lat: 0 };
    let twiceArea = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x0, y0] = ring[j];
      const [x1, y1] = ring[i];
      const f = x0 * y1 - x1 * y0;
      twiceArea += f;
      cx += (x0 + x1) * f;
      cy += (y0 + y1) * f;
    }
    if (Math.abs(twiceArea) < 1e-12) {
      let sumX = 0;
      let sumY = 0;
      for (const [x, y] of ring) {
        sumX += x;
        sumY += y;
      }
      return { area: 0, lng: sumX / ring.length, lat: sumY / ring.length };
    }
    return {
      area: Math.abs(twiceArea) / 2,
      lng: cx / (3 * twiceArea),
      lat: cy / (3 * twiceArea)
    };
  };

  const getDesaLabelPoint = (feature: any): { lat: number; lng: number; area: number } | null => {
    const geom = feature?.geometry;
    if (!geom) return null;

    let targetRings: number[][][] | null = null;
    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates) && geom.coordinates.length > 0) {
      targetRings = geom.coordinates;
    } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates) && geom.coordinates.length > 0) {
      let maxArea = -1;
      for (const poly of geom.coordinates) {
        if (!Array.isArray(poly) || !poly[0]) continue;
        const { area } = computeRingAreaAndCentroid(poly[0]);
        if (area > maxArea) {
          maxArea = area;
          targetRings = poly;
        }
      }
    }

    if (!targetRings || !targetRings[0] || targetRings[0].length === 0) return null;

    const outerRing = targetRings[0];
    const { area, lng, lat } = computeRingAreaAndCentroid(outerRing);

    if (Number.isFinite(lat) && Number.isFinite(lng) && isPointInPolygonCoords(lng, lat, targetRings)) {
      return { lat, lng, area };
    }

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const [x, y] of outerRing) {
      if (x < minLng) minLng = x;
      if (x > maxLng) maxLng = x;
      if (y < minLat) minLat = y;
      if (y > maxLat) maxLat = y;
    }

    const centerLng = (minLng + maxLng) / 2;
    const centerLat = (minLat + maxLat) / 2;
    let bestPoint: { lat: number; lng: number } | null = null;
    let bestDist = Infinity;

    for (let gx = 1; gx <= 5; gx++) {
      for (let gy = 1; gy <= 5; gy++) {
        const testLng = minLng + ((maxLng - minLng) * gx) / 6;
        const testLat = minLat + ((maxLat - minLat) * gy) / 6;
        if (isPointInPolygonCoords(testLng, testLat, targetRings)) {
          const dist = Math.hypot(testLng - centerLng, testLat - centerLat);
          if (dist < bestDist) {
            bestDist = dist;
            bestPoint = { lat: testLat, lng: testLng };
          }
        }
      }
    }

    if (bestPoint) {
      return { lat: bestPoint.lat, lng: bestPoint.lng, area };
    }
    return { lat: centerLat, lng: centerLng, area };
  };

  const syncDesaLabels = (map: L.Map | null | undefined) => {
    const labelGroup = desaLabelsLayerGroupRef.current;
    if (!labelGroup || !isMapAlive(map)) return;

    const visible = showAdministrasiRef.current && showLabelDesaRef.current;
    if (!visible) {
      if (map.hasLayer(labelGroup)) {
        map.removeLayer(labelGroup);
      }
      return;
    }

    if (!map.hasLayer(labelGroup)) {
      labelGroup.addTo(map);
    }

    const zoom = map.getZoom();
    const mapSize = map.getSize();
    const entries = desaLabelEntriesRef.current;
    if (!entries.length || mapSize.x === 0 || mapSize.y === 0) return;

    const isZoomedIn = zoom >= 13;
    const padX = zoom <= 10 ? 28 : zoom === 11 ? 18 : zoom === 12 ? 10 : 4;
    const padY = zoom <= 10 ? 14 : zoom === 11 ? 10 : zoom === 12 ? 6 : 3;
    const charWidth = isZoomedIn ? 6.8 : 6.1;
    const estHeight = isZoomedIn ? 18 : 15;

    const placedBoxes: Array<{ left: number; right: number; top: number; bottom: number }> = [];

    for (const entry of entries) {
      const pt = map.latLngToContainerPoint(entry.latlng);
      const inView =
        pt.x >= -70 &&
        pt.x <= mapSize.x + 70 &&
        pt.y >= -35 &&
        pt.y <= mapSize.y + 35;

      let shouldShow = false;
      if (inView) {
        const estWidth = Math.max(40, entry.name.length * charWidth + 10);
        const halfW = estWidth / 2 + padX;
        const halfH = estHeight / 2 + padY;
        const left = pt.x - halfW;
        const right = pt.x + halfW;
        const top = pt.y - halfH;
        const bottom = pt.y + halfH;

        let overlaps = false;
        for (let i = 0; i < placedBoxes.length; i++) {
          const b = placedBoxes[i];
          if (left < b.right && right > b.left && top < b.bottom && bottom > b.top) {
            overlaps = true;
            break;
          }
        }

        if (!overlaps) {
          placedBoxes.push({ left, right, top, bottom });
          shouldShow = true;
        }
      }

      const isAdded = labelGroup.hasLayer(entry.marker);
      if (shouldShow) {
        const el = entry.marker.getElement();
        const span = el?.querySelector('.desa-label-halo');
        if (span) {
          span.classList.toggle('desa-label-halo--zoomed', isZoomedIn);
        }
        if (!isAdded) {
          labelGroup.addLayer(entry.marker);
          const addedEl = entry.marker.getElement();
          const addedSpan = addedEl?.querySelector('.desa-label-halo');
          if (addedSpan) {
            addedSpan.classList.toggle('desa-label-halo--zoomed', isZoomedIn);
          }
        }
      } else if (isAdded) {
        labelGroup.removeLayer(entry.marker);
      }
    }
  };

  const isMapAlive = (map: L.Map | null | undefined): map is L.Map => {
    if (!map || mapInstanceRef.current !== map) return false;
    const internal = map as unknown as { _mapPane?: HTMLElement; _container?: HTMLElement };
    return Boolean(internal._mapPane && internal._container && internal._container.isConnected);
  };

  const safeFitBounds = (
    map: L.Map | null | undefined,
    bounds: L.LatLngBoundsExpression,
    options?: L.FitBoundsOptions
  ) => {
    if (!isMapAlive(map)) return;
    try {
      const latLngBounds = bounds instanceof L.LatLngBounds ? bounds : L.latLngBounds(bounds);
      if (!latLngBounds.isValid()) return;
      map.fitBounds(latLngBounds, options);
    } catch (err) {
      console.warn('fitBounds dilewati karena status peta tidak aktif:', err);
    }
  };

  // Initialize Leaflet Map (Kabupaten Purworejo)
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    let isActive = true;
    const abortController = new AbortController();

    const initialCenter: [number, number] = [-7.7075, 110.0153];
    const initialZoom = 11;
    const purworejoBounds: L.LatLngBoundsExpression = [[-7.91, 109.78], [-7.50, 110.16]];

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true
    });
    mapInstanceRef.current = map;

    // Basemap: Default Clean OpenStreetMap
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    // Track Cursor Coordinates & Hover Tooltip for Struktur Jaringan Transportasi (PMTiles)
    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      setCursorCoords({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });

      const transportActive =
        showStrukturRuangRef.current &&
        showStrukturTransportasiRef.current &&
        !strukturRuangLayerRef.current &&
        Boolean(strukturRuangPmtilesRef.current);

      if (transportActive && strukturRuangPmtilesRef.current) {
        const hit = strukturRuangPmtilesRef.current.queryCachedAtLatLng(
          e.latlng.lat,
          e.latlng.lng,
          map.getZoom(),
          9
        );
        if (hit) {
          const p = hit.properties || {};
          const rawName = String(p.NAMOBJ || p.NAMA_ || p.REMARK || 'Sistem Jaringan Transportasi');
          const html = `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 11.5px; min-width: 175px; color: #0f172a; padding: 2px;">
            <strong style="color: #0f172a; font-size: 12px; font-weight: 800; display: block; margin-bottom: 3px;">${escapeHtml(rawName)}</strong>
            <div style="font-size: 10px; color: #475569; padding-top: 3px; border-top: 1px solid #f1f5f9; display: flex; align-items: center; gap: 4px;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #6366f1;"></span>
              <span style="font-weight: 600;">Sistem Jaringan Transportasi</span>
            </div>
          </div>`;
          if (!strukturRoadTooltipRef.current) {
            strukturRoadTooltipRef.current = L.tooltip({ sticky: true, direction: 'top', offset: [0, -6] });
          }
          strukturRoadTooltipRef.current.setLatLng(e.latlng).setContent(html);
          if (!map.hasLayer(strukturRoadTooltipRef.current)) {
            strukturRoadTooltipRef.current.addTo(map);
          }
          return;
        }
      }

      if (strukturRoadTooltipRef.current && map.hasLayer(strukturRoadTooltipRef.current)) {
        map.removeLayer(strukturRoadTooltipRef.current);
      }
    });

    // Dedicated Panes for Vector Tiles & Overlays (z-order terjamin)
    const polaRtrwPane = map.createPane('polaRtrwPane');
    polaRtrwPane.style.zIndex = '410';
    polaRtrwPane.style.pointerEvents = 'none';

    const polaRdtrPwjPane = map.createPane('polaRdtrPwjPane');
    polaRdtrPwjPane.style.zIndex = '412';
    polaRdtrPwjPane.style.pointerEvents = 'none';

    const polaRdtrYiaPane = map.createPane('polaRdtrYiaPane');
    polaRdtrYiaPane.style.zIndex = '414';
    polaRdtrYiaPane.style.pointerEvents = 'none';

    const strukturRuangPane = map.createPane('strukturRuangPane');
    strukturRuangPane.style.zIndex = '430';
    strukturRuangPane.style.pointerEvents = 'none';

    // Dedicated Pane for Village Name Halo Labels (above polygons/lines, below markers/popups, click-through)
    const desaLabelPane = map.createPane('desaLabelPane');
    desaLabelPane.style.zIndex = '460';
    desaLabelPane.style.pointerEvents = 'none';

    // Dedicated Pane for Struktur Internal Perkotaan (PKL/PPK/PPL interactive triangle markers)
    const strukturPerkotaanPane = map.createPane('strukturPerkotaanPane');
    strukturPerkotaanPane.style.zIndex = '470';

    const desaLabelsGroup = L.layerGroup().addTo(map);
    desaLabelsLayerGroupRef.current = desaLabelsGroup;

    // Load Official Purworejo Masking Polygon
    fetch('/bone_bolango_mask.geojson', { signal: abortController.signal })
      .then((res) => (res.ok && (res.headers.get('content-type') || '').includes('json') ? res.json() : null))
      .then((maskData) => {
        if (!isActive || !isMapAlive(map)) return;
        if (!maskData || !Array.isArray(maskData.features) || maskData.features.length === 0) return;
        L.geoJSON(maskData, {
          style: {
            color: '#0f172a',
            weight: 2,
            opacity: 0.9,
            fillColor: '#0f172a',
            fillOpacity: 0.25
          },
          interactive: false
        }).addTo(map);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        console.warn('Masking Purworejo belum termuat:', err);
      });

    // Load Batas Administrasi Desa (/Adm_Desa_AR.json lokal, fallback GitHub bila gagal)
    const ADMIN_DESA_GITHUB_URL =
      'https://raw.githubusercontent.com/rdtrprojo123-glitch/SinTaru_Studio2/main/public/Adm_Desa_AR.json';

    const loadAdminGeoJson = async () => {
      const tryFetch = async (url: string) => {
        try {
          const res = await fetch(url, { signal: abortController.signal });
          if (!res.ok) return null;
          const parsed = await res.json();
          return parsed && Array.isArray(parsed.features) && parsed.features.length > 0 ? parsed : null;
        } catch (err: any) {
          if (err?.name === 'AbortError') throw err;
          return null;
        }
      };

      const desaData = await tryFetch('/Adm_Desa_AR.json').then((d) => {
        if (!isActive) return null;
        return d || tryFetch(ADMIN_DESA_GITHUB_URL);
      });

      if (!isActive || !isMapAlive(map)) return;

      if (!desaData) {
        safeFitBounds(map, purworejoBounds, { padding: [25, 25], animate: false });
        return;
      }

      const labelEntries: Array<{ name: string; latlng: L.LatLng; area: number; marker: L.Marker }> = [];

      const desaLayer = L.geoJSON(desaData, {
        style: () => getDesaFeatureStyle(),
        onEachFeature: (feature, layer) => {
          const p = feature?.properties || {};
          const { admName } = extractAdminFeatureProps(p);
          const desaName = p.WADMKD ? String(p.WADMKD) : (p.WADMKK ? String(p.WADMKK) : '-');
          const kecName = p.WADMKC ? String(p.WADMKC) : admName;

          if (desaName && desaName !== '-') {
            const labelPt = getDesaLabelPoint(feature);
            if (labelPt) {
              const marker = L.marker([labelPt.lat, labelPt.lng], {
                pane: 'desaLabelPane',
                interactive: false,
                keyboard: false,
                icon: L.divIcon({
                  className: 'desa-label-marker',
                  html: `<span class="desa-label-halo">${escapeHtml(desaName)}</span>`,
                  iconSize: [0, 0],
                  iconAnchor: [0, 0]
                })
              });
              labelEntries.push({
                name: desaName,
                latlng: L.latLng(labelPt.lat, labelPt.lng),
                area: labelPt.area,
                marker
              });
            }
          }

          const desaPopupHtml = `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; padding: 3px 6px; color: #0f172a;">
            <div style="font-size: 11.5px; font-weight: 800; color: #0f172a;">Desa ${escapeHtml(desaName)}</div>
            <div style="font-size: 10.5px; color: #475569; margin-top: 1px;">Kec. ${escapeHtml(kecName)}</div>
          </div>`;

          const showDesaSelection = (clickLatLng?: L.LatLng) => {
            const target = layer as L.Path;
            clearSelectedDesaHighlight();
            target.setStyle({
              weight: 2.4,
              color: '#fde047',
              dashArray: '5, 5',
              fillOpacity: 0.16
            });
            selectedDesaLayerRef.current = target;

            const targetLatLng = clickLatLng || (layer as L.Polygon).getBounds().getCenter();
            setSelectedKecamatanName(kecName);
            setSelectedItr(null);
            setActiveDrawer(null);
            if (inspectionMarkerRef.current) {
              map.removeLayer(inspectionMarkerRef.current);
              inspectionMarkerRef.current = null;
            }
            L.popup({ closeButton: true, autoPan: true })
              .setLatLng(targetLatLng)
              .setContent(desaPopupHtml)
              .openOn(map);
          };

          layer.on({
            click: (e) => {
              if (!isMapAlive(map)) return;
              L.DomEvent.stopPropagation(e);
              soundEffects.playClick();

              const hasActivePola =
                showPolaRuangRef.current &&
                (showPolaRdtrYiaRef.current || showPolaRdtrPwjKtaRef.current || showPolaRtrwRef.current);

              if (hasActivePola) {
                inspectPolaRuangAtLatLng(e.latlng).then((matched) => {
                  if (!isActive || !isMapAlive(map)) return;
                  if (!matched) {
                    showDesaSelection(e.latlng);
                  }
                });
                return;
              }

              showDesaSelection(e.latlng);
            }
          });
        }
      });

      if (!isActive || !isMapAlive(map)) return;
      labelEntries.sort((a, b) => b.area - a.area);
      desaLabelEntriesRef.current = labelEntries;

      desaLayer.addTo(map);
      desaGeoJsonLayerRef.current = desaLayer;
      desaLayer.bringToFront();

      const fitTarget = desaGeoJsonLayerRef.current;
      if (fitTarget && fitTarget.getLayers().length > 0 && fitTarget.getBounds().isValid()) {
        safeFitBounds(map, fitTarget.getBounds(), { padding: [25, 25], animate: false });
      } else {
        safeFitBounds(map, purworejoBounds, { padding: [25, 25], animate: false });
      }
      syncDesaLabels(map);
      setIsAdminLayersLoaded(true);
    };

    loadAdminGeoJson().catch((err) => {
      if (err?.name === 'AbortError' || !isActive || !isMapAlive(map)) return;
      console.warn('Gagal memuat GeoJSON Purworejo:', err);
      safeFitBounds(map, purworejoBounds, { padding: [25, 25], animate: false });
    });

    const handleSyncLabels = () => {
      if (isActive && isMapAlive(map)) {
        syncDesaLabels(map);
      }
    };
    map.on('zoomend', handleSyncLabels);
    map.on('moveend', handleSyncLabels);
    map.on('popupclose', () => {
      clearSelectedDesaHighlight();
    });

    // Map Click: Inspect Pola Ruang PMTiles if active, otherwise deselect
    map.on('click', (e: L.LeafletMouseEvent) => {
      const hasActivePola =
        showPolaRuangRef.current &&
        (showPolaRdtrYiaRef.current || showPolaRdtrPwjKtaRef.current || showPolaRtrwRef.current);

      if (hasActivePola) {
        soundEffects.playClick();
        inspectPolaRuangAtLatLng(e.latlng).then((matched) => {
          if (!isActive || !isMapAlive(map)) return;
          if (!matched) {
            clearSelectedDesaHighlight();
            setSelectedItr(null);
          }
        });
        return;
      }

      clearSelectedDesaHighlight();
      setSelectedItr(null);
    });

    const handleMapResize = () => {
      if (isActive && isMapAlive(map)) {
        map.invalidateSize();
        syncDesaLabels(map);
      }
    };
    window.addEventListener('resize', handleMapResize);
    window.addEventListener('orientationchange', handleMapResize);

    const timer = setTimeout(() => {
      if (isActive && isMapAlive(map)) {
        map.invalidateSize();
        syncDesaLabels(map);
      }
    }, 200);

    return () => {
      isActive = false;
      abortController.abort();
      clearTimeout(timer);
      window.removeEventListener('resize', handleMapResize);
      window.removeEventListener('orientationchange', handleMapResize);
      map.off('zoomend', handleSyncLabels);
      map.off('moveend', handleSyncLabels);
      try {
        map.stop();
        map.remove();
      } catch (err) {
        console.warn('Pembersihan peta dilewati:', err);
      }
      if (mapInstanceRef.current === map) {
        mapInstanceRef.current = null;
      }
      desaGeoJsonLayerRef.current = null;
      selectedDesaLayerRef.current = null;
      desaLabelsLayerGroupRef.current = null;
      desaLabelEntriesRef.current = [];
      tileLayerRef.current = null;
      inspectionMarkerRef.current = null;
      measureLineRef.current = null;
      uploadedLayerRef.current = null;
      intersectLayerRef.current = null;
      strukturRoadTooltipRef.current = null;
      strukturPerkotaanLoadingRef.current = false;
    };
  }, []);

  const safeBringGeoJsonToFront = (layer: L.GeoJSON | null) => {
    if (!layer) return;
    layer.eachLayer((subLayer: any) => {
      if (typeof subLayer.bringToFront === 'function') {
        subLayer.bringToFront();
      }
    });
  };

  // Update styles & visibility for Batas Administrasi Desa & Label Nama Desa
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isMapAlive(map)) return;

    if (desaGeoJsonLayerRef.current) {
      if (!showAdministrasi || !showBatasDesa) {
        clearSelectedDesaHighlight();
        if (map.hasLayer(desaGeoJsonLayerRef.current)) {
          map.removeLayer(desaGeoJsonLayerRef.current);
        }
      } else {
        if (!map.hasLayer(desaGeoJsonLayerRef.current)) {
          desaGeoJsonLayerRef.current.addTo(map);
        }
        desaGeoJsonLayerRef.current.options.style = () => getDesaFeatureStyle();
        desaGeoJsonLayerRef.current.setStyle(() => getDesaFeatureStyle());
        desaGeoJsonLayerRef.current.bringToFront();
      }
    }

    const labelPane = map.getPane('desaLabelPane');
    if (labelPane) {
      labelPane.style.opacity = String(Math.min(1, adminOpacity + 0.25));
    }
    syncDesaLabels(map);

    if (polaRuangLayerRef.current && map.hasLayer(polaRuangLayerRef.current)) {
      safeBringGeoJsonToFront(polaRuangLayerRef.current);
    }
    if (rdtrPwjKtaLayerRef.current && map.hasLayer(rdtrPwjKtaLayerRef.current)) {
      safeBringGeoJsonToFront(rdtrPwjKtaLayerRef.current);
    }
    if (rdtrYiaLayerRef.current && map.hasLayer(rdtrYiaLayerRef.current)) {
      safeBringGeoJsonToFront(rdtrYiaLayerRef.current);
    }
    if (strukturRuangLayerRef.current && map.hasLayer(strukturRuangLayerRef.current)) {
      safeBringGeoJsonToFront(strukturRuangLayerRef.current);
    }
  }, [showAdministrasi, adminOpacity, showBatasDesa, showLabelDesa, isAdminLayersLoaded]);

  // Pola Ruang 3 Sub-Layers Visibility & Opacity Effect (PMTiles Vector Tiles)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isMapAlive(map)) return;
    const styleFn = (feature: PmtilesFeatureStub | any) => getPolaRuangFeatureStyle(feature, polaRuangOpacity);

    const syncPmtilesSubLayer = (
      controller: PmtilesVectorLayerController | null,
      fallbackGeoJsonLayer: L.GeoJSON | null,
      visible: boolean
    ) => {
      if (controller) {
        if (!visible) {
          if (map.hasLayer(controller.layer)) {
            map.removeLayer(controller.layer);
          }
        } else {
          controller.setStyle(styleFn);
          if (!map.hasLayer(controller.layer)) {
            controller.layer.addTo(map);
          }
        }
      }

      if (fallbackGeoJsonLayer) {
        if (!visible) {
          if (map.hasLayer(fallbackGeoJsonLayer)) {
            map.removeLayer(fallbackGeoJsonLayer);
          }
        } else {
          if (!map.hasLayer(fallbackGeoJsonLayer)) {
            fallbackGeoJsonLayer.addTo(map);
          }
          fallbackGeoJsonLayer.options.style = styleFn;
          fallbackGeoJsonLayer.setStyle(styleFn);
          safeBringGeoJsonToFront(fallbackGeoJsonLayer);
        }
      }
    };

    syncPmtilesSubLayer(polaRuangPmtilesRef.current, polaRuangLayerRef.current, showPolaRuang && showPolaRtrw);
    syncPmtilesSubLayer(rdtrPwjKtaPmtilesRef.current, rdtrPwjKtaLayerRef.current, showPolaRuang && showPolaRdtrPwjKta);
    syncPmtilesSubLayer(rdtrYiaPmtilesRef.current, rdtrYiaLayerRef.current, showPolaRuang && showPolaRdtrYia);

    if (strukturRuangLayerRef.current && map.hasLayer(strukturRuangLayerRef.current)) {
      safeBringGeoJsonToFront(strukturRuangLayerRef.current);
    }
  }, [
    showPolaRuang,
    showPolaRtrw,
    showPolaRdtrPwjKta,
    showPolaRdtrYia,
    polaRuangOpacity,
    selectedPolaCodeFilter,
    isPolaRuangLoaded,
    isRdtrPwjKtaLoaded,
    isRdtrYiaLoaded
  ]);

  // Struktur Ruang 2 Sub-Layers Visibility & Opacity Effect (PMTiles & Point Markers)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isMapAlive(map)) return;

    const transportVisible = showStrukturRuang && showStrukturTransportasi;
    const perkotaanVisible = showStrukturRuang && showStrukturPerkotaan;
    const styleFn = (feature: PmtilesFeatureStub | any) =>
      getStrukturRuangLineStyle(feature, strukturRuangOpacity);

    const transportController = strukturRuangPmtilesRef.current;
    const transportFallback = strukturRuangLayerRef.current;

    if (transportFallback) {
      if (!transportVisible) {
        if (map.hasLayer(transportFallback)) {
          map.removeLayer(transportFallback);
        }
      } else {
        if (!map.hasLayer(transportFallback)) {
          transportFallback.addTo(map);
        }
        transportFallback.options.style = styleFn;
        transportFallback.setStyle(styleFn);
        safeBringGeoJsonToFront(transportFallback);
      }
      if (transportController && map.hasLayer(transportController.layer)) {
        map.removeLayer(transportController.layer);
      }
    } else if (transportController) {
      if (!transportVisible) {
        if (map.hasLayer(transportController.layer)) {
          map.removeLayer(transportController.layer);
        }
        if (strukturRoadTooltipRef.current && map.hasLayer(strukturRoadTooltipRef.current)) {
          map.removeLayer(strukturRoadTooltipRef.current);
        }
      } else {
        transportController.setStyle(styleFn);
        if (!map.hasLayer(transportController.layer)) {
          transportController.layer.addTo(map);
        }
      }
    }

    const perkotaanLayer = strukturPerkotaanLayerRef.current;
    if (perkotaanLayer) {
      if (!perkotaanVisible) {
        if (map.hasLayer(perkotaanLayer)) {
          map.removeLayer(perkotaanLayer);
        }
      } else {
        if (!map.hasLayer(perkotaanLayer)) {
          perkotaanLayer.addTo(map);
        }
        perkotaanLayer.eachLayer((subLayer: any) => {
          if (typeof subLayer.setOpacity === 'function') {
            subLayer.setOpacity(strukturRuangOpacity);
          }
        });
      }
    }
  }, [
    showStrukturRuang,
    showStrukturTransportasi,
    showStrukturPerkotaan,
    strukturRuangOpacity,
    isStrukturRuangLoaded,
    isStrukturPerkotaanLoaded
  ]);

  // Helper for Pola Ruang Polygons Style matching QGIS RTRW symbology (solid fill, no outline unless fallback/filtered)
  const getPolaRuangFeatureStyle = (feature: any, opacity: number): L.PathOptions => {
    const c = classifyPolaRuangFeature(feature);
    const isMatchedFilter = Boolean(
      selectedPolaCodeFilter && (c.code === selectedPolaCodeFilter || c.subCode === selectedPolaCodeFilter)
    );
    const isFilteredOut = Boolean(selectedPolaCodeFilter && !isMatchedFilter);

    if (isFilteredOut) {
      return {
        stroke: true,
        color: '#94a3b8',
        weight: 0.7,
        dashArray: c.dashArray || undefined,
        fillColor: '#cbd5e1',
        fillOpacity: 0.2,
        opacity: 0.35
      };
    }

    if (isMatchedFilter) {
      return {
        stroke: true,
        color: '#0f172a',
        weight: 2.2,
        dashArray: c.dashArray || undefined,
        fillColor: c.color,
        fillOpacity: opacity,
        opacity: 0.95
      };
    }

    const hasBorder = Boolean(c.borderColor && c.borderColor !== 'transparent');
    return {
      stroke: hasBorder,
      color: hasBorder ? c.borderColor : 'transparent',
      weight: hasBorder ? 0.9 : 0,
      dashArray: c.dashArray || undefined,
      fillColor: c.color,
      fillOpacity: opacity,
      opacity: hasBorder ? 0.85 : 0
    };
  };

  // Helper for Struktur Ruang Features Style matching RTRW Standard (Sistem Jaringan Transportasi)
  const getStrukturRuangFeatureStyle = (feature: any) =>
    getStrukturRuangLineStyle(feature, strukturRuangOpacity);

  // Helper to create point marker icon for Struktur Ruang
  const getStrukturRuangPointMarker = (feature: any, latlng: L.LatLng) => {
    const cat = String(feature?.properties?._srCategory || '');
    const classified = classifyStrukturPerkotaanPoint(feature);
    const rawName = String(
      feature?.properties?.NAMOBJ ||
        feature?.properties?.NAMA_ ||
        feature?.properties?.REMARK ||
        ''
    );
    const ket = String(feature?.properties?.KETOBJ || feature?.properties?.KETERANGAN || '');
    const name = rawName.toLowerCase();

    // 1. Sistem Perkotaan (Pusat Pelayanan) - Simbol Segitiga Berwarna-warni
    if (classified.kind === 'pusat_permukiman') {
      const { color, label, tooltipTitle } = classified;

      const triangleIcon = L.divIcon({
        className: 'sr-triangle-marker',
        html: `<div style="display:flex; flex-direction:column; align-items:center; cursor:pointer;">
          <svg width="26" height="26" viewBox="0 0 24 24" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35));">
            <polygon points="12,2 23,21 1,21" fill="${color}" stroke="#ffffff" stroke-width="2" />
          </svg>
          <span style="font-size:9px; font-weight:900; color:#ffffff; background-color:${color}; padding:0px 4px; border-radius:3px; margin-top:-3px; border:1px solid #ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.25);">${label}</span>
        </div>`,
        iconSize: [26, 32],
        iconAnchor: [13, 19]
      });

      return L.marker(latlng, { icon: triangleIcon, pane: 'strukturPerkotaanPane' }).bindTooltip(
        `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 11.5px; color: #0f172a; padding: 2px;">
          <strong style="color: ${color}; font-size: 12px; font-weight: 800; display: block;">${escapeHtml(tooltipTitle)}</strong>
        </div>`,
        { sticky: true }
      );
    }

    // 2. Simpul Transportasi (Terminal B, Terminal C, Stasiun KA, Pelabuhan Pengumpan, Terminal Khusus)
    if (name.includes('terminal') && (name.includes('tipe b') || name.includes(' b'))) {
      const iconB = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:20px; height:20px; background:#000000; color:#ffffff; font-weight:900; font-size:11px; display:flex; align-items:center; justify-content:center; border-radius:3px; border:1.5px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">B</div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      return L.marker(latlng, { icon: iconB }).bindTooltip(`<strong>Terminal Penumpang Tipe B</strong>`, { sticky: true });
    }

    if (name.includes('terminal') && (name.includes('tipe c') || name.includes(' c'))) {
      const iconC = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:20px; height:20px; background:#000000; color:#ffffff; font-weight:900; font-size:11px; display:flex; align-items:center; justify-content:center; border-radius:3px; border:1.5px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">C</div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      return L.marker(latlng, { icon: iconC }).bindTooltip(`<strong>Terminal Penumpang Tipe C</strong>`, { sticky: true });
    }

    if (name.includes('stasiun')) {
      const iconRail = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#0f172a; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:50%; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">🚆</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconRail }).bindTooltip(`<strong>Stasiun Kereta Api</strong><br/>Jalur Lintas Selatan Jawa (Kutoarjo–Purworejo)`, { sticky: true });
    }

    if (name.includes('pelabuhan pengumpan') || name.includes('pengumpan') || name.includes('ppi')) {
      const iconPort = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#2563eb; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:50%; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">⚓</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconPort }).bindTooltip(`<strong>Pelabuhan Perikanan Pantai (PPI) Kertojayan</strong>`, { sticky: true });
    }

    if (name.includes('terminal khusus') || name.includes('pelabuhan khusus')) {
      const iconSpec = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:14px; height:14px; background:#000000; border:1.5px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3); border-radius:2px;"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      return L.marker(latlng, { icon: iconSpec }).bindTooltip(`<strong>Terminal / Prasarana Khusus</strong><br/>Perikanan & Logistik Industri Selatan`, { sticky: true });
    }

    // 3. Jaringan Energi
    if (name.includes('gardu') || name.includes('plta') || name.includes('pltu') || name.includes('pltp') || name.includes('pltmh') || name.includes('plts') || name.includes('pltm')) {
      const iconPower = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#eab308; color:#000000; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:50%; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3); font-weight:bold;">⚡</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconPower }).bindTooltip(`<strong>[Energi] ${rawName}</strong><br/>${ket}`, { sticky: true });
    }

    // 4. Telekomunikasi (Menara BTS)
    if (name.includes('bts') || name.includes('menara') || cat === 'telekomunikasi') {
      const iconBts = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#dc2626; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:50%; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">🗼</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconBts }).bindTooltip(`<strong>Menara BTS (Jaringan Bergerak)</strong>`, { sticky: true });
    }

    // 5. Sumber Daya Air (Bendungan Bener, Waduk, Embung)
    if (name.includes('bendungan') || name.includes('waduk') || name.includes('embung') || cat === 'titik_sda') {
      const iconDam = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#0284c7; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:6px; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">🌊</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconDam }).bindTooltip(`<strong>Bendungan / Prasarana SDA</strong><br/>${rawName}`, { sticky: true });
    }

    // 6. Prasarana Lainnya (TPA, IPAL, B3, Evakuasi)
    if (name.includes('tpa') || name.includes('sampah')) {
      const iconTpa = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#44403c; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:6px; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">🗑️</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconTpa }).bindTooltip(`<strong>Tempat Pemrosesan Akhir (TPA)</strong><br/>Kab. Purworejo`, { sticky: true });
    }

    if (name.includes('ipal') || name.includes('iplt') || (name.includes('limbah') && !name.includes('b3'))) {
      const iconIpal = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#0e7490; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:6px; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">💧</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconIpal }).bindTooltip(`<strong>Instalasi Pengolahan Air Limbah (IPAL)</strong>`, { sticky: true });
    }

    if (name.includes('b3')) {
      const iconB3 = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#f59e0b; color:#000000; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:6px; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3); font-weight:bold;">☣️</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconB3 }).bindTooltip(`<strong>Sistem Pengelolaan Limbah B3</strong><br/>Kabupaten Purworejo`, { sticky: true });
    }

    if (name.includes('evakuasi')) {
      const iconEvac = L.divIcon({
        className: 'sr-node-marker',
        html: `<div style="width:22px; height:22px; background:#ea580c; color:#ffffff; font-size:12px; display:flex; align-items:center; justify-content:center; border-radius:50%; border:2px solid #ffffff; box-shadow:0 2px 4px rgba(0,0,0,0.3);">🚨</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      return L.marker(latlng, { icon: iconEvac }).bindTooltip(`<strong>Ruang / Titik Evakuasi Bencana</strong>`, { sticky: true });
    }

    return L.circleMarker(latlng, {
      radius: 5,
      fillColor: '#4f46e5',
      color: '#ffffff',
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.9
    }).bindTooltip(`<strong>${rawName || 'Simpul Struktur Ruang'}</strong>`, { sticky: true });
  };

  const openItrPanelFromFeature = (
    feature: any,
    latlng: L.LatLng,
    sourceLayerLabel: string
  ) => {
    const p = feature?.properties || {};
    const aturan = getAturanZonasi(feature);
    const isRdtr = sourceLayerLabel.toLowerCase().includes('rdtr');
    const isLindung = aturan.category === 'Kawasan Lindung';
    const isKonservasi =
      aturan.kodeZona === 'HL' ||
      aturan.kodeZona === 'SP' ||
      aturan.kodeZona === 'EM' ||
      aturan.kodeZona === 'SPS' ||
      aturan.kodeZona === 'CB';
    const statusVal: 'SESUAI' | 'BERSYARAT' | 'TIDAK_DIIZINKAN' =
      isKonservasi || isLindung ? 'BERSYARAT' : 'SESUAI';
    const statusLabelVal = isRdtr
      ? isLindung
        ? `Pemanfaatan Bersyarat Ketat (Berdasarkan ${sourceLayerLabel})`
        : `Berdasarkan ${sourceLayerLabel}`
      : isLindung
      ? 'Pemanfaatan Bersyarat Ketat (Berdasarkan RTRW Kab. Purworejo)'
      : 'Berdasarkan RTRW Kab. Purworejo';

    const matchedDesa = findFeatureAtCoordinate(
      desaGeoJsonLayerRef.current,
      latlng.lat,
      latlng.lng
    );
    const desaProps = matchedDesa?.properties || {};
    const desaName = desaProps.WADMKD
      ? String(desaProps.WADMKD)
      : desaProps.WADMKK
      ? String(desaProps.WADMKK)
      : '';
    const kecName = desaProps.WADMKC
      ? String(desaProps.WADMKC)
      : p.WADMKC || p.KECAMATAN || 'Kabupaten Purworejo';

    if (kecName) {
      setSelectedKecamatanName(kecName);
    }

    if (inspectionMarkerRef.current) {
      inspectionMarkerRef.current.closePopup();
      inspectionMarkerRef.current.unbindPopup();
      inspectionMarkerRef.current.setIcon(createPinIcon(aturan.color || '#2563eb'));
      inspectionMarkerRef.current.setLatLng(latlng);
    } else if (mapInstanceRef.current) {
      const marker = L.marker(latlng, { icon: createPinIcon(aturan.color || '#2563eb') }).addTo(mapInstanceRef.current);
      inspectionMarkerRef.current = marker;
    }

    if (inspectionMarkerRef.current && (desaName || kecName)) {
      const pinPopupHtml = `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; padding: 3px 6px; color: #0f172a;">
        ${desaName ? `<div style="font-size: 11.5px; font-weight: 800; color: #0f172a;">Desa ${desaName}</div>` : ''}
        <div style="font-size: 10.5px; color: #475569; margin-top: 1px;">Kec. ${kecName}</div>
      </div>`;
      inspectionMarkerRef.current.bindPopup(pinPopupHtml, { closeButton: true, autoPan: false }).openPopup();
    }

    const resolvedIntensitas = resolveRdtrIntensitas(
      sourceLayerLabel,
      p.NAMOBJ,
      aturan.namaKawasan,
      aturan.intensitasBangunan?.kdbMax ?? (isLindung ? 0 : 60),
      aturan.intensitasBangunan?.klbMax ?? (isLindung ? 0 : 2.0),
      aturan.intensitasBangunan?.kdhMin ?? (isLindung ? 90 : 20),
      rdtrPwjIntensitasRef.current,
      rdtrBorderIntensitasRef.current
    );

    setSelectedItr({
      lat: Number(latlng.lat.toFixed(5)),
      lng: Number(latlng.lng.toFixed(5)),
      desaName: desaName || undefined,
      kecamatanName: kecName,
      kodeWilayah: p.kode_zona || p.KODE_ZONA || aturan.kodeZona,
      luasKm2: p.LUASHA ? Number((Number(p.LUASHA) / 100).toFixed(2)) : undefined,
      zoneCode: aturan.kodeZona,
      zoneName: aturan.namaKawasan,
      category: aturan.category,
      status: statusVal,
      statusLabel: statusLabelVal,
      kdbMax: resolvedIntensitas.kdbMax,
      klbMax: resolvedIntensitas.klbMax,
      kdhMin: resolvedIntensitas.kdhMin,
      kdbDisplay: resolvedIntensitas.kdbDisplay,
      klbDisplay: resolvedIntensitas.klbDisplay,
      kdhDisplay: resolvedIntensitas.kdhDisplay,
      intensitasNote: resolvedIntensitas.note,
      description: `${aturan.namaKawasan} (${aturan.luasTotal} - ${aturan.rujukanLuas}). Ketentuan pemanfaatan: ${aturan.rujukanPemanfaatan}.`,
      permitRecommendations: aturan.ketentuanPemanfaatan.diperbolehkan || [],
      aturan: aturan,
      polygonProps: p,
      isOutsideBoneBolango: false,
      sourceLayer: sourceLayerLabel
    });
    setActiveDrawer(null);
  };

  const inspectPolaRuangAtLatLng = async (latlng: L.LatLng): Promise<boolean> => {
    const candidates: Array<{
      active: boolean;
      controller: PmtilesVectorLayerController | null;
      geoLayer: L.GeoJSON | null;
      label: string;
    }> = [
      {
        active: showPolaRuangRef.current && showPolaRdtrYiaRef.current,
        controller: rdtrYiaPmtilesRef.current,
        geoLayer: rdtrYiaLayerRef.current,
        label: 'RDTR Perbatasan Sekitar YIA',
      },
      {
        active: showPolaRuangRef.current && showPolaRdtrPwjKtaRef.current,
        controller: rdtrPwjKtaPmtilesRef.current,
        geoLayer: rdtrPwjKtaLayerRef.current,
        label: 'RDTR Perkotaan Purworejo-Kutoarjo',
      },
      {
        active: showPolaRuangRef.current && showPolaRtrwRef.current,
        controller: polaRuangPmtilesRef.current,
        geoLayer: polaRuangLayerRef.current,
        label: 'Rencana Tata Ruang Wilayah Kab. Purworejo',
      },
    ];

    for (const item of candidates) {
      if (!item.active) continue;
      let matched: any = null;
      if (item.controller) {
        matched = await item.controller.queryAtLatLng(latlng.lat, latlng.lng);
      }
      if (!matched && item.geoLayer) {
        matched = findFeatureAtCoordinate(item.geoLayer, latlng.lat, latlng.lng);
      }
      if (matched) {
        clearSelectedDesaHighlight();
        openItrPanelFromFeature(matched, latlng, item.label);
        return true;
      }
    }

    return false;
  };

  const createPolaRuangGeoJsonLayer = (
    data: any,
    sourceLayerLabel: string = 'Rencana Tata Ruang Wilayah Kab. Purworejo'
  ) => {
    const layer = L.geoJSON(data, {
      style: (feature) => getPolaRuangFeatureStyle(feature, polaRuangOpacity),
      onEachFeature: (feature, l) => {
        l.on({
          click: (e) => {
            L.DomEvent.stopPropagation(e);
            soundEffects.playClick();
            clearSelectedDesaHighlight();
            openItrPanelFromFeature(feature, e.latlng, sourceLayerLabel);
          }
        });
      }
    });

    const nextCounts: Record<string, number> = {};
    for (const f of data.features || []) {
      const classified = classifyPolaRuangFeature(f);
      nextCounts[classified.code] = (nextCounts[classified.code] || 0) + 1;
      if (classified.subCode) {
        nextCounts[classified.subCode] = (nextCounts[classified.subCode] || 0) + 1;
      }
    }

    return { layer, nextCounts, totalFeatures: Array.isArray(data.features) ? data.features.length : 0 };
  };

  // Inisialisasi arsip PMTiles Pola Ruang (RTRW & RDTR) dari /public via HTTP Range Request
  useEffect(() => {
    let isActive = true;
    const abortController = new AbortController();

    const styleFn = (feature: PmtilesFeatureStub) =>
      getPolaRuangFeatureStyle(feature, polaRuangOpacity);

    const rtrwController = new PmtilesVectorLayerController(
      '/Pola_Ruang_Purworejo_WGS84 (erase).pmtiles',
      styleFn,
      { pane: 'polaRtrwPane', zIndex: 410 }
    );
    polaRuangPmtilesRef.current = rtrwController;

    rtrwController
      .init()
      .then((info) => {
        if (!isActive) return;
        setPolaRuangTotalFeatures(info.totalFeatures || 859);
        setIsPolaRuangLoaded(true);
        setPolaRuangFileName('Pola_Ruang_Purworejo_WGS84 (erase).pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('PMTiles Pola Ruang RTRW belum termuat:', err);
      });

    const rdtrPwjController = new PmtilesVectorLayerController(
      '/RDTR_PWJ-KTA.pmtiles',
      styleFn,
      { pane: 'polaRdtrPwjPane', zIndex: 412 }
    );
    rdtrPwjKtaPmtilesRef.current = rdtrPwjController;

    rdtrPwjController
      .init()
      .then((info) => {
        if (!isActive) return;
        setRdtrPwjKtaTotalFeatures(info.totalFeatures || 931);
        setIsRdtrPwjKtaLoaded(true);
        setRdtrPwjKtaFileName('RDTR_PWJ-KTA.pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('PMTiles RDTR Purworejo-Kutoarjo belum termuat:', err);
      });

    const rdtrYiaController = new PmtilesVectorLayerController(
      '/RDTR_Border.pmtiles',
      styleFn,
      { pane: 'polaRdtrYiaPane', zIndex: 414 }
    );
    rdtrYiaPmtilesRef.current = rdtrYiaController;

    rdtrYiaController
      .init()
      .then((info) => {
        if (!isActive) return;
        setRdtrYiaTotalFeatures(info.totalFeatures || 1350);
        setIsRdtrYiaLoaded(true);
        setRdtrYiaFileName('RDTR_Border.pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('PMTiles RDTR Perbatasan Sekitar YIA belum termuat:', err);
      });

    const strukturLineController = new PmtilesVectorLayerController(
      '/struktur_ruang.pmtiles',
      (feature: PmtilesFeatureStub) =>
        getStrukturRuangLineStyle(feature, strukturRuangOpacityRef.current),
      { pane: 'strukturRuangPane', zIndex: 430 }
    );
    strukturRuangPmtilesRef.current = strukturLineController;

    strukturLineController
      .init()
      .then((info) => {
        if (!isActive) return;
        setStrukturRuangTotalFeatures(info.totalFeatures || 2731);
        setIsStrukturRuangLoaded(true);
        setStrukturRuangFileName('struktur_ruang.pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('PMTiles Struktur Jaringan Transportasi belum termuat:', err);
      });

    const strukturPerkotaanController = new PmtilesVectorLayerController(
      '/STRUKTUR_PERKOTAAN.pmtiles',
      () => ({ color: '#4f46e5', weight: 2, opacity: strukturRuangOpacityRef.current }),
      { pane: 'strukturPerkotaanPane', zIndex: 470 }
    );
    strukturPerkotaanPmtilesRef.current = strukturPerkotaanController;

    strukturPerkotaanController
      .init()
      .then((info) => {
        if (!isActive) return;
        setStrukturPerkotaanTotalFeatures(info.totalFeatures || 16);
        setStrukturPerkotaanFileName('STRUKTUR_PERKOTAAN.pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('PMTiles Struktur Internal Perkotaan belum termuat:', err);
      });

    fetch('/assets/aistudio/Ketentuan_Pemanfaatan_RTRW_0c266888.csv', { signal: abortController.signal })
      .then((res) => (res.ok ? res.text() : ''))
      .then((csvText) => {
        if (!csvText || !isActive) return;
        const parsed = parseKetentuanPemanfaatanCsv(csvText);
        if (parsed.length > 0) {
          setRtrwKetentuanRows(parsed);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        console.warn('Ketentuan Pemanfaatan RTRW CSV fallback digunakan:', err);
      });

    fetch('/assets/aistudio/Intensitas_PWJ_40bc0335.csv', { signal: abortController.signal })
      .then((res) => (res.ok ? res.text() : ''))
      .then((csvText) => {
        if (!csvText || !isActive) return;
        const parsed = parseRdtrIntensitasCsv(csvText);
        if (parsed.length > 0) {
          rdtrPwjIntensitasRef.current = parsed;
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        console.warn('Intensitas RDTR PWJ-KTA CSV fallback digunakan:', err);
      });

    fetch('/assets/aistudio/Intensitas_Border_7da0a76b.csv', { signal: abortController.signal })
      .then((res) => (res.ok ? res.text() : ''))
      .then((csvText) => {
        if (!csvText || !isActive) return;
        const parsed = parseRdtrIntensitasCsv(csvText);
        if (parsed.length > 0) {
          rdtrBorderIntensitasRef.current = parsed;
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        console.warn('Intensitas RDTR Border YIA CSV fallback digunakan:', err);
      });

    return () => {
      isActive = false;
      abortController.abort();
      rtrwController.destroy();
      rdtrPwjController.destroy();
      rdtrYiaController.destroy();
      strukturLineController.destroy();
      strukturPerkotaanController.destroy();
      polaRuangPmtilesRef.current = null;
      rdtrPwjKtaPmtilesRef.current = null;
      rdtrYiaPmtilesRef.current = null;
      strukturRuangPmtilesRef.current = null;
      strukturPerkotaanPmtilesRef.current = null;
      polaRuangLayerRef.current = null;
      rdtrPwjKtaLayerRef.current = null;
      rdtrYiaLayerRef.current = null;
      strukturRuangLayerRef.current = null;
      strukturPerkotaanLayerRef.current = null;
    };
  }, []);

  // Lazy-compute ringkasan jumlah zona per kode untuk Legenda Pola Ruang (sekali saat dibutuhkan)
  useEffect(() => {
    const shouldCompute =
      (showPolaRuang && showPolaRtrw) ||
      (activeDrawer === 'legenda' && activeLegendSubtab === 'pola_ruang');
    if (!shouldCompute || !isPolaRuangLoaded || polaRuangCountsLoadedRef.current) return;
    const controller = polaRuangPmtilesRef.current;
    if (!controller) return;

    polaRuangCountsLoadedRef.current = true;
    controller
      .computeCategoryCounts(classifyPolaRuangFeature)
      .then((counts) => {
        if (Object.keys(counts).length > 0) {
          setPolaRuangCounts(counts);
        }
      })
      .catch(() => {
        polaRuangCountsLoadedRef.current = false;
      });
  }, [showPolaRuang, showPolaRtrw, activeDrawer, activeLegendSubtab, isPolaRuangLoaded]);

  // Muat titik Struktur Internal Perkotaan dari /STRUKTUR_PERKOTAAN.pmtiles saat sub-layer diaktifkan
  useEffect(() => {
    if (!showStrukturRuang || !showStrukturPerkotaan) return;
    if (isStrukturPerkotaanLoaded || strukturPerkotaanLoadingRef.current || strukturPerkotaanLayerRef.current) {
      return;
    }

    const controller = strukturPerkotaanPmtilesRef.current;
    if (!controller) return;

    let isActive = true;
    strukturPerkotaanLoadingRef.current = true;
    setIsStrukturPerkotaanLoading(true);

    controller
      .extractPointFeatures(12)
      .then((pointCollection) => {
        if (!isActive || !pointCollection.features.length) return;
        const layer = L.geoJSON(pointCollection as any, {
          pane: 'strukturPerkotaanPane',
          style: (feature) => getStrukturRuangFeatureStyle(feature),
          pointToLayer: (feature, latlng) => getStrukturRuangPointMarker(feature, latlng),
          onEachFeature: (feature, l) => {
            if (l.getTooltip()) return;
            const p = feature?.properties || {};
            const name = p.NAMOBJ || p.NAMA_ || p.REMARK || 'Struktur Internal Perkotaan';
            l.bindTooltip(
              `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 11.5px; min-width: 175px; color: #0f172a; padding: 2px;">
                <strong style="color: #0f172a; font-size: 12px; font-weight: 800; display: block; margin-bottom: 3px;">${escapeHtml(String(name))}</strong>
                <div style="font-size: 10px; color: #475569; padding-top: 3px; border-top: 1px solid #f1f5f9;">
                  Struktur Internal Perkotaan
                </div>
              </div>`,
              { sticky: true }
            );
          }
        });
        if (!isActive) return;
        strukturPerkotaanLayerRef.current = layer;
        setStrukturPerkotaanTotalFeatures(pointCollection.features.length);
        setIsStrukturPerkotaanLoaded(true);
        setStrukturPerkotaanFileName('STRUKTUR_PERKOTAAN.pmtiles');
      })
      .catch((err) => {
        if (!isActive) return;
        console.warn('Struktur Internal Perkotaan PMTiles belum termuat:', err);
      })
      .finally(() => {
        strukturPerkotaanLoadingRef.current = false;
        if (isActive) setIsStrukturPerkotaanLoading(false);
      });

    return () => {
      isActive = false;
      strukturPerkotaanLoadingRef.current = false;
    };
  }, [showStrukturRuang, showStrukturPerkotaan, isStrukturPerkotaanLoaded]);

  // Direct File Upload for Pola Ruang Sub-Layers JSON
  const handleUploadPolaSubLayerFile = (
    subLayerKey: 'rtrw' | 'rdtr_pwj_kta' | 'rdtr_yia',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !mapInstanceRef.current) return;
    const currentMap = mapInstanceRef.current;
    soundEffects.playSuccess();
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (!isMapAlive(currentMap)) return;
        const parsed = JSON.parse(event.target?.result as string);
        const validFeatures = (parsed?.features || []).filter(
          (f: any) => f && f.geometry && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length > 0
        );
        if (!parsed || validFeatures.length === 0) {
          setUploadError('File JSON Pola Ruang kosong atau tidak memiliki fitur GeoJSON.');
          return;
        }
        const cleanData = { ...parsed, features: validFeatures };

        if (subLayerKey === 'rtrw') {
          if (polaRuangLayerRef.current && currentMap.hasLayer(polaRuangLayerRef.current)) {
            currentMap.removeLayer(polaRuangLayerRef.current);
          }
          const { layer, nextCounts, totalFeatures } = createPolaRuangGeoJsonLayer(
            cleanData,
            'Rencana Tata Ruang Wilayah Kab. Purworejo'
          );
          polaRuangLayerRef.current = layer;
          layer.addTo(currentMap);
          setPolaRuangCounts(nextCounts);
          setPolaRuangTotalFeatures(totalFeatures);
          setIsPolaRuangLoaded(true);
          setShowPolaRtrw(true);
          setPolaRuangFileName(file.name);
          safeFitBounds(currentMap, layer.getBounds(), { padding: [30, 30] });
        } else if (subLayerKey === 'rdtr_pwj_kta') {
          if (rdtrPwjKtaLayerRef.current && currentMap.hasLayer(rdtrPwjKtaLayerRef.current)) {
            currentMap.removeLayer(rdtrPwjKtaLayerRef.current);
          }
          const { layer, totalFeatures } = createPolaRuangGeoJsonLayer(
            cleanData,
            'RDTR Perkotaan Purworejo-Kutoarjo'
          );
          rdtrPwjKtaLayerRef.current = layer;
          layer.addTo(currentMap);
          setRdtrPwjKtaTotalFeatures(totalFeatures);
          setIsRdtrPwjKtaLoaded(true);
          setShowPolaRdtrPwjKta(true);
          setRdtrPwjKtaFileName(file.name);
          safeFitBounds(currentMap, layer.getBounds(), { padding: [30, 30] });
        } else {
          if (rdtrYiaLayerRef.current && currentMap.hasLayer(rdtrYiaLayerRef.current)) {
            currentMap.removeLayer(rdtrYiaLayerRef.current);
          }
          const { layer, totalFeatures } = createPolaRuangGeoJsonLayer(
            cleanData,
            'RDTR Perbatasan Sekitar YIA'
          );
          rdtrYiaLayerRef.current = layer;
          layer.addTo(currentMap);
          setRdtrYiaTotalFeatures(totalFeatures);
          setIsRdtrYiaLoaded(true);
          setShowPolaRdtrYia(true);
          setRdtrYiaFileName(file.name);
          safeFitBounds(currentMap, layer.getBounds(), { padding: [30, 30] });
        }

        if (strukturRuangLayerRef.current && currentMap.hasLayer(strukturRuangLayerRef.current)) {
          safeBringGeoJsonToFront(strukturRuangLayerRef.current);
        }
        setShowPolaRuang(true);
        setUploadError(null);
      } catch (err) {
        setUploadError('File JSON Pola Ruang tidak valid. Pastikan berformat GeoJSON WGS84.');
      }
    };
    reader.readAsText(file);
  };

  // Direct File Upload for Struktur Ruang JSON
  const handleUploadStrukturRuangFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !mapInstanceRef.current) return;
    const currentMap = mapInstanceRef.current;
    soundEffects.playSuccess();
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (!isMapAlive(currentMap)) return;
        const parsed = JSON.parse(event.target?.result as string);
        const validFeatures = (parsed?.features || []).filter(
          (f: any) => f && f.geometry && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length > 0
        );
        if (validFeatures.length === 0) {
          setUploadError('File JSON Struktur Ruang kosong atau tidak memiliki geometri GeoJSON yang valid.');
          return;
        }
        const cleanData = { ...parsed, features: validFeatures };
        if (strukturRuangLayerRef.current && currentMap.hasLayer(strukturRuangLayerRef.current)) {
          currentMap.removeLayer(strukturRuangLayerRef.current);
        }
        const layer = L.geoJSON(cleanData, {
          style: (feature) => getStrukturRuangFeatureStyle(feature),
          pointToLayer: (feature, latlng) => getStrukturRuangPointMarker(feature, latlng),
          onEachFeature: (feature, l) => {
            const p = feature?.properties || {};
            const name = p.NAMOBJ || p.NAMA_ || p.REMARK || p.FUNGSI || 'Struktur Ruang';
            const cat = p._srCategory
              ? String(p._srCategory).replace(/_/g, ' ')
              : 'Sistem Jaringan Transportasi';
            l.bindTooltip(
              `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 11.5px; min-width: 175px; color: #0f172a; padding: 2px;">
                <strong style="color: #0f172a; font-size: 12px; font-weight: 800; display: block; margin-bottom: 3px;">${name}</strong>
                <div style="font-size: 10px; color: #475569; padding-top: 3px; border-top: 1px solid #f1f5f9; display: flex; align-items: center; gap: 4px;">
                  <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #6366f1;"></span>
                  <span style="font-weight: 600; text-transform: capitalize;">${cat}</span>
                </div>
              </div>`,
              { sticky: true }
            );
          }
        });
        strukturRuangLayerRef.current = layer;
        layer.addTo(currentMap);
        layer.bringToFront();
        safeFitBounds(currentMap, layer.getBounds(), { padding: [30, 30] });
        setStrukturRuangTotalFeatures(validFeatures.length);
        setIsStrukturRuangLoaded(true);
        setShowStrukturRuang(true);
        setShowStrukturTransportasi(true);
        setStrukturRuangFileName(file.name);
        setUploadError(null);
      } catch (err) {
        setUploadError('File JSON Struktur Ruang tidak valid. Pastikan berformat GeoJSON WGS84.');
      }
    };
    reader.readAsText(file);
  };

  // Change Basemap
  const handleChangeBasemap = (type: 'osm' | 'satelit' | 'positron' | 'topo') => {
    setSelectedBasemap(type);
    soundEffects.playClick();
    if (!isMapAlive(mapInstanceRef.current)) return;

    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }

    let url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    let maxZoom = 19;

    if (type === 'satelit') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    } else if (type === 'positron') {
      url = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    } else if (type === 'topo') {
      url = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
      maxZoom = 17;
    }

    const newTile = L.tileLayer(url, { maxZoom }).addTo(mapInstanceRef.current);
    tileLayerRef.current = newTile;
  };

  // Administrasi layer clicks no longer open Panel Informasi Zonasi.

  const createPinIcon = (color: string) => {
    return L.divIcon({
      className: 'custom-pin-marker',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
          <div style="
            width: 30px;
            height: 30px;
            border-radius: 50% 50% 50% 0;
            background: ${color};
            transform: rotate(-45deg);
            border: 2.5px solid #ffffff;
            box-shadow: 0 4px 10px rgba(0,0,0,0.35);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="width: 7px; height: 7px; background: white; border-radius: 50%; transform: rotate(45deg);"></div>
          </div>
        </div>
      `,
      iconSize: [30, 40],
      iconAnchor: [15, 36]
    });
  };

  // Zoom to Kecamatan
  const handleFocusKecamatan = (codeName: string) => {
    setSelectedKecamatanName(codeName);
    soundEffects.playClick();
    if (!isMapAlive(mapInstanceRef.current)) return;

    const preset = findMatchingKecamatanPreset(codeName);
    mapInstanceRef.current.flyTo(preset.center, preset.zoom, { duration: 1.2 });
  };

  // Reset to full Purworejo
  const handleResetHome = () => {
    soundEffects.playClick();
    setSelectedKecamatanName('');
    if (!isMapAlive(mapInstanceRef.current)) return;
    if (
      desaGeoJsonLayerRef.current &&
      desaGeoJsonLayerRef.current.getLayers().length > 0 &&
      desaGeoJsonLayerRef.current.getBounds().isValid()
    ) {
      safeFitBounds(mapInstanceRef.current, desaGeoJsonLayerRef.current.getBounds(), {
        padding: [30, 30]
      });
    } else {
      safeFitBounds(mapInstanceRef.current, [[-7.91, 109.78], [-7.50, 110.16]], {
        padding: [30, 30]
      });
    }
  };

  // Geolocation
  const handleLocateUser = () => {
    soundEffects.playClick();
    if (!isMapAlive(mapInstanceRef.current)) return;
    mapInstanceRef.current.locate({ setView: true, maxZoom: 14 });
  };

  // Parse Decimal or DMS coordinate query (e.g. "-7.7105, 110.0080" or "7°42'37.8\"S 110°00'28.8\"E")
  const parseCoordinateInput = (raw: string): { lat: number; lng: number } | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;

    // 1. Try DMS format with N/S and E/W
    const dmsPattern = /(\d+(?:\.\d+)?)\s*[°º\s]\s*(\d+(?:\.\d+)?)?\s*['′’\s]?\s*(\d+(?:\.\d+)?)?\s*["″”]?\s*([NSEW])/gi;
    const dmsMatches = Array.from(trimmed.matchAll(dmsPattern));
    if (dmsMatches.length === 2) {
      let latVal: number | null = null;
      let lngVal: number | null = null;
      for (const m of dmsMatches) {
        const deg = parseFloat(m[1] || '0');
        const min = parseFloat(m[2] || '0');
        const sec = parseFloat(m[3] || '0');
        const dir = (m[4] || '').toUpperCase();
        if (Number.isNaN(deg) || Number.isNaN(min) || Number.isNaN(sec)) continue;
        const dd = (deg + min / 60 + sec / 3600) * (dir === 'S' || dir === 'W' ? -1 : 1);
        if (dir === 'N' || dir === 'S') latVal = dd;
        if (dir === 'E' || dir === 'W') lngVal = dd;
      }
      if (latVal !== null && lngVal !== null && Math.abs(latVal) <= 90 && Math.abs(lngVal) <= 180) {
        return { lat: latVal, lng: lngVal };
      }
    }

    // 2. Try Decimal Degrees
    let normalized = trimmed;
    if (normalized.includes(';')) {
      normalized = normalized
        .split(';')
        .map((part) => part.trim().replace(',', '.'))
        .join(' ');
    } else if (/^-?\d+,\d+\s+-?\d+,\d+$/.test(normalized)) {
      normalized = normalized.replace(/,/g, '.');
    } else {
      normalized = normalized.replace(/,/g, ' ');
    }

    const tokens = normalized.split(/\s+/).filter(Boolean);
    if (tokens.length !== 2) return null;

    const first = Number(tokens[0]);
    const second = Number(tokens[1]);
    if (!Number.isFinite(first) || !Number.isFinite(second)) return null;

    let lat = first;
    let lng = second;
    if (Math.abs(first) > 90 && Math.abs(second) <= 90) {
      lat = second;
      lng = first;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { lat, lng };
  };

  // Ray-casting point-in-polygon helper for GeoJSON Polygon & MultiPolygon
  const isPointInRing = (lng: number, lat: number, ring: number[][]): boolean => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  const isPointInPolygonCoords = (lng: number, lat: number, rings: number[][][]): boolean => {
    if (!rings.length || !isPointInRing(lng, lat, rings[0])) return false;
    for (let i = 1; i < rings.length; i++) {
      if (isPointInRing(lng, lat, rings[i])) return false;
    }
    return true;
  };

  const findFeatureAtCoordinate = (geoJsonLayer: L.GeoJSON | null, lat: number, lng: number): any | null => {
    if (!geoJsonLayer) return null;
    let matched: any | null = null;
    const targetLatLng = L.latLng(lat, lng);

    geoJsonLayer.eachLayer((subLayer: any) => {
      if (matched) return;
      if (typeof subLayer.getBounds === 'function') {
        const bounds = subLayer.getBounds();
        if (bounds && !bounds.contains(targetLatLng)) return;
      }
      const geom = subLayer.feature?.geometry;
      if (!geom) return;
      if (geom.type === 'Polygon' && isPointInPolygonCoords(lng, lat, geom.coordinates || [])) {
        matched = subLayer.feature;
      } else if (geom.type === 'MultiPolygon') {
        for (const polyCoords of geom.coordinates || []) {
          if (isPointInPolygonCoords(lng, lat, polyCoords)) {
            matched = subLayer.feature;
            break;
          }
        }
      }
    });
    return matched;
  };

  const handleSearchCoordinate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCoordinateInput(coordQuery);
    if (!parsed) {
      setCoordSearchError('Format koordinat tidak valid. Contoh: -7.7105, 110.0080');
      return;
    }

    setCoordSearchError(null);
    soundEffects.playClick();

    const map = mapInstanceRef.current;
    if (!isMapAlive(map)) return;

    const { lat, lng } = parsed;
    const targetLatLng = L.latLng(lat, lng);
    map.flyTo(targetLatLng, Math.max(map.getZoom(), 16), { duration: 0.9 });

    const matchedDesa = findFeatureAtCoordinate(desaGeoJsonLayerRef.current, lat, lng);

    const querySubLayer = async (
      active: boolean,
      controller: PmtilesVectorLayerController | null,
      geoLayer: L.GeoJSON | null
    ) => {
      if (!active) return null;
      if (controller) {
        const hit = await controller.queryAtLatLng(lat, lng);
        if (hit) return hit;
      }
      if (geoLayer) {
        return findFeatureAtCoordinate(geoLayer, lat, lng);
      }
      return null;
    };

    const matchedRdtrYia = await querySubLayer(
      showPolaRuang && showPolaRdtrYia,
      rdtrYiaPmtilesRef.current,
      rdtrYiaLayerRef.current
    );
    const matchedRdtrPwjKta = matchedRdtrYia
      ? null
      : await querySubLayer(
          showPolaRuang && showPolaRdtrPwjKta,
          rdtrPwjKtaPmtilesRef.current,
          rdtrPwjKtaLayerRef.current
        );
    const matchedRtrw =
      matchedRdtrYia || matchedRdtrPwjKta
        ? null
        : await querySubLayer(
            showPolaRuang && showPolaRtrw,
            polaRuangPmtilesRef.current,
            polaRuangLayerRef.current
          );

    if (!isMapAlive(map)) return;

    const matchedPola = matchedRdtrYia || matchedRdtrPwjKta || matchedRtrw;
    const matchedPolaSource = matchedRdtrYia
      ? 'RDTR Perbatasan Sekitar YIA'
      : matchedRdtrPwjKta
      ? 'RDTR Perkotaan Purworejo-Kutoarjo'
      : 'Rencana Tata Ruang Wilayah Kab. Purworejo';

    const desaProps = matchedDesa?.properties || {};
    const desaName = desaProps.WADMKD
      ? String(desaProps.WADMKD)
      : desaProps.WADMKK
      ? String(desaProps.WADMKK)
      : '';
    const kecName = desaProps.WADMKC
      ? String(desaProps.WADMKC)
      : matchedPola?.properties?.WADMKC || matchedPola?.properties?.KECAMATAN || '';

    if (kecName) {
      setSelectedKecamatanName(kecName);
    }

    if (matchedPola) {
      const p = matchedPola.properties || {};
      const aturan = getAturanZonasi(matchedPola);
      const pinColor = aturan.color || '#2563eb';
      const popupContent = `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; padding: 3px 6px; color: #0f172a; min-width: 185px;">
        <div style="font-size: 11px; font-weight: 800; color: #0f172a;">[${aturan.kodeZona}] ${aturan.namaKawasan}</div>
        <div style="font-size: 10.5px; font-family: monospace; color: #2563eb; margin-top: 2px;">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
        ${desaName || kecName ? `<div style="font-size: 10.5px; color: #334155; margin-top: 4px; padding-top: 4px; border-top: 1px solid #e2e8f0;">${desaName ? `<strong>Desa ${desaName}</strong>` : ''}${desaName && kecName ? ' &bull; ' : ''}${kecName ? `Kec. ${kecName}` : ''}</div>` : ''}
      </div>`;

      openItrPanelFromFeature(matchedPola, targetLatLng, matchedPolaSource);
      if (inspectionMarkerRef.current) {
        inspectionMarkerRef.current.setIcon(createPinIcon(pinColor));
        inspectionMarkerRef.current.bindPopup(popupContent, { closeButton: true, autoPan: false }).openPopup();
      }
      return;
    }

    setSelectedItr(null);
    const popupContent = `<div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; padding: 3px 6px; color: #0f172a; min-width: 170px;">
      <div style="font-size: 11px; font-weight: 800; color: #0f172a;">Titik Koordinat</div>
      <div style="font-size: 10.5px; font-family: monospace; color: #2563eb; margin-top: 2px;">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
      <div style="font-size: 9.5px; color: #64748b;">${toDMS(lat, true)} ${toDMS(lng, false)}</div>
      ${desaName || kecName ? `<div style="font-size: 10.5px; color: #334155; margin-top: 4px; padding-top: 4px; border-top: 1px solid #e2e8f0;">${desaName ? `<strong>Desa ${desaName}</strong>` : ''}${desaName && kecName ? '<br/>' : ''}${kecName ? `Kec. ${kecName}` : ''}</div>` : ''}
    </div>`;

    if (inspectionMarkerRef.current) {
      map.removeLayer(inspectionMarkerRef.current);
      inspectionMarkerRef.current = null;
    }

    const marker = L.marker(targetLatLng, { icon: createPinIcon('#2563eb') })
      .addTo(map)
      .bindPopup(popupContent, { closeButton: true, autoPan: false })
      .openPopup();
    inspectionMarkerRef.current = marker;
  };

  const handleClearIntersectResult = () => {
    const currentMap = mapInstanceRef.current;
    if (isMapAlive(currentMap)) {
      if (uploadedLayerRef.current && currentMap.hasLayer(uploadedLayerRef.current)) {
        currentMap.removeLayer(uploadedLayerRef.current);
      }
      if (intersectLayerRef.current && currentMap.hasLayer(intersectLayerRef.current)) {
        currentMap.removeLayer(intersectLayerRef.current);
      }
    }
    uploadedLayerRef.current = null;
    intersectLayerRef.current = null;
    setUploadedFileName(null);
    setIntersectResult(null);
    setShowIntersectPanel(false);
    setDownloadError(null);
  };

  const handleToggleTargetLayer = (layerKey: TargetLayerKey) => {
    setSelectedTargetLayers((prev) =>
      prev.includes(layerKey)
        ? prev.filter((k) => k !== layerKey)
        : [...prev, layerKey]
    );
  };

  const handleDownloadIntersect = async (format: 'geojson' | 'shp') => {
    if (!intersectResult) return;
    setDownloadingFormat(format);
    setDownloadError(null);
    try {
      await downloadIntersectResult(
        intersectResult.job_id,
        format,
        intersectResult.intersect_geojson,
        intersectResult.filename
      );
      soundEffects.playSuccess();
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Gagal mengunduh file hasil intersect.'
      );
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleFocusIntersectZone = (
    layerKey: TargetLayerKey,
    namobj: string,
    wadmkc?: string | null
  ) => {
    const currentMap = mapInstanceRef.current;
    const layer = intersectLayerRef.current;
    if (!isMapAlive(currentMap) || !layer) return;

    const bounds = L.latLngBounds([]);
    layer.eachLayer((subLayer: any) => {
      const props = subLayer?.feature?.properties || {};
      const matchLayer = props.layer_key === layerKey;
      const matchNamobj = String(props.NAMOBJ || '') === namobj;
      const matchKec = !wadmkc || String(props.WADMKC || '') === wadmkc;
      const isMatch = matchLayer && matchNamobj && matchKec;

      if (typeof subLayer.setStyle === 'function') {
        const baseStyle = getPolaRuangFeatureStyle(subLayer.feature, 0.78);
        subLayer.setStyle({
          ...baseStyle,
          weight: isMatch ? 3.5 : 1.5,
          color: isMatch ? '#0f172a' : '#1e293b',
          fillOpacity: isMatch ? 0.92 : 0.45,
        });
        if (isMatch && typeof subLayer.bringToFront === 'function') {
          subLayer.bringToFront();
        }
      }
      if (isMatch && typeof subLayer.getBounds === 'function') {
        bounds.extend(subLayer.getBounds());
      }
    });

    if (bounds.isValid()) {
      safeFitBounds(currentMap, bounds, { padding: [50, 50], maxZoom: 17 });
    }
  };

  const handleInspectIntersectZoneDetail = (
    layerKey: TargetLayerKey,
    sourceLayer: string,
    namobj: string,
    wadmkc?: string | null
  ) => {
    if (!intersectResult) return;
    const matchedFeature =
      intersectResult.intersect_geojson.features.find((f) => {
        const p = f.properties;
        return (
          p.layer_key === layerKey &&
          p.NAMOBJ === namobj &&
          (!wadmkc || p.WADMKC === wadmkc)
        );
      }) ||
      intersectResult.intersect_geojson.features.find(
        (f) => f.properties.layer_key === layerKey && f.properties.NAMOBJ === namobj
      );

    if (!matchedFeature) return;

    const tempLayer = L.geoJSON(matchedFeature as any);
    const bounds = tempLayer.getBounds();
    const center = bounds.isValid()
      ? bounds.getCenter()
      : L.latLng(-7.7075, 110.0153);
    openItrPanelFromFeature(matchedFeature, center, sourceLayer);
  };

  // Upload Spasial Handler -> kirim ke Backend untuk proses Intersect
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !mapInstanceRef.current) return;

    if (selectedTargetLayers.length === 0) {
      setUploadError('Pilih minimal satu layer tata ruang untuk proses intersect.');
      return;
    }

    setIsIntersecting(true);
    setUploadError(null);
    setDownloadError(null);

    try {
      const result = await uploadAndIntersectPolygon(file, selectedTargetLayers);
      if (!isMapAlive(mapInstanceRef.current)) return;

      const currentMap = mapInstanceRef.current;

      if (uploadedLayerRef.current && currentMap.hasLayer(uploadedLayerRef.current)) {
        currentMap.removeLayer(uploadedLayerRef.current);
      }
      if (intersectLayerRef.current && currentMap.hasLayer(intersectLayerRef.current)) {
        currentMap.removeLayer(intersectLayerRef.current);
      }

      // 1. Layer poligon hasil intersect (berwarna sesuai zona tata ruang)
      const intersectLayer = L.geoJSON(result.intersect_geojson as any, {
        style: (feature) => {
          const base = getPolaRuangFeatureStyle(feature, 0.78);
          return {
            ...base,
            color: '#0f172a',
            weight: 1.5,
            opacity: 0.9,
            fillOpacity: 0.78,
          };
        },
        onEachFeature: (feature, subLayer) => {
          const p = feature?.properties || {};
          const luasM2 = Number(p.luas_m2 || 0).toLocaleString('id-ID', {
            maximumFractionDigits: 2,
          });
          const luasHa = Number(p.luas_ha || 0).toLocaleString('id-ID', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
          });
          subLayer.bindTooltip(
            `<div style="font-family: system-ui, -apple-system, sans-serif; font-size: 11px; color: #0f172a; min-width: 185px;">
              <div style="font-size: 9.5px; font-weight: 800; color: #2563eb; text-transform: uppercase; margin-bottom: 2px;">${p.source_layer || 'Tata Ruang'}</div>
              <div style="font-size: 12px; font-weight: 800; color: #0f172a;">${p.NAMOBJ || '-'}</div>
              ${p.WADMKC ? `<div style="font-size: 10px; color: #475569;">${p.WADMKC}</div>` : ''}
              <div style="margin-top: 4px; padding-top: 4px; border-top: 1px solid #e2e8f0; font-family: monospace; font-size: 10.5px;">
                <strong>${luasM2} m²</strong> (${luasHa} Ha) &bull; <strong>${p.persentase ?? 0}%</strong>
              </div>
            </div>`,
            { sticky: true }
          );

          subLayer.on({
            click: (ev) => {
              L.DomEvent.stopPropagation(ev);
              soundEffects.playClick();
              clearSelectedDesaHighlight();
              openItrPanelFromFeature(
                feature,
                ev.latlng,
                p.source_layer || 'Rencana Tata Ruang Wilayah Kab. Purworejo'
              );
            },
          });
        },
      }).addTo(currentMap);

      // 2. Layer batas polygon yang diunggah user (garis putus-putus di atas hasil intersect)
      const boundaryLayer = L.geoJSON(result.input_geojson as any, {
        interactive: false,
        style: {
          color: '#dc2626',
          weight: 2.5,
          dashArray: '6, 4',
          fillOpacity: 0,
        },
      }).addTo(currentMap);

      intersectLayerRef.current = intersectLayer;
      uploadedLayerRef.current = boundaryLayer;
      boundaryLayer.bringToFront();

      const targetBounds = intersectLayer.getBounds().isValid()
        ? intersectLayer.getBounds()
        : boundaryLayer.getBounds();
      if (targetBounds.isValid()) {
        safeFitBounds(currentMap, targetBounds, { padding: [50, 50] });
      }

      soundEffects.playSuccess();
      setUploadedFileName(file.name);
      setIntersectResult(result);
      setSelectedItr(null);
      setActiveDrawer(null);
      setShowIntersectPanel(true);
      setIsUploadModalOpen(false);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses file polygon pada server backend.'
      );
    } finally {
      setIsIntersecting(false);
    }
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#f1f5f9] text-slate-900 flex flex-col overflow-hidden font-sans select-none">
      {/* =========================================================================
          1. CLEAN TOP HEADER BAR (MODERN & SLIM)
         ========================================================================= */}
      <header className="relative z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3 shadow-xs font-sans">
        {/* Left: Back & Branding */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={() => {
              soundEffects.playClick();
              onBackToHome();
            }}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-blue-600" />
            <span>Kembali</span>
          </button>

          <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-slate-200 min-w-0">
            <img
              src="/assets/aistudio/Logo_Kabupaten_Purworejo_75094340.png"
              alt="Lambang Kabupaten Purworejo"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight truncate">
                WebGIS <span className="hidden sm:inline">Tata Ruang &bull; </span><span className="text-blue-600 font-extrabold">Purworejo</span>
              </h1>
              <span className="hidden sm:block text-[10px] text-slate-500 font-medium truncate">
                Peta Rencana Tata Ruang
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Status & Theme Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            16 Kecamatan Terintegrasi
          </span>

          <button
            onClick={() => {
              soundEffects.playClick();
              setActiveDrawer(activeDrawer === 'layer' ? null : 'layer');
            }}
            className="px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs shrink-0"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-400" />
            <span className="sm:hidden">Layer</span>
            <span className="hidden sm:inline">Panel Layer</span>
          </button>
        </div>
      </header>

      {/* =========================================================================
          2. MAP CANVAS (FULL VIEWPORT) + FLOATING TOOLBARS
         ========================================================================= */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* LEAFLET MAP ELEMENT */}
        <div ref={mapContainerRef} className="w-full h-full absolute inset-0 z-10" />

        {/* -----------------------------------------------------------------------
            A. TOP-CENTER FLOATING REGION BADGE (HIDDEN ON PHONES TO PREVENT OVERLAP)
           ----------------------------------------------------------------------- */}
        <div className="hidden sm:block absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-6 py-2 shadow-lg flex flex-col items-center">
            <span className="font-black text-xs sm:text-sm tracking-wider uppercase text-slate-900 font-sans">
              KABUPATEN PURWOREJO
            </span>
            <span className="text-[10px] font-medium text-slate-500 tracking-normal">
              Provinsi Jawa Tengah &bull; Rencana Tata Ruang
            </span>
          </div>
        </div>

        {/* -----------------------------------------------------------------------
            A2. KOTAK PENCARIAN KOORDINAT DI MUKA PETA
           ----------------------------------------------------------------------- */}
        <div className="absolute top-3 left-3 right-3 sm:top-[76px] sm:left-16 sm:right-auto sm:w-[320px] lg:top-4 lg:left-16 lg:w-[290px] xl:w-[320px] z-20">
          <form
            onSubmit={handleSearchCoordinate}
            className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-1.5 shadow-lg flex items-center gap-1.5"
          >
            <div className="pl-2 text-blue-600 shrink-0" aria-hidden="true">
              <MapPin className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={coordQuery}
              onChange={(e) => {
                setCoordQuery(e.target.value);
                if (coordSearchError) setCoordSearchError(null);
              }}
              placeholder="Cari koordinat (-7.7105, 110.0080)"
              aria-label="Cari berdasarkan koordinat"
              className="flex-1 min-w-0 bg-transparent text-sm sm:text-xs font-mono text-slate-900 placeholder:text-slate-400 placeholder:font-sans focus:outline-none py-1.5"
            />
            {coordQuery && (
              <button
                type="button"
                onClick={() => {
                  setCoordQuery('');
                  setCoordSearchError(null);
                  if (inspectionMarkerRef.current && mapInstanceRef.current) {
                    mapInstanceRef.current.removeLayer(inspectionMarkerRef.current);
                    inspectionMarkerRef.current = null;
                  }
                }}
                aria-label="Bersihkan pencarian koordinat"
                className="p-1.5 sm:p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] sm:min-h-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-[11px] font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              <Search className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
              <span>Cari</span>
            </button>
          </form>
          {coordSearchError && (
            <div className="mt-1.5 bg-rose-50/95 backdrop-blur-md border border-rose-200 text-rose-700 text-[11px] sm:text-[10.5px] font-medium px-3 py-1.5 rounded-xl shadow-sm flex items-center justify-between gap-2">
              <span>{coordSearchError}</span>
              <button
                type="button"
                onClick={() => setCoordSearchError(null)}
                aria-label="Tutup peringatan koordinat"
                className="text-rose-500 hover:text-rose-700 cursor-pointer shrink-0 p-1"
              >
                <X className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
              </button>
            </div>
          )}
        </div>

        {/* -----------------------------------------------------------------------
            B. LEFT GIS FLOATING TOOLBARS (BELOW SEARCH BAR ON PHONES)
           ----------------------------------------------------------------------- */}
        {/* Top-Left Tool Group */}
        <div className="absolute top-[74px] left-3 sm:top-4 sm:left-4 z-20 flex flex-col gap-1.5">
          <div className="bg-white rounded-xl shadow-md border border-slate-200/80 p-1 flex flex-col gap-1">
            <button
              onClick={() => {
                soundEffects.playClick();
                mapInstanceRef.current?.zoomIn();
              }}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Perbesar (Zoom In)"
              aria-label="Perbesar Peta"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                mapInstanceRef.current?.zoomOut();
              }}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Perkecil (Zoom Out)"
              aria-label="Perkecil Peta"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-slate-200/80 p-1 flex flex-col gap-1">
            <button
              onClick={() => {
                soundEffects.playClick();
                handleResetHome();
              }}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Home (Fokus Seluruh Wilayah)"
              aria-label="Fokus Seluruh Wilayah"
            >
              <Home className="w-4 h-4 text-blue-600" />
            </button>
            <button
              onClick={handleLocateUser}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Lokasi Saya (GPS)"
              aria-label="Lokasi Saya GPS"
            >
              <LocateFixed className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                handleResetHome();
              }}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Reset Orientasi Peta"
              aria-label="Reset Orientasi Peta"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* -----------------------------------------------------------------------
            C. BOTTOM-LEFT FLOATING: UPLOAD SPASIAL & HASIL INTERSECT
           ----------------------------------------------------------------------- */}
        <div className="absolute bottom-5 left-4 z-20 hidden sm:flex flex-col items-start gap-2">
          {intersectResult && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setSelectedItr(null);
                setActiveDrawer(null);
                setShowIntersectPanel((prev) => !prev);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl px-3.5 py-2 shadow-lg flex items-center gap-2 cursor-pointer transition-all text-xs font-bold"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>
                Hasil Intersect ({intersectResult.matched_feature_count} poligon)
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-2.5 pr-4 shadow-lg flex items-center gap-3 cursor-pointer hover:shadow-xl transition-all group"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <UploadCloud className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors max-w-[180px] truncate">
                {uploadedFileName ? `Aktif: ${uploadedFileName}` : 'Upload Polygon'}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                GeoJSON &bull; Shapefile (.zip)
              </div>
            </div>
          </button>
        </div>

        {uploadError && (
          <div className="absolute top-[74px] sm:top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] sm:w-auto max-w-md bg-rose-50 border border-rose-300 text-rose-900 px-3.5 sm:px-4 py-2.5 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs font-semibold">
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              aria-label="Tutup pesan kesalahan unggah"
              className="p-1 rounded hover:bg-rose-100 text-rose-700 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* -----------------------------------------------------------------------
            D. CENTER-BOTTOM FLOATING CAPSULE DOCK (RESPONSIVE GRID ON PHONES)
           ----------------------------------------------------------------------- */}
        <div className="absolute bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:bottom-5 z-20 pb-safe">
          <nav className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl sm:rounded-full px-1.5 sm:px-2 py-1.5 shadow-xl grid grid-cols-3 sm:flex items-center gap-1 sm:gap-2">
            {/* 1. Basemap */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveDrawer(activeDrawer === 'basemap' ? null : 'basemap');
              }}
              className={`px-1 sm:px-3.5 py-1.5 min-h-[44px] sm:min-h-0 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer ${
                activeDrawer === 'basemap'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>Basemap</span>
            </button>

            {/* 2. Legenda */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveDrawer(activeDrawer === 'legenda' ? null : 'legenda');
              }}
              className={`px-1 sm:px-3.5 py-1.5 min-h-[44px] sm:min-h-0 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer ${
                activeDrawer === 'legenda'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>Legenda</span>
            </button>

            {/* 3. Layer (Active in Image 2) */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveDrawer(activeDrawer === 'layer' ? null : 'layer');
              }}
              className={`px-1 sm:px-3.5 py-1.5 min-h-[44px] sm:min-h-0 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer ${
                activeDrawer === 'layer'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FolderTree className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>Layer</span>
            </button>
          </nav>
        </div>

        {/* -----------------------------------------------------------------------
            E. BOTTOM-RIGHT LIVE COORDINATES (MATCHING REFERENCE IMAGE 1)
           ----------------------------------------------------------------------- */}
        <div className="absolute bottom-4 right-4 z-20 hidden md:block pointer-events-none">
          <div className="bg-white/90 backdrop-blur-md border border-slate-200/90 rounded-lg px-2.5 py-1.5 shadow-sm text-right font-mono text-[10px] text-slate-600 leading-tight">
            <div>
              XY: <span className="font-bold text-slate-800">{cursorCoords.lat}, {cursorCoords.lng}</span>
            </div>
            <div className="text-[9px] text-slate-500">
              DMS: {toDMS(cursorCoords.lat, true)} {toDMS(cursorCoords.lng, false)}
            </div>
            <div className="text-[8px] text-slate-400 mt-0.5">
              Skala 1:50.000 &bull; Leaflet &bull; &copy; OpenStreetMap
            </div>
          </div>
        </div>

        {/* -----------------------------------------------------------------------
            F0. PANEL HASIL INTERSECT SPASIAL (BACKEND ANALYSIS + DOWNLOAD)
           ----------------------------------------------------------------------- */}
        {!selectedItr && showIntersectPanel && intersectResult && (
          <IntersectResultPanel
            result={intersectResult}
            downloadingFormat={downloadingFormat}
            downloadError={downloadError}
            onClose={() => setShowIntersectPanel(false)}
            onClear={handleClearIntersectResult}
            onOpenUpload={() => {
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            onDownload={handleDownloadIntersect}
            onFocusZone={handleFocusIntersectZone}
            onInspectZoneDetail={handleInspectIntersectZoneDetail}
          />
        )}

        {/* -----------------------------------------------------------------------
            F. PANEL INFORMASI ZONASI (SIDEBAR / POP-UP DI SISI KANAN LAYAR)
            Berdasarkan PERDA Kabupaten Purworejo No. 10 Tahun 2021
           ----------------------------------------------------------------------- */}
        {selectedItr && (
          <aside className="fixed sm:absolute inset-x-0 bottom-0 sm:inset-x-auto sm:top-16 sm:bottom-3 sm:right-4 md:right-6 w-full sm:w-[410px] md:w-[450px] z-40 max-h-[82dvh] sm:max-h-[calc(100dvh-76px)] flex flex-col bg-white/98 backdrop-blur-xl border-t sm:border border-slate-300 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden font-sans animate-in fade-in slide-in-from-bottom sm:slide-in-from-right duration-250 select-text pb-safe">
            {/* Mobile Sheet Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-white/95 shrink-0" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>

            {/* 1. STICKY HEADER DENGAN TOMBOL TUTUP (X) */}
            <div className="px-4 py-3 sm:p-4.5 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                    {selectedItr.sourceLayer?.toLowerCase().includes('rdtr')
                      ? 'RDTR KAB. PURWOREJO'
                      : 'PERDA NO. 10 TAHUN 2021'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">
                    {selectedItr.sourceLayer || 'RTRW KABUPATEN PURWOREJO'}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  Panel Informasi Zonasi
                </h2>
              </div>
              <button
                onClick={() => {
                  soundEffects.playClick();
                  setSelectedItr(null);
                }}
                title="Tutup (X)"
                aria-label="Tutup Panel Informasi"
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-2xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. SCROLLABLE BODY (FORMAT TEKS TEBAL & BULLET POINTS) */}
            {(() => {
              const isRdtrSubLayer = Boolean(selectedItr.sourceLayer?.toLowerCase().includes('rdtr'));
              return (
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs text-slate-800 leading-relaxed no-scrollbar">

                  {/* KOLOM ZONASI (KODE ZONA, NAMA KAWASAN & TITIK KOORDINAT UNTUK RDTR) */}
                  <div className="p-3.5 rounded-2xl border bg-slate-50/80 border-slate-200 flex items-start gap-3 shadow-2xs">
                    <div
                      className="w-13 h-13 rounded-xl flex items-center justify-center font-black text-white text-base shadow-sm shrink-0 border border-black/20"
                      style={{ backgroundColor: selectedItr.aturan?.color || '#2563eb' }}
                    >
                      {selectedItr.aturan?.kodeZona || selectedItr.zoneCode}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Kode Zona: <strong>&quot;{selectedItr.aturan?.kodeZona || selectedItr.zoneCode}&quot;</strong>
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {selectedItr.aturan?.category || selectedItr.category}
                        </span>
                      </div>
                      <h3 className="font-black text-sm sm:text-base text-slate-950 leading-snug">
                        {selectedItr.aturan?.namaKawasan || selectedItr.zoneName}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black ${
                            selectedItr.status === 'SESUAI'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : selectedItr.status === 'BERSYARAT'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-rose-100 text-rose-900 border border-rose-300'
                          }`}
                        >
                          {selectedItr.status === 'SESUAI' ? '✓ ' : selectedItr.status === 'BERSYARAT' ? '⚠️ ' : '⛔ '}
                          {selectedItr.statusLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-200/80 text-[11px] font-mono text-slate-700 space-y-1">
                        <div>
                          <strong className="font-sans text-slate-800">Titik Koordinat:</strong>{' '}
                          {Math.abs(selectedItr.lat)}&deg; {selectedItr.lat < 0 ? 'S' : 'N'}, {selectedItr.lng}&deg; E
                        </div>
                        {(selectedItr.desaName || selectedItr.kecamatanName) && (
                          <div className="font-sans text-[11px] text-slate-600">
                            <strong>Wilayah:</strong>{' '}
                            {selectedItr.desaName ? `Desa ${selectedItr.desaName}, Kec. ` : ''}
                            {selectedItr.kecamatanName}
                          </div>
                        )}
                        <div className="pt-1 font-sans">
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${selectedItr.lat},${selectedItr.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => soundEffects.playClick()}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-[11px] transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>Buka di Google Maps</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KETENTUAN PEMANFAATAN */}
                  {isRdtrSubLayer ? (
                    <div className="border border-slate-200 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                        <h4 className="font-black text-xs uppercase tracking-wide text-slate-900">
                          Ketentuan Pemanfaatan
                        </h4>
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          ITBX RDTR
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenItbxModal}
                        className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs flex items-center justify-between gap-2 shadow-sm transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>Cek Ketentuan ITBX</span>
                        </span>
                        <ChevronRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  ) : (() => {
                    const rtrwCsvKetentuan = getKetentuanPemanfaatanForRtrwZone(
                      rtrwKetentuanRows,
                      selectedItr.aturan?.kodeZona || selectedItr.zoneCode,
                      selectedItr.polygonProps?.NAMOBJ
                    );
                    const categoryStyles: Record<
                      number,
                      { box: string; title: string; dot: string; text: string; badge: string }
                    > = {
                      1: {
                        box: 'bg-emerald-50/70 border-emerald-200 text-emerald-950',
                        title: 'text-emerald-900',
                        dot: 'bg-emerald-600',
                        text: 'text-emerald-950',
                        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      },
                      3: {
                        box: 'bg-sky-50/70 border-sky-200 text-sky-950',
                        title: 'text-sky-900',
                        dot: 'bg-sky-600',
                        text: 'text-sky-950',
                        badge: 'bg-sky-100 text-sky-800 border-sky-200'
                      },
                      2: {
                        box: 'bg-amber-50/70 border-amber-200 text-amber-950',
                        title: 'text-amber-900',
                        dot: 'bg-amber-600',
                        text: 'text-amber-950',
                        badge: 'bg-amber-100 text-amber-800 border-amber-200'
                      },
                      4: {
                        box: 'bg-orange-50/70 border-orange-200 text-orange-950',
                        title: 'text-orange-900',
                        dot: 'bg-orange-600',
                        text: 'text-orange-950',
                        badge: 'bg-orange-100 text-orange-800 border-orange-200'
                      },
                      5: {
                        box: 'bg-rose-50/70 border-rose-200 text-rose-950',
                        title: 'text-rose-900',
                        dot: 'bg-rose-600',
                        text: 'text-rose-950',
                        badge: 'bg-rose-100 text-rose-800 border-rose-200'
                      }
                    };

                    return (
                      <div className="border border-slate-200 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
                        <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-100">
                          <div>
                            <h4 className="font-black text-xs uppercase tracking-wide text-slate-900">
                              Ketentuan Pemanfaatan
                            </h4>
                            {rtrwCsvKetentuan && (
                              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                                {rtrwCsvKetentuan.kawasanLabel} ({rtrwCsvKetentuan.totalItems} ketentuan)
                              </p>
                            )}
                          </div>
                          {(rtrwCsvKetentuan?.rujukanSummary || selectedItr.aturan?.rujukanPemanfaatan) && (
                            <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                              {rtrwCsvKetentuan?.rujukanSummary || `Rujukan: ${selectedItr.aturan?.rujukanPemanfaatan}`}
                            </span>
                          )}
                        </div>

                        {rtrwCsvKetentuan ? (
                          <div className="space-y-2.5">
                            {rtrwCsvKetentuan.groups.map((group) => {
                              const style = categoryStyles[group.kodeKategori] || categoryStyles[2];
                              return (
                                <div
                                  key={group.kodeKategori}
                                  className={`p-3 rounded-xl border ${style.box}`}
                                >
                                  <div className="flex items-center justify-between gap-2 mb-2">
                                    <strong className={`${style.title} text-xs flex items-center gap-1.5`}>
                                      <span className={`w-2 h-2 rounded-full ${style.dot} shrink-0`} />
                                      <span>{group.kategori}:</span>
                                    </strong>
                                    <span className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${style.badge}`}>
                                      {group.items.length} butir
                                    </span>
                                  </div>
                                  <ul className={`space-y-2 text-[11px] ${style.text}`}>
                                    {group.items.map((item) => (
                                      <li
                                        key={item.no}
                                        className="leading-snug pl-2.5 border-l-2 border-current/25"
                                      >
                                        <div className="font-semibold">{item.kegiatan}</div>
                                        {item.syaratCatatan && (
                                          <div className="text-[10px] opacity-85 mt-0.5 font-normal">
                                            Syarat/Catatan: {item.syaratCatatan}
                                          </div>
                                        )}
                                        <div className="text-[9.5px] font-mono opacity-70 mt-0.5">
                                          Rujukan: {item.rujukan}
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <>
                            {/* Fallback untuk zona lindung yang belum tercantum di CSV */}
                            {selectedItr.aturan?.ketentuanPemanfaatan?.diperbolehkan && selectedItr.aturan.ketentuanPemanfaatan.diperbolehkan.length > 0 && (
                              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                                <strong className="text-emerald-900 text-xs flex items-center gap-1.5 mb-1.5">
                                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                                  Diperbolehkan:
                                </strong>
                                <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-950 pl-1 font-medium">
                                  {selectedItr.aturan.ketentuanPemanfaatan.diperbolehkan.map((item, idx) => (
                                    <li key={idx} className="leading-snug">
                                      <strong>{item}</strong>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {selectedItr.aturan?.ketentuanPemanfaatan?.diperbolehkanBersyarat && selectedItr.aturan.ketentuanPemanfaatan.diperbolehkanBersyarat.length > 0 && (
                              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-950">
                                <strong className="text-amber-900 text-xs flex items-center gap-1.5 mb-1.5">
                                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                                  Diperbolehkan Bersyarat:
                                </strong>
                                <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-950 pl-1 font-medium">
                                  {selectedItr.aturan.ketentuanPemanfaatan.diperbolehkanBersyarat.map((item, idx) => (
                                    <li key={idx} className="leading-snug">
                                      <strong>{item}</strong>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {selectedItr.aturan?.ketentuanPemanfaatan?.dilarang && selectedItr.aturan.ketentuanPemanfaatan.dilarang.length > 0 && (
                              <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-rose-950">
                                <strong className="text-rose-900 text-xs flex items-center gap-1.5 mb-1.5">
                                  <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                                  Dilarang:
                                </strong>
                                <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-950 pl-1 font-medium">
                                  {selectedItr.aturan.ketentuanPemanfaatan.dilarang.map((item, idx) => (
                                    <li key={idx} className="leading-snug">
                                      <strong>{item}</strong>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {selectedItr.aturan?.ketentuanPemanfaatan?.jarakAman && (
                              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11.5px] leading-relaxed">
                                <strong>Jarak Aman:</strong> {selectedItr.aturan.ketentuanPemanfaatan.jarakAman}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })()}

              {/* PARAMETER INTENSITAS BANGUNAN */}
              {!selectedItr.isOutsideBoneBolango && (
                <div className="border border-slate-200 rounded-2xl p-4 bg-white shadow-2xs space-y-2">
                  <span className="font-bold text-[11px] uppercase tracking-wide text-slate-500 block">
                    Parameter Intensitas Bangunan
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-center font-mono py-1">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[9px] text-slate-500 font-sans">KDB Maks</div>
                      <div className="font-black text-blue-700 text-xs mt-0.5">
                        {selectedItr.kdbDisplay ?? `${selectedItr.kdbMax}%`}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[9px] text-slate-500 font-sans">KLB Maks</div>
                      <div className="font-black text-blue-700 text-xs mt-0.5">
                        {selectedItr.klbDisplay ?? selectedItr.klbMax}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[9px] text-slate-500 font-sans">KDH Min</div>
                      <div className="font-black text-blue-700 text-xs mt-0.5">
                        {selectedItr.kdhDisplay ?? `${selectedItr.kdhMin}%`}
                      </div>
                    </div>
                  </div>
                  {selectedItr.intensitasNote && (
                    <p className="text-[10px] text-slate-500 leading-snug pt-0.5">
                      {selectedItr.intensitasNote}
                    </p>
                  )}
                </div>
              )}

              {/* TOMBOL AKSI CEPAT */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    onOpenKkprCalc(
                      selectedItr.aturan?.kodeZona || selectedItr.zoneCode,
                      selectedItr.sourceLayer,
                      selectedItr.polygonProps?.NAMOBJ || selectedItr.zoneName
                    );
                  }}
                  className="w-full sm:flex-1 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <span>Simulasi Intensitas Bangunan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    soundEffects.playClick();
                    setIsPrintModalOpen(true);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-slate-200"
                >
                  <Printer className="w-4 h-4 text-blue-600" />
                  <span>Cetak ITR</span>
                </button>
              </div>

                </div>
              );
            })()}
          </aside>
        )}

        {/* -----------------------------------------------------------------------
            G. RIGHT DRAWER PANEL (BOTTOM SHEET ON PHONES, RIGHT PANEL ON DESKTOP)
           ----------------------------------------------------------------------- */}
        {activeDrawer && (
          <aside className="fixed sm:absolute inset-x-0 bottom-0 sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 w-full sm:w-[380px] md:w-[420px] max-h-[72dvh] sm:max-h-none bg-white border-t sm:border-t-0 sm:border-l border-slate-200 rounded-t-3xl sm:rounded-none shadow-2xl z-30 flex flex-col font-sans animate-in slide-in-from-bottom sm:slide-in-from-right duration-200 overflow-hidden pb-safe">
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-white shrink-0" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>

            {/* Drawer Header */}
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <h2 className="font-extrabold text-base text-slate-900 capitalize">
                {activeDrawer === 'layer'
                  ? 'Layer'
                  : activeDrawer === 'legenda'
                  ? 'Legenda Resmi RTRW'
                  : 'Pilihan Basemap'}
              </h2>
              <button
                onClick={() => {
                  soundEffects.playClick();
                  setActiveDrawer(null);
                }}
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-slate-100 sm:bg-transparent hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
                title="Tutup Panel"
                aria-label="Tutup Panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* =================================================================
                  TAB 1: LAYER (MATCHING REFERENCE IMAGE 2)
                 ================================================================= */}
              {activeDrawer === 'layer' && (
                <div className="space-y-4 text-xs font-sans">
                  {/* Card 1: Administrasi (Batas Administrasi Desa & Label Nama Desa) */}
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-900 text-sm">
                        <input
                          type="checkbox"
                          checked={showAdministrasi}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setShowAdministrasi(checked);
                            if (checked && !showBatasDesa && !showLabelDesa) {
                              setShowBatasDesa(true);
                              setShowLabelDesa(true);
                            }
                            soundEffects.playClick();
                          }}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span>Administrasi</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.05"
                          value={adminOpacity}
                          onChange={(e) => setAdminOpacity(Number(e.target.value))}
                          className="w-16 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          title="Transparansi Layer"
                        />
                      </div>
                    </div>

                    {/* Sub-layers checklist */}
                    <div className="pl-6 space-y-2.5 pt-1 border-t border-slate-200/80">
                      <div className="flex items-center justify-between text-slate-700">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={showAdministrasi && showBatasDesa}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setShowBatasDesa(checked);
                              if (checked && !showAdministrasi) setShowAdministrasi(true);
                              soundEffects.playClick();
                            }}
                            className="w-3.5 h-3.5 rounded text-blue-600 cursor-pointer"
                          />
                          <span>Batas administrasi desa</span>
                        </label>
                        <span className="w-5 border-t-2 border-dashed border-yellow-400 shrink-0" aria-hidden="true" />
                      </div>
                      <div className="flex items-center justify-between text-slate-700">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={showAdministrasi && showLabelDesa}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setShowLabelDesa(checked);
                              if (checked && !showAdministrasi) setShowAdministrasi(true);
                              soundEffects.playClick();
                            }}
                            className="w-3.5 h-3.5 rounded text-blue-600 cursor-pointer"
                          />
                          <span>Label nama desa</span>
                        </label>
                        <span
                          className="text-[10px] font-bold text-slate-900 px-1 rounded bg-slate-200/70 shrink-0"
                          style={{ textShadow: '0 0 2px #fff, 0 0 4px #fff' }}
                          aria-hidden="true"
                        >
                          Desa
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: POLA RUANG (3 Sub-Layer) */}
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-900 text-sm">
                        <input
                          type="checkbox"
                          checked={showPolaRuang}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setShowPolaRuang(checked);
                            if (checked && !showPolaRtrw && !showPolaRdtrPwjKta && !showPolaRdtrYia) {
                              setShowPolaRtrw(true);
                              if (isRdtrPwjKtaLoaded) setShowPolaRdtrPwjKta(true);
                              if (isRdtrYiaLoaded) setShowPolaRdtrYia(true);
                            }
                            soundEffects.playClick();
                          }}
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>Pola Ruang</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.05"
                          value={polaRuangOpacity}
                          onChange={(e) => setPolaRuangOpacity(Number(e.target.value))}
                          className="w-16 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                          title="Transparansi Layer Pola Ruang"
                        />
                      </div>
                    </div>

                    {/* 3 Sub-Layer Pola Ruang */}
                    <div className="pl-3 space-y-2 pt-2 border-t border-slate-200/80 text-[11px] text-slate-700">
                      {/* Sub-layer 1: RTRW Kab. Purworejo */}
                      <div className="rounded-xl bg-white border border-slate-200/90 p-2 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={showPolaRuang && showPolaRtrw}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setShowPolaRtrw(checked);
                                if (checked && !showPolaRuang) setShowPolaRuang(true);
                                soundEffects.playClick();
                              }}
                              className="w-3.5 h-3.5 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                            />
                            <span className="font-semibold text-slate-800 leading-snug">
                              1. Rencana Tata Ruang Wilayah Kab. Purworejo
                            </span>
                          </label>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isPolaRuangLoaded
                              ? showPolaRuang && showPolaRtrw
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {isPolaRuangLoaded ? `${polaRuangTotalFeatures} zona` : 'Memuat'}
                          </span>
                        </div>
                        <div className="pl-5 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-slate-500 font-mono truncate">{polaRuangFileName}</span>
                        </div>
                      </div>

                      {/* Sub-layer 2: RDTR Perkotaan Purworejo-Kutoarjo */}
                      <div className="rounded-xl bg-white border border-slate-200/90 p-2 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={showPolaRuang && showPolaRdtrPwjKta}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setShowPolaRdtrPwjKta(checked);
                                if (checked && !showPolaRuang) setShowPolaRuang(true);
                                soundEffects.playClick();
                              }}
                              className="w-3.5 h-3.5 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                            />
                            <span className="font-semibold text-slate-800 leading-snug">
                              2. RDTR Perkotaan Purworejo-Kutoarjo
                            </span>
                          </label>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isRdtrPwjKtaLoaded
                              ? showPolaRuang && showPolaRdtrPwjKta
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-slate-100 text-slate-500'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {isRdtrPwjKtaLoaded ? `${rdtrPwjKtaTotalFeatures} zona` : 'Memuat'}
                          </span>
                        </div>
                        <div className="pl-5 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-slate-500 font-mono truncate">{rdtrPwjKtaFileName}</span>
                        </div>
                      </div>

                      {/* Sub-layer 3: RDTR Perbatasan Sekitar YIA */}
                      <div className="rounded-xl bg-white border border-slate-200/90 p-2 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={showPolaRuang && showPolaRdtrYia}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setShowPolaRdtrYia(checked);
                                if (checked && !showPolaRuang) setShowPolaRuang(true);
                                soundEffects.playClick();
                              }}
                              className="w-3.5 h-3.5 mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                            />
                            <span className="font-semibold text-slate-800 leading-snug">
                              3. RDTR Perbatasan Sekitar YIA
                            </span>
                          </label>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isRdtrYiaLoaded
                              ? showPolaRuang && showPolaRdtrYia
                                ? 'bg-cyan-100 text-cyan-800'
                                : 'bg-slate-100 text-slate-500'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {isRdtrYiaLoaded ? `${rdtrYiaTotalFeatures} zona` : 'Memuat'}
                          </span>
                        </div>
                        <div className="pl-5 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-slate-500 font-mono truncate">
                            {rdtrYiaFileName || 'RDTR_Border.pmtiles'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: STRUKTUR RUANG (2 Sub-Layer) */}
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-900 text-sm">
                        <input
                          type="checkbox"
                          checked={showStrukturRuang}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setShowStrukturRuang(checked);
                            if (checked && !showStrukturTransportasi && !showStrukturPerkotaan) {
                              setShowStrukturTransportasi(true);
                              setShowStrukturPerkotaan(true);
                            }
                            soundEffects.playClick();
                          }}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span>Struktur Ruang</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.05"
                          value={strukturRuangOpacity}
                          onChange={(e) => setStrukturRuangOpacity(Number(e.target.value))}
                          className="w-16 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          title="Transparansi Layer Struktur Ruang"
                        />
                      </div>
                    </div>

                    {/* 2 Sub-Layers Struktur Ruang */}
                    <div className="pl-3 space-y-2 pt-2 border-t border-slate-200/80 text-[11px] text-slate-700">
                      {/* Sub-layer 1: Struktur Jaringan Transportasi */}
                      <div className="rounded-xl bg-white border border-slate-200/90 p-2 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={showStrukturRuang && showStrukturTransportasi}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setShowStrukturTransportasi(checked);
                                if (checked && !showStrukturRuang) setShowStrukturRuang(true);
                                soundEffects.playClick();
                              }}
                              className="w-3.5 h-3.5 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                            />
                            <span className="font-semibold text-slate-800 leading-snug">
                              1. Struktur Jaringan Transportasi
                            </span>
                          </label>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isStrukturRuangLoaded
                              ? showStrukturRuang && showStrukturTransportasi
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-100 text-slate-500'
                              : isStrukturRuangLoading
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {isStrukturRuangLoaded
                              ? `${strukturRuangTotalFeatures} segmen`
                              : isStrukturRuangLoading
                              ? 'Memuat...'
                              : 'Siap dimuat'}
                          </span>
                        </div>
                        <div className="pl-5 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-slate-500 font-mono truncate">{strukturRuangFileName}</span>
                          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                            <span className="w-3 h-1 bg-[#dc2626] rounded-xs"></span>
                            <span className="w-3 h-0.5 bg-[#eab308]"></span>
                            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#0f172a]"></span>
                          </div>
                        </div>
                      </div>

                      {/* Sub-layer 2: Struktur Internal Perkotaan */}
                      <div className="rounded-xl bg-white border border-slate-200/90 p-2 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={showStrukturRuang && showStrukturPerkotaan}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setShowStrukturPerkotaan(checked);
                                if (checked && !showStrukturRuang) setShowStrukturRuang(true);
                                soundEffects.playClick();
                              }}
                              className="w-3.5 h-3.5 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                            />
                            <span className="font-semibold text-slate-800 leading-snug">
                              2. Struktur Internal Perkotaan
                            </span>
                          </label>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            isStrukturPerkotaanLoaded
                              ? showStrukturRuang && showStrukturPerkotaan
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-100 text-slate-500'
                              : isStrukturPerkotaanLoading
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {isStrukturPerkotaanLoaded
                              ? `${strukturPerkotaanTotalFeatures} titik`
                              : isStrukturPerkotaanLoading
                              ? 'Memuat...'
                              : 'Siap dimuat'}
                          </span>
                        </div>
                        <div className="pl-5 flex items-center justify-between gap-2">
                          <span className="text-[9.5px] text-slate-500 font-mono truncate">
                            {strukturPerkotaanFileName}
                          </span>
                          <div className="flex items-center gap-1 shrink-0 text-[8.5px] font-bold" aria-hidden="true">
                            <span className="text-[#EF4444]">▲ PKL</span>
                            <span className="text-[#3B82F6]">▲ PPK</span>
                            <span className="text-[#10B981]">▲ PPL</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Akses Upload Spasial khusus tampilan ponsel */}
                  <div className="sm:hidden space-y-2">
                    {intersectResult && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedItr(null);
                          setActiveDrawer(null);
                          setShowIntersectPanel(true);
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl p-3 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs font-bold"
                      >
                        <BarChart3 className="w-4 h-4" />
                        <span>Lihat Hasil Intersect ({intersectResult.matched_feature_count} poligon)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        setUploadError(null);
                        setIsUploadModalOpen(true);
                      }}
                      className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl p-3 flex items-center gap-3 cursor-pointer transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <UploadCloud className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {uploadedFileName ? `Aktif: ${uploadedFileName}` : 'Upload Polygon'}
                        </div>
                        <div className="text-[10px] text-slate-600 font-mono">
                          GeoJSON &bull; Shapefile (.zip)
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* =================================================================
                  TAB 2: LEGENDA (ADMINISTRASI, POLA RUANG, STRUKTUR RUANG)
                 ================================================================= */}
              {activeDrawer === 'legenda' && (
                <div className="space-y-4 text-xs font-sans text-slate-900">
                  {/* Subtab Segmented Switcher in Legenda */}
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      onClick={() => {
                        soundEffects.playClick();
                        setActiveLegendSubtab('administrasi');
                      }}
                      className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        activeLegendSubtab === 'administrasi'
                          ? 'bg-white text-blue-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Landmark className="w-3.5 h-3.5" />
                      <span>Administrasi</span>
                    </button>

                    <button
                      onClick={() => {
                        soundEffects.playClick();
                        setActiveLegendSubtab('pola_ruang');
                      }}
                      className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        activeLegendSubtab === 'pola_ruang'
                          ? 'bg-white text-emerald-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Trees className="w-3.5 h-3.5" />
                      <span>Pola Ruang</span>
                    </button>

                    <button
                      onClick={() => {
                        soundEffects.playClick();
                        setActiveLegendSubtab('struktur_ruang');
                      }}
                      className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        activeLegendSubtab === 'struktur_ruang'
                          ? 'bg-white text-indigo-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Network className="w-3.5 h-3.5" />
                      <span>Struktur</span>
                    </button>
                  </div>

                  {/* -------------------------------------------------------------
                      1. LEGENDA ADMINISTRASI (STANDAR KARTOGRAFI RESMI HAL. 106)
                     ------------------------------------------------------------- */}
                  {activeLegendSubtab === 'administrasi' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200 text-blue-900 text-[11px] leading-relaxed">
                        Legenda Administrasi mengikuti Dokumen <strong>Perda No. 10 Tahun 2021</strong> tentang RTRW Kabupaten Purworejo 2021–2041.
                      </div>

                      {/* A. Batas Administrasi */}
                      <div className="border border-slate-200 rounded-xl p-3 bg-white">
                        <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          A. Batas Administrasi
                        </h4>
                        <ul className="space-y-2 text-[11px] text-slate-800">
                          <li className="flex items-center gap-2.5">
                            <svg className="w-9 h-3 shrink-0" viewBox="0 0 36 10">
                              <line x1="0" y1="5" x2="36" y2="5" stroke="#eab308" strokeWidth="1.8" strokeDasharray="5, 5" />
                            </svg>
                            <span>Batas administrasi desa (Putus-putus)</span>
                          </li>
                          <li className="flex items-center gap-2.5">
                            <span
                              className="w-9 text-center text-[10px] font-bold text-slate-900 bg-slate-200/75 rounded px-1 py-0.5 shrink-0"
                              style={{ textShadow: '-1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff' }}
                            >
                              Desa
                            </span>
                            <span>Label nama desa (Style Mask Halo)</span>
                          </li>
                        </ul>
                      </div>

                      {/* B. Ibu Kota Pemerintahan */}
                      <div className="border border-slate-200 rounded-xl p-3 bg-white">
                        <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          B. Ibu Kota Pemerintahan
                        </h4>
                        <ul className="space-y-2 text-[11px] text-slate-800">
                          <li className="flex items-center gap-2.5">
                            <svg className="w-5 h-5 shrink-0" viewBox="0 0 20 20">
                              <circle cx="10" cy="10" r="8" fill="none" stroke="#000000" strokeWidth="1.6" />
                              <circle cx="10" cy="10" r="5" fill="none" stroke="#000000" strokeWidth="1.2" />
                              <circle cx="10" cy="10" r="2.2" fill="#000000" />
                            </svg>
                            <span>Ibu Kota Kabupaten (Purworejo - Lingkaran ganda)</span>
                          </li>
                        </ul>
                      </div>

                      {/* C. Jalan & D. Perairan */}
                      <div className="border border-slate-200 rounded-xl p-3 bg-white">
                        <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-200 pb-1 mb-2">
                          C. Jalan & D. Perairan
                        </h4>
                        <ul className="space-y-2 text-[11px] text-slate-800">
                          <li className="flex items-center gap-2.5">
                            <svg className="w-9 h-3 shrink-0" viewBox="0 0 36 10">
                              <line x1="0" y1="5" x2="36" y2="5" stroke="#F59E0B" strokeWidth="3.2" />
                            </svg>
                            <span>Jalan Arteri Primer (Lintas Selatan)</span>
                          </li>
                          <li className="flex items-center gap-2.5">
                            <svg className="w-9 h-3 shrink-0" viewBox="0 0 36 10">
                              <line x1="0" y1="5" x2="36" y2="5" stroke="#EAB308" strokeWidth="1.8" />
                            </svg>
                            <span>Jalan Kolektor Primer</span>
                          </li>
                          <li className="flex items-center gap-2.5">
                            <svg className="w-9 h-3 shrink-0" viewBox="0 0 36 10">
                              <path d="M0,5 Q9,0 18,5 T36,5" fill="none" stroke="#3B82F6" strokeWidth="1.8" />
                            </svg>
                            <span>Sungai DAS Bogowonto, Jali & Wawar</span>
                          </li>
                          <li className="flex items-center gap-2.5">
                            <div className="w-6 h-3.5 bg-[#93C5FD] border border-blue-400 shrink-0"></div>
                            <span>Badan Air / Bendungan Bener</span>
                          </li>
                        </ul>
                      </div>

                      {/* E. Daftar 16 Kecamatan */}
                      <div className="border border-slate-200 rounded-xl p-3 bg-white">
                        <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-200 pb-1 mb-2 flex items-center justify-between">
                          <span>E. Daftar 16 Kecamatan (Warna)</span>
                          <span className="text-[10px] text-slate-500 font-mono">Klik untuk fokus</span>
                        </h4>
                        <div className="space-y-1.5 text-[11px] text-slate-800 max-h-64 overflow-y-auto pr-1">
                          {RTRW_HAL_106_KECAMATAN_COLORS.map((item, idx) => (
                            <div
                              key={item.codeName}
                              onClick={() => handleFocusKecamatan(item.codeName)}
                              className={`flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer group ${
                                selectedKecamatanName === item.codeName ? 'bg-blue-50 font-bold border border-blue-200' : ''
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono text-slate-400 w-4">{idx + 1}.</span>
                                <div
                                  className="w-4 h-4 rounded-xs shrink-0 border border-black/40 shadow-xs"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                                <span className="group-hover:text-blue-600 transition-colors">
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-400 font-mono">{item.colorHex}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Elemen Pelengkap */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex flex-col items-center">
                          <svg className="w-9 h-9" viewBox="0 0 40 40">
                            <polygon points="20,2 24,18 20,15 16,18" fill="#000000" />
                            <polygon points="20,38 24,22 20,25 16,22" fill="#94a3b8" />
                            <polygon points="38,20 22,24 25,20 22,16" fill="#cbd5e1" />
                            <polygon points="2,20 18,24 15,20 18,16" fill="#cbd5e1" />
                            <circle cx="20" cy="20" r="2" fill="#000000" />
                            <text x="20" y="3" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#000000" dy="-4">U</text>
                          </svg>
                          <span className="text-[8px] font-bold text-slate-700">UTARA</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-black text-slate-900 block">Skala 1 : 50.000</span>
                          <div className="mt-1 flex items-center justify-end">
                            <div className="w-5 h-2 bg-black"></div>
                            <div className="w-5 h-2 bg-white border border-black"></div>
                            <div className="w-5 h-2 bg-black"></div>
                            <div className="w-5 h-2 bg-white border border-black"></div>
                          </div>
                          <div className="flex justify-between text-[8px] text-slate-500 font-mono mt-0.5">
                            <span>0</span>
                            <span>2.5</span>
                            <span>5 km</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-[9px] text-slate-500 pt-1 leading-tight">
                        <strong>Sumber:</strong> Peta Rupa Bumi Indonesia (RBI), Badan Informasi Geospasial (BIG), Dokumen RTRW Kab. Purworejo 2021–2041 (Perda No. 10 Tahun 2021).
                      </div>
                    </div>
                  )}

                  {/* -------------------------------------------------------------
                      2. LEGENDA POLA RUANG (SESUAI STANDAR RTRW KAB. PURWOREJO)
                     ------------------------------------------------------------- */}
                  {activeLegendSubtab === 'pola_ruang' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      {/* Status / Compliance Banner */}
                      <div className="bg-emerald-50/90 p-3.5 rounded-2xl border border-emerald-300 shadow-2xs">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div className="text-[11px] leading-relaxed text-emerald-950">
                            <strong>Standar Visual Peta Pola Ruang RTRW 2021–2041</strong>
                            <p className="text-emerald-800 text-[10px] mt-0.5">
                              Sesuai Perda Kab. Purworejo No. 10/2021: 18 klasifikasi resmi dengan simbologi warna baku serta pola kartografi Kabupaten Purworejo.
                            </p>
                          </div>
                        </div>

                        {/* Search & Filter Bar */}
                        <div className="mt-3 relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                          <input
                            type="text"
                            placeholder="Cari kode (HL, P-1, PK) atau nama kawasan..."
                            value={polaRuangSearch}
                            onChange={(e) => setPolaRuangSearch(e.target.value)}
                            className="w-full bg-white pl-8 pr-7 py-1.5 text-[11px] rounded-xl border border-emerald-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          {polaRuangSearch && (
                            <button
                              onClick={() => setPolaRuangSearch('')}
                              className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {selectedPolaCodeFilter && (
                          <div className="mt-2 flex items-center justify-between bg-emerald-100/80 px-2 py-1 rounded-lg text-[10px] text-emerald-900 font-semibold">
                            <span>Filter Aktif: Kode [{selectedPolaCodeFilter}]</span>
                            <button
                              onClick={() => setSelectedPolaCodeFilter(null)}
                              className="text-emerald-700 hover:text-emerald-950 underline font-bold"
                            >
                              Reset Filter
                            </button>
                          </div>
                        )}
                      </div>

                      {/* BAGIAN A: LEGENDA KAWASAN LINDUNG */}
                      <div className="border border-emerald-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2.5">
                        <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                          <div>
                            <h4 className="font-bold text-[11px] uppercase tracking-wide text-emerald-950 flex items-center gap-1.5">
                              <span>A. Legenda Kawasan Lindung</span>
                            </h4>
                            <span className="text-[10px] text-emerald-700">Warna / Simbol Konservasi & Perlindungan Lingkungan</span>
                          </div>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                            {POLA_RUANG_LINDUNG_STANDAR.length} Simbol
                          </span>
                        </div>

                        <div className="space-y-2">
                          {POLA_RUANG_LINDUNG_STANDAR
                            .filter((item) => {
                              if (!polaRuangSearch) return true;
                              const q = polaRuangSearch.toLowerCase();
                              return (
                                item.code.toLowerCase().includes(q) ||
                                item.name.toLowerCase().includes(q) ||
                                item.colorLabel.toLowerCase().includes(q)
                              );
                            })
                            .map((item) => {
                              const isSelected = selectedPolaCodeFilter === item.code;
                              return (
                                <div
                                  key={item.code}
                                  onClick={() => {
                                    soundEffects.playClick();
                                    if (!showPolaRuang) enablePolaRuangLayer();
                                    setSelectedPolaCodeFilter(isSelected ? null : item.code);
                                  }}
                                  className={`p-2 rounded-xl border transition-all cursor-pointer group flex items-start gap-2.5 ${
                                    isSelected
                                      ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                                      : 'border-slate-100 hover:border-emerald-200 hover:bg-slate-50'
                                  }`}
                                >
                                  {/* Symbol Swatch */}
                                  <div className="shrink-0 mt-0.5">
                                    {item.icon ? (
                                      <div
                                        className="w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-2xs border border-amber-700"
                                        style={{ backgroundColor: item.color }}
                                      >
                                        {item.icon}
                                      </div>
                                    ) : item.patternLabel ? (
                                      <div
                                        className="w-5 h-5 rounded-md border-2 relative overflow-hidden shadow-2xs"
                                        style={{
                                          backgroundColor: item.color,
                                          borderColor: item.borderColor
                                        }}
                                      >
                                        <div
                                          className="absolute inset-0 opacity-40"
                                          style={{
                                            backgroundImage:
                                              'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 4px)'
                                          }}
                                        />
                                      </div>
                                    ) : (
                                      <div
                                        className="w-5 h-5 rounded-md shadow-2xs border"
                                        style={{
                                          backgroundColor: item.color,
                                          borderColor:
                                            item.borderColor === 'transparent'
                                              ? 'rgba(15, 23, 42, 0.18)'
                                              : item.borderColor
                                        }}
                                      />
                                    )}
                                  </div>

                                  {/* Details */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-mono font-black text-[11px] text-slate-900 group-hover:text-emerald-700 transition-colors">
                                          {item.code} ({item.name})
                                        </span>
                                      </div>
                                      <span className="text-[9px] font-mono text-slate-400 shrink-0">
                                        {item.color}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-slate-600 mt-0.5 font-medium">
                                      Warna: <span className="font-semibold text-slate-800">{item.colorLabel}</span>
                                      {item.patternLabel && ` • ${item.patternLabel}`}
                                    </div>
                                    <div className="text-[9px] text-slate-400 mt-0.5 leading-tight flex items-center justify-between">
                                      <span>{item.description}</span>
                                      {(polaRuangCounts[item.code] || item.featureCount) ? (
                                        <span className="font-mono text-emerald-800 bg-emerald-100/80 px-1.5 py-0.2 rounded ml-1 shrink-0">
                                          {polaRuangCounts[item.code] || item.featureCount} zona
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>

                      {/* BAGIAN B: LEGENDA KAWASAN BUDIDAYA */}
                      <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <div>
                            <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                              <span>B. Legenda Kawasan Budidaya</span>
                            </h4>
                            <span className="text-[10px] text-slate-500">Warna / Simbol Pemanfaatan, Produksi & Permukiman</span>
                          </div>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full">
                            {POLA_RUANG_BUDIDAYA_STANDAR.length} Simbol
                          </span>
                        </div>

                        <div className="space-y-2">
                          {POLA_RUANG_BUDIDAYA_STANDAR
                            .filter((item) => {
                              if (!polaRuangSearch) return true;
                              const q = polaRuangSearch.toLowerCase();
                              return (
                                item.code.toLowerCase().includes(q) ||
                                item.name.toLowerCase().includes(q) ||
                                item.colorLabel.toLowerCase().includes(q) ||
                                Boolean(
                                  item.subcategories?.some(
                                    (s) =>
                                      s.code.toLowerCase().includes(q) ||
                                      s.name.toLowerCase().includes(q)
                                  )
                                )
                              );
                            })
                            .map((item) => {
                              const isSelected =
                                selectedPolaCodeFilter === item.code ||
                                Boolean(item.subcategories?.some((s) => s.code === selectedPolaCodeFilter));
                              return (
                                <div
                                  key={item.code}
                                  onClick={() => {
                                    soundEffects.playClick();
                                    if (!showPolaRuang) enablePolaRuangLayer();
                                    setSelectedPolaCodeFilter(isSelected ? null : item.code);
                                  }}
                                  className={`p-2 rounded-xl border transition-all cursor-pointer group flex items-start gap-2.5 ${
                                    isSelected
                                      ? 'bg-amber-50 border-amber-500 shadow-xs'
                                      : 'border-slate-100 hover:border-amber-200 hover:bg-slate-50'
                                  }`}
                                >
                                  {/* Symbol Swatch */}
                                  <div className="shrink-0 mt-0.5">
                                    {item.icon ? (
                                      <div
                                        className="w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-2xs border border-amber-600 bg-amber-400 text-slate-950 font-bold"
                                      >
                                        {item.icon}
                                      </div>
                                    ) : item.patternLabel ? (
                                      <div
                                        className="w-5 h-5 rounded-md border-2 relative overflow-hidden shadow-2xs"
                                        style={{
                                          backgroundColor: item.color,
                                          borderColor: item.borderColor
                                        }}
                                      >
                                        <div
                                          className="absolute inset-0 opacity-30"
                                          style={{
                                            backgroundImage:
                                              'repeating-linear-gradient(-45deg, transparent, transparent 2px, rgba(0,0,0,0.6) 2px, rgba(0,0,0,0.6) 4px)'
                                          }}
                                        />
                                      </div>
                                    ) : (
                                      <div
                                        className="w-5 h-5 rounded-md shadow-2xs border"
                                        style={{
                                          backgroundColor: item.color,
                                          borderColor:
                                            item.borderColor === 'transparent'
                                              ? 'rgba(15, 23, 42, 0.18)'
                                              : item.borderColor
                                        }}
                                      />
                                    )}
                                  </div>

                                  {/* Details */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-mono font-black text-[11px] text-slate-900 group-hover:text-amber-700 transition-colors">
                                          {item.code} ({item.name})
                                        </span>
                                      </div>
                                      <span className="text-[9px] font-mono text-slate-400 shrink-0">
                                        {item.color}
                                      </span>
                                    </div>

                                    {/* Sub-categories (e.g. HPT & HP under KHP) */}
                                    {item.subcategories && (
                                      <div className="mt-1 flex items-center gap-2 pl-1 border-l-2 border-emerald-300 py-0.5 flex-wrap">
                                        {item.subcategories.map((sub) => {
                                          const isSubSelected = selectedPolaCodeFilter === sub.code;
                                          return (
                                            <button
                                              key={sub.code}
                                              type="button"
                                              onClick={(ev) => {
                                                ev.stopPropagation();
                                                soundEffects.playClick();
                                                if (!showPolaRuang) enablePolaRuangLayer();
                                                setSelectedPolaCodeFilter(isSubSelected ? null : sub.code);
                                              }}
                                              className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md border transition-colors cursor-pointer ${
                                                isSubSelected
                                                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                                                  : 'border-transparent hover:bg-slate-100'
                                              }`}
                                            >
                                              <span
                                                className="w-3 h-3 rounded-xs border border-black/20 inline-block"
                                                style={{ backgroundColor: sub.color }}
                                              />
                                              <span className="font-mono font-bold text-slate-800">{sub.code}</span>
                                              {(polaRuangCounts[sub.code] || sub.featureCount) ? (
                                                <span className="text-slate-500 font-mono text-[9px]">({polaRuangCounts[sub.code] || sub.featureCount} zona)</span>
                                              ) : null}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}

                                    <div className="text-[10px] text-slate-600 mt-0.5 font-medium">
                                      Warna: <span className="font-semibold text-slate-800">{item.colorLabel}</span>
                                      {item.patternLabel && ` • ${item.patternLabel}`}
                                    </div>
                                    <div className="text-[9px] text-slate-400 mt-0.5 leading-tight flex items-center justify-between">
                                      <span>{item.description}</span>
                                      {(polaRuangCounts[item.code] || item.featureCount) ? (
                                        <span className="font-mono text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded ml-1 shrink-0">
                                          {polaRuangCounts[item.code] || item.featureCount} zona
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>

                      {/* Quick Map Controls for Pola Ruang */}
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-800">
                            Layer Pola Ruang pada Peta
                          </span>
                          <button
                            onClick={() => {
                              soundEffects.playClick();
                              if (showPolaRuang) {
                                setShowPolaRuang(false);
                              } else {
                                enablePolaRuangLayer();
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                              showPolaRuang
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {showPolaRuang ? 'Layer Aktif ✓' : 'Tampilkan Layer'}
                          </button>
                        </div>

                        {showPolaRuang && (
                          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-3">
                            <span className="text-[10px] text-slate-600 font-medium">Transparansi Poligon:</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min="0.1"
                                max="1"
                                step="0.05"
                                value={polaRuangOpacity}
                                onChange={(e) => setPolaRuangOpacity(Number(e.target.value))}
                                className="w-24 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                              />
                              <span className="text-[10px] font-mono text-slate-600 w-8 text-right">
                                {Math.round(polaRuangOpacity * 100)}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* -------------------------------------------------------------
                      3. LEGENDA STRUKTUR RUANG (SESUAI DOKUMEN RTRW & STANDAR KARTOGRAFI)
                     ------------------------------------------------------------- */}
                  {activeLegendSubtab === 'struktur_ruang' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      {/* Header / Compliance Card */}
                      <div className="bg-indigo-50/90 p-3.5 rounded-2xl border border-indigo-200 shadow-2xs">
                        <div className="flex items-start gap-2.5">
                          <Network className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                          <div className="text-[11px] leading-relaxed text-indigo-950">
                            <strong>Standar Visual Peta Struktur Ruang RTRW 2021–2041</strong>
                            <p className="text-indigo-800 text-[10px] mt-0.5">
                              Memuat sistem perkotaan hierarki pusat pelayanan (simbol segitiga), jaringan transportasi darat/laut, energi, telekomunikasi, sumber daya air, dan prasarana lingkungan.
                            </p>
                          </div>
                        </div>

                        {/* Search Bar */}
                        <div className="mt-3 relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                          <input
                            type="text"
                            placeholder="Cari pusat pelayanan, jalan, energi, SDA..."
                            value={strukturRuangSearch}
                            onChange={(e) => setStrukturRuangSearch(e.target.value)}
                            className="w-full bg-white pl-8 pr-7 py-1.5 text-[11px] rounded-xl border border-indigo-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          {strukturRuangSearch && (
                            <button
                              onClick={() => setStrukturRuangSearch('')}
                              className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 1. SISTEM PERKOTAAN (PUSAT PELAYANAN) - SIMBOL SEGITIGA BERWARNA-WARNI */}
                      <div className="border border-indigo-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2.5">
                        <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                          <div>
                            <h4 className="font-bold text-[11px] uppercase tracking-wide text-indigo-950">
                              1. Sistem Perkotaan (Pusat Pelayanan)
                            </h4>
                            <span className="text-[10px] text-indigo-700">Ditandai dengan simbol segitiga berwarna-warni pada peta</span>
                          </div>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-full">
                            3 Simbol Segitiga
                          </span>
                        </div>

                        <ul className="space-y-2 text-[11px] text-slate-800">
                          {/* PKL */}
                          <li className="p-2 rounded-xl border border-red-100 bg-red-50/40 hover:bg-red-50 transition-colors flex items-start gap-2.5">
                            <div className="shrink-0 mt-0.5 flex flex-col items-center">
                              <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-xs">
                                <polygon points="12,2 23,21 1,21" fill="#EF4444" stroke="#ffffff" strokeWidth="2" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <strong className="text-red-900 block font-bold">
                                  PKL (Pusat Kegiatan Lokal)
                                </strong>
                                <span className="text-[9px] font-mono text-red-600 font-bold bg-white px-1.5 py-0.5 rounded border border-red-200">
                                  Segitiga Merah
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-600 block mt-0.5">
                                Meliputi <strong>Perkotaan Purworejo dan Perkotaan Kutoarjo</strong> sebagai pusat pemerintahan, perdagangan jasa, dan layanan kabupaten.
                              </span>
                            </div>
                          </li>

                          {/* PPK */}
                          <li className="p-2 rounded-xl border border-blue-100 bg-blue-50/40 hover:bg-blue-50 transition-colors flex items-start gap-2.5">
                            <div className="shrink-0 mt-0.5 flex flex-col items-center">
                              <svg width="20" height="20" viewBox="0 0 24 24" className="drop-shadow-xs">
                                <polygon points="12,2 23,21 1,21" fill="#3B82F6" stroke="#ffffff" strokeWidth="2" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <strong className="text-blue-900 block font-bold">
                                  PPK (Pusat Pelayanan Kawasan)
                                </strong>
                                <span className="text-[9px] font-mono text-blue-600 font-bold bg-white px-1.5 py-0.5 rounded border border-blue-200">
                                  Segitiga Biru
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-600 block mt-0.5">
                                Meliputi <strong>Purwodadi, Grabag, Kemiri–Pituruh, Bruno, dan Bener</strong> untuk melayani skala antar-kecamatan.
                              </span>
                            </div>
                          </li>

                          {/* PPL */}
                          <li className="p-2 rounded-xl border border-emerald-100 bg-emerald-50/40 hover:bg-emerald-50 transition-colors flex items-start gap-2.5">
                            <div className="shrink-0 mt-0.5 flex flex-col items-center">
                              <svg width="18" height="18" viewBox="0 0 24 24" className="drop-shadow-xs">
                                <polygon points="12,2 23,21 1,21" fill="#10B981" stroke="#ffffff" strokeWidth="2" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <strong className="text-emerald-900 block font-bold">
                                  PPL (Pusat Pelayanan Lingkungan)
                                </strong>
                                <span className="text-[9px] font-mono text-emerald-600 font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                                  Segitiga Hijau
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-600 block mt-0.5">
                                Tersebar di pusat lingkungan seperti <strong>Butuh, Ngombol, Bagelen, Kaligesing, Gebang, dan Banyuurip</strong>.
                              </span>
                            </div>
                          </li>
                        </ul>
                      </div>

                      {/* 2. SISTEM JARINGAN PRASARANA */}
                      <div className="space-y-3">
                        {/* A. Sistem Jaringan Transportasi */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            A. Sistem Jaringan Transportasi
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-1.5 bg-[#dc2626] rounded-xs shrink-0 shadow-2xs" />
                                <span>Jalan Arteri Primer</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Merah tebal</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-1 bg-[#ea580c] rounded-xs shrink-0 shadow-2xs" />
                                <span>Jalan Kolektor Primer</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Oranye tebal</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-1 bg-[#f59e0b] rounded-xs shrink-0" />
                                <span>Jalan Kolektor Sekunder</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Amber</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 bg-[#eab308] rounded-xs shrink-0" />
                                <span>Jalan Lokal Primer</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Kuning emas</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 bg-[#ca8a04] rounded-xs shrink-0" />
                                <span>Jalan Lokal Sekunder</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Kuning tipis</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#16a34a] shrink-0" />
                                <span>Jalan Strategis</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Putus-putus Hijau</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 bg-[#64748b] rounded-xs shrink-0" />
                                <span>Jalan Lingkungan Sekunder</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Abu-abu</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#7c3aed] shrink-0" />
                                <span>Jalan Khusus</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Putus-putus Ungu</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#0f172a] shrink-0" />
                                <span>Jaringan Jalur Kereta Api Antarkota</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Putus-putus Hitam</span>
                            </li>
                          </ul>
                        </div>

                        {/* B. Jaringan Transportasi Laut */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            B. Jaringan Transportasi Pesisir
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#2563eb] shrink-0" />
                                <span>Alur Pelayaran Nelayan</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis putus-putus Biru</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-blue-600 text-white text-[11px] flex items-center justify-center rounded-full border border-white shadow-2xs shrink-0">⚓</div>
                                <span>Pelabuhan Perikanan Pantai (PPI)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">PPI Kertojayan Grabag</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-3.5 h-3.5 bg-black rounded-xs border border-white shadow-2xs shrink-0 ml-0.5" />
                                <span>Prasarana Penunjang Pesisir</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Perikanan & industri selatan</span>
                            </li>
                          </ul>
                        </div>

                        {/* C. Jaringan Energi */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            C. Jaringan Energi
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-1 bg-[#dc2626] rounded-xs shrink-0 shadow-2xs" />
                                <span>SUTT (Saluran Udara Tegangan Tinggi 150 kV)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis lurus Merah</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 bg-[#2563eb] rounded-xs shrink-0" />
                                <span>SUTM (Saluran Udara Tegangan Menengah)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis lurus Biru</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-4 h-4 bg-amber-400 border border-red-600 rounded-xs shrink-0 flex items-center justify-center text-[8px] font-bold">GI</div>
                                <span>Gardu Induk Purworejo 150 kV</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Ikon kotak Kuning/Merah</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-amber-400 text-black text-[11px] flex items-center justify-center rounded-full border border-white shadow-2xs font-bold shrink-0">⚡</div>
                                <span>Pembangkit Energi Baru & Hidro</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">PLTM/PLTA Bendungan Bener</span>
                            </li>
                          </ul>
                        </div>

                        {/* D. Jaringan Telekomunikasi */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            D. Jaringan Telekomunikasi
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#16a34a] shrink-0" />
                                <span>Jaringan Tetap (Serat Optik)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis putus-putus Hijau</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-red-600 text-white text-[11px] flex items-center justify-center rounded-full border border-white shadow-2xs shrink-0">🗼</div>
                                <span>Menara BTS (Jaringan Bergerak)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Ikon menara Merah</span>
                            </li>
                          </ul>
                        </div>

                        {/* E. Jaringan Sumber Daya Air */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            E. Jaringan Sumber Daya Air
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-1.5 bg-[#0284c7] rounded-xs shrink-0 shadow-2xs" />
                                <span>Jaringan Irigasi Primer</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">DI Wadaslintang, Kedung Putri</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 bg-[#38bdf8] rounded-xs shrink-0" />
                                <span>Jaringan Irigasi Sekunder</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis biru tipis</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#0ea5e9] shrink-0" />
                                <span>Jaringan Air Baku Air Bersih (SPAM)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Garis putus-putus Biru</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-sky-600 text-white text-[11px] flex items-center justify-center rounded-md border border-white shadow-2xs shrink-0">🌊</div>
                                <span>Bendungan</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">PSN Bendungan Bener</span>
                            </li>
                          </ul>
                        </div>

                        {/* F. Jaringan Prasarana Lainnya */}
                        <div className="border border-slate-200 rounded-2xl p-3.5 bg-white shadow-2xs space-y-2">
                          <h4 className="font-bold text-[11px] uppercase tracking-wide text-slate-900 border-b border-slate-100 pb-1.5">
                            F. Jaringan Prasarana Lainnya
                          </h4>
                          <ul className="space-y-2 text-[11px] text-slate-800">
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-stone-700 text-white text-[11px] flex items-center justify-center rounded-md border border-white shadow-2xs shrink-0">🗑️</div>
                                <span>TPA (Tempat Pemrosesan Akhir Sampah)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Kab. Purworejo</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-cyan-700 text-white text-[11px] flex items-center justify-center rounded-md border border-white shadow-2xs shrink-0">💧</div>
                                <span>IPAL (Instalasi Pengolahan Air Limbah)</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Ikon khusus sanitasi</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-5 h-5 bg-amber-500 text-black text-[11px] font-bold flex items-center justify-center rounded-md border border-black shadow-2xs shrink-0">☣️</div>
                                <span>Sistem Pengelolaan Limbah B3</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Kabupaten Purworejo</span>
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-0.5 border-t-2 border-dashed border-[#f97316] shrink-0" />
                                <span>Jalur Evakuasi Bencana</span>
                              </div>
                              <span className="text-[9px] font-mono text-slate-500">Putus-putus Oranye/Merah</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* Quick Map Controls for Struktur Ruang */}
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-800">
                            Layer Struktur Ruang pada Peta
                          </span>
                          <button
                            onClick={() => {
                              soundEffects.playClick();
                              const next = !showStrukturRuang;
                              setShowStrukturRuang(next);
                              if (next && !showStrukturTransportasi && !showStrukturPerkotaan) {
                                setShowStrukturTransportasi(true);
                                setShowStrukturPerkotaan(true);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                              showStrukturRuang
                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {showStrukturRuang ? 'Layer Aktif ✓' : 'Tampilkan Layer'}
                          </button>
                        </div>

                        {showStrukturRuang && (
                          <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-3">
                            <span className="text-[10px] text-slate-600 font-medium">Transparansi Jaringan:</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min="0.1"
                                max="1"
                                step="0.05"
                                value={strukturRuangOpacity}
                                onChange={(e) => setStrukturRuangOpacity(Number(e.target.value))}
                                className="w-24 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                              />
                              <span className="text-[10px] font-mono text-slate-600 w-8 text-right">
                                {Math.round(strukturRuangOpacity * 100)}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* =================================================================
                  TAB 4: BASEMAP (MATCHING REFERENCE IMAGE 1 & 2)
                 ================================================================= */}
              {activeDrawer === 'basemap' && (
                <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                  {/* Basemap 1: OSM */}
                  <div
                    onClick={() => handleChangeBasemap('osm')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer text-left ${
                      selectedBasemap === 'osm'
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="h-16 rounded-xl bg-slate-200 mb-2 flex items-center justify-center font-bold text-slate-500 text-xs overflow-hidden border border-slate-300">
                      Standard OSM
                    </div>
                    <span className="font-bold text-slate-900 block text-xs">OpenStreetMap</span>
                    <span className="text-[10px] text-slate-500">Peta Vektor Standar</span>
                  </div>

                  {/* Basemap 2: Satelit */}
                  <div
                    onClick={() => handleChangeBasemap('satelit')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer text-left ${
                      selectedBasemap === 'satelit'
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="h-16 rounded-xl bg-slate-800 text-white mb-2 flex items-center justify-center font-bold text-xs overflow-hidden border border-slate-700">
                      Citra Satelit
                    </div>
                    <span className="font-bold text-slate-900 block text-xs">Esri Imagery</span>
                    <span className="text-[10px] text-slate-500">Foto Udara Resolusi Tinggi</span>
                  </div>

                  {/* Basemap 3: Positron (Minimalis Bersih) */}
                  <div
                    onClick={() => handleChangeBasemap('positron')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer text-left ${
                      selectedBasemap === 'positron'
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="h-16 rounded-xl bg-slate-100 text-slate-600 mb-2 flex items-center justify-center font-bold text-xs overflow-hidden border border-slate-300">
                      Positron Bersih
                    </div>
                    <span className="font-bold text-slate-900 block text-xs">CartoDB Light</span>
                    <span className="text-[10px] text-slate-500">Minimalis & Kontras Poligon</span>
                  </div>

                  {/* Basemap 4: Topo */}
                  <div
                    onClick={() => handleChangeBasemap('topo')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer text-left ${
                      selectedBasemap === 'topo'
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="h-16 rounded-xl bg-amber-50 text-amber-800 mb-2 flex items-center justify-center font-bold text-xs overflow-hidden border border-amber-200">
                      Kontur Topo
                    </div>
                    <span className="font-bold text-slate-900 block text-xs">OpenTopoMap</span>
                    <span className="text-[10px] text-slate-500">Garis Ketinggian / Morfologi</span>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between">
              <span>Sintaru Purworejo</span>
              <span className="font-mono text-blue-600 font-bold">WGS 84 / UTM 49S</span>
            </div>
          </aside>
        )}
      </div>

      {/* =========================================================================
          3. UPLOAD SPASIAL MODAL (GEOJSON / SHAPEFILE ZIPPED -> INTERSECT)
         ========================================================================= */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative my-auto border border-slate-200 text-slate-900">
            <button
              onClick={() => !isIntersecting && setIsUploadModalOpen(false)}
              disabled={isIntersecting}
              aria-label="Tutup modal unggah spasial"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-10 h-10 sm:w-8 sm:h-8 rounded-full hover:bg-slate-100 disabled:opacity-50 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Upload Polygon &amp; Intersect</h3>
                <p className="text-xs text-slate-500">
                  Analisis tumpang susun (intersect) GeoJSON atau Shapefile (.zip)
                </p>
              </div>
            </div>

            {/* Pilihan Target Dataset Intersect */}
            <div className="mb-4 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-700">
                Target Layer Tata Ruang (Backend/Data):
              </div>
              <div className="space-y-1.5">
                {TARGET_LAYER_OPTIONS.map((opt) => {
                  const checked = selectedTargetLayers.includes(opt.key);
                  return (
                    <label
                      key={opt.key}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-blue-50/70 border-blue-200 text-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isIntersecting}
                        onChange={() => handleToggleTargetLayer(opt.key)}
                        className="mt-0.5 rounded accent-blue-600 cursor-pointer"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold leading-snug">{opt.label}</div>
                        <div className="text-[10px] font-mono text-slate-500">{opt.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <label
              className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 transition-colors bg-slate-50/50 ${
                isIntersecting
                  ? 'border-blue-400 cursor-wait opacity-80'
                  : 'border-slate-300 hover:border-blue-500 cursor-pointer'
              }`}
            >
              {isIntersecting ? (
                <>
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  <span className="text-xs font-bold text-blue-700">
                    Memproses intersect di backend...
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Validasi geometri, proyeksi koordinat &amp; perhitungan luas
                  </span>
                </>
              ) : (
                <>
                  <FileCheck className="w-8 h-8 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800 text-center">
                    Pilih file GeoJSON (.geojson / .json) atau Shapefile (.zip)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Maksimum ukuran 15 MB &bull; ZIP wajib berisi .shp, .shx, .dbf
                  </span>
                </>
              )}
              <input
                type="file"
                accept=".json,.geojson,.zip"
                disabled={isIntersecting}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {uploadError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-semibold">
                {uploadError}
              </div>
            )}

            <div className="mt-4 text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
              File dikirim ke server backend untuk proses intersect terhadap data RTRW &amp; RDTR Kabupaten Purworejo. Hasil dapat dilihat di peta serta diunduh sebagai GeoJSON maupun Shapefile (.zip).
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. PRINT OFFICIAL ITR SHEET MODAL
         ========================================================================= */}
      {isPrintModalOpen && selectedItr && !selectedItr.isOutsideBoneBolango && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md overflow-y-auto">
          <div className="bg-white text-slate-900 max-w-xl w-full rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-150 font-sans border border-slate-200">
            <button
              onClick={() => setIsPrintModalOpen(false)}
              aria-label="Tutup lembar cetak ITR"
              className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pb-3 border-b-2 border-slate-900 mb-4 flex items-center justify-center gap-2.5 sm:gap-3 pr-8 sm:pr-0">
              <img
                src="/assets/aistudio/Logo_Kabupaten_Purworejo_75094340.png"
                alt="Lambang Kabupaten Purworejo"
                className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0"
              />
              <div className="text-center">
                <h3 className="font-black text-xs sm:text-sm uppercase tracking-tight text-slate-900">
                  PEMERINTAH KABUPATEN PURWOREJO
                </h3>
                <h4 className="font-bold text-[11px] sm:text-xs uppercase text-slate-700">
                  DINAS PEKERJAAN UMUM DAN PENATAAN RUANG
                </h4>
                <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                  LEMBAR INFORMASI TATA RUANG (ITR) MANDIRI
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs font-sans">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 grid grid-cols-2 gap-2">
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-500 block">WILAYAH (DESA / KECAMATAN)</span>
                  <span className="font-bold text-slate-900">
                    {selectedItr.desaName ? `Desa ${selectedItr.desaName}, Kec. ` : ''}
                    {selectedItr.kecamatanName}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-500 block">KOORDINAT TITIK</span>
                  <span className="font-mono font-bold text-slate-900">
                    {Math.abs(selectedItr.lat)}&deg; {selectedItr.lat < 0 ? 'S' : 'N'}, {selectedItr.lng}&deg; E
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-500 block">PERUNTUKAN RUANG</span>
                  <span className="font-bold text-slate-900">
                    [{selectedItr.zoneCode}] {selectedItr.zoneName}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-800 block mb-1">
                  Status Kesesuaian Ruang:
                </span>
                <div className="p-2 rounded-xl border bg-slate-50 font-bold text-slate-900">
                  {selectedItr.statusLabel}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-800 block mb-1">
                  Ketentuan Intensitas Bangunan:
                </span>
                <table className="w-full border-collapse border border-slate-200 text-slate-800 text-[11px]">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="p-2 bg-slate-50">Koefisien Dasar Bangunan (KDB Maks)</td>
                      <td className="p-2 font-bold text-right">{selectedItr.kdbDisplay ?? `${selectedItr.kdbMax}%`}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="p-2 bg-slate-50">Koefisien Lantai Bangunan (KLB Maks)</td>
                      <td className="p-2 font-bold text-right">{selectedItr.klbDisplay ?? selectedItr.klbMax}</td>
                    </tr>
                    <tr>
                      <td className="p-2 bg-slate-50">Koefisien Dasar Hijau (KDH Min)</td>
                      <td className="p-2 font-bold text-right">{selectedItr.kdhDisplay ?? `${selectedItr.kdhMin}%`}</td>
                    </tr>
                  </tbody>
                </table>
                {selectedItr.intensitasNote && (
                  <p className="text-[10px] text-slate-500 mt-1.5 leading-snug">
                    {selectedItr.intensitasNote}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="w-full sm:w-auto px-3.5 py-2 min-h-[42px] sm:min-h-0 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer flex items-center justify-center"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="w-full sm:w-auto px-4 py-2 min-h-[42px] sm:min-h-0 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar ITR</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. ITBX RDTR IFRAME MODAL (PER SUB-LAYER RDTR)
         ========================================================================= */}
      {isItbxModalOpen && selectedItr && (() => {
        const itbxConfig = getRdtrItbxConfig(selectedItr.sourceLayer);
        if (!itbxConfig) return null;
        return (
          <div className="fixed inset-0 z-50 w-full h-[100dvh] bg-white text-slate-900 flex flex-col overflow-hidden font-sans">
            <div className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 sm:gap-4 shrink-0">
              <div className="min-w-0">
                <h3 className="font-bold text-xs sm:text-base text-slate-900 truncate">
                  {itbxConfig.title}
                </h3>
                <p className="text-[10.5px] sm:text-[11px] text-slate-500 truncate">
                  Zona [{selectedItr.aturan?.kodeZona || selectedItr.zoneCode}] {selectedItr.aturan?.namaKawasan || selectedItr.zoneName} · {itbxConfig.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setIsItbxModalOpen(false);
                }}
                aria-label="Tutup ketentuan ITBX"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-slate-800 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="flex-1 w-full bg-white flex flex-col overflow-hidden">
              <iframe
                src={itbxConfig.src}
                title={itbxConfig.title}
                allowFullScreen
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
};
