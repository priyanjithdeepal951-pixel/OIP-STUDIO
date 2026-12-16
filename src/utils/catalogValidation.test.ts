import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRealStudioOverview,
  isBootstrappedAdminEmail,
  isSafeHttpsUrl,
  isSafePreviewUrl,
  mergeAppsWithDefaults,
  mergeCategoriesWithDefaults,
  slugifyCatalogId,
  validateAppInput,
  validateCategoryInput,
  validateProjectInquiryInput,
  type StudioAppRecord,
  type StudioCategoryRecord,
} from './catalogValidation.ts';

test('isSafeHttpsUrl allows https URLs and rejects unsafe schemes', () => {
  assert.equal(isSafeHttpsUrl('https://oandtminilibrarylastversion.netlify.app/'), true);
  assert.equal(isSafeHttpsUrl('http://example.com'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('isSafePreviewUrl allows https or relative / paths and rejects protocol-relative or data URIs', () => {
  assert.equal(isSafePreviewUrl('/assets/web-apps/slbuilder.png'), true);
  assert.equal(isSafePreviewUrl('https://cdn.example.com/preview.png'), true);
  assert.equal(isSafePreviewUrl('//evil.example.com/x.png'), false);
  assert.equal(isSafePreviewUrl('data:image/png;base64,AAA'), false);
  assert.equal(isSafePreviewUrl('javascript:alert(1)'), false);
});

test('isBootstrappedAdminEmail requires both allowed email and emailVerified=true', () => {
  assert.equal(isBootstrappedAdminEmail('priyanjithdeepal951@gmail.com', true), true);
  assert.equal(isBootstrappedAdminEmail('oipstudio.official@gmail.com', true), true);
  assert.equal(isBootstrappedAdminEmail('priyanjithdeepal951@gmail.com', false), false);
  assert.equal(isBootstrappedAdminEmail('visitor@example.com', true), false);
});

test('validateCategoryInput enforces blueprint bounds and sanitizes whitespace', () => {
  const ok = validateCategoryInput({
    name: '  Mobile Apps  ',
    subtitle: '  OIP STUDIO Mobile  ',
    kind: 'web',
    visibility: 'public',
    sortOrder: 4,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.name, 'Mobile Apps');

  const tooShort = validateCategoryInput({
    name: 'A',
    subtitle: 'X',
    kind: 'web',
    visibility: 'public',
    sortOrder: 1,
  });
  assert.equal(tooShort.valid, false);
  assert.ok(tooShort.errors.name);
  assert.ok(tooShort.errors.subtitle);
});

test('validateAppInput blocks invalid URLs and oversized fields', () => {
  const valid = validateAppInput({
    title: 'OIP Design System',
    categoryId: 'web-apps',
    badgeLabel: 'Design Tool',
    platformOrHost: 'Vercel',
    description: 'Interactive token explorer and component showcase.',
    appUrl: 'https://oip-ds.vercel.app/',
    previewImageUrl: '/assets/web-apps/slbuilder.png',
    previewAlt: '',
    installable: false,
    visibility: 'public',
    sortOrder: 3,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.previewAlt, 'Preview screenshot of OIP Design System');

  const badUrl = validateAppInput({
    title: 'Bad App',
    categoryId: 'web-apps',
    badgeLabel: 'Tool',
    platformOrHost: 'Web',
    description: 'Testing unsafe scheme blocking.',
    appUrl: 'javascript:alert(1)',
    previewImageUrl: 'data:image/png;base64,abc',
    previewAlt: 'Alt',
    installable: false,
    visibility: 'public',
    sortOrder: 1,
  });
  assert.equal(badUrl.valid, false);
  assert.ok(badUrl.errors.appUrl);
  assert.ok(badUrl.errors.previewImageUrl);
});

test('slugifyCatalogId produces blueprint-safe IDs', () => {
  assert.equal(slugifyCatalogId('My Cool App 2.0!'), 'my-cool-app-2-0');
  const fallback = slugifyCatalogId('!!!', 'app');
  assert.ok(fallback.startsWith('app-'));
});

test('mergeCategoriesWithDefaults and mergeAppsWithDefaults overlay cloud records cleanly', () => {
  const defaultsCat: StudioCategoryRecord[] = [
    {
      id: 'web-apps',
      name: 'My Web Apps',
      subtitle: 'OIP',
      kind: 'web',
      visibility: 'public',
      sortOrder: 1,
    },
  ];
  const cloudCat: StudioCategoryRecord[] = [
    {
      id: 'mobile-apps',
      name: 'Mobile Apps',
      subtitle: 'OIP Mobile',
      kind: 'web',
      visibility: 'public',
      sortOrder: 3,
    },
  ];
  const mergedCats = mergeCategoriesWithDefaults(defaultsCat, cloudCat);
  assert.equal(mergedCats.length, 2);

  const defaultApps: StudioAppRecord[] = [
    {
      id: 'starter-1',
      title: 'Starter',
      categoryId: 'web-apps',
      badgeLabel: 'Web',
      platformOrHost: 'Netlify',
      description: 'Starter app.',
      appUrl: 'https://example.com/',
      previewImageUrl: '/assets/web-apps/slbuilder.png',
      previewAlt: 'Starter',
      installable: false,
      visibility: 'public',
      sortOrder: 1,
    },
  ];
  const cloudApps: StudioAppRecord[] = [
    {
      id: 'custom-1',
      title: 'Custom App',
      categoryId: 'mobile-apps',
      badgeLabel: 'Mobile',
      platformOrHost: 'Vercel',
      description: 'Custom cloud app.',
      appUrl: 'https://custom.example.com/',
      previewImageUrl: '/assets/web-apps/oandt-minilibrary.png',
      previewAlt: 'Custom',
      installable: false,
      visibility: 'public',
      sortOrder: 2,
    },
  ];

  // Before starter sync, newly added cloud apps keep starter defaults visible
  const unSyncedMerged = mergeAppsWithDefaults(defaultApps, cloudApps, false);
  assert.equal(unSyncedMerged.length, 2);

  // After starter sync, cloud becomes authoritative
  const syncedMerged = mergeAppsWithDefaults(defaultApps, cloudApps, true);
  assert.equal(syncedMerged.length, 1);
  assert.equal(syncedMerged[0].id, 'custom-1');
});

test('validateProjectInquiryInput enforces inquiry bounds and trims values', () => {
  const valid = validateProjectInquiryInput({
    clientName: '  Kasun Perera  ',
    contactInfo: '  0711234567  ',
    projectType: 'Mobile App',
    timeline: 'Standard (2-4 Weeks)',
    projectBrief: 'Need an Android & iOS booking app designed for our salon.',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.clientName, 'Kasun Perera');

  const invalid = validateProjectInquiryInput({
    clientName: 'K',
    contactInfo: '12',
    projectType: 'Web App',
    timeline: 'Flexible',
    projectBrief: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.clientName);
  assert.ok(invalid.errors.contactInfo);
  assert.ok(invalid.errors.projectBrief);
});

test('computeRealStudioOverview computes real counts from categories and apps', () => {
  const cats: StudioCategoryRecord[] = [
    {
      id: 'web-apps',
      name: 'My Web Apps',
      subtitle: 'Web',
      kind: 'web',
      visibility: 'public',
      sortOrder: 1,
    },
    {
      id: 'pc-apps',
      name: 'My PC Apps',
      subtitle: 'PC',
      kind: 'pc',
      visibility: 'public',
      sortOrder: 2,
    },
  ];
  const appList: StudioAppRecord[] = [
    {
      id: 'a1',
      title: 'Web One',
      categoryId: 'web-apps',
      badgeLabel: 'Web',
      platformOrHost: 'Netlify',
      description: 'First web app',
      appUrl: 'https://example.com',
      previewImageUrl: '/assets/web-apps/slbuilder.png',
      previewAlt: 'Preview',
      installable: false,
      visibility: 'public',
      sortOrder: 1,
    },
    {
      id: 'a2',
      title: 'PC Studio',
      categoryId: 'pc-apps',
      badgeLabel: 'Desktop',
      platformOrHost: 'PWA',
      description: 'First PC app',
      appUrl: 'https://example.org',
      previewImageUrl: '/assets/pc-apps/sl-builder-pc.png',
      previewAlt: 'Preview',
      installable: true,
      visibility: 'public',
      sortOrder: 2,
    },
  ];

  const overview = computeRealStudioOverview(cats, appList);
  assert.equal(overview.totalPublishedApps, 2);
  assert.equal(overview.totalCategories, 2);
  assert.equal(overview.installableAppsCount, 1);
  assert.ok(overview.categoryBreakdownText.includes('1 in My Web Apps'));
  assert.ok(overview.installablePreviewText.includes('PC Studio'));
});
