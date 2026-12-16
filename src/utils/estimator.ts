export type SolutionTypeId =
  | 'web-platform'
  | 'ai-workflow'
  | 'fullstack-saas'
  | 'internal-automation';

export type ScaleTierId = 'mvp' | 'growth' | 'enterprise';

export type AddonModuleId =
  | 'ai-copilot'
  | 'auth-billing'
  | 'analytics-bi'
  | 'api-sync';

export type DeliveryPaceId = 'standard' | 'accelerated';

export interface SolutionOption {
  id: SolutionTypeId;
  label: string;
  description: string;
  baseMin: number;
  baseMax: number;
  baseWeeksMin: number;
  baseWeeksMax: number;
}

export interface ScaleTierOption {
  id: ScaleTierId;
  label: string;
  subtitle: string;
  multiplier: number;
  weeksDelta: number;
}

export interface AddonModuleOption {
  id: AddonModuleId;
  label: string;
  detail: string;
  costMin: number;
  costMax: number;
  weeksAdded: number;
}

export interface DeliveryPaceOption {
  id: DeliveryPaceId;
  label: string;
  detail: string;
  costMultiplier: number;
  weeksFactor: number;
}

export interface EstimatorConfig {
  solutionType: SolutionTypeId;
  scaleTier: ScaleTierId;
  modules: AddonModuleId[];
  deliveryPace: DeliveryPaceId;
}

export interface EstimateLineItem {
  label: string;
  minCost: number;
  maxCost: number;
}

export interface EstimateResult {
  solutionLabel: string;
  scaleLabel: string;
  paceLabel: string;
  moduleLabels: string[];
  minCost: number;
  maxCost: number;
  minWeeks: number;
  maxWeeks: number;
  lineItems: EstimateLineItem[];
  summaryText: string;
}

export const SOLUTION_OPTIONS: SolutionOption[] = [
  {
    id: 'web-platform',
    label: 'Custom Web Platform',
    description: 'High-throughput customer portals, B2B platforms, and modern web architecture.',
    baseMin: 12000,
    baseMax: 18000,
    baseWeeksMin: 5,
    baseWeeksMax: 7,
  },
  {
    id: 'ai-workflow',
    label: 'AI Workflow & RAG System',
    description: 'Document intelligence, domain-tuned agents, and evaluated LLM pipelines.',
    baseMin: 16000,
    baseMax: 24000,
    baseWeeksMin: 6,
    baseWeeksMax: 9,
  },
  {
    id: 'fullstack-saas',
    label: 'Full-Stack SaaS Product',
    description: 'End-to-end multi-tenant application from architecture through cloud launch.',
    baseMin: 22000,
    baseMax: 34000,
    baseWeeksMin: 8,
    baseWeeksMax: 12,
  },
  {
    id: 'internal-automation',
    label: 'Enterprise Ops Automation',
    description: 'Internal tooling, ERP/CRM orchestration, and real-time operational dashboards.',
    baseMin: 14000,
    baseMax: 21000,
    baseWeeksMin: 5,
    baseWeeksMax: 8,
  },
];

export const SCALE_TIER_OPTIONS: ScaleTierOption[] = [
  {
    id: 'mvp',
    label: 'Launch / MVP',
    subtitle: 'Core workflows, lean team rollout',
    multiplier: 1.0,
    weeksDelta: 0,
  },
  {
    id: 'growth',
    label: 'Growth Scale',
    subtitle: 'High concurrency, custom integrations',
    multiplier: 1.35,
    weeksDelta: 2,
  },
  {
    id: 'enterprise',
    label: 'Enterprise Multi-Tenant',
    subtitle: 'SOC2-ready controls, SSO & audit trails',
    multiplier: 1.75,
    weeksDelta: 4,
  },
];

export const ADDON_MODULE_OPTIONS: AddonModuleOption[] = [
  {
    id: 'ai-copilot',
    label: 'Custom AI Copilot & Vector Search',
    detail: 'Grounded retrieval pipeline with prompt guardrails and citations',
    costMin: 4500,
    costMax: 7000,
    weeksAdded: 2,
  },
  {
    id: 'auth-billing',
    label: 'Role-Based Auth & Subscription Billing',
    detail: 'Granular workspace permissions, SSO, and metered billing',
    costMin: 3000,
    costMax: 4500,
    weeksAdded: 1,
  },
  {
    id: 'analytics-bi',
    label: 'Executive Telemetry & Reporting',
    detail: 'Live KPI pipelines, exportable reports, and anomaly alerts',
    costMin: 3500,
    costMax: 5500,
    weeksAdded: 1,
  },
  {
    id: 'api-sync',
    label: 'Legacy & Third-Party API Sync',
    detail: 'Bidirectional webhooks and resilient queue workers',
    costMin: 3000,
    costMax: 5000,
    weeksAdded: 1,
  },
];

export const DELIVERY_PACE_OPTIONS: DeliveryPaceOption[] = [
  {
    id: 'standard',
    label: 'Standard Sprint Cadence',
    detail: 'Balanced delivery with weekly staging demos',
    costMultiplier: 1.0,
    weeksFactor: 1.0,
  },
  {
    id: 'accelerated',
    label: 'Accelerated Dedicated Pod',
    detail: 'Parallel engineering tracks for urgent launch windows',
    costMultiplier: 1.25,
    weeksFactor: 0.72,
  },
];

function roundToNearest500(value: number): number {
  return Math.round(value / 500) * 500;
}

export function calculateProjectEstimate(config: EstimatorConfig): EstimateResult {
  const solution =
    SOLUTION_OPTIONS.find((item) => item.id === config.solutionType) ?? SOLUTION_OPTIONS[0];
  const scale =
    SCALE_TIER_OPTIONS.find((item) => item.id === config.scaleTier) ?? SCALE_TIER_OPTIONS[0];
  const pace =
    DELIVERY_PACE_OPTIONS.find((item) => item.id === config.deliveryPace) ??
    DELIVERY_PACE_OPTIONS[0];

  const uniqueModuleIds = Array.from(new Set(config.modules));
  const selectedModules = ADDON_MODULE_OPTIONS.filter((mod) =>
    uniqueModuleIds.includes(mod.id)
  );

  const coreMin = roundToNearest500(solution.baseMin * scale.multiplier);
  const coreMax = roundToNearest500(solution.baseMax * scale.multiplier);

  const lineItems: EstimateLineItem[] = [
    {
      label: `${solution.label} (${scale.label})`,
      minCost: coreMin,
      maxCost: coreMax,
    },
  ];

  let modulesMin = 0;
  let modulesMax = 0;
  let moduleWeeks = 0;

  for (const mod of selectedModules) {
    modulesMin += mod.costMin;
    modulesMax += mod.costMax;
    moduleWeeks += mod.weeksAdded;
    lineItems.push({
      label: mod.label,
      minCost: mod.costMin,
      maxCost: mod.costMax,
    });
  }

  const subtotalMin = coreMin + modulesMin;
  const subtotalMax = coreMax + modulesMax;

  let totalMin = roundToNearest500(subtotalMin * pace.costMultiplier);
  let totalMax = roundToNearest500(subtotalMax * pace.costMultiplier);

  if (pace.costMultiplier > 1) {
    const accelMin = Math.max(0, totalMin - subtotalMin);
    const accelMax = Math.max(0, totalMax - subtotalMax);
    lineItems.push({
      label: 'Accelerated Dedicated Engineering Pod',
      minCost: accelMin,
      maxCost: accelMax,
    });
  }

  const rawWeeksMin = (solution.baseWeeksMin + scale.weeksDelta + moduleWeeks) * pace.weeksFactor;
  const rawWeeksMax = (solution.baseWeeksMax + scale.weeksDelta + moduleWeeks) * pace.weeksFactor;

  const minWeeks = Math.max(2, Math.round(rawWeeksMin));
  const maxWeeks = Math.max(minWeeks + 1, Math.round(rawWeeksMax));

  const moduleLabels = selectedModules.map((mod) => mod.label);
  const modulesPhrase =
    moduleLabels.length > 0 ? ` · Modules: ${moduleLabels.join(', ')}` : '';
  const summaryText = `${solution.label} · ${scale.label} · ${pace.label}${modulesPhrase} (${formatUsd(totalMin)}–${formatUsd(totalMax)}, ${minWeeks}–${maxWeeks} weeks)`;

  return {
    solutionLabel: solution.label,
    scaleLabel: scale.label,
    paceLabel: pace.label,
    moduleLabels,
    minCost: totalMin,
    maxCost: totalMax,
    minWeeks,
    maxWeeks,
    lineItems,
    summaryText,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
