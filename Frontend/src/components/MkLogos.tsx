import React from 'react';
import { BookOpen, Map, Compass } from 'lucide-react';

export const MkLogos: React.FC = () => {
  const regulations = [
    {
      num: '01.',
      name: 'Rencana Tata Ruang Wilayah Kabupaten Purworejo',
      scope: 'Skala Wilayah Kabupaten',
      desc: 'Dokumen perencanaan tata ruang induk yang mengatur struktur ruang, pola ruang kawasan lindung dan budi daya, serta arahan pengendalian pemanfaatan ruang di seluruh 16 kecamatan Kabupaten Purworejo.',
      icon: BookOpen,
    },
    {
      num: '02.',
      name: 'Rencana Detail Tata Ruang Kawasan Perkotaan Purworejo-Kutoarjo',
      scope: 'Skala Kawasan Perkotaan',
      desc: 'Rencana rinci tata ruang dan peraturan zonasi untuk kawasan perkotaan Purworejo dan Kutoarjo sebagai pusat pelayanan pemerintahan, perdagangan, jasa, pendidikan, dan permukiman perkotaan.',
      icon: Compass,
    },
    {
      num: '03.',
      name: 'Rencana Detail Tata Ruang Kawasan Kota Perbatasan Sekitar Bandara Internasional Yogyakarta',
      scope: 'Skala Kawasan Strategis Perbatasan',
      desc: 'Rencana rinci zonasi kawasan perbatasan selatan Kabupaten Purworejo guna menata pengembangan wilayah, aksesibilitas, serta keserasian fungsi ruang di sekitar Bandara Internasional Yogyakarta.',
      icon: Map,
    },
  ];

  return (
    <section
      id="regulasi"
      className="py-14 sm:py-28 px-4 sm:px-8 bg-[#FAF7FB] border-t border-[#581C67]/12"
    >
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-medium text-[#581C67] mb-2.5 sm:mb-3">
          Landasan Perencanaan Ruang
        </p>
        <h2 className="font-onest font-bold text-2xl sm:text-5xl text-[#2E0B38] leading-tight max-w-4xl mb-8 sm:mb-12 [text-wrap:balance]">
          Dasar regulasi tata ruang{' '}
          <span className="font-spectral italic font-normal text-[#15803D]">Kabupaten Purworejo</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {regulations.map((reg) => {
            const Icon = reg.icon;
            return (
              <div
                key={reg.num}
                className="bg-white border border-[#581C67]/14 hover:border-[#15803D] p-5 sm:p-8 rounded-2xl transition-colors duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5 sm:mb-6">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E4766] min-w-0">
                      <span className="font-mono font-bold text-[#15803D] shrink-0">{reg.num}</span>
                      <span aria-hidden="true">·</span>
                      <span>{reg.scope}</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#F3ECF6] group-hover:bg-[#15803D]/10 flex items-center justify-center text-[#581C67] group-hover:text-[#15803D] transition-colors shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="font-onest font-bold text-lg sm:text-xl text-[#2E0B38] mb-2.5 sm:mb-3 group-hover:text-[#15803D] transition-colors leading-snug">
                    {reg.name}
                  </h3>

                  <p className="text-sm text-[#5E4766] leading-relaxed">
                    {reg.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
