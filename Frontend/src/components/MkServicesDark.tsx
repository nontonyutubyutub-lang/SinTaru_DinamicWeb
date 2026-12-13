import React from 'react';
import { soundEffects } from '../utils/audio';
import { Layers, MapPin, Calculator, ArrowUpRight } from 'lucide-react';

interface MkServicesDarkProps {
  onOpenKkprCalc: () => void;
  onOpenCekItr: () => void;
}

export const MkServicesDark: React.FC<MkServicesDarkProps> = ({
  onOpenKkprCalc,
  onOpenCekItr,
}) => {
  const services = [
    {
      title: 'Peta Pola Ruang Kabupaten & RDTR',
      caseLabel: 'Cek ITR Interaktif',
      caseName: 'RTRW & RDTR Purworejo',
      desc: 'Penelusuran langsung zona lindung, lahan pertanian berkelanjutan KP2B, serta peruntukan rinci RDTR Perkotaan Purworejo–Kutoarjo dan RDTR Perbatasan Sekitar YIA.',
      icon: Layers,
      action: onOpenCekItr,
    },
    {
      title: 'Struktur Ruang',
      caseLabel: 'Konektivitas Wilayah',
      caseName: 'PKL, PPK, dan Jaringan Transportasi Kabupaten Purworejo',
      desc: 'Persebaran PKL (Pusat Kegiatan Lokal) dan PPK (Pusat Pelayanan Kawasan) Kabupaten Purworejo, serta pemetaan jaringan jalan arteri, kolektor, lokal, rel kereta api, dan koridor infrastruktur strategis penunjang mobilitas Kabupaten Purworejo.',
      icon: MapPin,
      action: onOpenCekItr,
    },
    {
      title: 'Simulasi Intensitas Bangunan',
      caseLabel: 'Ketentuan Teknis',
      caseName: 'KDB, KLB, KDH',
      desc: 'Perhitungan mandiri ketentuan intensitas bangunan berdasarkan Zonasi Rencana Tata Ruang.',
      icon: Calculator,
      action: onOpenKkprCalc,
    },
  ];

  return (
    <section
      id="layanan"
      className="bg-[#24082C] text-white py-14 sm:py-28 px-4 sm:px-8 relative overflow-hidden theme-dark"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 sm:mb-16">
          <p className="text-xs font-medium text-[#4ADE80] mb-2.5 sm:mb-3">
            Layanan Informasi Spasial
          </p>
          <h2 className="font-onest font-bold text-2xl sm:text-5xl text-white leading-tight max-w-3xl [text-wrap:balance]">
            Pilar layanan informasi tata ruang{' '}
            <span className="font-spectral italic font-normal text-[#4ADE80]">Kabupaten Purworejo</span>
          </h2>
        </div>

        <div className="border-t border-white/15 divide-y divide-white/15">
          {services.map((svc, idx) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.title}
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  svc.action();
                }}
                className="w-full text-left py-6 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 group cursor-pointer transition-colors hover:bg-white/[0.03] px-2 sm:px-3 rounded-xl"
              >
                <div className="max-w-xl min-w-0">
                  <span className="font-mono text-xs text-[#4ADE80] block mb-2 font-semibold tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <h3 className="font-onest font-bold text-xl sm:text-3xl text-white group-hover:text-[#4ADE80] transition-colors mb-2 leading-snug">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-[#D8C7DE] leading-relaxed">
                    {svc.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 sm:gap-8 shrink-0 w-full lg:w-auto pt-2 lg:pt-0 border-t border-white/10 lg:border-t-0">
                  <div className="text-left lg:text-right min-w-0">
                    <span className="text-xs text-[#D8C7DE]/70 block">
                      {svc.caseLabel}
                    </span>
                    <span className="font-onest font-semibold text-sm text-white block truncate">
                      {svc.caseName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/5 border border-white/15 group-hover:border-[#4ADE80] flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 text-[#4ADE80]" />
                    </div>

                    <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl border border-white/15 group-hover:border-[#4ADE80] flex items-center justify-center text-white/60 group-hover:text-[#4ADE80] transition-colors">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
