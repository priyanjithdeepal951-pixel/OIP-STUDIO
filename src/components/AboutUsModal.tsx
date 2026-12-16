import { Check, Copy, ExternalLink, Mail, Phone, User, X, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AboutUsModalProps {
  open: boolean;
  onClose: () => void;
}

const STUDIO_EMAIL = 'oipstudio.official@gmail.com';
const PHONE_NUMBERS = ['0715818709', '0718939372'];
const YOUTUBE_URL = 'https://www.youtube.com/@oipstudio';

export function AboutUsModal({ open, onClose }: AboutUsModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Clipboard API may be restricted
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-us-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0D1426]/95 px-5 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_a0dcb98f.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md border border-slate-700/70 object-cover"
            />
            <span className="font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
              About OIP STUDIO
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About Us dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-7">
          <h2
            id="about-us-modal-title"
            className="font-['Outfit'] text-2xl font-semibold text-[#F8FAFC]"
          >
            A.B. Osanda Induma Priyanjith
          </h2>
          <p className="mt-1 text-sm font-medium text-[#22D3EE]">
            Founder · App &amp; Website Designer
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            At OIP STUDIO, we design intuitive mobile applications, modern responsive websites,
            and structured digital product interfaces built for clarity and everyday usability.
          </p>

          <dl className="mt-6 space-y-4 border-t border-slate-800 pt-5 text-sm">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
              <div>
                <dt className="text-xs text-slate-400">Name</dt>
                <dd className="mt-0.5 font-medium text-[#F8FAFC]">
                  A.B. Osanda Induma Priyanjith
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
              <div>
                <dt className="text-xs text-slate-400">Telephone</dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-['JetBrains_Mono'] tabular-nums text-[#F8FAFC]">
                  {PHONE_NUMBERS.map((phone, index) => (
                    <span key={phone} className="inline-flex items-center gap-3">
                      <a
                        href={`tel:${phone}`}
                        className="transition-colors hover:text-[#22D3EE]"
                      >
                        {phone}
                      </a>
                      {index < PHONE_NUMBERS.length - 1 && (
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </dd>
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-400">Email</dt>
                  <dd className="mt-0.5 break-words font-['JetBrains_Mono'] text-[11px] text-[#F8FAFC] sm:text-sm">
                    <a
                      href={`mailto:${STUDIO_EMAIL}`}
                      className="transition-colors hover:text-[#22D3EE]"
                    >
                      {STUDIO_EMAIL}
                    </a>
                  </dd>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131C33] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#22D3EE]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <Youtube className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-400">YouTube</dt>
                  <dd className="mt-0.5 break-all font-['JetBrains_Mono'] text-xs text-[#F8FAFC] sm:text-sm">
                    <a
                      href={YOUTUBE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-[#22D3EE]"
                    >
                      youtube.com/@oipstudio
                    </a>
                  </dd>
                </div>
              </div>

              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131C33] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
              >
                <span>Open</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </dl>

          <div className="mt-7 flex justify-end border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
