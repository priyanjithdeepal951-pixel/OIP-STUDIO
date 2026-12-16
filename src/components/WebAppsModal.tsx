import { Check, Copy, ExternalLink, Globe, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WEB_APPS_PORTFOLIO } from '../data/studioData';

interface WebAppsModalProps {
  open: boolean;
  onClose: () => void;
}

export function WebAppsModal({ open, onClose }: WebAppsModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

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

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API may be unavailable in restricted environments
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="web-apps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0D1426]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <p className="text-xs font-medium text-[#22D3EE]">OIP STUDIO Portfolio</p>
            <h2
              id="web-apps-modal-title"
              className="font-['Outfit'] text-xl font-semibold text-[#F8FAFC]"
            >
              My Web Apps
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My Web Apps dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-7">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {WEB_APPS_PORTFOLIO.map((app) => {
              const isBroken = Boolean(brokenImages[app.id]);
              const isCopied = copiedId === app.id;

              return (
                <article
                  key={app.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#060913] transition-colors hover:border-slate-700"
                >
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${app.title} website`}
                    className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-800 bg-[#0A0F1E]"
                  >
                    {!isBroken ? (
                      <img
                        src={app.previewImageUrl}
                        alt={app.previewAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [app.id]: true }))
                        }
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1426] to-[#060913] p-6 text-center">
                        <Globe className="h-8 w-8 text-[#22D3EE]" />
                        <p className="mt-2 font-['Outfit'] text-base font-medium text-slate-200">
                          {app.title}
                        </p>
                      </div>
                    )}
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{app.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{app.host}</span>
                      </div>

                      <h3 className="mt-2 font-['Outfit'] text-lg font-semibold text-[#F8FAFC]">
                        {app.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {app.description}
                      </p>

                      <p className="mt-3 truncate font-['JetBrains_Mono'] text-xs text-slate-400">
                        {app.url}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-4">
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#060913] whitespace-nowrap transition-colors hover:bg-[#67E8F9]"
                      >
                        <span>Visit Live Site</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyUrl(app.id, app.url)}
                        aria-label={`Copy ${app.title} URL`}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1426] px-3.5 py-2 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#22D3EE]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
