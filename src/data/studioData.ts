export interface StudioMetric {
  value: string;
  label: string;
  context: string;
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
