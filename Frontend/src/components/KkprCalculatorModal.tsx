import React, { useState, useEffect, useMemo } from 'react';
import { ParcelInfo } from '../types/spatial';
import { soundEffects } from '../utils/audio';
import { calculateIntensitasBangunan } from '../utils/spatialRules';
import {
  SpatialPlanType,
  SPATIAL_PLAN_OPTIONS,
  INTENSITAS_PWJ_KTA_FALLBACK,
  INTENSITAS_BORDER_YIA_FALLBACK,
  RdtrIntensitasRow,
  parseRdtrIntensitasCsv,
  getIntensityOptionsForPlan,
  inferSpatialPlanFromSourceLayer,
  findMatchingIntensityOption,
} from '../utils/rdtrIntensitas';
import {
  X,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Printer,
} from 'lucide-react';

interface KkprCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillParcel?: ParcelInfo | null;
  prefillZoneCode?: string;
  prefillSourceLayer?: string;
  prefillSubZoneName?: string;
}

export const KkprCalculatorModal: React.FC<KkprCalculatorModalProps> = ({
  isOpen,
  onClose,
  prefillParcel,
  prefillZoneCode,
  prefillSourceLayer,
  prefillSubZoneName,
}) => {
  const [pwjRows, setPwjRows] = useState<RdtrIntensitasRow[]>(INTENSITAS_PWJ_KTA_FALLBACK);
  const [borderRows, setBorderRows] = useState<RdtrIntensitasRow[]>(INTENSITAS_BORDER_YIA_FALLBACK);

  const [selectedPlan, setSelectedPlan] = useState<SpatialPlanType>('rtrw');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('PK');
  const [landAreaM2, setLandAreaM2] = useState<number>(prefillParcel ? prefillParcel.areaM2 : 1000);
  const [footprintM2, setFootprintM2] = useState<number>(500);
  const [buildingFloors, setBuildingFloors] = useState<number>(2);
  const [greenSpaceM2, setGreenSpaceM2] = useState<number>(300);

  useEffect(() => {
    const abortController = new AbortController();

    fetch('/assets/aistudio/Intensitas_PWJ_40bc0335.csv', { signal: abortController.signal })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((csvText) => {
        const parsed = parseRdtrIntensitasCsv(csvText);
        if (parsed.length > 0) setPwjRows(parsed);
      })
      .catch(() => {
        // Fallback ke INTENSITAS_PWJ_KTA_FALLBACK
      });

    fetch('/assets/aistudio/Intensitas_Border_7da0a76b.csv', { signal: abortController.signal })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((csvText) => {
        const parsed = parseRdtrIntensitasCsv(csvText);
        if (parsed.length > 0) setBorderRows(parsed);
      })
      .catch(() => {
        // Fallback ke INTENSITAS_BORDER_YIA_FALLBACK
      });

    return () => abortController.abort();
  }, []);

  const zoneOptions = useMemo(
    () => getIntensityOptionsForPlan(selectedPlan, pwjRows, borderRows),
    [selectedPlan, pwjRows, borderRows]
  );

  useEffect(() => {
    if (!isOpen) return;

    if (prefillParcel) {
      const options = getIntensityOptionsForPlan('rtrw', pwjRows, borderRows);
      const matched = findMatchingIntensityOption('rtrw', options, prefillParcel.currentZoneCode);
      setSelectedPlan('rtrw');
      setSelectedZoneId(matched.id);
      setLandAreaM2(prefillParcel.areaM2);
      setFootprintM2(Math.round(prefillParcel.areaM2 * 0.5));
      setBuildingFloors(2);
      setGreenSpaceM2(Math.round(prefillParcel.areaM2 * 0.3));
    } else if (prefillSourceLayer || prefillZoneCode || prefillSubZoneName) {
      const plan = inferSpatialPlanFromSourceLayer(prefillSourceLayer);
      const options = getIntensityOptionsForPlan(plan, pwjRows, borderRows);
      const matched = findMatchingIntensityOption(
        plan,
        options,
        prefillZoneCode,
        prefillSubZoneName
      );
      setSelectedPlan(plan);
      setSelectedZoneId(matched.id);
    }
  }, [
    isOpen,
    prefillParcel,
    prefillZoneCode,
    prefillSourceLayer,
    prefillSubZoneName,
    pwjRows,
    borderRows,
  ]);

  const currentZone = useMemo(
    () => zoneOptions.find((opt) => opt.id === selectedZoneId) || zoneOptions[0],
    [zoneOptions, selectedZoneId]
  );

  const currentPlanLabel = useMemo(
    () => SPATIAL_PLAN_OPTIONS.find((p) => p.id === selectedPlan)?.label || SPATIAL_PLAN_OPTIONS[0].label,
    [selectedPlan]
  );

  const result = useMemo(
    () =>
      calculateIntensitasBangunan({
        planName: currentPlanLabel,
        zoneLabel: currentZone.label,
        kdbMax: currentZone.kdbMax,
        klbMax: currentZone.klbMax,
        kdhMin: currentZone.kdhMin,
        kdbDisplay: currentZone.kdbDisplay,
        klbDisplay: currentZone.klbDisplay,
        kdhDisplay: currentZone.kdhDisplay,
        isTd: currentZone.isTd,
        landAreaM2,
        footprintM2,
        buildingFloors,
        greenSpaceM2,
      }),
    [currentPlanLabel, currentZone, landAreaM2, footprintM2, buildingFloors, greenSpaceM2]
  );

  if (!isOpen) return null;

  const handlePlanChange = (nextPlan: SpatialPlanType) => {
    soundEffects.playClick();
    setSelectedPlan(nextPlan);
    const nextOptions = getIntensityOptionsForPlan(nextPlan, pwjRows, borderRows);
    if (nextOptions.length > 0) {
      setSelectedZoneId(nextOptions[0].id);
    }
  };

  const handlePrint = () => {
    soundEffects.playClick();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-2.5 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#0b0e18] border border-white/20 rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92dvh] overflow-y-auto p-4 sm:p-8 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative animate-in fade-in zoom-in-95 duration-200 my-auto">
        {/* Modal Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-white/10 mb-5 sm:mb-6">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#38ef7d]/20 border border-[#38ef7d] flex items-center justify-center text-[#38ef7d] shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-syne font-bold text-base sm:text-xl text-white leading-snug">
                Kalkulator Intensitas Bangunan
              </h3>
              <p className="font-mono text-[11px] sm:text-xs text-white/50 leading-snug mt-0.5">
                Simulasi Kepatuhan Intensitas Tata Ruang Berbasis RTRW & RDTR Kabupaten Purworejo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onClose();
            }}
            aria-label="Tutup kalkulator intensitas bangunan"
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Form: Parameter Inputs */}
          <div className="lg:col-span-6 space-y-4 font-mono text-xs">
            <div>
              <label htmlFor="kkpr-plan-select" className="block text-white/70 mb-1.5 font-semibold">
                1. Pilih Rencana Tata Ruang
              </label>
              <select
                id="kkpr-plan-select"
                value={selectedPlan}
                onChange={(e) => handlePlanChange(e.target.value as SpatialPlanType)}
                className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d] transition-colors"
              >
                {SPATIAL_PLAN_OPTIONS.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="kkpr-zone-select" className="block text-white/70 mb-1.5 font-semibold">
                2. Pilihan Zona/Subzona
              </label>
              <select
                id="kkpr-zone-select"
                value={currentZone.id}
                onChange={(e) => {
                  soundEffects.playClick();
                  setSelectedZoneId(e.target.value);
                }}
                className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d] transition-colors"
              >
                {zoneOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-land-area" className="block text-white/60 mb-1">
                  Luas Lahan (m²)
                </label>
                <input
                  id="calc-land-area"
                  type="number"
                  min={1}
                  value={landAreaM2}
                  onChange={(e) => setLandAreaM2(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d]"
                />
              </div>
              <div>
                <label htmlFor="calc-footprint" className="block text-white/60 mb-1">
                  Luas Tapak Dasar (m²)
                </label>
                <input
                  id="calc-footprint"
                  type="number"
                  min={0}
                  value={footprintM2}
                  onChange={(e) => setFootprintM2(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-floors" className="block text-white/60 mb-1">
                  Jumlah Lantai Bangunan
                </label>
                <input
                  id="calc-floors"
                  type="number"
                  min={1}
                  value={buildingFloors}
                  onChange={(e) => setBuildingFloors(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d]"
                />
              </div>
              <div>
                <label htmlFor="calc-green-space" className="block text-white/60 mb-1">
                  Area Hijau / Resapan (m²)
                </label>
                <input
                  id="calc-green-space"
                  type="number"
                  min={0}
                  value={greenSpaceM2}
                  onChange={(e) => setGreenSpaceM2(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-[#131722] border border-white/15 rounded-xl px-3 py-2.5 min-h-[44px] text-sm sm:text-xs text-white focus:outline-none focus:border-[#38ef7d]"
                />
              </div>
            </div>

            <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-[11px] text-white/60 leading-relaxed">
              <span className="text-[#38ef7d] font-bold block mb-1">Pedoman Zonasi Terpilih:</span>
              <span>
                KDB Maks: {currentZone.kdbDisplay} · KLB Maks: {currentZone.klbDisplay} · KDH Min:{' '}
                {currentZone.kdhDisplay}
              </span>
              {currentZone.note && (
                <span className="block text-amber-300/80 text-[10px] mt-1">
                  * {currentZone.note}
                </span>
              )}
            </div>
          </div>

          {/* Right Panel: Live Assessment & Verification Output */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-black/60 border border-white/15 rounded-2xl p-4 sm:p-5 font-mono">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10 mb-4">
                <span className="text-xs uppercase text-white/50 tracking-wider">
                  Hasil Uji Intensitas Ruang
                </span>
                <span
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    result.status === 'SESUAI'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : result.status === 'BERSYARAT'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  }`}
                >
                  {result.status === 'SESUAI' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {result.status === 'BERSYARAT' && <AlertTriangle className="w-3.5 h-3.5" />}
                  {result.status === 'TIDAK_SESUAI' && <XCircle className="w-3.5 h-3.5" />}
                  {result.status.replace('_', ' ')}
                </span>
              </div>

              {/* Intensity Parameter Checklist */}
              <div className="space-y-3 mb-6">
                {/* KDB */}
                <div className="bg-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-white/60 block text-[10px]">
                      KDB (Koefisien Dasar Bangunan)
                    </span>
                    <span className="text-white font-bold">{result.kdbAchieved}%</span>
                    <span className="text-white/40 text-[10px]">
                      {' '}
                      (Maks {currentZone.kdbDisplay})
                    </span>
                  </div>
                  <span
                    className={`font-bold shrink-0 ${
                      result.isTd || !result.kdbStatus ? 'text-rose-400' : 'text-[#38ef7d]'
                    }`}
                  >
                    {result.isTd ? 'TD' : result.kdbStatus ? 'MEMENUHI' : 'MELEBIHI'}
                  </span>
                </div>

                {/* KLB */}
                <div className="bg-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-white/60 block text-[10px]">
                      KLB (Koefisien Lantai Bangunan)
                    </span>
                    <span className="text-white font-bold">{result.klbAchieved}</span>
                    <span className="text-white/40 text-[10px]">
                      {' '}
                      (Maks {currentZone.klbDisplay})
                    </span>
                    <span className="text-white/40 block text-[10px] mt-0.5">
                      Total Luas Lantai: {result.totalFloorAreaM2.toLocaleString('id-ID')} m²
                    </span>
                  </div>
                  <span
                    className={`font-bold shrink-0 ${
                      result.isTd || !result.klbStatus ? 'text-rose-400' : 'text-[#38ef7d]'
                    }`}
                  >
                    {result.isTd ? 'TD' : result.klbStatus ? 'MEMENUHI' : 'MELEBIHI'}
                  </span>
                </div>

                {/* KDH */}
                <div className="bg-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="text-white/60 block text-[10px]">
                      KDH (Koefisien Dasar Hijau)
                    </span>
                    <span className="text-white font-bold">{result.kdhAchieved}%</span>
                    <span className="text-white/40 text-[10px]">
                      {' '}
                      (Min {currentZone.kdhDisplay})
                    </span>
                  </div>
                  <span
                    className={`font-bold shrink-0 ${
                      result.isTd
                        ? 'text-rose-400'
                        : result.kdhStatus
                        ? 'text-[#38ef7d]'
                        : 'text-amber-400'
                    }`}
                  >
                    {result.isTd ? 'TD' : result.kdhStatus ? 'MEMENUHI' : 'KURANG'}
                  </span>
                </div>
              </div>

              {/* Notes & Recommendations */}
              <div className="space-y-2 mb-4 text-[11px]">
                <span className="text-white/40 uppercase block">Catatan Rekomendasi Spasial:</span>
                {result.notes.map((note, i) => (
                  <p key={i} className="text-white/80 bg-white/5 p-2.5 rounded-lg border border-white/5 leading-relaxed">
                    • {note}
                  </p>
                ))}
              </div>
            </div>

            {/* Print Action Footer */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-end">
              <button
                type="button"
                onClick={handlePrint}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar Kajian</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
