import { useMemo, useState } from 'react';
import { AboutUsModal } from './components/AboutUsModal';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { CategoryAppsModal } from './components/CategoryAppsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ProjectInquiryModal } from './components/ProjectInquiryModal';
import { TopNavBar } from './components/TopNavBar';
import { useStudioCatalog } from './hooks/useStudioCatalog';

function StudioWorkspace() {
  const [aboutUsOpen, setAboutUsOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [projectInquiryOpen, setProjectInquiryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const catalog = useStudioCatalog();

  const publicCategories = useMemo(
    () => catalog.categories.filter((c) => c.visibility === 'public'),
    [catalog.categories]
  );

  const publicApps = useMemo(
    () => catalog.apps.filter((a) => a.visibility === 'public'),
    [catalog.apps]
  );

  const extraCategories = useMemo(
    () =>
      publicCategories.filter(
        (c) => c.id !== 'web-apps' && c.id !== 'pc-apps' && c.id !== 'mobile-apps'
      ),
    [publicCategories]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#060913] text-[#F8FAFC]">
      <TopNavBar
        onOpenAboutUs={() => setAboutUsOpen(true)}
        onOpenWebApps={() => setActiveCategoryId('web-apps')}
        onOpenPcApps={() => setActiveCategoryId('pc-apps')}
        onOpenMobileApps={() => setActiveCategoryId('mobile-apps')}
      />
      <main className="flex flex-1 flex-col">
        <HeroSection
          onOpenProjectInquiry={() => setProjectInquiryOpen(true)}
          publicCategories={publicCategories}
          publicApps={publicApps}
          extraCategories={extraCategories}
          onOpenCategory={(categoryId) => setActiveCategoryId(categoryId)}
        />
      </main>
      <Footer onOpenAdminConsole={() => setAdminOpen(true)} />

      <AboutUsModal open={aboutUsOpen} onClose={() => setAboutUsOpen(false)} />

      <ProjectInquiryModal
        open={projectInquiryOpen}
        onClose={() => setProjectInquiryOpen(false)}
        onSubmitInquiry={catalog.submitProjectInquiry}
      />

      <CategoryAppsModal
        open={activeCategoryId !== null}
        activeCategoryId={activeCategoryId}
        categories={publicCategories}
        apps={publicApps}
        onSelectCategory={(categoryId) => setActiveCategoryId(categoryId)}
        onClose={() => setActiveCategoryId(null)}
      />

      <AdminConsoleModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        authReady={catalog.authReady}
        user={catalog.user}
        isAdmin={catalog.isAdmin}
        checkingAdmin={catalog.checkingAdmin}
        authError={catalog.authError}
        categories={catalog.categories}
        apps={catalog.apps}
        inquiries={catalog.inquiries}
        starterSynced={catalog.starterSynced}
        loadingCatalog={catalog.loadingCatalog}
        catalogError={catalog.catalogError}
        onSignIn={catalog.handleSignIn}
        onRedirectSignIn={catalog.handleRedirectSignIn}
        onSignOut={catalog.handleSignOut}
        onRefresh={() => catalog.refreshCatalog()}
        onSyncStarter={catalog.syncStarterCatalog}
        onSaveCategory={catalog.saveCategory}
        onDeleteCategory={catalog.deleteCategory}
        onSaveApp={catalog.saveApp}
        onDeleteApp={catalog.deleteApp}
        onUpdateInquiryStatus={catalog.updateInquiryStatus}
        onDeleteInquiry={catalog.deleteInquiry}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioWorkspace />
    </ErrorBoundary>
  );
}
