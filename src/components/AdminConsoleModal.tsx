import {
  Briefcase,
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  Globe,
  LogIn,
  LogOut,
  Monitor,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import firebaseConfig from '../../firebase-applet-config.json';
import { PREVIEW_IMAGE_PRESETS } from '../data/studioData';
import {
  BLUEPRINT_LIMITS,
  validateAppInput,
  validateCategoryInput,
  type AppFormInput,
  type CategoryFormInput,
  type CategoryKind,
  type InquiryStatus,
  type ProjectInquiryRecord,
  type StudioAppRecord,
  type StudioCategoryRecord,
} from '../utils/catalogValidation';
import type { User } from 'firebase/auth';

interface AdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  authError: string | null;
  categories: StudioCategoryRecord[];
  apps: StudioAppRecord[];
  inquiries: ProjectInquiryRecord[];
  starterSynced: boolean;
  loadingCatalog: boolean;
  catalogError: string | null;
  onSignIn: () => Promise<void>;
  onRedirectSignIn?: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onSyncStarter: () => Promise<void>;
  onSaveCategory: (input: CategoryFormInput, editingId?: string) => Promise<string>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
  onSaveApp: (input: AppFormInput, editingId?: string) => Promise<string>;
  onDeleteApp: (appId: string) => Promise<void>;
  onUpdateInquiryStatus: (inquiryId: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (inquiryId: string) => Promise<void>;
}

const EMPTY_CATEGORY_FORM: CategoryFormInput = {
  name: '',
  subtitle: 'OIP STUDIO Collection',
  kind: 'web',
  visibility: 'public',
  sortOrder: 4,
};

function createEmptyAppForm(categoryId: string, kind: CategoryKind, sortOrder: number): AppFormInput {
  return {
    title: '',
    categoryId,
    badgeLabel: kind === 'pc' ? 'Desktop Application' : 'Web Application',
    platformOrHost: kind === 'pc' ? 'Windows / macOS Desktop PWA' : 'Vercel / Netlify',
    description: '',
    appUrl: 'https://',
    previewImageUrl: PREVIEW_IMAGE_PRESETS[0].url,
    previewAlt: '',
    installable: kind === 'pc',
    visibility: 'public',
    sortOrder,
  };
}

export function AdminConsoleModal({
  open,
  onClose,
  authReady,
  user,
  isAdmin,
  checkingAdmin,
  authError,
  categories,
  apps,
  inquiries,
  starterSynced,
  loadingCatalog,
  catalogError,
  onSignIn,
  onRedirectSignIn,
  onSignOut,
  onRefresh,
  onSyncStarter,
  onSaveCategory,
  onDeleteCategory,
  onSaveApp,
  onDeleteApp,
  onUpdateInquiryStatus,
  onDeleteInquiry,
}: AdminConsoleModalProps) {
  const [adminTab, setAdminTab] = useState<'catalog' | 'inquiries'>('catalog');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('web-apps');
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Category editor state
  const [categoryPanelOpen, setCategoryPanelOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState<CategoryFormInput>(EMPTY_CATEGORY_FORM);
  const [categoryErrors, setCategoryErrors] = useState<
    Partial<Record<keyof CategoryFormInput, string>>
  >({});
  const [savingCategory, setSavingCategory] = useState(false);

  // App editor state
  const [appPanelOpen, setAppPanelOpen] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [appForm, setAppForm] = useState<AppFormInput>(() =>
    createEmptyAppForm('web-apps', 'web', 1)
  );
  const [appErrors, setAppErrors] = useState<Partial<Record<keyof AppFormInput, string>>>({});
  const [savingApp, setSavingApp] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);

  // Inline delete confirm IDs
  const [confirmDeleteAppId, setConfirmDeleteAppId] = useState<string | null>(null);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<string | null>(null);
  const [syncingStarter, setSyncingStarter] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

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

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === selectedCategoryId)) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? categories[0] ?? null,
    [categories, selectedCategoryId]
  );

  const appsInSelectedCategory = useMemo(
    () => apps.filter((a) => a.categoryId === (activeCategory?.id ?? '')),
    [apps, activeCategory]
  );

  if (!open) {
    return null;
  }

  const showSuccess = (text: string) => {
    setStatusBanner({ type: 'success', text });
  };

  const showError = (err: unknown) => {
    const text = err instanceof Error ? err.message : 'Operation failed.';
    setStatusBanner({ type: 'error', text });
  };

  const openNewCategoryForm = () => {
    setEditingCategoryId(null);
    setCategoryForm({
      ...EMPTY_CATEGORY_FORM,
      sortOrder: categories.length + 1,
    });
    setCategoryErrors({});
    setCategoryPanelOpen(true);
    setAppPanelOpen(false);
  };

  const openEditCategoryForm = (category: StudioCategoryRecord) => {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      subtitle: category.subtitle,
      kind: category.kind,
      visibility: category.visibility,
      sortOrder: category.sortOrder,
    });
    setCategoryErrors({});
    setCategoryPanelOpen(true);
    setAppPanelOpen(false);
  };

  const handleCategorySubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateCategoryInput(categoryForm);
    if (!validation.valid) {
      setCategoryErrors(validation.errors);
      return;
    }

    setSavingCategory(true);
    setCategoryErrors({});
    try {
      const savedId = await onSaveCategory(categoryForm, editingCategoryId ?? undefined);
      setSelectedCategoryId(savedId);
      setCategoryPanelOpen(false);
      showSuccess(
        editingCategoryId
          ? `Category "${categoryForm.name.trim()}" updated.`
          : `Category "${categoryForm.name.trim()}" created.`
      );
    } catch (err) {
      showError(err);
    } finally {
      setSavingCategory(false);
    }
  };

  const openNewAppForm = (categoryIdOverride?: string) => {
    const targetCat =
      categories.find((c) => c.id === (categoryIdOverride ?? activeCategory?.id)) ??
      categories[0];
    const catId = targetCat?.id ?? 'web-apps';
    const catKind = targetCat?.kind ?? 'web';
    const nextOrder = apps.filter((a) => a.categoryId === catId).length + 1;

    setEditingAppId(null);
    setAppForm(createEmptyAppForm(catId, catKind, nextOrder));
    setAppErrors({});
    setPreviewBroken(false);
    setAppPanelOpen(true);
    setCategoryPanelOpen(false);
  };

  const openEditAppForm = (app: StudioAppRecord) => {
    setEditingAppId(app.id);
    setAppForm({
      title: app.title,
      categoryId: app.categoryId,
      badgeLabel: app.badgeLabel,
      platformOrHost: app.platformOrHost,
      description: app.description,
      appUrl: app.appUrl,
      previewImageUrl: app.previewImageUrl,
      previewAlt: app.previewAlt,
      installable: app.installable,
      visibility: app.visibility,
      sortOrder: app.sortOrder,
    });
    setAppErrors({});
    setPreviewBroken(false);
    setAppPanelOpen(true);
    setCategoryPanelOpen(false);
  };

  const handleAppSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateAppInput(appForm);
    if (!validation.valid) {
      setAppErrors(validation.errors);
      return;
    }

    setSavingApp(true);
    setAppErrors({});
    try {
      await onSaveApp(appForm, editingAppId ?? undefined);
      setSelectedCategoryId(appForm.categoryId);
      setAppPanelOpen(false);
      showSuccess(
        editingAppId
          ? `Updated "${appForm.title.trim()}".`
          : `Added "${appForm.title.trim()}" to ${
              categories.find((c) => c.id === appForm.categoryId)?.name ?? 'category'
            }.`
      );
    } catch (err) {
      showError(err);
    } finally {
      setSavingApp(false);
    }
  };

  const handleSyncStarterClick = async () => {
    setSyncingStarter(true);
    try {
      await onSyncStarter();
      showSuccess('Starter categories and apps synced to Firestore.');
    } catch (err) {
      showError(err);
    } finally {
      setSyncingStarter(false);
    }
  };

  const handleConfirmDeleteApp = async (app: StudioAppRecord) => {
    try {
      await onDeleteApp(app.id);
      setConfirmDeleteAppId(null);
      showSuccess(`Removed "${app.title}".`);
    } catch (err) {
      showError(err);
    }
  };

  const handleConfirmDeleteCategory = async (cat: StudioCategoryRecord) => {
    try {
      await onDeleteCategory(cat.id);
      setConfirmDeleteCategoryId(null);
      showSuccess(`Deleted category "${cat.name}".`);
    } catch (err) {
      showError(err);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-console-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Utility Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#060913]/95 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#0D1426] text-[#22D3EE]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#22D3EE]">OIP STUDIO Management</p>
              <h2
                id="admin-console-title"
                className="font-['Outfit'] text-lg font-semibold text-[#F8FAFC] sm:text-xl"
              >
                Admin Console
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                {!starterSynced && (
                  <button
                    type="button"
                    onClick={handleSyncStarterClick}
                    disabled={syncingStarter}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#A855F7]/50 bg-[#A855F7]/15 px-3 py-1.5 text-xs font-medium text-purple-200 transition-colors hover:bg-[#A855F7]/25 disabled:opacity-50 cursor-pointer"
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    <span>{syncingStarter ? 'Syncing...' : 'Sync Starter Apps'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => void onRefresh()}
                  disabled={loadingCatalog}
                  aria-label="Refresh catalog from Firestore"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingCatalog ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </>
            )}

            {user && (
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0D1426] px-3 py-1.5 text-xs text-slate-300">
                <span className="hidden max-w-[180px] truncate md:inline">{user.email}</span>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-[#22D3EE] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Console"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          {!authReady || checkingAdmin ? (
            <div className="flex min-h-[280px] items-center justify-center">
              <p className="text-sm text-slate-300">Checking admin session...</p>
            </div>
          ) : !user ? (
            <div className="mx-auto my-8 max-w-md rounded-2xl border border-slate-800 bg-[#060913] p-7 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#0D1426] text-[#22D3EE]">
                <LogIn className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-['Outfit'] text-xl font-semibold text-[#F8FAFC]">
                Sign in to OIP STUDIO Admin
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Sign in with your studio Google account to add apps into categories, upload
                previews, and manage your public portfolio.
              </p>

              {authError === 'auth/unauthorized-domain' ? (
                <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-left text-xs leading-relaxed text-amber-100">
                  <p className="font-semibold text-amber-200">
                    This domain is not authorized for Google Sign-In yet
                  </p>
                  <p className="mt-1.5 text-slate-200">
                    When opening the shared or published URL, add the current domain below to
                    Firebase Authentication &rarr; Settings &rarr; Authorized domains:
                  </p>
                  {typeof window !== 'undefined' && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2">
                      <span className="truncate font-['JetBrains_Mono'] text-[11px] text-[#22D3EE]">
                        {window.location.hostname}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard
                            ?.writeText(window.location.hostname)
                            .then(() => {
                              setCopiedDomain(true);
                              setTimeout(() => setCopiedDomain(false), 2000);
                            });
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-700 cursor-pointer"
                      >
                        {copiedDomain ? (
                          <>
                            <Check className="h-3 w-3 text-[#22D3EE]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                  <a
                    href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 font-medium text-[#22D3EE] hover:underline"
                  >
                    <span>Open Firebase Authorized Domains</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : authError ? (
                <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {authError}
                </p>
              ) : null}

              <button
                type="button"
                onClick={() => void onSignIn()}
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In with Google</span>
              </button>

              {onRedirectSignIn && typeof window !== 'undefined' && window.self === window.top && (
                <button
                  type="button"
                  onClick={() => void onRedirectSignIn()}
                  className="mt-2.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                >
                  <span>Having popup issues on mobile? Sign In via Redirect</span>
                </button>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto my-8 max-w-md rounded-2xl border border-amber-500/30 bg-[#060913] p-7 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-['Outfit'] text-xl font-semibold text-[#F8FAFC]">
                Admin Access Required
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Signed in as{' '}
                <span className="font-['JetBrains_Mono'] text-xs text-slate-100">{user.email}</span>
                . Only verified studio owner accounts can modify categories and apps.
              </p>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-[#22D3EE]/60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Switch Google Account</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {statusBanner && (
                <div
                  role="status"
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                    statusBanner.type === 'success'
                      ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#E0F2FE]'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                    <span>{statusBanner.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStatusBanner(null)}
                    aria-label="Dismiss notification"
                    className="text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {catalogError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  {catalogError}
                </div>
              )}

              {/* Workspace Switcher & Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminTab('catalog')}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      adminTab === 'catalog'
                        ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'border-slate-800 bg-[#060913] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>Apps &amp; Categories</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('inquiries')}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      adminTab === 'inquiries'
                        ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'border-slate-800 bg-[#060913] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Client Requests ({inquiries.length})</span>
                  </button>
                </div>
              </div>

              {adminTab === 'inquiries' ? (
                <div className="space-y-4">
                  {inquiries.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-800 bg-[#060913]/60 p-8 text-center">
                      <p className="font-['Outfit'] text-base font-medium text-slate-200">
                        No client project requests yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Submissions from the &ldquo;Start a Project&rdquo; form will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {inquiries.map((inq) => (
                        <article
                          key={inq.id}
                          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#060913] p-5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-[#22D3EE]">{inq.projectType}</span>
                              <span className="font-['JetBrains_Mono'] text-[11px] text-slate-400">
                                {inq.timeline}
                              </span>
                            </div>
                            <h4 className="mt-2 font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
                              {inq.clientName}
                            </h4>
                            <p className="mt-0.5 font-['JetBrains_Mono'] text-xs text-slate-300">
                              {inq.contactInfo}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                              {inq.projectBrief}
                            </p>
                            <p className="mt-3 font-['JetBrains_Mono'] text-[11px] text-slate-500">
                              {inq.createdAtLabel}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                            <select
                              aria-label={`Update status for ${inq.clientName}`}
                              value={inq.status}
                              onChange={(e) => {
                                void onUpdateInquiryStatus(
                                  inq.id,
                                  e.target.value as InquiryStatus
                                ).catch(showError);
                              }}
                              className="rounded-lg border border-slate-700 bg-[#0D1426] px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-[#22D3EE]"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="completed">Completed</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                void onDeleteInquiry(inq.id)
                                  .then(() => showSuccess(`Removed request from ${inq.clientName}.`))
                                  .catch(showError);
                              }}
                              aria-label={`Delete inquiry from ${inq.clientName}`}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-1.5 text-xs text-slate-300 hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#060913] p-4">
                  <p className="text-xs text-slate-400">Categories</p>
                  <p className="mt-1 font-['JetBrains_Mono'] text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                    {categories.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060913] p-4">
                  <p className="text-xs text-slate-400">Total Apps</p>
                  <p className="mt-1 font-['JetBrains_Mono'] text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                    {apps.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060913] p-4">
                  <p className="text-xs text-slate-400">Publicly Visible</p>
                  <p className="mt-1 font-['JetBrains_Mono'] text-2xl font-semibold tabular-nums text-[#22D3EE]">
                    {apps.filter((a) => a.visibility === 'public').length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060913] p-4">
                  <p className="text-xs text-slate-400">Installable PC Apps</p>
                  <p className="mt-1 font-['JetBrains_Mono'] text-2xl font-semibold tabular-nums text-[#A855F7]">
                    {apps.filter((a) => a.installable).length}
                  </p>
                </div>
              </div>

              {/* Main Workspace Split */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Sidebar: Categories */}
                <aside className="space-y-3 lg:col-span-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-['Outfit'] text-sm font-semibold text-[#F8FAFC]">
                      Categories
                    </h3>
                    <button
                      type="button"
                      onClick={openNewCategoryForm}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#060913] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      <span>New Category</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {categories.map((cat) => {
                      const count = apps.filter((a) => a.categoryId === cat.id).length;
                      const isSelected = cat.id === activeCategory?.id;
                      const isDeleting = confirmDeleteCategoryId === cat.id;

                      return (
                        <div
                          key={cat.id}
                          className={`rounded-xl border p-3.5 transition-colors ${
                            isSelected
                              ? 'border-[#22D3EE]/60 bg-[#060913]'
                              : 'border-slate-800 bg-[#060913]/60 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCategoryId(cat.id);
                                setConfirmDeleteCategoryId(null);
                              }}
                              className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                            >
                              <div className="mt-0.5 text-[#22D3EE]">
                                {cat.kind === 'pc' ? (
                                  <Monitor className="h-4 w-4" />
                                ) : (
                                  <Globe className="h-4 w-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-['Outfit'] text-sm font-semibold text-[#F8FAFC]">
                                  {cat.name}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                  {count} {count === 1 ? 'app' : 'apps'} ·{' '}
                                  {cat.kind === 'pc' ? 'PC / Installable' : 'Web'} ·{' '}
                                  {cat.visibility}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditCategoryForm(cat)}
                                aria-label={`Edit category ${cat.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-[#0D1426] hover:text-[#22D3EE] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {cat.id !== 'web-apps' &&
                                cat.id !== 'pc-apps' &&
                                cat.id !== 'mobile-apps' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteCategoryId((prev) =>
                                      prev === cat.id ? null : cat.id
                                    )
                                  }
                                  aria-label={`Delete category ${cat.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-[#0D1426] hover:text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {isDeleting && (
                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-2.5 text-xs">
                              <span className="text-rose-200">
                                {count > 0 ? 'Remove apps first' : 'Delete this category?'}
                              </span>
                              <div className="flex items-center gap-2">
                                {count === 0 && (
                                  <button
                                    type="button"
                                    onClick={() => void handleConfirmDeleteCategory(cat)}
                                    className="rounded-md bg-rose-500/20 px-2.5 py-1 font-medium text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCategoryId(null)}
                                  className="text-slate-400 hover:text-white cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </aside>

                {/* Right Main Workspace: Category / App Editor & Apps List */}
                <section className="space-y-5 lg:col-span-8">
                  {/* Category Form Drawer */}
                  {categoryPanelOpen && (
                    <form
                      onSubmit={handleCategorySubmit}
                      className="rounded-2xl border border-[#22D3EE]/40 bg-[#060913] p-5"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <h4 className="font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
                          {editingCategoryId ? 'Edit Category' : 'Create New Category'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setCategoryPanelOpen(false)}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Category Name
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.categoryNameMax}
                            value={categoryForm.name}
                            onChange={(e) =>
                              setCategoryForm((prev) => ({ ...prev, name: e.target.value }))
                            }
                            placeholder="e.g., Mobile Apps"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {categoryErrors.name && (
                            <p className="mt-1 text-xs text-rose-300">{categoryErrors.name}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Header Subtitle
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.categorySubtitleMax}
                            value={categoryForm.subtitle}
                            onChange={(e) =>
                              setCategoryForm((prev) => ({ ...prev, subtitle: e.target.value }))
                            }
                            placeholder="e.g., OIP STUDIO Mobile"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {categoryErrors.subtitle && (
                            <p className="mt-1 text-xs text-rose-300">{categoryErrors.subtitle}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Category Type
                          </label>
                          <select
                            value={categoryForm.kind}
                            onChange={(e) =>
                              setCategoryForm((prev) => ({
                                ...prev,
                                kind: e.target.value === 'pc' ? 'pc' : 'web',
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          >
                            <option value="web">Web Apps (Visit Live Site + Copy URL)</option>
                            <option value="pc">PC / Desktop Apps (Install Me + Launcher)</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              Visibility
                            </label>
                            <select
                              value={categoryForm.visibility}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({
                                  ...prev,
                                  visibility: e.target.value === 'draft' ? 'draft' : 'public',
                                }))
                              }
                              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                            >
                              <option value="public">Public</option>
                              <option value="draft">Draft</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              Sort Order
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={1000}
                              value={categoryForm.sortOrder}
                              onChange={(e) =>
                                setCategoryForm((prev) => ({
                                  ...prev,
                                  sortOrder: Number(e.target.value) || 0,
                                }))
                              }
                              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setCategoryPanelOpen(false)}
                          className="min-h-[40px] rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingCategory}
                          className="min-h-[40px] rounded-lg bg-[#22D3EE] px-5 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] disabled:opacity-50 cursor-pointer"
                        >
                          {savingCategory
                            ? 'Saving...'
                            : editingCategoryId
                            ? 'Save Category'
                            : 'Create Category'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Add / Edit App Form Drawer */}
                  {appPanelOpen && (
                    <form
                      onSubmit={handleAppSubmit}
                      className="rounded-2xl border border-[#22D3EE]/40 bg-[#060913] p-5"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <h4 className="font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
                          {editingAppId ? 'Edit App' : 'Add App to Category'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setAppPanelOpen(false)}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Target Category
                          </label>
                          <select
                            value={appForm.categoryId}
                            onChange={(e) => {
                              const nextCatId = e.target.value;
                              const nextCat = categories.find((c) => c.id === nextCatId);
                              setAppForm((prev) => ({
                                ...prev,
                                categoryId: nextCatId,
                                installable: nextCat?.kind === 'pc' ? true : prev.installable,
                              }));
                            }}
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          >
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                          {appErrors.categoryId && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.categoryId}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            App Title
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.appTitleMax}
                            value={appForm.title}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, title: e.target.value }))
                            }
                            placeholder="e.g., OIP Invoice Studio"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.title && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.title}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Specialty Label
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.badgeLabelMax}
                            value={appForm.badgeLabel}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, badgeLabel: e.target.value }))
                            }
                            placeholder="e.g., SaaS Web Application"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.badgeLabel && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.badgeLabel}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300">
                            Host / Platform
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.platformOrHostMax}
                            value={appForm.platformOrHost}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, platformOrHost: e.target.value }))
                            }
                            placeholder="e.g., Vercel or Windows / macOS PWA"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.platformOrHost && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.platformOrHost}</p>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-300">
                            Live App URL (https://)
                          </label>
                          <input
                            type="url"
                            required
                            maxLength={BLUEPRINT_LIMITS.appUrlMax}
                            value={appForm.appUrl}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, appUrl: e.target.value }))
                            }
                            placeholder="https://your-app.vercel.app/"
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 font-['JetBrains_Mono'] text-xs text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.appUrl && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.appUrl}</p>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="block text-xs font-medium text-slate-300">
                              Preview Screenshot URL (https:// or /assets/...)
                            </label>
                            <select
                              aria-label="Choose studio preview preset"
                              value=""
                              onChange={(e) => {
                                if (!e.target.value) return;
                                setPreviewBroken(false);
                                setAppForm((prev) => ({
                                  ...prev,
                                  previewImageUrl: e.target.value,
                                }));
                              }}
                              className="rounded-md border border-slate-700 bg-[#0D1426] px-2 py-1 text-xs text-slate-300 outline-none focus:border-[#22D3EE]"
                            >
                              <option value="">Use preset image...</option>
                              {PREVIEW_IMAGE_PRESETS.map((preset) => (
                                <option key={preset.url} value={preset.url}>
                                  {preset.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.previewUrlMax}
                            value={appForm.previewImageUrl}
                            onChange={(e) => {
                              setPreviewBroken(false);
                              setAppForm((prev) => ({ ...prev, previewImageUrl: e.target.value }));
                            }}
                            placeholder="https://... or /assets/web-apps/..."
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 font-['JetBrains_Mono'] text-xs text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.previewImageUrl && (
                            <p className="mt-1 text-xs text-rose-300">
                              {appErrors.previewImageUrl}
                            </p>
                          )}

                          {appForm.previewImageUrl.trim() && (
                            <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0A0F1E]">
                              <div className="aspect-[16/9] max-h-44 w-full overflow-hidden">
                                {!previewBroken ? (
                                  <img
                                    src={appForm.previewImageUrl.trim()}
                                    alt="Preview thumbnail"
                                    referrerPolicy="no-referrer"
                                    onError={() => setPreviewBroken(true)}
                                    className="h-full w-full object-cover object-top"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                                    Preview unavailable for this URL
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-medium text-slate-300">
                              Description
                            </label>
                            <span className="font-['JetBrains_Mono'] text-[11px] text-slate-400">
                              {appForm.description.trim().length}/{BLUEPRINT_LIMITS.descriptionMax}
                            </span>
                          </div>
                          <textarea
                            rows={3}
                            required
                            maxLength={BLUEPRINT_LIMITS.descriptionMax}
                            value={appForm.description}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, description: e.target.value }))
                            }
                            placeholder="Summarize what this app does and key features..."
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                          />
                          {appErrors.description && (
                            <p className="mt-1 text-xs text-rose-300">{appErrors.description}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0D1426] px-3.5 py-2.5">
                          <input
                            id="app-installable-toggle"
                            type="checkbox"
                            checked={appForm.installable}
                            onChange={(e) =>
                              setAppForm((prev) => ({ ...prev, installable: e.target.checked }))
                            }
                            className="h-4 w-4 accent-[#22D3EE]"
                          />
                          <label
                            htmlFor="app-installable-toggle"
                            className="text-xs text-slate-200 cursor-pointer"
                          >
                            Enable <span className="font-semibold text-[#22D3EE]">Install Me</span>{' '}
                            button (PC / PWA launcher)
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              Visibility
                            </label>
                            <select
                              value={appForm.visibility}
                              onChange={(e) =>
                                setAppForm((prev) => ({
                                  ...prev,
                                  visibility: e.target.value === 'draft' ? 'draft' : 'public',
                                }))
                              }
                              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                            >
                              <option value="public">Public</option>
                              <option value="draft">Draft</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              Display Order
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={1000}
                              value={appForm.sortOrder}
                              onChange={(e) =>
                                setAppForm((prev) => ({
                                  ...prev,
                                  sortOrder: Number(e.target.value) || 0,
                                }))
                              }
                              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setAppPanelOpen(false)}
                          className="min-h-[40px] rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingApp}
                          className="min-h-[40px] rounded-lg bg-[#22D3EE] px-5 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] disabled:opacity-50 cursor-pointer"
                        >
                          {savingApp ? 'Saving...' : editingAppId ? 'Update App' : 'Add App'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Active Category Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#060913] px-4 py-3.5">
                    <div>
                      <p className="text-xs text-[#22D3EE]">{activeCategory?.subtitle}</p>
                      <h3 className="font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
                        {activeCategory?.name ?? 'Apps'} ({appsInSelectedCategory.length})
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => openNewAppForm(activeCategory?.id)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add App to {activeCategory?.name ?? 'Category'}</span>
                    </button>
                  </div>

                  {/* Apps inside Selected Category */}
                  {appsInSelectedCategory.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-800 bg-[#060913]/60 p-8 text-center">
                      <p className="font-['Outfit'] text-base font-medium text-slate-200">
                        No apps in {activeCategory?.name ?? 'this category'} yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Click &ldquo;Add App&rdquo; above to publish a new project with a live link
                        and preview screenshot.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {appsInSelectedCategory.map((app) => {
                        const isConfirmingDelete = confirmDeleteAppId === app.id;

                        return (
                          <article
                            key={app.id}
                            className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#060913]"
                          >
                            <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-800 bg-[#0A0F1E]">
                              <img
                                src={app.previewImageUrl}
                                alt={app.previewAlt}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-top"
                              />
                            </div>

                            <div className="flex flex-1 flex-col justify-between p-4">
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                                  <span>{app.badgeLabel}</span>
                                  <span className="font-['JetBrains_Mono'] text-[11px] text-slate-300">
                                    {app.visibility === 'public' ? 'Public' : 'Draft'}
                                    {app.installable ? ' · Installable' : ''}
                                  </span>
                                </div>

                                <h4 className="mt-1.5 font-['Outfit'] text-base font-semibold text-[#F8FAFC]">
                                  {app.title}
                                </h4>
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                                  {app.description}
                                </p>
                                <p className="mt-2 truncate font-['JetBrains_Mono'] text-[11px] text-slate-400">
                                  {app.appUrl}
                                </p>
                              </div>

                              <div className="mt-4 border-t border-slate-800/80 pt-3">
                                {!isConfirmingDelete ? (
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openEditAppForm(app)}
                                      className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE] cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      <span>Edit</span>
                                    </button>
                                    <a
                                      href={app.appUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`Open ${app.title}`}
                                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-1.5 text-xs text-slate-200 hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
                                    >
                                      {app.installable ? (
                                        <Download className="h-3.5 w-3.5" />
                                      ) : (
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      )}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteAppId(app.id)}
                                      aria-label={`Delete ${app.title}`}
                                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-700 bg-[#0D1426] px-3 py-1.5 text-xs text-slate-300 hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-rose-200">Delete this app?</span>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => void handleConfirmDeleteApp(app)}
                                        className="rounded-md bg-rose-500/20 px-3 py-1.5 font-medium text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                                      >
                                        Confirm Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteAppId(null)}
                                        className="px-2 py-1 text-slate-400 hover:text-white cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
