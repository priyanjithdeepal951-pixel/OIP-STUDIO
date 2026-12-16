import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_CATALOG_APPS, DEFAULT_CATEGORIES } from '../data/studioData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  isBootstrappedAdminEmail,
  mergeAppsWithDefaults,
  mergeCategoriesWithDefaults,
  slugifyCatalogId,
  validateAppInput,
  validateCategoryInput,
  validateProjectInquiryInput,
  type AppFormInput,
  type CategoryFormInput,
  type InquiryStatus,
  type ProjectInquiryInput,
  type ProjectInquiryRecord,
  type ProjectInquiryTimeline,
  type ProjectInquiryType,
  type StudioAppRecord,
  type StudioCategoryRecord,
} from '../utils/catalogValidation';

const STARTER_IDS = new Set(DEFAULT_CATALOG_APPS.map((item) => item.id));

function mapCategoryDoc(id: string, data: Record<string, unknown>): StudioCategoryRecord {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Untitled Category',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : 'OIP STUDIO Portfolio',
    kind: data.kind === 'pc' ? 'pc' : 'web',
    visibility: data.visibility === 'draft' ? 'draft' : 'public',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    isDefaultLocal: false,
  };
}

function mapAppDoc(id: string, data: Record<string, unknown>): StudioAppRecord {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : 'Untitled App',
    categoryId: typeof data.categoryId === 'string' ? data.categoryId : 'web-apps',
    badgeLabel: typeof data.badgeLabel === 'string' ? data.badgeLabel : 'Application',
    platformOrHost: typeof data.platformOrHost === 'string' ? data.platformOrHost : 'Web',
    description: typeof data.description === 'string' ? data.description : '',
    appUrl: typeof data.appUrl === 'string' ? data.appUrl : 'https://example.com',
    previewImageUrl:
      typeof data.previewImageUrl === 'string'
        ? data.previewImageUrl
        : '/assets/aistudio/image_a0dcb98f.png',
    previewAlt: typeof data.previewAlt === 'string' ? data.previewAlt : 'App preview screenshot',
    installable: Boolean(data.installable),
    visibility: data.visibility === 'draft' ? 'draft' : 'public',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    isDefaultLocal: false,
  };
}

function mapInquiryDoc(id: string, data: Record<string, unknown>): ProjectInquiryRecord {
  const rawTimestamp = data.createdAt as Timestamp | undefined;
  const createdAtLabel =
    rawTimestamp && typeof rawTimestamp.toDate === 'function'
      ? rawTimestamp.toDate().toLocaleString()
      : 'Just now';

  return {
    id,
    clientName: typeof data.clientName === 'string' ? data.clientName : 'Client',
    contactInfo: typeof data.contactInfo === 'string' ? data.contactInfo : '',
    projectType: (typeof data.projectType === 'string'
      ? data.projectType
      : 'Web App') as ProjectInquiryType,
    timeline: (typeof data.timeline === 'string'
      ? data.timeline
      : 'Flexible') as ProjectInquiryTimeline,
    projectBrief: typeof data.projectBrief === 'string' ? data.projectBrief : '',
    status: (data.status === 'reviewed' || data.status === 'completed'
      ? data.status
      : 'new') as InquiryStatus,
    createdAtLabel,
  };
}

function pickUniqueId(baseSlug: string, existingIds: Set<string>): string {
  if (!existingIds.has(baseSlug)) return baseSlug;
  return `${baseSlug.slice(0, 48)}-${Date.now().toString(36)}`;
}

export function useStudioCatalog() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cloudCategories, setCloudCategories] = useState<StudioCategoryRecord[]>([]);
  const [cloudApps, setCloudApps] = useState<StudioAppRecord[]>([]);
  const [inquiries, setInquiries] = useState<ProjectInquiryRecord[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  useEffect(() => {
    void getRedirectResult(auth).catch((error) => {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        setAuthError('auth/unauthorized-domain');
      } else if (code !== 'auth/popup-closed-by-user') {
        setAuthError(msg);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setInquiries([]);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdminEmail(nextUser.email, nextUser.emailVerified)) {
        setIsAdmin(true);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setInquiries([]);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        const snap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(snap.exists() && snap.data()?.role === 'admin');
      } catch (error) {
        setIsAdmin(false);
        console.warn('Admin roster check failed:', error);
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const refreshCatalog = useCallback(
    async (adminOverride?: boolean) => {
      const loadAsAdmin = adminOverride ?? isAdmin;
      setLoadingCatalog(true);
      setCatalogError(null);

      try {
        const categoriesQuery = loadAsAdmin
          ? query(collection(db, 'categories'), limit(50))
          : query(
              collection(db, 'categories'),
              where('visibility', '==', 'public'),
              limit(50)
            );

        const appsQuery = loadAsAdmin
          ? query(collection(db, 'apps'), limit(100))
          : query(
              collection(db, 'apps'),
              where('visibility', '==', 'public'),
              limit(100)
            );

        const inquiriesPromise = loadAsAdmin
          ? getDocs(
              query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))
            ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'inquiries'))
          : Promise.resolve(null);

        const [catSnap, appSnap, inqSnap] = await Promise.all([
          getDocs(categoriesQuery).catch((err) =>
            handleFirestoreError(err, OperationType.LIST, 'categories')
          ),
          getDocs(appsQuery).catch((err) =>
            handleFirestoreError(err, OperationType.LIST, 'apps')
          ),
          inquiriesPromise,
        ]);

        setCloudCategories(catSnap.docs.map((d) => mapCategoryDoc(d.id, d.data())));
        setCloudApps(appSnap.docs.map((d) => mapAppDoc(d.id, d.data())));
        if (inqSnap) {
          setInquiries(inqSnap.docs.map((d) => mapInquiryDoc(d.id, d.data())));
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load catalog.';
        setCatalogError(message);
      } finally {
        setLoadingCatalog(false);
      }
    },
    [isAdmin]
  );

  useEffect(() => {
    if (!authReady) return;
    void refreshCatalog(isAdmin);
  }, [authReady, isAdmin, refreshCatalog]);

  const starterSynced = useMemo(() => {
    const cloudCatIds = new Set(cloudCategories.map((c) => c.id));
    const hasDefaults = cloudCatIds.has('web-apps') && cloudCatIds.has('pc-apps');
    const hasAnyStarterApp = cloudApps.some((a) => STARTER_IDS.has(a.id));
    return hasDefaults && hasAnyStarterApp;
  }, [cloudCategories, cloudApps]);

  const categories = useMemo(() => {
    const merged = mergeCategoriesWithDefaults(DEFAULT_CATEGORIES, cloudCategories);
    return isAdmin ? merged : merged.filter((c) => c.visibility === 'public');
  }, [cloudCategories, isAdmin]);

  const apps = useMemo(() => {
    const merged = mergeAppsWithDefaults(DEFAULT_CATALOG_APPS, cloudApps, starterSynced);
    return isAdmin ? merged : merged.filter((a) => a.visibility === 'public');
  }, [cloudApps, starterSynced, isAdmin]);

  const handleRedirectSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        setAuthError('auth/unauthorized-domain');
        return;
      }
      setAuthError(msg);
    }
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        return;
      }
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        setAuthError('auth/unauthorized-domain');
        return;
      }
      const isTopLevelWindow = typeof window !== 'undefined' && window.self === window.top;
      if (
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          msg.includes('popup-blocked')) &&
        isTopLevelWindow
      ) {
        await handleRedirectSignIn();
        return;
      }
      if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
        return;
      }
      setAuthError(msg);
    }
  }, [handleRedirectSignIn]);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const ensureDefaultCategoriesInCloud = useCallback(
    async (categoryIds: string[], uid: string) => {
      const uniqueIds = Array.from(new Set(categoryIds));
      const missingDefaults = DEFAULT_CATEGORIES.filter((c) => uniqueIds.includes(c.id));
      if (missingDefaults.length === 0) return;

      const checks = await Promise.all(
        missingDefaults.map(async (cat) => {
          const snap = await getDoc(doc(db, 'categories', cat.id));
          return { cat, exists: snap.exists() };
        })
      );

      const toCreate = checks.filter((item) => !item.exists).map((item) => item.cat);
      if (toCreate.length === 0) return;

      const batch = writeBatch(db);
      for (const cat of toCreate) {
        batch.set(doc(db, 'categories', cat.id), {
          name: cat.name,
          subtitle: cat.subtitle,
          kind: cat.kind,
          visibility: cat.visibility,
          sortOrder: cat.sortOrder,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'categories');
      }
    },
    []
  );

  const ensureMissingStarterAppsInCloud = useCallback(
    async (uid: string, excludeAppId?: string) => {
      const candidates = DEFAULT_CATALOG_APPS.filter((item) => item.id !== excludeAppId);
      if (candidates.length === 0) return;

      await ensureDefaultCategoriesInCloud(
        candidates.map((item) => item.categoryId),
        uid
      );

      const checks = await Promise.all(
        candidates.map(async (app) => {
          const snap = await getDoc(doc(db, 'apps', app.id));
          return { app, exists: snap.exists() };
        })
      );

      const toCreate = checks.filter((item) => !item.exists).map((item) => item.app);
      if (toCreate.length === 0) return;

      const batch = writeBatch(db);
      for (const app of toCreate) {
        batch.set(doc(db, 'apps', app.id), {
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
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'apps');
      }
    },
    [ensureDefaultCategoriesInCloud]
  );

  const syncStarterCatalog = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid || !isAdmin) {
      throw new Error('Admin authentication required.');
    }

    await ensureDefaultCategoriesInCloud(
      DEFAULT_CATEGORIES.map((c) => c.id),
      uid
    );
    await ensureMissingStarterAppsInCloud(uid);
    await refreshCatalog(true);
  }, [ensureDefaultCategoriesInCloud, ensureMissingStarterAppsInCloud, isAdmin, refreshCatalog]);

  const saveCategory = useCallback(
    async (input: CategoryFormInput, editingId?: string): Promise<string> => {
      const uid = auth.currentUser?.uid;
      if (!uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }

      const validation = validateCategoryInput(input);
      if (!validation.valid || !validation.sanitized) {
        const firstError = Object.values(validation.errors)[0] || 'Invalid category details.';
        throw new Error(firstError);
      }

      const data = validation.sanitized;
      const existingCloudIds = new Set(cloudCategories.map((c) => c.id));
      const targetId =
        editingId || pickUniqueId(slugifyCatalogId(data.name, 'category'), existingCloudIds);
      const docPath = `categories/${targetId}`;
      const existingSnap = await getDoc(doc(db, 'categories', targetId));

      try {
        if (existingSnap.exists()) {
          await updateDoc(doc(db, 'categories', targetId), {
            name: data.name,
            subtitle: data.subtitle,
            kind: data.kind,
            visibility: data.visibility,
            sortOrder: data.sortOrder,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'categories', targetId), {
            name: data.name,
            subtitle: data.subtitle,
            kind: data.kind,
            visibility: data.visibility,
            sortOrder: data.sortOrder,
            createdBy: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog(true);
        return targetId;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          docPath
        );
      }
    },
    [cloudCategories, isAdmin, refreshCatalog]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (!auth.currentUser?.uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }
      const appsInCategory = apps.filter((a) => a.categoryId === categoryId);
      if (appsInCategory.length > 0) {
        throw new Error('Move or delete all apps in this category before removing it.');
      }

      const docPath = `categories/${categoryId}`;
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        await refreshCatalog(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    },
    [apps, isAdmin, refreshCatalog]
  );

  const saveApp = useCallback(
    async (input: AppFormInput, editingId?: string): Promise<string> => {
      const uid = auth.currentUser?.uid;
      if (!uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }

      const validation = validateAppInput(input);
      if (!validation.valid || !validation.sanitized) {
        const firstError = Object.values(validation.errors)[0] || 'Invalid app details.';
        throw new Error(firstError);
      }

      const data = validation.sanitized;

      // Ensure parent category exists in Firestore before saving the app
      await ensureDefaultCategoriesInCloud([data.categoryId], uid);

      // If editing a starter app before full cloud sync, persist sibling starter apps cleanly
      if (editingId && STARTER_IDS.has(editingId) && !starterSynced) {
        await ensureMissingStarterAppsInCloud(uid, editingId);
      }

      const existingCloudIds = new Set(cloudApps.map((a) => a.id));
      const targetId =
        editingId || pickUniqueId(slugifyCatalogId(data.title, 'app'), existingCloudIds);
      const docPath = `apps/${targetId}`;
      const existingSnap = await getDoc(doc(db, 'apps', targetId));

      try {
        if (existingSnap.exists()) {
          await updateDoc(doc(db, 'apps', targetId), {
            title: data.title,
            categoryId: data.categoryId,
            badgeLabel: data.badgeLabel,
            platformOrHost: data.platformOrHost,
            description: data.description,
            appUrl: data.appUrl,
            previewImageUrl: data.previewImageUrl,
            previewAlt: data.previewAlt,
            installable: data.installable,
            visibility: data.visibility,
            sortOrder: data.sortOrder,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'apps', targetId), {
            title: data.title,
            categoryId: data.categoryId,
            badgeLabel: data.badgeLabel,
            platformOrHost: data.platformOrHost,
            description: data.description,
            appUrl: data.appUrl,
            previewImageUrl: data.previewImageUrl,
            previewAlt: data.previewAlt,
            installable: data.installable,
            visibility: data.visibility,
            sortOrder: data.sortOrder,
            createdBy: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog(true);
        return targetId;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          docPath
        );
      }
    },
    [
      cloudApps,
      ensureDefaultCategoriesInCloud,
      ensureMissingStarterAppsInCloud,
      isAdmin,
      refreshCatalog,
      starterSynced,
    ]
  );

  const deleteApp = useCallback(
    async (appId: string) => {
      const uid = auth.currentUser?.uid;
      if (!uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }

      const appSnap = await getDoc(doc(db, 'apps', appId));
      if (!appSnap.exists()) {
        // Deleting a starter app that hasn't been synced to Firestore yet:
        // Persist the remaining starter apps so the deleted one doesn't reappear from local defaults.
        await ensureMissingStarterAppsInCloud(uid, appId);
        await refreshCatalog(true);
        return;
      }

      const docPath = `apps/${appId}`;
      try {
        await deleteDoc(doc(db, 'apps', appId));
        await refreshCatalog(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    },
    [ensureMissingStarterAppsInCloud, isAdmin, refreshCatalog]
  );

  const submitProjectInquiry = useCallback(
    async (input: ProjectInquiryInput): Promise<string> => {
      const validation = validateProjectInquiryInput(input);
      if (!validation.valid || !validation.sanitized) {
        const firstError =
          Object.values(validation.errors)[0] || 'Please fill in all required project details.';
        throw new Error(firstError);
      }

      const data = validation.sanitized;
      const inquiryId = `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const docPath = `inquiries/${inquiryId}`;

      try {
        await setDoc(doc(db, 'inquiries', inquiryId), {
          clientName: data.clientName,
          contactInfo: data.contactInfo,
          projectType: data.projectType,
          timeline: data.timeline,
          projectBrief: data.projectBrief,
          status: 'new',
          createdAt: serverTimestamp(),
        });
        if (isAdmin) {
          await refreshCatalog(true);
        }
        return inquiryId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
    },
    [isAdmin, refreshCatalog]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: string, status: InquiryStatus) => {
      if (!auth.currentUser?.uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }
      const docPath = `inquiries/${inquiryId}`;
      try {
        await updateDoc(doc(db, 'inquiries', inquiryId), { status });
        await refreshCatalog(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      }
    },
    [isAdmin, refreshCatalog]
  );

  const deleteInquiry = useCallback(
    async (inquiryId: string) => {
      if (!auth.currentUser?.uid || !isAdmin) {
        throw new Error('Admin authentication required.');
      }
      const docPath = `inquiries/${inquiryId}`;
      try {
        await deleteDoc(doc(db, 'inquiries', inquiryId));
        await refreshCatalog(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    },
    [isAdmin, refreshCatalog]
  );

  return {
    authReady,
    user,
    isAdmin,
    checkingAdmin,
    authError,
    categories,
    apps,
    inquiries,
    cloudCategories,
    cloudApps,
    starterSynced,
    loadingCatalog,
    catalogError,
    handleSignIn,
    handleRedirectSignIn,
    handleSignOut,
    refreshCatalog,
    syncStarterCatalog,
    saveCategory,
    deleteCategory,
    saveApp,
    deleteApp,
    submitProjectInquiry,
    updateInquiryStatus,
    deleteInquiry,
  };
}
