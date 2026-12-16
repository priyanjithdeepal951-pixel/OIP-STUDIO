export const BLUEPRINT_LIMITS = {
  idMin: 2,
  idMax: 64,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  categoryNameMin: 2,
  categoryNameMax: 60,
  categorySubtitleMin: 2,
  categorySubtitleMax: 80,
  appTitleMin: 2,
  appTitleMax: 80,
  badgeLabelMin: 2,
  badgeLabelMax: 60,
  platformOrHostMin: 2,
  platformOrHostMax: 80,
  descriptionMin: 5,
  descriptionMax: 400,
  appUrlMin: 8,
  appUrlMax: 300,
  appUrlPattern: /^https:\/\/.+/,
  previewUrlMin: 1,
  previewUrlMax: 500,
  previewUrlPattern: /^(https:\/\/|\/).+/,
  previewAltMin: 2,
  previewAltMax: 140,
} as const;

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'priyanjithdeepal951@gmail.com',
  'oipstudio.official@gmail.com',
] as const;

export type CategoryKind = 'web' | 'pc';
export type CatalogVisibility = 'public' | 'draft';

export interface StudioCategoryRecord {
  id: string;
  name: string;
  subtitle: string;
  kind: CategoryKind;
  visibility: CatalogVisibility;
  sortOrder: number;
  isDefaultLocal?: boolean;
}

export interface StudioAppRecord {
  id: string;
  title: string;
  categoryId: string;
  badgeLabel: string;
  platformOrHost: string;
  description: string;
  appUrl: string;
  previewImageUrl: string;
  previewAlt: string;
  installable: boolean;
  visibility: CatalogVisibility;
  sortOrder: number;
  isDefaultLocal?: boolean;
}

export interface CategoryFormInput {
  name: string;
  subtitle: string;
  kind: CategoryKind;
  visibility: CatalogVisibility;
  sortOrder: number;
}

export interface AppFormInput {
  title: string;
  categoryId: string;
  badgeLabel: string;
  platformOrHost: string;
  description: string;
  appUrl: string;
  previewImageUrl: string;
  previewAlt: string;
  installable: boolean;
  visibility: CatalogVisibility;
  sortOrder: number;
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Partial<Record<keyof T | 'form', string>>;
  sanitized?: T;
}

export function isBootstrappedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  if (!email || !emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  return BOOTSTRAPPED_ADMIN_EMAILS.some((allowed) => allowed === normalized);
}

export function slugifyCatalogId(rawTitle: string, fallbackPrefix = 'item'): string {
  const cleaned = rawTitle
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  if (cleaned.length >= BLUEPRINT_LIMITS.idMin && BLUEPRINT_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function isSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (
    trimmed.length < BLUEPRINT_LIMITS.appUrlMin ||
    trimmed.length > BLUEPRINT_LIMITS.appUrlMax ||
    !BLUEPRINT_LIMITS.appUrlPattern.test(trimmed)
  ) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafePreviewUrl(url: string): boolean {
  const trimmed = url.trim();
  if (
    trimmed.length < BLUEPRINT_LIMITS.previewUrlMin ||
    trimmed.length > BLUEPRINT_LIMITS.previewUrlMax ||
    !BLUEPRINT_LIMITS.previewUrlPattern.test(trimmed)
  ) {
    return false;
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function validateCategoryInput(input: CategoryFormInput): ValidationResult<CategoryFormInput> {
  const errors: ValidationResult<CategoryFormInput>['errors'] = {};
  const name = input.name.trim();
  const subtitle = input.subtitle.trim();
  const sortOrder = Math.max(0, Math.min(1000, Math.round(Number(input.sortOrder) || 0)));

  if (name.length < BLUEPRINT_LIMITS.categoryNameMin || name.length > BLUEPRINT_LIMITS.categoryNameMax) {
    errors.name = `Category name must be between ${BLUEPRINT_LIMITS.categoryNameMin} and ${BLUEPRINT_LIMITS.categoryNameMax} characters.`;
  }

  if (
    subtitle.length < BLUEPRINT_LIMITS.categorySubtitleMin ||
    subtitle.length > BLUEPRINT_LIMITS.categorySubtitleMax
  ) {
    errors.subtitle = `Subtitle must be between ${BLUEPRINT_LIMITS.categorySubtitleMin} and ${BLUEPRINT_LIMITS.categorySubtitleMax} characters.`;
  }

  if (input.kind !== 'web' && input.kind !== 'pc') {
    errors.kind = 'Category type must be Web or PC.';
  }

  if (input.visibility !== 'public' && input.visibility !== 'draft') {
    errors.visibility = 'Visibility must be public or draft.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      subtitle,
      kind: input.kind,
      visibility: input.visibility,
      sortOrder,
    },
  };
}

export function validateAppInput(input: AppFormInput): ValidationResult<AppFormInput> {
  const errors: ValidationResult<AppFormInput>['errors'] = {};

  const title = input.title.trim();
  const categoryId = input.categoryId.trim();
  const badgeLabel = input.badgeLabel.trim();
  const platformOrHost = input.platformOrHost.trim();
  const description = input.description.trim();
  const appUrl = input.appUrl.trim();
  const previewImageUrl = input.previewImageUrl.trim();
  const previewAlt = (input.previewAlt.trim() || `Preview screenshot of ${title}`).slice(
    0,
    BLUEPRINT_LIMITS.previewAltMax
  );
  const sortOrder = Math.max(0, Math.min(1000, Math.round(Number(input.sortOrder) || 0)));

  if (title.length < BLUEPRINT_LIMITS.appTitleMin || title.length > BLUEPRINT_LIMITS.appTitleMax) {
    errors.title = `App title must be between ${BLUEPRINT_LIMITS.appTitleMin} and ${BLUEPRINT_LIMITS.appTitleMax} characters.`;
  }

  if (
    categoryId.length < BLUEPRINT_LIMITS.idMin ||
    categoryId.length > BLUEPRINT_LIMITS.idMax ||
    !BLUEPRINT_LIMITS.idPattern.test(categoryId)
  ) {
    errors.categoryId = 'Please choose a valid category.';
  }

  if (
    badgeLabel.length < BLUEPRINT_LIMITS.badgeLabelMin ||
    badgeLabel.length > BLUEPRINT_LIMITS.badgeLabelMax
  ) {
    errors.badgeLabel = `Category label must be between ${BLUEPRINT_LIMITS.badgeLabelMin} and ${BLUEPRINT_LIMITS.badgeLabelMax} characters.`;
  }

  if (
    platformOrHost.length < BLUEPRINT_LIMITS.platformOrHostMin ||
    platformOrHost.length > BLUEPRINT_LIMITS.platformOrHostMax
  ) {
    errors.platformOrHost = `Platform or host must be between ${BLUEPRINT_LIMITS.platformOrHostMin} and ${BLUEPRINT_LIMITS.platformOrHostMax} characters.`;
  }

  if (
    description.length < BLUEPRINT_LIMITS.descriptionMin ||
    description.length > BLUEPRINT_LIMITS.descriptionMax
  ) {
    errors.description = `Description must be between ${BLUEPRINT_LIMITS.descriptionMin} and ${BLUEPRINT_LIMITS.descriptionMax} characters.`;
  }

  if (!isSafeHttpsUrl(appUrl)) {
    errors.appUrl = 'App URL must be a valid https:// link (max 300 characters).';
  }

  if (!isSafePreviewUrl(previewImageUrl)) {
    errors.previewImageUrl =
      'Preview image must be a valid https:// URL or local /assets/... path.';
  }

  if (
    previewAlt.length < BLUEPRINT_LIMITS.previewAltMin ||
    previewAlt.length > BLUEPRINT_LIMITS.previewAltMax
  ) {
    errors.previewAlt = `Preview description must be between ${BLUEPRINT_LIMITS.previewAltMin} and ${BLUEPRINT_LIMITS.previewAltMax} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      categoryId,
      badgeLabel,
      platformOrHost,
      description,
      appUrl,
      previewImageUrl,
      previewAlt,
      installable: Boolean(input.installable),
      visibility: input.visibility === 'draft' ? 'draft' : 'public',
      sortOrder,
    },
  };
}

export function mergeCategoriesWithDefaults(
  defaultCategories: StudioCategoryRecord[],
  cloudCategories: StudioCategoryRecord[]
): StudioCategoryRecord[] {
  const map = new Map<string, StudioCategoryRecord>();
  for (const cat of defaultCategories) {
    map.set(cat.id, { ...cat, isDefaultLocal: true });
  }
  for (const cat of cloudCategories) {
    map.set(cat.id, { ...cat, isDefaultLocal: false });
  }
  return Array.from(map.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
  );
}

export function mergeAppsWithDefaults(
  defaultApps: StudioAppRecord[],
  cloudApps: StudioAppRecord[],
  starterAlreadySynced: boolean
): StudioAppRecord[] {
  const map = new Map<string, StudioAppRecord>();
  if (!starterAlreadySynced) {
    for (const app of defaultApps) {
      map.set(app.id, { ...app, isDefaultLocal: true });
    }
  }
  for (const app of cloudApps) {
    map.set(app.id, { ...app, isDefaultLocal: false });
  }
  return Array.from(map.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)
  );
}

export const PROJECT_INQUIRY_TYPES = [
  'Web App',
  'Mobile App',
  'PC / Desktop App',
  'Website Design',
  'UI/UX System',
] as const;

export const PROJECT_INQUIRY_TIMELINES = [
  'Urgent (1-2 Weeks)',
  'Standard (2-4 Weeks)',
  'Flexible',
] as const;

export type ProjectInquiryType = (typeof PROJECT_INQUIRY_TYPES)[number];
export type ProjectInquiryTimeline = (typeof PROJECT_INQUIRY_TIMELINES)[number];
export type InquiryStatus = 'new' | 'reviewed' | 'completed';

export interface ProjectInquiryInput {
  clientName: string;
  contactInfo: string;
  projectType: ProjectInquiryType;
  timeline: ProjectInquiryTimeline;
  projectBrief: string;
}

export interface ProjectInquiryRecord extends ProjectInquiryInput {
  id: string;
  status: InquiryStatus;
  createdAtLabel: string;
}

export const INQUIRY_LIMITS = {
  clientNameMin: 2,
  clientNameMax: 80,
  contactInfoMin: 5,
  contactInfoMax: 120,
  projectBriefMin: 10,
  projectBriefMax: 800,
} as const;

export function validateProjectInquiryInput(
  input: ProjectInquiryInput
): ValidationResult<ProjectInquiryInput> {
  const errors: ValidationResult<ProjectInquiryInput>['errors'] = {};
  const clientName = input.clientName.trim();
  const contactInfo = input.contactInfo.trim();
  const projectBrief = input.projectBrief.trim();

  if (
    clientName.length < INQUIRY_LIMITS.clientNameMin ||
    clientName.length > INQUIRY_LIMITS.clientNameMax
  ) {
    errors.clientName = `Please enter your name (${INQUIRY_LIMITS.clientNameMin}-${INQUIRY_LIMITS.clientNameMax} characters).`;
  }

  if (
    contactInfo.length < INQUIRY_LIMITS.contactInfoMin ||
    contactInfo.length > INQUIRY_LIMITS.contactInfoMax
  ) {
    errors.contactInfo = `Please enter a valid email or phone number (${INQUIRY_LIMITS.contactInfoMin}-${INQUIRY_LIMITS.contactInfoMax} characters).`;
  }

  if (!PROJECT_INQUIRY_TYPES.includes(input.projectType)) {
    errors.projectType = 'Please choose a project type.';
  }

  if (!PROJECT_INQUIRY_TIMELINES.includes(input.timeline)) {
    errors.timeline = 'Please choose a timeline.';
  }

  if (
    projectBrief.length < INQUIRY_LIMITS.projectBriefMin ||
    projectBrief.length > INQUIRY_LIMITS.projectBriefMax
  ) {
    errors.projectBrief = `Please describe your project (${INQUIRY_LIMITS.projectBriefMin}-${INQUIRY_LIMITS.projectBriefMax} characters).`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      clientName,
      contactInfo,
      projectType: input.projectType,
      timeline: input.timeline,
      projectBrief,
    },
  };
}

export interface StudioOverviewSummary {
  totalPublishedApps: number;
  totalCategories: number;
  installableAppsCount: number;
  categoryBreakdownText: string;
  categoryNamesText: string;
  installablePreviewText: string;
  firstPopulatedCategoryId: string;
  pcCategoryId: string;
}

export function computeRealStudioOverview(
  categories: StudioCategoryRecord[],
  apps: StudioAppRecord[]
): StudioOverviewSummary {
  const pcCategoryIds = new Set(
    categories.filter((c) => c.kind === 'pc').map((c) => c.id)
  );
  const installableApps = apps.filter(
    (app) => app.installable || pcCategoryIds.has(app.categoryId)
  );

  const breakdownParts = categories
    .map((cat) => {
      const count = apps.filter((a) => a.categoryId === cat.id).length;
      return count > 0 ? `${count} in ${cat.name}` : null;
    })
    .filter((part): part is string => part !== null);

  const firstPopulatedCategory =
    categories.find((cat) => apps.some((a) => a.categoryId === cat.id)) ?? categories[0];

  const pcCategory =
    categories.find((cat) => cat.kind === 'pc') ?? categories[0];

  const installableNames = installableApps.map((a) => a.title).slice(0, 2).join(', ');

  return {
    totalPublishedApps: apps.length,
    totalCategories: categories.length,
    installableAppsCount: installableApps.length,
    categoryBreakdownText:
      breakdownParts.length > 0
        ? breakdownParts.join(' · ')
        : 'Add apps in Admin Console to populate your showcase',
    categoryNamesText:
      categories.map((c) => c.name).join(' · ') || 'No public categories configured',
    installablePreviewText:
      installableNames
        ? `Desktop PWA & launcher ready: ${installableNames}`
        : 'No desktop-installable apps published yet',
    firstPopulatedCategoryId: firstPopulatedCategory?.id ?? 'web-apps',
    pcCategoryId: pcCategory?.id ?? 'pc-apps',
  };
}


