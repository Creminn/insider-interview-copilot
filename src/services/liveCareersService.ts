import { InsiderJobDescription } from '../types';
import { INSIDER_CAREERS_CATALOG } from '../data/insiderCareers';

export interface LeverPostingCategory {
  commitment?: string;
  department?: string;
  location?: string;
  team?: string;
  allLocations?: string[];
}

export interface LeverPostingList {
  text: string;
  content: string;
}

export interface LeverPosting {
  id: string;
  text: string;
  createdAt: number;
  descriptionPlain?: string;
  description?: string;
  additionalPlain?: string;
  additional?: string;
  hostedUrl: string;
  applyUrl: string;
  workplaceType?: string;
  categories: LeverPostingCategory;
  lists?: LeverPostingList[];
}

// In-memory cache for live jobs
let cachedLiveJobs: InsiderJobDescription[] | null = null;
let lastFetchTime: number = 0;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function cleanHtml(raw: string = ''): string {
  return raw
    .replace(/<br\s*[\/]?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractListItems(htmlContent: string = ''): string[] {
  if (!htmlContent) return [];
  return htmlContent
    .split(/<\/li>/i)
    .map(chunk => cleanHtml(chunk))
    .filter(item => item.length > 5);
}

function inferSeniority(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('vp') || t.includes('vice president')) return 'VP / Executive';
  if (t.includes('director') || t.includes('head of')) return 'Director / Head';
  if (t.includes('lead') || t.includes('principal') || t.includes('staff')) return 'Lead / Principal';
  if (t.includes('senior') || t.includes('sr.') || t.includes('sr ')) return 'Senior';
  if (t.includes('manager') || t.includes('lead')) return 'Manager';
  if (t.includes('associate') || t.includes('specialist') || t.includes('representative')) return 'Mid-Level Specialist';
  if (t.includes('junior') || t.includes('intern')) return 'Junior / Entry';
  return 'Professional / IC';
}

function deriveCompetencies(title: string, department: string): string[] {
  const t = title.toLowerCase();
  const d = department.toLowerCase();
  const comps = new Set<string>();

  comps.add('High Ownership & Resilience');
  comps.add('Proactive Collaboration');

  if (d.includes('sales') || t.includes('account') || t.includes('business dev')) {
    comps.add('Consultative Value Selling');
    comps.add('Enterprise Pipeline & Forecasting');
    comps.add('Negotiation & Closing');
    comps.add('Market Penetration');
  } else if (d.includes('customer success') || t.includes('csm') || t.includes('account manager')) {
    comps.add('Net Revenue Retention (NRR)');
    comps.add('Executive QBR & Business Value');
    comps.add('Risk Identification & Churn Prevention');
    comps.add('Customer Adoption & Health');
  } else if (d.includes('product') || t.includes('product manager')) {
    comps.add('Product Discovery & Roadmapping');
    comps.add('Generative & Agentic AI Application');
    comps.add('User-Centric Spec Design');
    comps.add('Cross-Functional Engineering Alignment');
  } else if (d.includes('software') || d.includes('engineering') || t.includes('developer') || t.includes('engineer')) {
    comps.add('High-Throughput System Architecture');
    comps.add('Clean Code & Scalable Design');
    comps.add('API & Microservices Architecture');
    comps.add('Performance Optimization');
  } else if (d.includes('marketing') || t.includes('marketing') || t.includes('content')) {
    comps.add('Growth Experimentation & ROI');
    comps.add('Omnichannel Demand Generation');
    comps.add('Brand Narrative & Content Operations');
  } else {
    comps.add('Strategic Execution');
    comps.add('Continuous Improvement');
    comps.add('Cross-Border Operations');
  }

  return Array.from(comps);
}

function deriveDomainKnowledge(title: string, department: string): string[] {
  const t = title.toLowerCase();
  const d = department.toLowerCase();
  const tags: string[] = ['Insider One Platform Ecosystem', 'Customer Experience & Personalization'];

  if (t.includes('ai') || d.includes('product') || d.includes('software')) {
    tags.push('Sirius AI & Large Language Models', 'Predictive Intelligence');
  }
  if (d.includes('sales') || d.includes('customer success')) {
    tags.push('Customer Data Platform (CDP)', 'B2B SaaS Business Model', 'Multi-Channel Journey Orchestration');
  }
  if (d.includes('software') || t.includes('developer') || t.includes('engineer')) {
    tags.push('Cloud Architecture', 'Distributed Systems', 'Relational & NoSQL Datastores');
  }
  return tags;
}

export function transformLeverPostingToJd(p: LeverPosting): InsiderJobDescription {
  const department = p.categories?.team || p.categories?.department || 'General';
  const locationName = p.categories?.location || 'Global';
  const workplace = p.workplaceType ? ` (${p.workplaceType.charAt(0).toUpperCase() + p.workplaceType.slice(1)})` : '';
  const fullLocation = `${locationName}${workplace}`;
  const commitment = p.categories?.commitment || 'Full-Time';

  // Find lists for responsibilities and qualifications
  const lists = p.lists || [];
  const doList = lists.find(l => /what you will do|responsibilities|day in the life|what to expect/i.test(l.text));
  const needList = lists.find(l => /what you will need|requirements|qualifications|what we look for/i.test(l.text));
  const offerList = lists.find(l => /what we offer|benefits|perks/i.test(l.text));

  const responsibilities = doList 
    ? extractListItems(doList.content) 
    : [
        `Lead and execute core ${p.text} initiatives within the ${department} team.`,
        'Drive measurable business impact and cross-border collaboration across Insider One global offices.',
        'Act with high ownership to elevate customer experience and team benchmarks.'
      ];

  const requiredQualifications = needList 
    ? extractListItems(needList.content) 
    : [
        `Demonstrated professional track record in ${p.text} or related domain.`,
        'Proven ability to work in high-growth, fast-paced global tech environment.',
        'Strong problem-solving and communication capabilities.'
      ];

  const preferredQualifications = offerList 
    ? extractListItems(offerList.content).slice(0, 4)
    : [
        'Prior experience in B2B SaaS, MarTech, or enterprise technology.',
        'Fluency in global team communication and cross-cultural operations.'
      ];

  const overview = cleanHtml(p.descriptionPlain || p.description || p.additionalPlain || '') ||
    `Insider One is seeking an ambitious ${p.text} to join our ${department} team in ${fullLocation}. This role is pivotal in driving our global expansion and delivering superior individualized cross-channel experiences.`;

  return {
    id: `lever-${p.id}`,
    title: p.text,
    department,
    location: fullLocation,
    employmentType: commitment,
    seniority: inferSeniority(p.text),
    overview,
    responsibilities,
    requiredQualifications,
    preferredQualifications,
    coreCompetencies: deriveCompetencies(p.text, department),
    successIndicators: [
      'Quarterly OKR & KPI attainment',
      'High-velocity milestone delivery',
      'Feedback from global stakeholders'
    ],
    domainKnowledge: deriveDomainKnowledge(p.text, department),
    url: p.hostedUrl,
    applyUrl: p.applyUrl,
    workplaceType: p.workplaceType,
    isLive: true,
    lastUpdated: p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  };
}

/**
 * Fetches live open jobs directly from Insider One's Lever ATS feed.
 * Falls back to curated INSIDER_CAREERS_CATALOG if offline.
 */
export async function fetchLiveInsiderJobs(forceRefresh: boolean = false): Promise<{
  jobs: InsiderJobDescription[];
  isLive: boolean;
  totalCount: number;
  lastUpdated: string;
  source: 'lever-live' | 'local-catalog';
}> {
  const now = Date.now();
  if (!forceRefresh && cachedLiveJobs && (now - lastFetchTime < CACHE_TTL_MS)) {
    return {
      jobs: cachedLiveJobs,
      isLive: true,
      totalCount: cachedLiveJobs.length,
      lastUpdated: new Date(lastFetchTime).toLocaleTimeString(),
      source: 'lever-live'
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch('https://api.lever.co/v0/postings/insiderone?mode=json', {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'InsiderOne-Interview-Copilot/1.0'
      },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Lever API returned status ${response.status}`);
    }

    const postings: LeverPosting[] = await response.json();
    if (!Array.isArray(postings) || postings.length === 0) {
      throw new Error('No postings returned from Lever API');
    }

    const transformedJobs: InsiderJobDescription[] = postings.map(transformLeverPostingToJd);
    
    // Merge curated catalog jobs with Lever jobs (avoid duplicate IDs)
    const existingIds = new Set(transformedJobs.map(j => j.id));
    const mergedJobs: InsiderJobDescription[] = [...transformedJobs];
    for (const catJd of INSIDER_CAREERS_CATALOG) {
      if (!existingIds.has(catJd.id)) {
        mergedJobs.push(catJd);
      }
    }

    cachedLiveJobs = mergedJobs;
    lastFetchTime = now;

    return {
      jobs: mergedJobs,
      isLive: true,
      totalCount: mergedJobs.length,
      lastUpdated: new Date().toLocaleTimeString(),
      source: 'lever-live'
    };
  } catch (err) {
    console.warn('Could not fetch live jobs from Lever, falling back to local catalog:', err);
    return {
      jobs: cachedLiveJobs || INSIDER_CAREERS_CATALOG,
      isLive: Boolean(cachedLiveJobs),
      totalCount: (cachedLiveJobs || INSIDER_CAREERS_CATALOG).length,
      lastUpdated: lastFetchTime ? new Date(lastFetchTime).toLocaleTimeString() : 'Static Catalog',
      source: cachedLiveJobs ? 'lever-live' : 'local-catalog'
    };
  }
}

/**
 * Extracts normalized location tokens from candidate or job location strings.
 */
export function extractLocationKeywords(locStr: string = ''): string[] {
  const l = locStr.toLowerCase().trim();
  const keys: string[] = [];

  if (/london|uk|united kingdom|great britain|england/i.test(l)) {
    keys.push('london', 'united kingdom', 'uk', 'emea');
  }
  if (/new york|nyc|boston|san francisco|california|united states|usa|\bus\b/i.test(l)) {
    keys.push('united states', 'new york', 'boston', 'us', 'north america');
  }
  if (/istanbul|turkey|turkiye|ankara|izmir/i.test(l)) {
    keys.push('istanbul', 'turkey', 'turkiye', 'tr');
  }
  if (/paris|france/i.test(l)) {
    keys.push('paris', 'france', 'emea');
  }
  if (/berlin|munich|germany|deutschland/i.test(l)) {
    keys.push('berlin', 'germany', 'emea');
  }
  if (/madrid|barcelona|spain|espana/i.test(l)) {
    keys.push('madrid', 'spain', 'latam');
  }
  if (/sydney|melbourne|australia/i.test(l)) {
    keys.push('sydney', 'australia', 'apac');
  }
  if (/sao paulo|são paulo|brazil|brasil/i.test(l)) {
    keys.push('sao paulo', 'brazil', 'latam');
  }
  if (/bogota|bogotá|colombia/i.test(l)) {
    keys.push('bogota', 'colombia', 'latam');
  }
  if (/mexico/i.test(l)) {
    keys.push('mexico', 'latam');
  }
  if (/taipei|taiwan/i.test(l)) {
    keys.push('taipei', 'taiwan', 'apac');
  }
  if (/seoul|korea/i.test(l)) {
    keys.push('seoul', 'korea', 'apac');
  }
  if (/bengaluru|bangalore|india/i.test(l)) {
    keys.push('bengaluru', 'india', 'apac');
  }
  if (/amsterdam|netherlands|holland/i.test(l)) {
    keys.push('amsterdam', 'netherlands', 'emea');
  }
  if (/warsaw|poland/i.test(l)) {
    keys.push('warsaw', 'poland', 'emea');
  }
  if (/dubai|abu dhabi|uae|united arab emirates/i.test(l)) {
    keys.push('dubai', 'united arab emirates', 'uae', 'mena');
  }
  if (/riyadh|saudi/i.test(l)) {
    keys.push('riyadh', 'saudi arabia', 'mena');
  }

  const rawWords = l
    .split(/[^a-z0-9]+/)
    .filter(w => w.length > 2 && !['and', 'the', 'hybrid', 'remote', 'area', 'greater', 'base', 'united', 'new', 'states', 'arab', 'kingdom', 'city'].includes(w));
  keys.push(...rawWords);

  return Array.from(new Set(keys));
}

/** Whole-word match, so the key "us" does not match "Australia". */
function hasWord(text: string, key: string): boolean {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(text);
}

/**
 * Intelligent matcher that finds the best open job posting matching BOTH
 * the candidate's target role AND the candidate's geographical location.
 */
export function matchJobForCandidateLocationAndRole(
  roleQuery: string,
  candidateLocation: string,
  jobsList: InsiderJobDescription[]
): { matchedJd: InsiderJobDescription; matchReason: string } {
  if (!jobsList || jobsList.length === 0) {
    return { 
      matchedJd: INSIDER_CAREERS_CATALOG[0], 
      matchReason: 'Default catalog role' 
    };
  }

  const candidateLocKeys = extractLocationKeywords(candidateLocation);
  const cleanRole = (roleQuery || '').toLowerCase().trim();
  const roleTokens = cleanRole.split(/[^a-z0-9]+/).filter(t => t.length > 1);

  const isAE = /account executive|sales|commercial|account director|business dev/i.test(cleanRole);
  const isCSM = /customer success|csm|client success|account manager|onboarding/i.test(cleanRole);
  const isSolutions = /solution|pre-sales|presales|architect/i.test(cleanRole);
  const isProduct = /product|pm/i.test(cleanRole);
  const isSoftware = /software|developer|backend|frontend|data engineer|devops/i.test(cleanRole);
  const isSecurity = /security|infosec|cyber/i.test(cleanRole);
  const isMarketing = /marketing|growth|demand/i.test(cleanRole);

  const scored = jobsList.map(jd => {
    let score = 0;
    const matchNotes: string[] = [];
    const titleLower = jd.title.toLowerCase();
    const deptLower = (jd.department || '').toLowerCase();
    const locLower = (jd.location || '').toLowerCase();

    // 1. Role Domain Matching
    let domainMatched = false;
    if (isAE && (titleLower.includes('account executive') || titleLower.includes('account director') || deptLower.includes('sales'))) {
      score += 350;
      domainMatched = true;
      if (titleLower.includes('account executive')) score += 100;
    }
    if (isCSM && (titleLower.includes('customer success') || titleLower.includes('account manager') || deptLower.includes('customer success') || titleLower.includes('onboarding'))) {
      score += 350;
      domainMatched = true;
      if (titleLower.includes('customer success')) score += 100;
    }
    if (isSolutions && (titleLower.includes('solutions') || titleLower.includes('solution architect') || titleLower.includes('presales'))) {
      score += 350;
      domainMatched = true;
      if (titleLower.includes('solutions consultant') || titleLower.includes('solution architect')) score += 100;
    }
    if (isProduct && (titleLower.includes('product manager') || deptLower.includes('product'))) {
      score += 350;
      domainMatched = true;
      if (titleLower.includes('product manager')) score += 100;
    }
    if (isSoftware && !titleLower.includes('product manager') && !titleLower.includes('product owner') && (titleLower.includes('software') || titleLower.includes('developer') || titleLower.includes('engineer') || deptLower.includes('software') || deptLower.includes('engineering'))) {
      score += 350;
      domainMatched = true;
      if (titleLower.includes('software engineer') || titleLower.includes('software developer')) score += 120;
    }
    if (isSecurity && (titleLower.includes('security') || titleLower.includes('infosec'))) {
      score += 350;
      domainMatched = true;
    }
    if (isMarketing && (titleLower.includes('marketing') || titleLower.includes('growth') || deptLower.includes('marketing'))) {
      score += 350;
      domainMatched = true;
    }

    if (!domainMatched && roleTokens.length > 0) {
      score -= 300;
    }

    // Role text token hits
    roleTokens.forEach(token => {
      if (titleLower.includes(token)) score += 35;
      if (deptLower.includes(token)) score += 15;
    });

    // 2. Candidate Location Alignment
    let locationBonus = 0;
    let matchedCityOrCountry = '';

    for (const key of candidateLocKeys) {
      if (hasWord(locLower, key)) {
        if (['london', 'new york', 'istanbul', 'paris', 'berlin', 'boston', 'sydney', 'madrid', 'dubai'].includes(key)) {
          locationBonus = Math.max(locationBonus, 300);
          matchedCityOrCountry = key;
        } else if (['united kingdom', 'united states', 'turkey', 'turkiye', 'france', 'germany', 'australia'].includes(key)) {
          locationBonus = Math.max(locationBonus, 220);
          matchedCityOrCountry = key;
        } else {
          locationBonus = Math.max(locationBonus, 120);
          matchedCityOrCountry = key;
        }
      }
    }

    // Check title location suffix (e.g. "Account Executive - UK" or "Account Executive - United States")
    for (const key of candidateLocKeys) {
      if (hasWord(titleLower, key)) {
        locationBonus += 150;
        matchedCityOrCountry = matchedCityOrCountry || key;
      }
    }

    if (locationBonus > 0) {
      score += locationBonus;
      matchNotes.push(`Location matched: ${matchedCityOrCountry}`);
    } else if (locLower.includes('remote') || locLower.includes('global') || locLower.includes('emea')) {
      score += 40;
      matchNotes.push('Flexible / Remote');
    }

    // 3. Strict Penalty for Incompatible Foreign Locations
    const isCandidateInUS = candidateLocKeys.some(k => ['new york', 'boston', 'united states', 'us'].includes(k));
    const isCandidateInUK = candidateLocKeys.some(k => ['london', 'united kingdom', 'uk'].includes(k));
    const isCandidateInTR = candidateLocKeys.some(k => ['istanbul', 'turkey', 'turkiye'].includes(k));
    const isCandidateInFR = candidateLocKeys.some(k => ['paris', 'france'].includes(k));

    if (isCandidateInUS && !/united states|new york|boston|\bus\b|\busa\b|north america/i.test(locLower) && !locLower.includes('remote') && !locLower.includes('global')) {
      score -= 500;
    }
    if (isCandidateInUK && !/london|united kingdom|uk|britain|england/i.test(locLower) && !locLower.includes('remote') && !locLower.includes('emea') && !locLower.includes('global')) {
      score -= 500;
    }
    if (isCandidateInTR && !/istanbul|turkey|turkiye|ankara/i.test(locLower) && !locLower.includes('remote') && !locLower.includes('global')) {
      score -= 500;
    }
    if (isCandidateInFR && !/paris|france/i.test(locLower) && !locLower.includes('remote') && !locLower.includes('emea') && !locLower.includes('global')) {
      score -= 500;
    }

    return { jd, score, matchNotes };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  
  if (best && best.score > 0) {
    const reason = best.matchNotes.length > 0 
      ? `Matched role & ${best.matchNotes.join(', ')}`
      : `Best matching open posting`;
    return { matchedJd: best.jd, matchReason: reason };
  }

  return { 
    matchedJd: jobsList[0] || INSIDER_CAREERS_CATALOG[0], 
    matchReason: 'Default catalog match' 
  };
}

/**
 * Searches across a list of Insider job descriptions.
 */
export function searchJobsCatalog(query: string, jobsList: InsiderJobDescription[]): InsiderJobDescription[] {
  if (!query || !query.trim()) return jobsList;

  const cleanQuery = query.toLowerCase().trim();
  const queryTokens = cleanQuery.split(/[^a-z0-9]+/).filter(t => t.length > 1);

  if (queryTokens.length === 0) return jobsList;

  const scored = jobsList.map(jd => {
    let score = 0;
    const titleLower = jd.title.toLowerCase();
    const deptLower = jd.department.toLowerCase();
    const locLower = jd.location.toLowerCase();

    // Exact title match
    if (titleLower === cleanQuery) score += 200;
    else if (titleLower.includes(cleanQuery)) score += 100;

    // Department match
    if (deptLower.includes(cleanQuery)) score += 50;
    // Location match
    if (locLower.includes(cleanQuery)) score += 40;

    // Token matching
    queryTokens.forEach(token => {
      if (titleLower.includes(token)) score += 30;
      if (deptLower.includes(token)) score += 15;
      if (locLower.includes(token)) score += 10;
      if (jd.overview.toLowerCase().includes(token)) score += 5;
    });

    return { jd, score };
  });

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.jd);
}
