/**
 * Deterministic, offline fallbacks for the Pitch + Live Interview features.
 * Used by the client when the AI routes return 503 (no API key) or fail, and
 * by the server to fill gaps in partial AI output. All figures come from
 * INSIDER_FACTS so they can be edited in one place.
 */

import type { CandidateProfile, InsiderJobDescription } from '../types';
import type {
  AnswerEvaluation,
  CompetitorComparison,
  CompetitorTier,
  LiveFollowUp,
  LiveQuestionState,
  ObjectionHandler,
  PersonalizedPitch,
  PitchAngle,
  ProbeStyle,
  RoleFamily,
  ScorecardData,
  ScorecardRecommendation,
  StarComponent,
} from '../types/interview';
import { INSIDER_FACTS } from './insiderFacts';

/* ------------------------------------------------------------------ */
/* Shared metadata                                                     */
/* ------------------------------------------------------------------ */

export const PITCH_ANGLES: { id: PitchAngle; label: string; hint: string }[] = [
  { id: 'growth', label: 'Growth', hint: 'Company momentum and upside' },
  { id: 'product', label: 'Product', hint: 'Platform edge vs. their current vendor' },
  { id: 'territory', label: 'Territory', hint: 'Patch, book or scope they would own' },
  { id: 'career', label: 'Career', hint: 'Next step and growth path' },
];

export const PROBE_STYLES: { id: ProbeStyle; label: string; description: string }[] = [
  { id: 'dig-deeper', label: 'Dig deeper', description: 'Ask for specifics behind a general claim.' },
  { id: 'quantify', label: 'Quantify', description: 'Turn claims into numbers, baselines and timeframes.' },
  { id: 'challenge', label: 'Challenge', description: 'Respectfully stress-test the story and its trade-offs.' },
  { id: 'ownership', label: 'Clarify ownership', description: 'Separate what they did from what the team did.' },
  { id: 'motivation', label: 'Motivation', description: 'Understand why they would move and what keeps them.' },
];

export const ROLE_FAMILY_LABELS: Record<RoleFamily, string> = {
  sales: 'Sales (AE / SDR)',
  'customer-success': 'Customer Success',
  solutions: 'Solutions Consulting',
  product: 'Product Management',
  engineering: 'Engineering',
  general: 'General',
};

const DEFAULT_ROLE_TITLES: Record<RoleFamily, string> = {
  sales: 'Enterprise Account Executive',
  'customer-success': 'Senior Customer Success Manager',
  solutions: 'Senior Solutions Consultant',
  product: 'Senior Product Manager',
  engineering: 'Senior Software Engineer',
  general: 'Team Member',
};

/* ------------------------------------------------------------------ */
/* Candidate helpers                                                   */
/* ------------------------------------------------------------------ */

function classifyRoleText(text: string): RoleFamily | null {
  const t = ` ${text.toLowerCase()} `;
  if (/solutions? (consultant|engineer|architect)|pre-?sales|sales engineer|\bse\b|\bsc\b/.test(t)) return 'solutions';
  if (/customer success|\bcsm\b|account manager|client partner|renewal/.test(t)) return 'customer-success';
  if (/product manager|product owner|product lead|\bpm\b|head of product|director of product/.test(t)) return 'product';
  if (/account executive|\bae\b|\bsdr\b|\bbdr\b|sales|business development|partnerships? manager/.test(t)) return 'sales';
  if (/engineer|developer|\bsre\b|devops|architect|backend|frontend|full.?stack|data scien|machine learning/.test(t)) return 'engineering';
  return null;
}

/** Role family of the target job (preferred) or, failing that, the candidate. */
export function detectRoleFamily(candidate?: CandidateProfile | null, jd?: InsiderJobDescription | null): RoleFamily {
  if (jd) {
    const fromJd = classifyRoleText(`${jd.title} ${jd.department ?? ''}`) ?? classifyRoleText(jd.title);
    if (fromJd) return fromJd;
  }
  if (candidate) {
    const fromRole = classifyRoleText(candidate.currentRole) ?? classifyRoleText(candidate.headline);
    if (fromRole) return fromRole;
  }
  return 'general';
}

export function classifyCompetitor(company: string): { tier: CompetitorTier; key: string | null } {
  const c = (company || '').toLowerCase();
  const match = (list: string[]) => list.find((name) => c.includes(name.toLowerCase()));
  const direct = match(INSIDER_FACTS.competitors.direct);
  if (direct) return { tier: 'direct', key: direct.toLowerCase() };
  const adjacent = match(INSIDER_FACTS.competitors.adjacent);
  if (adjacent) return { tier: 'adjacent', key: adjacent.toLowerCase() };
  return { tier: 'other', key: null };
}

/** Parses "3 yrs 7 mos", "11 mos", "Mar 2022 - Present (1 yr 2 mos)" into months. */
export function parseTenureMonths(text?: string): number | null {
  if (!text) return null;
  const years = text.match(/(\d+)\s*(?:yrs?|years?)/i);
  const months = text.match(/(\d+)\s*(?:mos?|months?)/i);
  if (!years && !months) return null;
  return (years ? parseInt(years[1], 10) * 12 : 0) + (months ? parseInt(months[1], 10) : 0);
}

export function formatMonths(months: number): string {
  if (months < 12) return `${months} month${months === 1 ? '' : 's'}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return `${y} year${y === 1 ? '' : 's'}${m ? ` ${m} month${m === 1 ? '' : 's'}` : ''}`;
}

export function getTenureSummary(candidate: CandidateProfile) {
  const tenures = (candidate.experiences || []).map((e) => parseTenureMonths(e.duration || e.dates));
  const current = tenures[0] ?? null;
  const previous = tenures[1] ?? null;
  const shortStints = tenures.filter((m): m is number => m !== null && m < 18).length;
  const shortTenureRisk = current !== null && current < 18 && previous !== null && previous < 18;
  return {
    currentMonths: current,
    currentLabel: current !== null ? formatMonths(current) : 'their current tenure',
    previousMonths: previous,
    shortStints,
    shortTenureRisk,
  };
}

/** "a Senior PM" / "an Enterprise AE". */
export function withArticle(phrase: string): string {
  return `${/^[aeiou]/i.test(phrase.trim()) ? 'an' : 'a'} ${phrase}`;
}

function firstName(candidate: CandidateProfile) {
  return (candidate.name || 'there').split(' ')[0];
}

/* ------------------------------------------------------------------ */
/* Pitch                                                               */
/* ------------------------------------------------------------------ */

const ROLE_HOOKS: Record<RoleFamily, { territory: string; product: string; edgeLine: string }> = {
  sales: {
    territory: `a defined enterprise patch with named accounts, ${INSIDER_FACTS.avgDealSize}, and dedicated SDR and Solutions Consultant support`,
    product: 'you would be selling consolidation: one platform replacing three or four vendors, which shortens procurement and lifts ACV',
    edgeLine: `${INSIDER_FACTS.quotaAttainment}`,
  },
  'customer-success': {
    territory: 'a book of strategic enterprise accounts where you own the commercial relationship, not just adoption',
    product: 'there are four product pillars to expand into, so your EBRs are growth conversations rather than renewal defence',
    edgeLine: `${INSIDER_FACTS.nrr} and ${INSIDER_FACTS.grossRetention}`,
  },
  solutions: {
    territory: 'ownership of the technical win across a portfolio of enterprise AEs, with POCs that span data, AI and activation',
    product: 'you would architect CDP, personalization and messaging together, so every POC is a full platform story',
    edgeLine: `${INSIDER_FACTS.timeToValue}`,
  },
  product: {
    territory: 'ownership of a product area used by brands in more than 35 countries, with direct customer access for discovery',
    product: 'Sirius AI is embedded across every pillar, so you would be shipping AI features to real enterprise workloads every week',
    edgeLine: `${INSIDER_FACTS.customers} giving feedback on what you ship`,
  },
  engineering: {
    territory: 'end-to-end ownership of services in a multi-tenant platform handling very high event volumes',
    product: 'the platform runs real-time data, AI and messaging for thousands of brands, so scale and reliability problems are real and daily',
    edgeLine: 'squads own services end to end, on-call included',
  },
  general: {
    territory: 'real scope and ownership inside a fast-growing global scale-up',
    product: 'a unified, AI-native platform that customers consolidate onto',
    edgeLine: `${INSIDER_FACTS.customers} across ${INSIDER_FACTS.countries}`,
  },
};

function genericComparisons(tier: CompetitorTier, company: string, family: RoleFamily): CompetitorComparison[] {
  if (tier === 'direct' || tier === 'adjacent') {
    return [
      {
        theirPain: `Buyers often use ${company} alongside other vendors for data, personalization or messaging, so deals compete for a slice of the budget.`,
        insiderEdge: 'Insider One sells the whole stack in one platform, so conversations are about consolidation and total cost.',
      },
      {
        theirPain: 'Growth and visibility can plateau inside a mature or crowded organisation.',
        insiderEdge: `Scale-up pace (${INSIDER_FACTS.arrGrowth}) with visible individual impact.`,
      },
    ];
  }
  const byFamily: Record<RoleFamily, CompetitorComparison[]> = {
    sales: [
      {
        theirPain: `Many categories, including ${company}'s, are maturing: most large accounts already have a vendor and deals become displacement fights.`,
        insiderEdge: 'Customer-engagement budgets are still being consolidated, so you help create the budget rather than only displace.',
      },
      {
        theirPain: 'Selling to technical buyers only limits access to the C-suite.',
        insiderEdge: 'Insider One deals involve CMOs, CDOs and Heads of CRM, which broadens your executive network.',
      },
    ],
    'customer-success': [
      {
        theirPain: 'CS can be measured on adoption and renewals with limited expansion surface.',
        insiderEdge: `Four product pillars to expand into, reflected in ${INSIDER_FACTS.nrr}.`,
      },
    ],
    solutions: [
      {
        theirPain: 'POCs focused on a single product limit architectural scope.',
        insiderEdge: 'POCs span data ingestion, identity, AI and activation, a broader architecture story.',
      },
    ],
    product: [
      {
        theirPain: 'Roadmaps centred on one segment narrow the problem space.',
        insiderEdge: 'Multi-industry enterprise customers with complex data create richer product problems.',
      },
    ],
    engineering: [
      {
        theirPain: `Working on one company's own domain at ${company} limits exposure to multi-tenant problems.`,
        insiderEdge: 'Multi-tenant scale across thousands of brands, with isolation, noisy-neighbour and cost problems to solve.',
      },
      {
        theirPain: 'Priorities set far from the team can limit ownership.',
        insiderEdge: 'Squads own services and influence the roadmap directly.',
      },
    ],
    general: [
      {
        theirPain: 'Limited scope or visibility in the current role.',
        insiderEdge: 'Broad ownership in a fast-growing global company.',
      },
    ],
  };
  return byFamily[family];
}

export function getCompetitorComparisons(candidate: CandidateProfile, family: RoleFamily): CompetitorComparison[] {
  const company = candidate.currentCompany || 'your current company';
  const { tier, key } = classifyCompetitor(company);
  const specific = key ? INSIDER_FACTS.competitorPositioning[key] : undefined;
  const base = specific && specific.length ? specific : genericComparisons(tier, company, family);
  const extra: CompetitorComparison = {
    theirPain: 'Upside is increasingly priced in at larger or later-stage companies.',
    insiderEdge: `A ${INSIDER_FACTS.valuation} valuation, ${INSIDER_FACTS.arrGrowth}, and equity that still has room to grow.`,
  };
  return [...base, extra].slice(0, 3);
}

function buildTenureAngle(candidate: CandidateProfile): string {
  const company = candidate.currentCompany || 'your current company';
  const t = getTenureSummary(candidate);
  if (t.shortTenureRisk) {
    return `${t.currentLabel} at ${company} after a short previous stint is not a natural moving point, so lead with stability rather than upside: a defined scope, a long-term plan, and a team designed for people who want to stay three years or more. Be transparent that tenure will come up with the hiring manager.`;
  }
  if (t.currentMonths !== null && t.currentMonths < 18) {
    return `At ${t.currentLabel} at ${company}, focus on what has changed since they joined and whether the role still matches what they were promised. Position Insider One as a long-term step, not a quick jump.`;
  }
  if (t.currentMonths !== null && t.currentMonths <= 36) {
    return `At ${t.currentLabel} at ${company} they are fully ramped and proven. The next two to three years usually define the trajectory, and joining a scale-up now means owning more as it grows.`;
  }
  return `With ${t.currentLabel} at ${company} they have mastered the role. Staying longer often brings narrower scope and smaller upside; Insider One offers a fresh, larger canvas while their expertise is at its peak.`;
}

function buildObjections(candidate: CandidateProfile, family: RoleFamily): ObjectionHandler[] {
  const company = candidate.currentCompany || 'my current company';
  const t = getTenureSummary(candidate);
  const list: ObjectionHandler[] = [
    {
      objection: `Why would I leave an established company like ${company}?`,
      response: `Not to leave something good, but to own more of something growing faster. Insider One has ${INSIDER_FACTS.customers}, ${INSIDER_FACTS.arrGrowth} and ${INSIDER_FACTS.nrr}, with the scope of a scale-up.`,
    },
    {
      objection: 'How stable is Insider One?',
      response: `A ${INSIDER_FACTS.valuation} valuation, ${INSIDER_FACTS.funding}, ${INSIDER_FACTS.employees} in ${INSIDER_FACTS.offices}, and customers like ${INSIDER_FACTS.notableCustomers.slice(0, 3).join(', ')}.`,
    },
  ];
  const familySpecific: Record<RoleFamily, ObjectionHandler> = {
    sales: {
      objection: 'Is the quota realistic?',
      response: `${INSIDER_FACTS.quotaAttainment}, with SDR and Solutions Consultant support on every enterprise opportunity. The hiring manager can walk through the comp plan and accelerators.`,
    },
    'customer-success': {
      objection: 'Will I end up doing support instead of strategic CS?',
      response: 'Support, onboarding and technical account teams are separate, so CSMs focus on value realisation, EBRs and expansion.',
    },
    solutions: {
      objection: 'Will I just be running demos?',
      response: 'Solutions Consultants own the technical win: discovery, architecture, success criteria and POCs, paired with a small group of AEs.',
    },
    product: {
      objection: 'Will I have real ownership or just execute a roadmap?',
      response: 'PMs own a product area end to end, from discovery with enterprise customers to metrics after launch, with weekly releases.',
    },
    engineering: {
      objection: 'Is the engineering culture modern?',
      response: 'Squads own services end to end, deploy to production multiple times a day, and work on real multi-tenant scale problems.',
    },
    general: {
      objection: 'What does growth look like here?',
      response: INSIDER_FACTS.growthPaths.general,
    },
  };
  list.push(familySpecific[family]);
  if (t.shortTenureRisk) {
    list.push({
      objection: 'Will my recent short tenures count against me?',
      response: 'They will come up, so be open about the context. What matters is showing what you need to stay long term, and we will be transparent about whether this role offers it.',
    });
  }
  return list;
}

export function getFallbackPitch(
  candidate: CandidateProfile,
  jd: InsiderJobDescription | null,
  angle: PitchAngle,
): PersonalizedPitch {
  const family = detectRoleFamily(candidate, jd);
  const name = firstName(candidate);
  const company = candidate.currentCompany || 'your current company';
  const role = jd?.title || DEFAULT_ROLE_TITLES[family];
  const hook = ROLE_HOOKS[family];
  const F = INSIDER_FACTS;
  const t = getTenureSummary(candidate);
  const { tier } = classifyCompetitor(company);
  const knowsSpace =
    tier === 'direct'
      ? `You know this market from the inside at ${company}, so you already know what buyers ask for.`
      : tier === 'adjacent'
        ? `Coming from ${company}, you already know the customer-engagement space from a neighbouring angle.`
        : `What you have built at ${company} transfers directly.`;

  const pitches: Record<PitchAngle, string> = {
    growth: `${name}, here is the short version. Insider One is valued at ${F.valuation}, with ${F.arrGrowth} and ${F.customers} across ${F.countries}. ${knowsSpace} In the ${role} role you would get ${hook.territory}, joining at a stage where the company is still scaling fast, so your scope grows with it.`,
    product: `${name}, the reason people move to us is the platform. Insider One brings ${F.platformSummary} into one AI-native product. ${knowsSpace} For ${withArticle(role)}, that means ${hook.product}. That shows up in the numbers: ${hook.edgeLine}.`,
    territory: `${name}, let me be concrete about scope. As ${role} you would own ${hook.territory}. ${knowsSpace} You would be backed by ${F.customers}, ${F.nrr}, and ${F.timeToValue}, so what you build lands quickly.`,
    career: `${name}, this is about the next step in your career. ${knowsSpace} As ${role} the path is clear: ${F.growthPaths[family]} We are ${F.employees} with ${F.arrGrowth}, so promotions follow scope, and scope keeps opening up.`,
  };

  const inMailBody = [
    `Hi ${name},`,
    '',
    `Your work at ${company} caught my attention${t.currentMonths !== null ? `, especially what you have built over the last ${t.currentLabel}` : ''}.`,
    '',
    `I recruit for Insider One, the AI-native customer engagement platform used by ${F.customers} including ${F.notableCustomers.slice(0, 3).join(', ')}. We are hiring ${withArticle(role)}, and the scope stood out for your background: ${hook.territory}.`,
    '',
    `We have ${F.arrGrowth} and ${F.nrr}, and our culture is built on being Hungry, Passionate, Self-Driven and Team-First.`,
    '',
    'Would you be open to a 20-minute call this week to compare notes?',
    '',
    'Best regards,',
    'Talent Acquisition, Insider One',
  ].join('\n');

  return {
    elevatorPitch: pitches[angle],
    tenureAngle: buildTenureAngle(candidate),
    competitorComparisons: getCompetitorComparisons(candidate, family),
    roleMetrics: F.roleMetrics[family],
    growthPath: F.growthPaths[family],
    inMailDraft: {
      subject: `${name}, ${withArticle(role)} opportunity at Insider One`,
      body: inMailBody,
    },
    objections: buildObjections(candidate, family),
  };
}

/* ------------------------------------------------------------------ */
/* Answer analysis (shared by follow-ups + evaluation)                 */
/* ------------------------------------------------------------------ */

const METRIC_RE = /([$€£]\s?\d[\d,.]*\s?(?:k|m|mn|million|bn|b)?|\d[\d,.]*\s?(?:%|percent|k\b|m\b|ms\b|x\b|million|accounts|deals|customers|merchants|engineers|events)|\d+\s?(?:days|weeks|months|years)|\d+\s+(?:out\s+)?of\s+(?:the\s+|those\s+)?\d+|\d+\+?\s?(?:stakeholders|interviews|POCs|opportunities|people|logos|brands|services|reps))/gi;
const OUTCOME_RE = /\b(increase[ds]?|grew|grow|reduc(?:ed|e)|cut|saved?|closed|won|renew(?:ed|al)|expan(?:ded|sion)|launched|shipped|deliver(?:ed)?|recovered|improved|attain(?:ment|ed)|exceed(?:ed)?|hit|achiev(?:ed|e)|President's Club)\b/gi;
const SITUATION_RE = /\b(when|at the time|last (?:year|quarter)|in (?:fy|q)\d|our (?:client|customer)|a (?:client|customer|retailer|bank)|the (?:client|customer|account)|during|we had|there was)\b/i;
const TASK_RE = /\b(quota|goal|target|responsib|owned|my role|i was (?:asked|hired|responsible)|needed to|had to|tasked|objective|success criteria)\b/i;
const I_ACTION_RE = /\bI(?:'ve| have)?\s+(led|built|ran|wrote|designed|redesigned|owned|sourced|closed|negotiated|created|launched|drove|managed|architected|personally|introduced|rebuilt|set up|brought|presented|hired|defined|added)\b/gi;
const VAGUE_RE = /\b(really|super|amazing|great team|team effort|aligned|lean(?:ed)? in|basically|a lot of|stuff|things|happy)\b/gi;

export interface AnswerSignals {
  words: number;
  metrics: string[];
  outcomes: number;
  iCount: number;
  weCount: number;
  iActions: number;
  vague: number;
  hasSituation: boolean;
  hasTask: boolean;
  mentionsStability: boolean;
}

export function analyzeAnswer(answer: string): AnswerSignals {
  const text = answer || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return {
    words,
    metrics: Array.from(new Set((text.match(METRIC_RE) || []).map((m) => m.trim()))),
    outcomes: (text.match(OUTCOME_RE) || []).length,
    iCount: (text.match(/\b(I|I'm|I've|I'd|my|me)\b/g) || []).length,
    weCount: (text.match(/\b(we|we're|we've|our|us|the team)\b/gi) || []).length,
    iActions: (text.match(I_ACTION_RE) || []).length,
    vague: (text.match(VAGUE_RE) || []).length,
    hasSituation: SITUATION_RE.test(text),
    hasTask: TASK_RE.test(text),
    mentionsStability: /\b(stab(?:le|ility)|restructur|reorg|leadership change|territory|patch|moved to|commit)\b/i.test(text),
  };
}

/* ------------------------------------------------------------------ */
/* Follow-ups                                                          */
/* ------------------------------------------------------------------ */

type FollowUpBank = Partial<Record<ProbeStyle, LiveFollowUp[]>>;

const ROLE_FOLLOW_UPS: Record<RoleFamily, FollowUpBank> = {
  sales: {
    'dig-deeper': [
      { prompt: 'Pick your largest deal from last year. Who was the economic buyer, and what was the compelling event that made them sign that quarter?', intent: 'Tests real MEDDPICC depth beyond the vocabulary', target: 'depth', listenFor: 'A named role (CMO, CDO) and a dated business trigger' },
      { prompt: 'How many stakeholders were involved, and which one almost killed the deal?', intent: 'Checks multi-threading and deal control', target: 'depth', listenFor: 'Specific people, not "procurement" in general' },
    ],
    quantify: [
      { prompt: 'What was your quota, your attainment, and your average ACV over the last two years?', intent: 'Gets the core sales numbers on record', target: 'metrics', listenFor: 'Exact figures for both years, not only the best one' },
      { prompt: 'What is your typical sales cycle on a new logo, and what share of your pipeline is self-sourced?', intent: 'Measures pipeline independence and deal velocity', target: 'metrics', listenFor: 'A self-sourced percentage they can explain' },
    ],
    challenge: [
      { prompt: 'Tell me about a quarter you missed. What happened, and what did you change afterwards?', intent: 'Tests honesty and coachability', target: 'trade-off', listenFor: 'Takes responsibility instead of blaming territory' },
      { prompt: 'If I called your manager, what would they say is the one thing you still need to improve?', intent: 'Surfaces self-awareness and reference risk', target: 'red-flag', listenFor: 'A real development area, not a disguised strength' },
    ],
  },
  'customer-success': {
    'dig-deeper': [
      { prompt: 'Walk me through the last EBR you ran: who attended, what did you present, and what decision came out of it?', intent: 'Tests executive engagement depth', target: 'depth', listenFor: 'C-level attendees and a concrete outcome' },
      { prompt: 'How do you decide which accounts in your book get your time each week?', intent: 'Checks portfolio prioritisation', target: 'depth', listenFor: 'Health scores, ARR at risk, expansion potential' },
    ],
    quantify: [
      { prompt: 'What were your NRR and gross retention last year, and how big is your book in ARR and number of accounts?', intent: 'Gets portfolio metrics on record', target: 'metrics', listenFor: 'Both NRR and GRR, with a book size' },
      { prompt: 'How much expansion did you source yourself versus what the AE brought in?', intent: 'Separates CS-led growth from sales-led growth', target: 'metrics', listenFor: 'A specific expansion amount they originated' },
    ],
    challenge: [
      { prompt: 'Tell me about an account you lost. Looking back, when should you have seen it coming?', intent: 'Tests churn ownership and early-warning skills', target: 'trade-off', listenFor: 'Concrete warning signs they missed' },
      { prompt: 'When a customer asks for something the product cannot do, how do you say no without losing the relationship?', intent: 'Checks escalation and expectation management', target: 'trade-off', listenFor: 'A real example with the outcome' },
    ],
  },
  solutions: {
    'dig-deeper': [
      { prompt: 'For your last competitive POC, what were the written success criteria, and who signed them off?', intent: 'Tests POC discipline', target: 'depth', listenFor: 'Criteria agreed before the POC started' },
      { prompt: 'Draw me the architecture you proposed in words: data sources, identity, and where activation happened.', intent: 'Checks real architectural depth', target: 'depth', listenFor: 'Specific systems and data flows, not buzzwords' },
    ],
    quantify: [
      { prompt: 'How do you define a technical win, and what was your technical win rate and POC count last year?', intent: 'Makes the win rate verifiable', target: 'metrics', listenFor: 'A clear denominator' },
      { prompt: 'How many AEs do you support, and what is the average deal size you work on?', intent: 'Sizes their coverage and deal scope', target: 'metrics', listenFor: 'A realistic AE ratio and ACV' },
    ],
    challenge: [
      { prompt: 'Tell me about a POC you lost on technical grounds. What would you do differently?', intent: 'Tests honesty and learning', target: 'trade-off', listenFor: 'A concrete root cause they own' },
      { prompt: 'How do you push back when an AE wants a demo but you think discovery is not done?', intent: 'Checks partnership under tension', target: 'trade-off', listenFor: 'A real disagreement and how it ended' },
    ],
  },
  product: {
    'dig-deeper': [
      { prompt: 'What was the riskiest assumption in that launch, and how did you test it before building?', intent: 'Tests discovery rigour', target: 'depth', listenFor: 'An experiment or prototype, not only interviews' },
      { prompt: 'Which feature did you decide not to build, and why?', intent: 'Checks prioritisation judgement', target: 'trade-off', listenFor: 'A clear trade-off with reasoning' },
    ],
    quantify: [
      { prompt: 'What was the success metric for that launch, what was the baseline, and where did it land after 90 days?', intent: 'Ties the story to outcomes', target: 'metrics', listenFor: 'Baseline, target and actual' },
      { prompt: 'How big was the team you worked with, and how long did it take from discovery to launch?', intent: 'Sizes scope and speed', target: 'metrics', listenFor: 'Team size and timeline' },
    ],
    challenge: [
      { prompt: 'Tell me about a launch that underperformed. What did the data say and what did you do next?', intent: 'Tests intellectual honesty', target: 'trade-off', listenFor: 'Owning the miss and the iteration' },
      { prompt: 'How would your engineering lead describe working with you on a tough deadline?', intent: 'Surfaces collaboration style', target: 'red-flag', listenFor: 'Specific behaviours, not adjectives' },
    ],
  },
  engineering: {
    'dig-deeper': [
      { prompt: 'Which part of that system did you design yourself, and what alternatives did you consider?', intent: 'Tests design ownership and depth', target: 'depth', listenFor: 'Alternatives with reasons for rejecting them' },
      { prompt: 'What broke first when traffic spiked, and how did you find out?', intent: 'Checks real production experience', target: 'depth', listenFor: 'Specific metrics, alerts or traces' },
    ],
    quantify: [
      { prompt: 'What were the throughput and latency numbers before and after your change?', intent: 'Makes impact measurable', target: 'metrics', listenFor: 'Before and after values' },
      { prompt: 'How many services or engineers were involved, and what share of the work was yours?', intent: 'Sizes scope and contribution', target: 'metrics', listenFor: 'A clear personal share' },
    ],
    challenge: [
      { prompt: 'What trade-off in that design are you least happy with today?', intent: 'Tests honesty about technical debt', target: 'trade-off', listenFor: 'A real downside, not "nothing"' },
      { prompt: 'If load grew ten times, what would you change first?', intent: 'Checks scale thinking', target: 'trade-off', listenFor: 'A concrete bottleneck and plan' },
    ],
  },
  general: {},
};

const GENERIC_FOLLOW_UPS: Record<ProbeStyle, LiveFollowUp[]> = {
  'dig-deeper': [
    { prompt: 'Can you take me through that step by step: what was the situation, and what exactly did you do first?', intent: 'Moves from summary to specifics', target: 'depth', listenFor: 'A concrete sequence of actions' },
    { prompt: 'What was the hardest part of that, and how did you get past it?', intent: 'Tests depth of involvement', target: 'depth', listenFor: 'A specific obstacle only an insider would know' },
  ],
  quantify: [
    { prompt: 'What changed, measurably, because of your work? Give me a before and after.', intent: 'Turns the story into numbers', target: 'metrics', listenFor: 'A baseline and a result' },
    { prompt: 'Over what timeframe did that happen?', intent: 'Adds time context to the impact', target: 'metrics', listenFor: 'Specific months or quarters' },
  ],
  challenge: [
    { prompt: 'What would you do differently if you did it again?', intent: 'Tests reflection and honesty', target: 'trade-off', listenFor: 'A genuine lesson' },
    { prompt: 'Who disagreed with your approach, and how did you handle it?', intent: 'Surfaces conflict handling', target: 'trade-off', listenFor: 'A named stakeholder and outcome' },
  ],
  ownership: [
    { prompt: 'Which decisions in that story were yours, and which were made by your manager or team?', intent: 'Separates personal ownership from team credit', target: 'ownership', listenFor: '"I decided" versus "we were told"' },
    { prompt: 'If you had been out for a month, what would not have happened?', intent: 'Tests how essential they were', target: 'ownership', listenFor: 'A specific deliverable that depended on them' },
    { prompt: 'Who else would I need to talk to for the full picture, and what would they say your role was?', intent: 'Invites a reference-style cross-check', target: 'ownership', listenFor: 'Consistency with the original claim' },
  ],
  motivation: [
    { prompt: 'What is the single most important thing your next role needs to give you?', intent: 'Finds the real driver behind the move', target: 'motivation', listenFor: 'One clear priority' },
    { prompt: 'What would make you stay at your current company if they offered it tomorrow?', intent: 'Tests how real the intent to move is', target: 'motivation', listenFor: 'Whether a counter-offer would work' },
    { prompt: 'Which of our values (Hungry, Passionate, Self-Driven, Team-First) fits you best? Give me an example.', intent: 'Checks culture fit with evidence', target: 'motivation', listenFor: 'A real example, not a slogan' },
  ],
};

function truncate(text: string, max = 60) {
  const t = text.trim();
  return t.length > max ? `${t.slice(0, max - 1).trim()}…` : t;
}

/** Context-aware lead probe that quotes the candidate's own words. */
function leadFollowUp(answer: string, style: ProbeStyle, s: AnswerSignals): LiveFollowUp | null {
  if (s.words > 0 && s.words < 30) {
    return { prompt: 'That was quite brief. Could you walk me through it with a specific example: the situation, your part, and the result?', intent: 'Short answer: needs a concrete story', target: 'depth', listenFor: 'A specific situation with a result' };
  }
  if (style === 'ownership' || (s.weCount >= 3 && s.weCount > s.iCount * 2)) {
    return { prompt: `You said "we" ${s.weCount} times there. What part of that was specifically yours?`, intent: 'Answer leans on team language; isolate personal contribution', target: 'ownership', listenFor: 'Concrete first-person actions' };
  }
  if (style === 'motivation' && s.mentionsStability) {
    return { prompt: 'You mentioned changes in your territory or leadership. What specifically would need to be true for you to stay three years or more?', intent: 'Tests whether the stability need matches what the role offers', target: 'red-flag', listenFor: 'Realistic expectations about scope and change' };
  }
  if (s.metrics.length && (style === 'quantify' || style === 'challenge' || style === 'dig-deeper')) {
    const m = s.metrics[0];
    return style === 'challenge'
      ? { prompt: `You mentioned ${m}. How would your manager describe how that was achieved, and what helped you that was outside your control?`, intent: 'Stress-tests the headline number', target: 'red-flag', listenFor: 'Acknowledges tailwinds honestly' }
      : { prompt: `You mentioned ${m}. How was that measured, and what was the baseline before you got involved?`, intent: 'Verifies the number and its context', target: 'metrics', listenFor: 'A clear baseline and measurement method' };
  }
  if (!s.metrics.length && (style === 'quantify' || s.vague >= 2)) {
    return { prompt: `"${truncate(answer.split(/[.!?]/)[0] || answer)}". What was the measurable result of that?`, intent: 'Answer has no numbers; ask for evidence', target: 'metrics', listenFor: 'Any concrete figure or outcome' };
  }
  return null;
}

export function getFallbackFollowUps(roleFamily: RoleFamily, answer: string, probeStyle: ProbeStyle): LiveFollowUp[] {
  const s = analyzeAnswer(answer);
  const out: LiveFollowUp[] = [];
  const lead = leadFollowUp(answer, probeStyle, s);
  if (lead) out.push(lead);
  const roleBank = ROLE_FOLLOW_UPS[roleFamily]?.[probeStyle] ?? [];
  const generic = GENERIC_FOLLOW_UPS[probeStyle];
  for (const f of [...roleBank, ...generic]) {
    if (out.length >= 3) break;
    if (!out.some((o) => o.prompt === f.prompt)) out.push(f);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Evaluation                                                          */
/* ------------------------------------------------------------------ */

function star(rating: StarComponent['rating'], comment: string): StarComponent {
  return { rating, comment };
}

export function getFallbackEvaluation(answer: string): AnswerEvaluation {
  const s = analyzeAnswer(answer);

  const situation =
    s.hasSituation && s.words > 40
      ? star('strong', 'Context is clear.')
      : s.words > 25
        ? star('partial', 'Some context, but the setting could be more specific.')
        : star('missing', 'No clear situation described.');
  const task = s.hasTask
    ? star('strong', 'Goal or responsibility is stated.')
    : s.iCount > 0
      ? star('partial', 'Personal role is implied but the goal is not explicit.')
      : star('missing', 'No goal or personal responsibility stated.');
  const action =
    s.iActions >= 2
      ? star('strong', `Specific first-person actions (${s.iActions}).`)
      : s.iActions === 1 || s.iCount > s.weCount
        ? star('partial', 'Some personal actions, but few specifics.')
        : star('missing', s.weCount ? 'Mostly "we": personal actions unclear.' : 'No concrete actions described.');
  const result =
    s.metrics.length && s.outcomes
      ? star('strong', `Measurable outcome (${s.metrics.slice(0, 2).join(', ')}).`)
      : s.metrics.length || s.outcomes
        ? star('partial', s.metrics.length ? 'Numbers given, but the outcome is not tied to them.' : 'Outcome mentioned without numbers.')
        : star('missing', 'No result or impact stated.');

  const parts = [situation, task, action, result];
  const points = parts.reduce((acc, p) => acc + (p.rating === 'strong' ? 2 : p.rating === 'partial' ? 1 : 0), 0);
  let score = 1 + points / 2;
  if (s.words < 25) score -= 1;
  if (s.vague >= 3 && !s.metrics.length) score -= 0.5;
  score = Math.max(1, Math.min(5, Math.round(score)));

  const strengths: string[] = [];
  if (s.metrics.length) strengths.push(`Backs claims with numbers: ${s.metrics.slice(0, 3).join(', ')}.`);
  if (s.iActions >= 2) strengths.push('Clear personal ownership of actions.');
  if (s.hasTask) strengths.push('States the goal or responsibility clearly.');
  if (/\b(lost|missed|mistake|hindsight|learned|differently|honest)\b/i.test(answer)) strengths.push('Shows self-awareness and reflection.');
  if (!strengths.length) strengths.push('Answer is relevant to the question.');

  const gaps: string[] = [];
  if (!s.metrics.length) gaps.push('No measurable result; ask for numbers.');
  if (s.weCount > s.iCount * 2 && s.weCount >= 3) gaps.push('Leans on "we"; personal contribution is unclear.');
  if (s.vague >= 2) gaps.push('Generic phrasing that could apply to anyone.');
  if (!s.hasSituation) gaps.push('Missing a specific situation or example.');
  if (s.mentionsStability) gaps.push('Mentions instability or territory changes; validate tenure expectations.');
  if (!gaps.length) gaps.push('Check consistency with references later in the process.');

  const weakest = (['result', 'action', 'task', 'situation'] as const).find(
    (k) => ({ situation, task, action, result })[k].rating === 'missing',
  ) ?? (['result', 'action', 'task', 'situation'] as const).find((k) => ({ situation, task, action, result })[k].rating === 'partial');
  const nextByGap: Record<string, string> = {
    result: 'What was the measurable outcome, and how did you track it?',
    action: 'What did you personally do, step by step?',
    task: 'What exactly were you responsible for, and how was success defined?',
    situation: 'Can you give me one specific example, with when and where it happened?',
  };

  const tone = score >= 4 ? 'Strong, specific answer' : score === 3 ? 'Solid but incomplete answer' : 'Weak or generic answer';
  const summary = `${tone}. ${
    s.metrics.length ? 'Includes concrete figures' : 'Lacks concrete figures'
  }${s.iActions >= 2 ? ' and clear personal actions.' : s.weCount > s.iCount ? ', with ownership blurred by team language.' : '.'}`;

  return {
    score,
    summary,
    star: { situation, task, action, result },
    strengths: strengths.slice(0, 3),
    gaps: gaps.slice(0, 3),
    suggestedFollowUp: weakest ? nextByGap[weakest] : 'What would you do differently if you did it again?',
  };
}

/* ------------------------------------------------------------------ */
/* Scorecard                                                           */
/* ------------------------------------------------------------------ */

export function recommendationFromScore(avg: number | null): ScorecardRecommendation {
  if (avg === null) return 'Not rated';
  if (avg >= 4.3) return 'Strong Yes';
  if (avg >= 3.4) return 'Yes';
  if (avg >= 2.5) return 'Lean No';
  return 'No';
}

export function averageRating(questions: LiveQuestionState[]): number | null {
  const scores = questions
    .map((q) => q.rating ?? q.evaluation?.score)
    .filter((n): n is number => typeof n === 'number' && n > 0);
  if (!scores.length) return null;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}

export function buildScorecardMarkdown(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  questions: LiveQuestionState[];
  overallNotes: string;
  recommendation: ScorecardRecommendation;
  highlights: string[];
  concerns: string[];
  summary?: string;
}): string {
  const { candidate, jd, questions, overallNotes, recommendation, highlights, concerns, summary } = params;
  const covered = questions.filter((q) => q.asked || q.rating || q.answer);
  const avg = averageRating(questions);
  const lines: string[] = [
    `# Recruiter Screen Scorecard: ${candidate.name}`,
    '',
    `**Role:** ${jd?.title || 'Not specified'}${jd?.location ? ` (${jd.location})` : ''}`,
    `**Current:** ${candidate.currentRole} at ${candidate.currentCompany}`,
    `**Date:** ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    `**Recommendation:** ${recommendation}${avg !== null ? ` (average rating ${avg}/5)` : ''}`,
    '',
  ];
  if (summary) lines.push('## Summary', summary, '');
  lines.push('## Highlights', ...(highlights.length ? highlights.map((h) => `- ${h}`) : ['- None recorded']), '');
  lines.push('## Concerns', ...(concerns.length ? concerns.map((c) => `- ${c}`) : ['- None recorded']), '');
  lines.push(`## Questions covered (${covered.length}/${questions.length})`);
  covered.forEach((q, i) => {
    lines.push(`${i + 1}. **${q.text}**`);
    lines.push(`   - Rating: ${q.rating ? `${q.rating}/5` : 'Not rated'}${q.evaluation ? ` | STAR score: ${q.evaluation.score}/5` : ''}`);
    if (q.notes?.trim()) lines.push(`   - Notes: ${q.notes.trim()}`);
    if (q.answer?.trim()) lines.push(`   - Answer summary: ${truncate(q.answer, 220)}`);
  });
  if (!covered.length) lines.push('- No questions marked as asked.');
  lines.push('');
  if (overallNotes.trim()) lines.push('## Recruiter notes', overallNotes.trim(), '');
  return lines.join('\n');
}

export function getFallbackScorecard(
  candidate: CandidateProfile,
  jd: InsiderJobDescription | null,
  questions: LiveQuestionState[],
  overallNotes: string,
): ScorecardData {
  const avg = averageRating(questions);
  const recommendation = recommendationFromScore(avg);
  const tenure = getTenureSummary(candidate);

  const highlights: string[] = [];
  questions
    .filter((q) => (q.rating ?? 0) >= 4)
    .slice(0, 3)
    .forEach((q) => highlights.push(`Strong answer (${q.rating}/5): ${truncate(q.text, 90)}`));
  questions.forEach((q) => {
    const m = q.answer ? analyzeAnswer(q.answer).metrics : [];
    if (m.length && highlights.length < 5) highlights.push(`Gave concrete evidence: ${m.slice(0, 3).join(', ')}.`);
  });
  if (!highlights.length) highlights.push(`Relevant background: ${candidate.currentRole} at ${candidate.currentCompany}.`);

  const concerns: string[] = [];
  questions
    .filter((q) => q.rating !== undefined && q.rating <= 2)
    .slice(0, 3)
    .forEach((q) => concerns.push(`Weak answer (${q.rating}/5): ${truncate(q.text, 90)}`));
  const missedMustAsk = questions.filter((q) => q.source === 'must-ask' && !q.asked);
  if (missedMustAsk.length) concerns.push(`${missedMustAsk.length} must-ask question${missedMustAsk.length > 1 ? 's' : ''} not covered; follow up before the hiring manager stage.`);
  if (tenure.shortTenureRisk) {
    concerns.push(`Short tenure pattern: ${tenure.currentLabel} in the current role after ${tenure.previousMonths !== null ? formatMonths(tenure.previousMonths) : 'a short stint'} previously. Validate reasons and long-term commitment.`);
  }
  if (avg === null) concerns.push('No ratings captured; recommendation is provisional.');

  const summary = `${candidate.name} (${candidate.currentRole}, ${candidate.currentCompany}) completed a recruiter screen${jd ? ` for ${jd.title}` : ''}. ${
    avg !== null ? `Average rating across covered questions was ${avg}/5.` : 'No question ratings were recorded.'
  }`;

  return {
    recommendation,
    highlights: highlights.slice(0, 5),
    concerns: concerns.slice(0, 5),
    summaryMarkdown: buildScorecardMarkdown({ candidate, jd, questions, overallNotes, recommendation, highlights, concerns, summary }),
  };
}
