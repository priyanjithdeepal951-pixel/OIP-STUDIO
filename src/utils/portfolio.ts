export type CaseStudyCategory =
  | 'All Work'
  | 'AI Systems'
  | 'Web Platforms'
  | 'Enterprise Software';

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  clientSector: string;
  category: Exclude<CaseStudyCategory, 'All Work'>;
  year: string;
  summary: string;
  headlineMetric: CaseStudyMetric;
  secondaryMetrics: CaseStudyMetric[];
  challenge: string;
  architecture: string;
  deliverables: string[];
  techStack: string[];
  imageUrl: string;
  imageAlt: string;
}

export const PORTFOLIO_CATEGORIES: CaseStudyCategory[] = [
  'All Work',
  'AI Systems',
  'Web Platforms',
  'Enterprise Software',
];

export function filterCaseStudies(
  items: CaseStudy[],
  category: CaseStudyCategory
): CaseStudy[] {
  if (category === 'All Work') {
    return items;
  }
  return items.filter((item) => item.category === category);
}
