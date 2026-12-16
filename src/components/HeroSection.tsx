import { useMemo, useState } from 'react';
import { Briefcase, Check, FolderOpen, Mail } from 'lucide-react';
import {
  computeRealStudioOverview,
  type StudioAppRecord,
  type StudioCategoryRecord,
} from '../utils/catalogValidation';

interface HeroSectionProps {
  onOpenProjectInquiry: () => void;
  publicCategories: StudioCategoryRecord[];
  publicApps: StudioAppRecord[];
  extraCategories: StudioCategoryRecord[];
  onOpenCategory: (categoryId: string) => void;
}

export function HeroSection({
  onOpenProjectInquiry,
  publicCategories,
  publicApps,
  extraCategories,
  onOpenCategory,
}: HeroSectionProps) {
  const [logoError, setLogoError] = useState(false);
  const [contactRevealed, setContactRevealed] = useState(false);

  const overview = useMemo(
    () => computeRealStudioOverview(publicCategories, publicApps),
    [publicCategories, publicApps]
  );

  const realCards = [
    {
      value: String(overview.totalPublishedApps),
      label: 'Published Studio Apps',
      context: overview.categoryBreakdownText,
      onClick: () => onOpenCategory(overview.firstPopulatedCategoryId),
    },
    {
      value: String(overview.totalCategories),
      label: 'Active App Categories',
      context: overview.categoryNamesText,
      onClick: () => onOpenCategory(publicCategories[0]?.id ?? 'web-apps'),
    },
    {
      value: String(overview.installableAppsCount),
      label: 'Installable PC Apps',
      context: overview.installablePreviewText,
      onClick: () => onOpenCategory(overview.pcCategoryId),
    },
    {
      value: 'Direct',
      label: 'Hand Over a Project',
      context: 'A.B. Osanda · 0715818709 · oipstudio.official@gmail.com',
      onClick: onOpenProjectInquiry,
    },
  ];

  return (
    <section
      id="top"
      className="relative flex flex-1 flex-col justify-center bg-[#060913] py-12 md:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Welcome Proposition */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="mb-4 text-sm font-medium text-[#22D3EE]">
              Welcome to OIP STUDIO
            </p>
            <h1
              className="max-w-2xl font-['Outfit'] font-semibold tracking-tight text-[#F8FAFC]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              Designing intuitive mobile apps and modern websites.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg">
              OIP STUDIO crafts clear, engaging user interfaces, responsive web experiences, and
              scalable design systems tailored for digital products and ambitious brands.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setContactRevealed((prev) => !prev)}
                aria-expanded={contactRevealed}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#22D3EE] px-6 py-3 text-sm font-semibold text-[#060913] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#67E8F9] cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                <span>{contactRevealed ? 'Hide Contact Info' : 'Connect With Us'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenProjectInquiry}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-5 py-3 text-sm font-medium text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
              >
                <Briefcase className="h-4 w-4 text-[#22D3EE]" />
                <span>Start a Project</span>
              </button>

              {contactRevealed && (
                <div
                  role="status"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#22D3EE]/40 bg-[#0D1426] px-4 py-2 text-sm text-slate-200"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                  <span>oipstudio.official@gmail.com · 0715818709 · 0718939372</span>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>Mobile App UI/UX</span>
              <span aria-hidden="true">·</span>
              <span>Responsive Website Design</span>
              <span aria-hidden="true">·</span>
              <span>Prototypes &amp; Design Systems</span>
            </div>

            {extraCategories.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {extraCategories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => onOpenCategory(category.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1426] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                    <span>{category.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: OIP STUDIO Visual Brand Frame */}
          <div className="lg:col-span-5">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-800/90 bg-[#030712] sm:aspect-auto sm:h-full sm:min-h-[340px] lg:min-h-[420px]">
              {!logoError ? (
                <img
                  src="/src/assets/images/oip_studio_logo_hd_1797446907818.jpg"
                  alt="OIP STUDIO metallic hexagon emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-cover brightness-[1.08] contrast-[1.06] saturate-[1.05]"
                />
              ) : (
                <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#22D3EE]/40 bg-[#0D1426] font-['Outfit'] text-2xl font-bold text-[#22D3EE]">
                    OIP
                  </div>
                  <p className="mt-4 font-['Outfit'] text-xl font-semibold text-white">
                    OIP STUDIO
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Real Studio Overview Strip */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {realCards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="group rounded-xl border border-slate-800/80 bg-[#0D1426] p-5 text-left transition-colors duration-150 hover:border-[#22D3EE]/60 cursor-pointer"
            >
              <div className="font-['JetBrains_Mono'] text-2xl font-semibold tabular-nums text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE] md:text-3xl">
                {card.value}
              </div>
              <div className="mt-1.5 text-sm font-medium text-[#22D3EE]">{card.label}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{card.context}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
