import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProjectEstimate, formatUsd } from './estimator';
import { validateQuoteForm, hasValidationErrors, generateQuoteReference } from './validation';
import { filterCaseStudies, type CaseStudy } from './portfolio';

test('calculateProjectEstimate computes baseline MVP web platform estimate', () => {
  const result = calculateProjectEstimate({
    solutionType: 'web-platform',
    scaleTier: 'mvp',
    modules: [],
    deliveryPace: 'standard',
  });

  assert.equal(result.minCost, 12000);
  assert.equal(result.maxCost, 18000);
  assert.equal(result.minWeeks, 5);
  assert.equal(result.maxWeeks, 7);
  assert.equal(result.lineItems.length, 1);
});

test('calculateProjectEstimate scales with tier, unique add-ons, and accelerated pace', () => {
  const result = calculateProjectEstimate({
    solutionType: 'ai-workflow',
    scaleTier: 'growth',
    modules: ['ai-copilot', 'ai-copilot', 'analytics-bi'],
    deliveryPace: 'accelerated',
  });

  // ai-workflow base (16000-24000) * 1.35 = 21600 -> 21500, 32400 -> 32500
  // + ai-copilot (4500-7000) + analytics-bi (3500-5500) = +8000 to +12500 => 29500 to 45000
  // * 1.25 accelerated => 36875 -> 37000, 56250 -> 56500
  assert.equal(result.minCost, 37000);
  assert.equal(result.maxCost, 56500);
  assert.equal(result.moduleLabels.length, 2);
  assert.ok(result.minWeeks < result.maxWeeks);
  assert.ok(result.summaryText.includes('$37,000'));
});

test('formatUsd formats currency without decimals', () => {
  assert.equal(formatUsd(24500), '$24,500');
});

test('validateQuoteForm catches empty and invalid inputs', () => {
  const errors = validateQuoteForm({
    fullName: 'A',
    email: 'invalid-email',
    company: 'OIP Client',
    projectBrief: 'Too short',
  });

  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.projectBrief);
  assert.equal(errors.company, undefined);
});

test('validateQuoteForm accepts valid submission', () => {
  const errors = validateQuoteForm({
    fullName: 'Kasun Perera',
    email: 'kasun@northstar.io',
    company: 'Northstar Logistics',
    projectBrief: 'We need an AI-assisted dispatch portal with real-time fleet telemetry.',
  });

  assert.equal(hasValidationErrors(errors), false);
});

test('generateQuoteReference returns deterministic format', () => {
  const ref = generateQuoteReference(new Date('2026-12-16T00:00:00Z'));
  assert.match(ref, /^OIP-2612-\d{4}$/);
});

test('filterCaseStudies filters by category and returns all for All Work', () => {
  const sample: CaseStudy[] = [
    {
      id: '1',
      title: 'A',
      clientSector: 'FinTech',
      category: 'Web Platforms',
      year: '2026',
      summary: 's',
      headlineMetric: { value: '10x', label: 'Speed' },
      secondaryMetrics: [],
      challenge: 'c',
      architecture: 'a',
      deliverables: [],
      techStack: [],
      imageUrl: '/x.jpg',
      imageAlt: 'x',
    },
    {
      id: '2',
      title: 'B',
      clientSector: 'Legal',
      category: 'AI Systems',
      year: '2026',
      summary: 's',
      headlineMetric: { value: '-64%', label: 'Review Time' },
      secondaryMetrics: [],
      challenge: 'c',
      architecture: 'a',
      deliverables: [],
      techStack: [],
      imageUrl: '/y.jpg',
      imageAlt: 'y',
    },
  ];

  assert.equal(filterCaseStudies(sample, 'All Work').length, 2);
  assert.equal(filterCaseStudies(sample, 'AI Systems').length, 1);
  assert.equal(filterCaseStudies(sample, 'AI Systems')[0].id, '2');
  assert.equal(filterCaseStudies(sample, 'Enterprise Software').length, 0);
});
