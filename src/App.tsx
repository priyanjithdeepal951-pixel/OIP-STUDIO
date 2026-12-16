import { useState } from 'react';
import { AboutUsModal } from './components/AboutUsModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { TopNavBar } from './components/TopNavBar';

export default function App() {
  const [aboutUsOpen, setAboutUsOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#060913] text-[#F8FAFC]">
      <TopNavBar onOpenAboutUs={() => setAboutUsOpen(true)} />
      <main className="flex flex-1 flex-col">
        <HeroSection />
      </main>
      <Footer />
      <AboutUsModal open={aboutUsOpen} onClose={() => setAboutUsOpen(false)} />
    </div>
  );
}
