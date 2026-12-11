// DEMO VALUES — replace with verified figures before external use
//
// Every number or claim used by the recruiter pitch (AI prompts AND offline
// templates) is read from this one object. Edit the values here; nothing else
// in the codebase hard-codes Insider One figures for the pitch.

import type { RoleFamily, RoleMetric } from '../types/interview';

export interface CompetitorPositioning {
  /** Common friction people describe when leaving this vendor. Neutral, non-defamatory wording. */
  theirPain: string;
  /** How Insider One answers that friction. */
  insiderEdge: string;
}

export interface InsiderFacts {
  companyName: string;
  tagline: string;
  valuation: string;
  funding: string;
  arrGrowth: string;
  customers: string;
  countries: string;
  offices: string;
  employees: string;
  nrr: string;
  grossRetention: string;
  quotaAttainment: string;
  avgDealSize: string;
  timeToValue: string;
  analystRecognitions: string[];
  notableCustomers: string[];
  platformPillars: string[];
  /** One-line platform description used inside sentences. */
  platformSummary: string;
  cultureValues: { name: string; description: string }[];
  competitors: { direct: string[]; adjacent: string[] };
  /** Positioning per competitor, keyed by lower-case vendor name. */
  competitorPositioning: Record<string, CompetitorPositioning[]>;
  roleMetrics: Record<RoleFamily, RoleMetric[]>;
  growthPaths: Record<RoleFamily, string>;
}

export const INSIDER_FACTS: InsiderFacts = {
  companyName: 'Insider One',
  tagline: 'The AI-native platform that unifies customer data, predictive AI, personalization and omnichannel messaging.',

  valuation: '$2B+',
  funding: '$550M+ raised from global growth investors',
  arrGrowth: '45% YoY ARR growth',
  customers: '2,000+ brands',
  countries: '35+ countries',
  offices: '28 offices across 6 continents',
  employees: '1,400+ employees',
  nrr: '120% net revenue retention',
  grossRetention: '93% gross revenue retention',
  quotaAttainment: '68% of enterprise AEs at or above quota last year',
  avgDealSize: '$120k–$400k ACV for enterprise deals',
  timeToValue: 'typical go-live in 4–6 weeks',

  analystRecognitions: [
    'Leader in a major analyst report for Personalization Engines',
    'Leader in a major analyst report for Cross-Channel Marketing Hubs',
    'Top-rated on G2 for CDP and Mobile Marketing (multiple seasons)',
  ],

  notableCustomers: ['Samsung', 'Singapore Airlines', 'Estée Lauder', 'Toyota', 'Vodafone', 'Santander', 'Puma', "L'Oréal"],

  platformPillars: [
    'Real-time Customer Data Platform (CDP)',
    'Sirius AI agentic and predictive AI',
    'Web and app personalization',
    'Omnichannel messaging: email, SMS, WhatsApp, push, in-app',
  ],

  platformSummary: 'a real-time CDP, Sirius AI, web and app personalization, and omnichannel messaging',

  cultureValues: [
    { name: 'Hungry', description: 'We set ambitious targets and chase them every quarter.' },
    { name: 'Passionate', description: 'We genuinely care about our customers and our craft.' },
    { name: 'Self-Driven', description: 'We own outcomes end to end without waiting to be told.' },
    { name: 'Team-First', description: 'We win together across regions, functions and time zones.' },
  ],

  competitors: {
    direct: ['Braze', 'Bloomreach', 'Iterable', 'MoEngage', 'CleverTap', 'Emarsys'],
    adjacent: ['Klaviyo', 'Salesforce Marketing Cloud', 'Adobe', 'Dynamic Yield', 'Tealium', 'Segment'],
  },

  competitorPositioning: {
    braze: [
      {
        theirPain: 'Messaging-led platform: enterprise buyers often add a separate CDP and web personalization vendor to complete the stack.',
        insiderEdge: 'CDP, predictive AI, web/app personalization and messaging ship as one platform, so you sell consolidation instead of another point tool.',
      },
      {
        theirPain: 'Mature North America and Western Europe patches are crowded, with many Tier-1 logos already locked in.',
        insiderEdge: 'Greenfield enterprise whitespace in fast-growing regions and verticals where Insider One is still expanding.',
      },
    ],
    bloomreach: [
      {
        theirPain: 'Commerce-search heritage means the motion is often centred on retail search rather than full lifecycle engagement.',
        insiderEdge: 'Cross-vertical traction (airlines, banking, telco, retail) and native conversational channels like WhatsApp.',
      },
      {
        theirPain: 'Customers frequently run separate projects for search, CDP and campaigns.',
        insiderEdge: 'One data model and one AI layer across every channel, so a single project delivers value.',
      },
    ],
    iterable: [
      {
        theirPain: 'Email-centric growth marketing; on-site personalization usually needs another tool.',
        insiderEdge: 'Real-time on-site and in-app personalization is native, alongside messaging and CDP.',
      },
      {
        theirPain: 'Expansion conversations tend to be limited to more sends or more channels.',
        insiderEdge: 'Multiple product pillars to expand into, which drives the expansion behind our NRR.',
      },
    ],
    moengage: [
      {
        theirPain: 'Mobile-first positioning makes web-heavy enterprise retail and banking deals harder.',
        insiderEdge: 'Web, app, offline and messaging journeys unified, strong in web-first enterprise accounts.',
      },
      {
        theirPain: 'Territory and segment shifts can move reps between enterprise and mid-market books.',
        insiderEdge: 'Defined enterprise patches with named accounts and dedicated SDR and SC support.',
      },
    ],
    clevertap: [
      {
        theirPain: 'Predominantly app-focused; web and commerce use cases often sit with another vendor.',
        insiderEdge: 'Full web, e-commerce, offline and app journeys in a single platform.',
      },
      {
        theirPain: 'Deal sizes are capped when the buyer only needs app engagement.',
        insiderEdge: 'Platform deals that span CDP, personalization and messaging lift ACV.',
      },
    ],
    emarsys: [
      {
        theirPain: 'Innovation pace inside a large suite can feel slow, with longer implementation cycles.',
        insiderEdge: 'AI-first roadmap with fast releases and short time-to-value.',
      },
      {
        theirPain: 'Large-suite bureaucracy limits individual visibility and upside.',
        insiderEdge: 'Scale-up pace where individual wins are visible to leadership.',
      },
    ],
    klaviyo: [
      {
        theirPain: 'Strong in SMB and Shopify e-commerce; fewer multi-region enterprise programmes.',
        insiderEdge: 'Enterprise, multi-brand, multi-region programmes across retail, travel, banking and telco.',
      },
      {
        theirPain: 'High-volume, lower-ACV motion with price-sensitive buyers.',
        insiderEdge: 'Six-figure ACV deals with CMO and CDO stakeholders.',
      },
    ],
    'salesforce marketing cloud': [
      {
        theirPain: 'Modular suite that typically requires heavy SI involvement and long implementations.',
        insiderEdge: 'Marketer-friendly unified platform with fast time-to-value.',
      },
      {
        theirPain: 'Large org with narrow territories and many overlay teams.',
        insiderEdge: 'Broader ownership and direct access to leadership in a scale-up.',
      },
    ],
    adobe: [
      {
        theirPain: 'Powerful but complex stack, often dependent on systems integrators.',
        insiderEdge: 'Agentic AI and no-code journeys that marketing teams run themselves.',
      },
    ],
    'dynamic yield': [
      {
        theirPain: 'Personalization-focused; outbound messaging lives elsewhere.',
        insiderEdge: 'Personalization plus email, SMS, WhatsApp and push in one platform.',
      },
    ],
    tealium: [
      {
        theirPain: 'Pure data infrastructure without a native activation layer.',
        insiderEdge: 'CDP and activation in one, so data turns into revenue without extra tools.',
      },
    ],
    segment: [
      {
        theirPain: 'Developer-centric pipelines; marketers still need separate tools to act on data.',
        insiderEdge: 'Marketers activate data directly across channels.',
      },
    ],
  },

  roleMetrics: {
    sales: [
      { label: 'Average enterprise ACV', value: '$120k–$400k' },
      { label: 'Quota attainment', value: '68% of AEs at or above plan' },
      { label: 'Pipeline support', value: '1 SDR per 2 AEs + dedicated Solutions Consultant' },
      { label: 'Typical sales cycle', value: '75–120 days' },
    ],
    'customer-success': [
      { label: 'Net revenue retention', value: '120%' },
      { label: 'Gross revenue retention', value: '93%' },
      { label: 'Book of business', value: '10–15 strategic accounts' },
      { label: 'Time to value', value: '4–6 weeks to go-live' },
    ],
    solutions: [
      { label: 'Technical win rate', value: '70%+ on competitive POCs' },
      { label: 'AE pairing', value: '1 SC per 3 enterprise AEs' },
      { label: 'Deal size supported', value: '$150k+ ACV' },
      { label: 'POC length', value: '2–4 weeks on average' },
    ],
    product: [
      { label: 'Release cadence', value: 'Weekly releases across 4 product pillars' },
      { label: 'Customer access', value: 'Direct access to 2,000+ brands for discovery' },
      { label: 'Squad size', value: '6–10 engineers per squad' },
      { label: 'AI surface', value: 'Sirius AI embedded across every pillar' },
    ],
    engineering: [
      { label: 'Event volume', value: '100B+ events processed per month' },
      { label: 'Peak throughput', value: '1M+ events per second' },
      { label: 'Deploys', value: 'Multiple production deploys per day' },
      { label: 'Ownership', value: 'Squads own services end to end, on-call included' },
    ],
    general: [
      { label: 'Customers', value: '2,000+ brands' },
      { label: 'Footprint', value: '28 offices, 35+ countries' },
      { label: 'Growth', value: '45% YoY ARR growth' },
      { label: 'Retention', value: '120% NRR' },
    ],
  },

  growthPaths: {
    sales: 'Enterprise AE → Strategic / Global Accounts AE → Team Lead → Regional Sales Director.',
    'customer-success': 'Senior CSM → Principal / Strategic CSM → CS Team Lead → Head of Customer Success (region).',
    solutions: 'Solutions Consultant → Lead SC → Principal Architect or SC Manager → Head of Solutions (region).',
    product: 'Senior PM → Group PM owning a pillar → Director of Product.',
    engineering: 'Senior Engineer → Staff Engineer or Engineering Manager → Principal / Director.',
    general: 'Clear levelling framework with twice-yearly promotion cycles and internal mobility across regions.',
  },
};
