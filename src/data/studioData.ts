import type { StudioAppRecord, StudioCategoryRecord } from '../utils/catalogValidation';

export interface StudioMetric {
  value: string;
  label: string;
  context: string;
}

export interface WebAppProject {
  id: string;
  title: string;
  category: string;
  host: string;
  description: string;
  url: string;
  previewImageUrl: string;
  previewAlt: string;
}

export interface PcAppProject {
  id: string;
  title: string;
  category: string;
  platform: string;
  description: string;
  url: string;
  previewImageUrl: string;
  previewAlt: string;
}

export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '60+',
    label: 'Apps & Websites Designed',
    context: 'Mobile apps, brand websites, and SaaS interfaces delivered',
  },
  {
    value: 'iOS & Web',
    label: 'Cross-Platform UI',
    context: 'Responsive web layouts and native mobile app experiences',
  },
  {
    value: 'Figma',
    label: 'Design-to-Dev Handoff',
    context: 'Interactive prototypes and component libraries ready to build',
  },
  {
    value: '96%',
    label: 'Client Satisfaction',
    context: 'Ongoing design partnerships with founders and product teams',
  },
];

export const DEFAULT_CATEGORIES: StudioCategoryRecord[] = [
  {
    id: 'web-apps',
    name: 'My Web Apps',
    subtitle: 'OIP STUDIO Portfolio',
    kind: 'web',
    visibility: 'public',
    sortOrder: 1,
    isDefaultLocal: true,
  },
  {
    id: 'pc-apps',
    name: 'My PC Apps',
    subtitle: 'OIP STUDIO Desktop',
    kind: 'pc',
    visibility: 'public',
    sortOrder: 2,
    isDefaultLocal: true,
  },
  {
    id: 'mobile-apps',
    name: 'My Mobile Apps',
    subtitle: 'OIP STUDIO Mobile',
    kind: 'web',
    visibility: 'public',
    sortOrder: 3,
    isDefaultLocal: true,
  },
];

export const DEFAULT_CATALOG_APPS: StudioAppRecord[] = [
  {
    id: 'oandt-mini-library',
    title: 'O & T Mini Library',
    categoryId: 'web-apps',
    badgeLabel: 'Library & Borrowing Web App',
    platformOrHost: 'Netlify',
    description:
      'Interactive book catalog and lending web application featuring category tags, cart borrowing workflow, and admin management.',
    appUrl: 'https://oandtminilibrarylastversion.netlify.app/',
    previewImageUrl: '/assets/web-apps/oandt-minilibrary.png',
    previewAlt: 'Preview screenshot of the O & T Mini Library web application',
    installable: false,
    visibility: 'public',
    sortOrder: 1,
    isDefaultLocal: true,
  },
  {
    id: 'sl-builder',
    title: 'SL Builder',
    categoryId: 'web-apps',
    badgeLabel: 'Visual Drag & Drop Website Builder',
    platformOrHost: 'Netlify',
    description:
      'Visual developer platform with a drag-and-drop layout IDE, reusable component vault, AI-assisted generation, and clean HTML/CSS export.',
    appUrl: 'https://slbuilder.netlify.app/',
    previewImageUrl: '/assets/web-apps/slbuilder.png',
    previewAlt: 'Preview screenshot of the SL Builder visual website builder platform',
    installable: false,
    visibility: 'public',
    sortOrder: 2,
    isDefaultLocal: true,
  },
  {
    id: 'blockcraft-studio-pc',
    title: 'BlockCraft Studio (SL Builder)',
    categoryId: 'pc-apps',
    badgeLabel: 'Visual Drag & Drop Studio',
    platformOrHost: 'Windows / macOS / Linux Desktop PWA',
    description:
      'Visual desktop web studio for designing responsive layout blocks, wiring reactive logic signals, and exporting clean HTML, React 19 TSX, and Python Flask code.',
    appUrl: 'https://sl-builder.vercel.app/',
    previewImageUrl: '/assets/pc-apps/sl-builder-pc.png',
    previewAlt: 'Preview screenshot of BlockCraft Studio desktop application',
    installable: true,
    visibility: 'public',
    sortOrder: 3,
    isDefaultLocal: true,
  },
];

export const PREVIEW_IMAGE_PRESETS = [
  {
    label: 'O & T Mini Library Preview',
    url: '/assets/web-apps/oandt-minilibrary.png',
  },
  {
    label: 'SL Builder Web Preview',
    url: '/assets/web-apps/slbuilder.png',
  },
  {
    label: 'BlockCraft Studio PC Preview',
    url: '/assets/pc-apps/sl-builder-pc.png',
  },
  {
    label: 'OIP STUDIO Emblem',
    url: '/assets/aistudio/image_a0dcb98f.png',
  },
] as const;

export const WEB_APPS_PORTFOLIO: WebAppProject[] = DEFAULT_CATALOG_APPS.filter(
  (item) => item.categoryId === 'web-apps'
).map((item) => ({
  id: item.id,
  title: item.title,
  category: item.badgeLabel,
  host: item.platformOrHost,
  description: item.description,
  url: item.appUrl,
  previewImageUrl: item.previewImageUrl,
  previewAlt: item.previewAlt,
}));

export const PC_APPS_PORTFOLIO: PcAppProject[] = DEFAULT_CATALOG_APPS.filter(
  (item) => item.categoryId === 'pc-apps'
).map((item) => ({
  id: item.id,
  title: item.title,
  category: item.badgeLabel,
  platform: item.platformOrHost,
  description: item.description,
  url: item.appUrl,
  previewImageUrl: item.previewImageUrl,
  previewAlt: item.previewAlt,
}));
