import { Check, Copy, Download, ExternalLink, Globe, Monitor, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  isSafeHttpsUrl,
  isSafePreviewUrl,
  slugifyCatalogId,
  type StudioAppRecord,
  type StudioCategoryRecord,
} from '../utils/catalogValidation';

interface CategoryAppsModalProps {
  open: boolean;
  activeCategoryId: string | null;
  categories: StudioCategoryRecord[];
  apps: StudioAppRecord[];
  onSelectCategory: (categoryId: string) => void;
  onClose: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function downloadDesktopLauncher(app: StudioAppRecord) {
  if (!isSafeHttpsUrl(app.appUrl)) return;
  const safeUrlAttr = escapeHtml(app.appUrl);
  const safeTitle = escapeHtml(app.title);
  const htmlContent = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${safeUrlAttr}" />
    <title>Launch ${safeTitle}</title>
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; background: #060913; color: #f8fafc; display: flex; min-height: 100vh; align-items: center; justify-content: center; }
      a { color: #22d3ee; }
    </style>
  </head>
  <body>
    <p>Launching ${safeTitle}... <a href="${safeUrlAttr}">Click here if not redirected</a>.</p>
    <script>window.location.replace(${JSON.stringify(app.appUrl)});</script>
  </body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = `${slugifyCatalogId(app.title, 'studio-app')}-Launcher.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export function CategoryAppsModal({
  open,
  activeCategoryId,
  categories,
  apps,
  onSelectCategory,
  onClose,
}: CategoryAppsModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [installOpenId, setInstallOpenId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const installPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (installOpenId && installPanelRef.current) {
      installPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [installOpenId]);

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

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0] ?? null;

  const categoryApps = apps.filter((a) => a.categoryId === (activeCategory?.id ?? ''));
  const isPcLayout = activeCategory?.kind === 'pc';

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2200);
  };

  const handleDownloadLauncher = (app: StudioAppRecord) => {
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
      aria-labelledby="category-apps-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90dvh] w-full ${
          categoryApps.length <= 1 && isPcLayout ? 'max-w-2xl' : 'max-w-4xl'
        } overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl overscroll-contain`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 border-b border-slate-800 bg-[#0D1426]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#22D3EE]">
                {activeCategory?.subtitle ?? 'OIP STUDIO Portfolio'}
              </p>
              <h2
                id="category-apps-modal-title"
                className="font-['Outfit'] text-xl font-semibold text-[#F8FAFC]"
              >
                {activeCategory?.name ?? 'Applications'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${activeCategory?.name ?? 'Apps'} dialog`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {categories.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isActive = cat.id === activeCategory?.id;
                const count = apps.filter((a) => a.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setInstallOpenId(null);
                      onSelectCategory(cat.id);
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'border-slate-800 bg-[#060913] text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="font-['JetBrains_Mono'] text-[11px] opacity-80">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 md:p-7">
          {categoryApps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#060913] p-8 text-center">
              <p className="font-['Outfit'] text-base font-medium text-slate-200">
                No apps published in {activeCategory?.name ?? 'this category'} yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Use the Admin Console to add applications into this category.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 ${
                categoryApps.length > 1 ? 'md:grid-cols-2' : ''
              }`}
            >
              {categoryApps.map((app) => {
                const safeHref = isSafeHttpsUrl(app.appUrl) ? app.appUrl : undefined;
                const safePreview = isSafePreviewUrl(app.previewImageUrl)
                  ? app.previewImageUrl
                  : '';
                const isBroken = Boolean(brokenImages[app.id]) || !safePreview;
                const isCopied = copiedId === app.id;
                const isInstallable = app.installable || isPcLayout;
                const isInstallExpanded = installOpenId === app.id;
                const isDownloaded = downloadedId === app.id;

                return (
                  <article
                    key={app.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#060913] transition-colors hover:border-slate-700"
                  >
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${app.title}`}
                      className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-800 bg-[#0A0F1E]"
                    >
                      {!isBroken ? (
                        <img
                          src={safePreview}
                          alt={app.previewAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [app.id]: true }))
                          }
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1426] to-[#060913] p-6 text-center">
                          {isInstallable ? (
                            <Monitor className="h-8 w-8 text-[#22D3EE]" />
                          ) : (
                            <Globe className="h-8 w-8 text-[#22D3EE]" />
                          )}
                          <p className="mt-2 font-['Outfit'] text-base font-medium text-slate-200">
                            {app.title}
                          </p>
                        </div>
                      )}
                    </a>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span>{app.badgeLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{app.platformOrHost}</span>
                        </div>

                        <h3 className="mt-2 font-['Outfit'] text-lg font-semibold text-[#F8FAFC]">
                          {app.title}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-slate-300">
                          {app.description}
                        </p>

                        <p className="mt-3 truncate font-['JetBrains_Mono'] text-xs text-slate-400">
                          {app.appUrl}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-slate-800/80 pt-4">
                        {isInstallable ? (
                          <>
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setInstallOpenId((prev) => (prev === app.id ? null : app.id))
                                }
                                aria-expanded={isInstallExpanded}
                                className="inline-flex min-h-[44px] min-w-[135px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2.5 text-sm font-semibold text-[#060913] whitespace-nowrap transition-colors hover:bg-[#67E8F9] cursor-pointer sm:px-5"
                              >
                                <Download className="h-4 w-4" />
                                <span>Install Me</span>
                              </button>

                              <a
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] min-w-[125px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-4 py-2.5 text-sm font-medium text-slate-100 whitespace-nowrap transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] sm:flex-initial"
                              >
                                <span>Open App</span>
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </div>

                            {isInstallExpanded && (
                              <div
                                ref={installPanelRef}
                                data-testid="pc-app-install-panel"
                                className="mt-4 rounded-xl border border-[#22D3EE]/40 bg-[#0D1426] p-4"
                              >
                                <p className="text-xs font-semibold text-[#22D3EE]">
                                  Install {app.title} on Your PC
                                </p>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                                  Launch the app in Chrome or Edge and click the Install App icon
                                  in your address bar to install it as a standalone desktop window,
                                  or download a one-click desktop launcher below.
                                </p>

                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                  <a
                                    href={safeHref}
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
                          </>
                        ) : (
                          <div className="flex flex-wrap items-center gap-3">
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#060913] whitespace-nowrap transition-colors hover:bg-[#67E8F9]"
                            >
                              <span>Visit Live Site</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>

                            <button
                              type="button"
                              onClick={() => handleCopyUrl(app.id, app.appUrl)}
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
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
