import React, { useState, useEffect } from 'react';
import { MkHeroExact } from './components/MkHeroExact';
import { MkHorizontalScroll } from './components/MkHorizontalScroll';
import { MkServicesDark } from './components/MkServicesDark';
import { MkLogos } from './components/MkLogos';
import { MkCta } from './components/MkCta';
import { MkFooter } from './components/MkFooter';
import { CekItrPage } from './components/CekItrPage';
import { KkprCalculatorModal } from './components/KkprCalculatorModal';
import { ParcelInfo } from './types/spatial';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'cek-itr'>(() => {
    if (typeof window !== 'undefined' && (window.location.hash === '#cek-itr' || window.location.hash === '#itr')) {
      return 'cek-itr';
    }
    return 'home';
  });

  const [isKkprOpen, setIsKkprOpen] = useState(false);
  const [prefillKkprZoneCode, setPrefillKkprZoneCode] = useState<string | undefined>(undefined);
  const [prefillKkprSourceLayer, setPrefillKkprSourceLayer] = useState<string | undefined>(undefined);
  const [prefillKkprSubZoneName, setPrefillKkprSubZoneName] = useState<string | undefined>(undefined);
  const [prefillKkprParcel, setPrefillKkprParcel] = useState<ParcelInfo | null>(null);

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#cek-itr' || window.location.hash === '#itr') {
        setCurrentView('cek-itr');
      } else if (currentView === 'cek-itr') {
        setCurrentView('home');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [currentView]);

  const handleOpenCekItr = () => {
    window.location.hash = '#cek-itr';
    setCurrentView('cek-itr');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    window.location.hash = '#mkh';
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenKkprGeneral = () => {
    setPrefillKkprParcel(null);
    setPrefillKkprZoneCode(undefined);
    setPrefillKkprSourceLayer(undefined);
    setPrefillKkprSubZoneName(undefined);
    setIsKkprOpen(true);
  };

  const handleOpenKkprForZone = (
    zoneCode: string,
    sourceLayer?: string,
    subZoneName?: string
  ) => {
    setPrefillKkprParcel(null);
    setPrefillKkprZoneCode(zoneCode);
    setPrefillKkprSourceLayer(sourceLayer);
    setPrefillKkprSubZoneName(subZoneName);
    setIsKkprOpen(true);
  };

  if (currentView === 'cek-itr') {
    return (
      <div className="min-h-screen bg-[#24082C] text-white font-onest selection:bg-[#15803D] selection:text-white overflow-x-hidden">
        <CekItrPage
          onBackToHome={handleBackToHome}
          onOpenKkprCalc={(zoneCode, sourceLayer, subZoneName) => {
            if (zoneCode || subZoneName) {
              handleOpenKkprForZone(zoneCode || '', sourceLayer, subZoneName);
            } else {
              handleOpenKkprGeneral();
            }
          }}
        />

        <KkprCalculatorModal
          isOpen={isKkprOpen}
          onClose={() => setIsKkprOpen(false)}
          prefillParcel={prefillKkprParcel}
          prefillZoneCode={prefillKkprZoneCode}
          prefillSourceLayer={prefillKkprSourceLayer}
          prefillSubZoneName={prefillKkprSubZoneName}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7FB] text-[#2E0B38] font-onest selection:bg-[#15803D] selection:text-white overflow-x-hidden">
      {/* Hero Section with prominent Cek ITR primary CTA */}
      <MkHeroExact
        onOpenKkprCalc={handleOpenKkprGeneral}
        onOpenCekItr={handleOpenCekItr}
      />

      {/* Layanan Tata Ruang (KKPR Berusaha & KKPR Non-Berusaha) */}
      <MkHorizontalScroll />

      {/* Pilar Layanan Tata Ruang */}
      <MkServicesDark
        onOpenKkprCalc={handleOpenKkprGeneral}
        onOpenCekItr={handleOpenCekItr}
      />

      {/* Dasar Regulasi Tata Ruang (3 Dokumen Resmi) */}
      <MkLogos />

      {/* CTA Utama Cek ITR */}
      <MkCta
        onOpenKkprCalc={handleOpenKkprGeneral}
        onOpenCekItr={handleOpenCekItr}
      />

      {/* Footer */}
      <MkFooter
        onOpenKkprCalc={handleOpenKkprGeneral}
        onOpenCekItr={handleOpenCekItr}
      />

      {/* Interactive Modals */}

      <KkprCalculatorModal
        isOpen={isKkprOpen}
        onClose={() => setIsKkprOpen(false)}
        prefillParcel={prefillKkprParcel}
        prefillZoneCode={prefillKkprZoneCode}
        prefillSourceLayer={prefillKkprSourceLayer}
        prefillSubZoneName={prefillKkprSubZoneName}
      />
    </div>
  );
}
