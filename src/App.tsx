import { useState } from 'react';
import { AboutUsModal } from './components/AboutUsModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { PcAppsModal } from './components/PcAppsModal';
import { TopNavBar } from './components/TopNavBar';
import { WebAppsModal } from './components/WebAppsModal';

export default function App() {
  const [aboutUsOpen, setAboutUsOpen] = useState(false);
  const [webAppsOpen, setWebAppsOpen] = useState(false);
  const [pcAppsOpen, setPcAppsOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#060913] text-[#F8FAFC]">
      <TopNavBar
        onOpenAboutUs={() => setAboutUsOpen(true)}
        onOpenWebApps={() => setWebAppsOpen(true)}
        onOpenPcApps={() => setPcAppsOpen(true)}
      />
      <main className="flex flex-1 flex-col">
        <HeroSection />
      </main>
      <Footer />
      <AboutUsModal open={aboutUsOpen} onClose={() => setAboutUsOpen(false)} />
      <WebAppsModal open={webAppsOpen} onClose={() => setWebAppsOpen(false)} />
      <PcAppsModal open={pcAppsOpen} onClose={() => setPcAppsOpen(false)} />
    </div>
  );
}
