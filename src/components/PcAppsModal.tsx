import { Check, Download, ExternalLink, Monitor, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PC_APPS_PORTFOLIO, type PcAppProject } from '../data/studioData';

interface PcAppsModalProps {
  open: boolean;
  onClose: () => void;
}

function downloadDesktopLauncher(app: PcAppProject) {
  const safeUrl = app.url.replace(/"/g, '&quot;');
  const htmlContent = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${safeUrl}" />
    <title>Launch ${app.title}</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #060913; color: #f8fafc; display: flex; min-height: 100vh; align-items: center; justify-content: center; }
      a { color: #22d3ee; }
    </style>
  </head>
  <body>
    <p>Launching ${app.title}... <a href="${safeUrl}">Click here if not redirected</a>.</p>
    <script>window.location.replace(${JSON.stringify(app.url)});</script>
  </body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = 'BlockCraft-Studio-Launcher.html';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export function PcAppsModal({ open, onClose }: PcAppsModalProps) {
  const [installOpenId, setInstallOpenId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) {
      setInstallOpenId(null);
      return;
    }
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

  const handleInstallClick = (app: PcAppProject) => {
    setInstallOpenId((prev) => (prev === app.id ? null : app.id));
  };

  const handleDownloadLauncher = (app: PcAppProject) => {
    downloadDesktopLauncher(app);
    setDownloadedId(app.id);
    window.setTimeout(() => {
      setDownloadedId((current) => (current === app.id ? null : current));
    }, 3000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pc-apps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0D1426]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <p className="text-xs font-medium text-[#22D3EE]">OIP STUDIO Desktop</p>
            <h2
              id="pc-apps-modal-title"
              className="font-['Outfit'] text-xl font-semibold text-[#F8FAFC]"
            >
              My PC Apps
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My PC Apps dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-7">
          <div className="space-y-6">
            {PC_APPS_PORTFOLIO.map((app) => {
              const isBroken = Boolean(brokenImages[app.id]);
              const isInstallExpanded = installOpenId === app.id;
              const isDownloaded = downloadedId === app.id;

              return (
                <article
                  key={app.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#060913]"
                >
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${app.title}`}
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
                        <Monitor className="h-8 w-8 text-[#22D3EE]" />
                        <p className="mt-2 font-['Outfit'] text-base font-medium text-slate-200">
                          {app.title}
                        </p>
                      </div>
                    )}
                  </a>

                  <div className="p-5 md:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span>{app.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{app.platform}</span>
                    </div>

                    <h3 className="mt-2 font-['Outfit'] text-xl font-semibold text-[#F8FAFC]">
                      {app.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {app.description}
                    </p>

                    <p className="mt-3 truncate font-['JetBrains_Mono'] text-xs text-slate-400">
                      {app.url}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-5">
                      <button
                        type="button"
                        onClick={() => handleInstallClick(app)}
                        aria-expanded={isInstallExpanded}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#060913] whitespace-nowrap transition-colors hover:bg-[#67E8F9] cursor-pointer"
                      >
                        <Download className="h-4 w-4" />
                        <span>Install Me</span>
                      </button>

                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-4 py-2.5 text-sm font-medium text-slate-100 whitespace-nowrap transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
                      >
                        <span>Open App</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>

                    {isInstallExpanded && (
                      <div
                        data-testid="pc-app-install-panel"
                        className="mt-4 rounded-xl border border-[#22D3EE]/40 bg-[#0D1426] p-4"
                      >
                        <p className="text-xs font-semibold text-[#22D3EE]">
                          Install BlockCraft Studio on Your PC
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          Launch the app in Chrome or Edge and click the Install App icon in your
                          address bar to install it as a standalone desktop window, or download a
                          one-click desktop launcher below.
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <a
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#060913] whitespace-nowrap transition-colors hover:bg-[#67E8F9]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Launch &amp; Install PWA</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDownloadLauncher(app)}
                            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#131C33] px-4 py-2 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                          >
                            {isDownloaded ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#22D3EE]" />
                                <span>Launcher Downloaded</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5" />
                                <span>Download PC Launcher</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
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
