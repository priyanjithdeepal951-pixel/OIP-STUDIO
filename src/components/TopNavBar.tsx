import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface TopNavBarProps {
  onOpenAboutUs: () => void;
  onOpenWebApps: () => void;
  onOpenPcApps: () => void;
}

const STUDIO_EMAIL = 'oipstudio.official@gmail.com';

export function TopNavBar({
  onOpenAboutUs,
  onOpenWebApps,
  onOpenPcApps,
}: TopNavBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2 whitespace-nowrap shrink-0 text-xs font-semibold tracking-tight text-[#F8FAFC] transition-opacity duration-150 hover:opacity-90 sm:gap-3 sm:text-lg"
        >
          <img
            src="/assets/aistudio/image_a0dcb98f.png"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="h-6 w-6 rounded-md object-cover border border-slate-700/70 sm:h-8 sm:w-8"
          />
          <span className="font-['Outfit']">OIP STUDIO</span>
        </a>

        {/* Zone 2: Interactive Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1.5 text-[11px] text-slate-300 whitespace-nowrap shrink-0 sm:gap-4 sm:text-sm md:gap-6"
        >
          <button
            type="button"
            onClick={onOpenAboutUs}
            className="min-h-[40px] py-1 font-medium text-[#F8FAFC] underline-offset-8 decoration-[#22D3EE] transition-colors duration-150 hover:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            About Us
          </button>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenWebApps}
            className="min-h-[40px] py-1 font-medium text-[#F8FAFC] underline-offset-8 decoration-[#22D3EE] transition-colors duration-150 hover:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            My Web Apps
          </button>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenPcApps}
            className="min-h-[40px] py-1 font-medium text-[#F8FAFC] underline-offset-8 decoration-[#22D3EE] transition-colors duration-150 hover:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            My PC Apps
          </button>
        </nav>

        {/* Zone 3: Single Primary Contact Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email ${STUDIO_EMAIL}`}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#22D3EE] px-2.5 py-2 text-xs font-semibold text-[#060913] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#67E8F9] sm:gap-2 sm:px-4 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Copied {STUDIO_EMAIL}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">{STUDIO_EMAIL}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
