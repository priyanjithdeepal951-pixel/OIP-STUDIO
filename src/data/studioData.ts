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

export const WEB_APPS_PORTFOLIO: WebAppProject[] = [
  {
    id: 'oandt-mini-library',
    title: 'O & T Mini Library',
    category: 'Library & Borrowing Web App',
    host: 'Netlify',
    description:
      'Interactive book catalog and lending web application featuring category tags, cart borrowing workflow, and admin management.',
    url: 'https://oandtminilibrarylastversion.netlify.app/',
    previewImageUrl: '/assets/web-apps/oandt-minilibrary.png',
    previewAlt: 'Preview screenshot of the O & T Mini Library web application',
  },
  {
    id: 'sl-builder',
    title: 'SL Builder',
    category: 'Visual Drag & Drop Website Builder',
    host: 'Netlify',
    description:
      'Visual developer platform with a drag-and-drop layout IDE, reusable component vault, AI-assisted generation, and clean HTML/CSS export.',
    url: 'https://slbuilder.netlify.app/',
    previewImageUrl: '/assets/web-apps/slbuilder.png',
    previewAlt: 'Preview screenshot of the SL Builder visual website builder platform',
  },
];

export const PC_APPS_PORTFOLIO: PcAppProject[] = [
  {
    id: 'blockcraft-studio-pc',
    title: 'BlockCraft Studio (SL Builder)',
    category: 'Visual Drag & Drop Studio',
    platform: 'Windows / macOS / Linux Desktop PWA',
    description:
      'Visual desktop web studio for designing responsive layout blocks, wiring reactive logic signals, and exporting clean HTML, React 19 TSX, and Python Flask code.',
    url: 'https://sl-builder.vercel.app/',
    previewImageUrl: '/assets/pc-apps/sl-builder-pc.png',
    previewAlt: 'Preview screenshot of BlockCraft Studio desktop application',
  },
];
