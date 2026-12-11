import { 
  CandidateProfile, 
  InsiderJobDescription, 
  InterviewBrief, 
  InterviewDuration, 
  InterviewStage,
  SourceCitation,
  CompanyContext,
  CompetitiveIntel
} from "../types";
import { INSIDER_ONE_KNOWLEDGE } from "../data/insiderKnowledge";

export function formatAndValidateBrief(
  data: any,
  candidate: CandidateProfile,
  jobDescription: InsiderJobDescription,
  stage: InterviewStage,
  duration: InterviewDuration
): InterviewBrief {
  return {
    candidateId: candidate.id,
    candidateName: candidate.name,
    targetRoleTitle: jobDescription.title,
    matchedJobDescription: jobDescription,
    isJdMatchedFromCareers: !jobDescription.id.startsWith("custom-"),
    interviewStage: stage,
    interviewDuration: duration,
    generatedAt: new Date().toISOString(),
    briefSummary: data.briefSummary || {
      snapshot: `${candidate.name} is currently ${candidate.currentRole} at ${candidate.currentCompany} with relevant domain experience for the ${jobDescription.title} position.`,
      keyStrengths: [candidate.headline],
      topConsiderations: ["Explore depth of recent responsibilities and motivations."]
    },
    mustAskQuestions: Array.isArray(data.mustAskQuestions) && data.mustAskQuestions.length > 0 
      ? data.mustAskQuestions 
      : generateDeterministicQuestions(candidate, jobDescription).mustAskQuestions,
    personalizedQuestions: Array.isArray(data.personalizedQuestions) ? data.personalizedQuestions : [],
    followUpQuestions: Array.isArray(data.followUpQuestions) ? data.followUpQuestions : [],
    competitiveIntelligence: Array.isArray(data.competitiveIntelligence) ? data.competitiveIntelligence : [],
    companyContexts: Array.isArray(data.companyContexts) ? data.companyContexts : [],
    areasToClarify: Array.isArray(data.areasToClarify) ? data.areasToClarify : [],
    roleFitEvidence: data.roleFitEvidence || { strongEvidence: [], needsValidation: [] },
    interviewFlow: Array.isArray(data.interviewFlow) && data.interviewFlow.length > 0 ? data.interviewFlow : getStandardHrInterviewFlow(duration),
    sourceCitations: Array.isArray(data.sourceCitations) ? data.sourceCitations : []
  };
}

/** Recruiter-screen agenda scaled to the chosen duration (15/30/45/60 min). */
export function getStandardHrInterviewFlow(duration: InterviewDuration = 30) {
  const phases = [
    { share: 0.1, phase: "Welcome & Context Setting", focus: "Build rapport, confirm location and interview structure", keyAction: `Introduce yourself, set a warm professional tone and outline the ${duration}-min agenda` },
    { share: 0.23, phase: "Career Trajectory & Motivation", focus: "Motivations for leaving current company, interest in Insider One", keyAction: "Probe why they are leaving their current employer and what specifically attracts them to Insider One" },
    { share: 0.4, phase: "Role-Specific Competencies & Ownership", focus: "Must-ask questions tailored to the target role", keyAction: "Validate verified scope, scale of responsibilities and specific business impact" },
    { share: 0.17, phase: "Practical HR Qualification", focus: "Notice period, compensation expectations, work mode (hybrid/office)", keyAction: "Check all non-negotiable parameters before progressing to the hiring manager" },
    { share: 0.1, phase: "Candidate Q&A & Next Steps", focus: "Candidate questions and interview process timeline", keyAction: "Answer candidate questions with energy and explain the next interview rounds" },
  ];
  let cursor = 0;
  return phases.map((p, i) => {
    const minutes = i === phases.length - 1 ? duration - cursor : Math.max(1, Math.round(duration * p.share));
    const step = {
      timeRange: `${cursor}–${cursor + minutes} min`,
      phase: p.phase,
      focus: p.focus,
      allocatedMinutes: minutes,
      keyAction: p.keyAction,
    };
    cursor += minutes;
    return step;
  });
}

interface RoleFlags {
  isEngineering: boolean;
  isSales: boolean;
  isCSM: boolean;
  isProduct: boolean;
  isSolutions: boolean;
  isSecurity: boolean;
  isMarketing: boolean;
  isHR: boolean;
}

function analyzeRole(title: string, department: string = ''): RoleFlags {
  const t = (title + ' ' + department).toLowerCase();
  return {
    isEngineering: t.includes("software") || t.includes("engineer") || t.includes("developer") || t.includes("backend") || t.includes("frontend") || t.includes("ai native") || t.includes("tech lead") || t.includes("architect"),
    isSales: t.includes("account executive") || t.includes("sales") || t.includes("account director") || t.includes("business dev") || t.includes("ae"),
    isCSM: t.includes("customer success") || t.includes("csm") || t.includes("account management") || t.includes("retention"),
    isProduct: t.includes("product manager") || t.includes("product owner") || t.includes("product design") || t.includes("head of product"),
    isSolutions: t.includes("solutions") || t.includes("pre-sales") || t.includes("solutions consultant"),
    isSecurity: t.includes("security") || t.includes("red team") || t.includes("infosec") || t.includes("cyber"),
    isMarketing: t.includes("marketing") || t.includes("demand gen") || t.includes("growth") || t.includes("content"),
    isHR: t.includes("recruiter") || t.includes("talent") || t.includes("people") || t.includes("human resources")
  };
}

export function generateDeterministicQuestions(candidate: CandidateProfile, jobDescription: InsiderJobDescription) {
  const flags = analyzeRole(jobDescription.title, jobDescription.department);
  const firstExp = candidate.experiences[0];
  const secondExp = candidate.experiences[1];
  const compName = firstExp?.company || candidate.currentCompany;
  const mustAskQuestions: any[] = [];
  const personalizedQuestions: any[] = [];

  if (flags.isEngineering) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, what scale of event throughput or QPS (queries per second) did your systems handle, and what architectural decisions did you make to maintain low latency and zero downtime?`,
      whyAsk: "Directly validates experience against Insider One's core event ingestion pipeline (billions of user events per month processed in real-time).",
      source: "Candidate LinkedIn + Target Role JD (System Scalability)",
      confidence: "High",
      roleRequirementTargeted: "Experience designing high-throughput, distributed event-driven systems"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `Walk me through a high-severity production issue or architectural bottleneck you personally owned at ${compName}. How did you isolate root cause and engineer a permanent resolution?`,
      whyAsk: "Assesses production maturity, debugging rigor, and genuine engineering ownership without relying on team momentum.",
      source: "Target Role JD (Ownership & Resilience)",
      confidence: "High",
      roleRequirementTargeted: "High ownership in production reliability and incident post-mortems"
    });

    personalizedQuestions.push({
      id: "pq-1",
      focusArea: "Technical Depth",
      question: `Looking at your stack at ${compName} (${firstExp?.skills?.slice(0, 3).join(', ') || 'Go, Kafka, Microservices'}), how do you decide when to introduce a new technology versus optimizing existing infrastructure?`,
      whyAsk: "Evaluates pragmatic engineering judgment vs resume-driven development.",
      source: "Candidate Experience Description",
      confidence: "High"
    });
    personalizedQuestions.push({
      id: "pq-2",
      focusArea: "Actual Ownership",
      question: `In your team at ${compName}, how did you share on-call rotations, code review SLA standards, and collaboration with product managers?`,
      whyAsk: "Confirms candidate operates comfortably in a high-accountability engineering squad.",
      source: "LinkedIn Work History",
      confidence: "High"
    });

  } else if (flags.isSales) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, what was your assigned annual net-new ARR quota in dollars, and what percentage of that did you achieve in your most recent full fiscal year?`,
      whyAsk: "Validates commercial scale against Insider One's $1.2M - $1.8M ARR quota expectation and confirms whether attainment was steady or driven by a one-off whale deal.",
      source: "Candidate LinkedIn (Experience)",
      confidence: "High",
      roleRequirementTargeted: "Direct quota-carrying SaaS software sales experience ($1.2M - $1.8M ARR quota)"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `In your typical enterprise sales cycle at ${compName}, what was your average contract value (ACV), and who served as your primary economic buyer versus technical champion?`,
      whyAsk: "Evaluates MEDDPICC qualification fluency and ability to engage C-level stakeholders (CMO, CIO, CDO).",
      source: "Candidate LinkedIn (Description & Skills)",
      confidence: "High",
      roleRequirementTargeted: "Demonstrated ability to navigate complex enterprise procurement and C-level buying committees"
    });

    personalizedQuestions.push({
      id: "pq-1",
      focusArea: "Deal / Portfolio Scale",
      question: `What was the single most complex competitive deal you personally closed at ${compName}, and what specific leverage won them over?`,
      whyAsk: "Evaluates competitive displacement and value engineering under procurement pressure.",
      source: "Candidate Experience",
      confidence: "High"
    });

  } else if (flags.isCSM) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, what was the total ARR size of your enterprise customer portfolio, and what were your specific Net Revenue Retention (NRR) and Gross Revenue Retention (GRR) metrics over the past 12 months?`,
      whyAsk: "Separates organic retention from commercial expansion and verifies portfolio scale against Insider One's enterprise expectations.",
      source: "Candidate LinkedIn (Experience Description)",
      confidence: "High",
      roleRequirementTargeted: "Track record of delivering 115%+ NRR across strategic enterprise accounts"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `When a strategic enterprise account was at risk due to stalled platform adoption or executive sponsor churn, what concrete framework did you use to turn account health green?`,
      whyAsk: "Assesses de-escalation, executive stakeholder management, and customer health turn-around capabilities.",
      source: "Target Role JD (Churn Mitigation)",
      confidence: "High",
      roleRequirementTargeted: "Proactively detect churn risks and protect Gross Revenue Retention (>95%)"
    });

  } else if (flags.isProduct) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, how did you conduct product discovery, and what is a specific instance where customer interviews caused you to fundamentally pivot or kill a planned feature?`,
      whyAsk: "Tests user-centric discovery rigor and willingness to prioritize business outcome over feature bloat.",
      source: "Candidate Experience (Product Management)",
      confidence: "High",
      roleRequirementTargeted: "Proven product discovery, user research, and data-informed roadmap prioritization"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `How have you integrated AI or automated workflows into product capabilities while mitigating user trust issues, latency, and model edge cases?`,
      whyAsk: "Validates intuition for Insider One's Sirius AI agentic customer engagement workflows.",
      source: "Target Role JD (AI Platform & Innovation)",
      confidence: "High",
      roleRequirementTargeted: "Experience designing human-in-the-loop AI interactions and workflow automation"
    });

  } else if (flags.isSolutions) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, what was your technical win rate across enterprise opportunities, and what was a scenario where a custom architectural POC directly secured the commercial win?`,
      whyAsk: "Evaluates technical pre-sales storytelling and ability to prove product value to cynical enterprise architects.",
      source: "Candidate LinkedIn Experience",
      confidence: "High",
      roleRequirementTargeted: "Technical win rate >75% and POC engineering excellence"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `When an enterprise prospect's InfoSec or Data Architecture team raised serious concerns regarding data privacy, latency, or API rate limits, how did you resolve them?`,
      whyAsk: "Validates technical credibility in CDP, data sovereignty (GDPR/SOC2), and enterprise integrations.",
      source: "Target Role JD (Architecture & Security)",
      confidence: "High",
      roleRequirementTargeted: "Hands-on knowledge of cloud architectures, REST APIs, and data security"
    });

  } else if (flags.isSecurity) {
    mustAskQuestions.push({
      id: "maq-1",
      question: `At ${compName}, what methodologies and tooling did you utilize for red team penetration testing, and how did you automate vulnerability detection across the CI/CD pipeline?`,
      whyAsk: "Validates offensive security depth, red team tooling, and DevSecOps automation.",
      source: "Candidate Experience + Target Role JD",
      confidence: "High",
      roleRequirementTargeted: "Hands-on penetration testing, threat modeling, and automated vulnerability management"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `How do you ensure security compliance and remediation without slowing down engineering deployment velocity?`,
      whyAsk: "Tests cultural pragmatism and collaboration with high-velocity product engineering teams.",
      source: "Target Role JD (Security Culture)",
      confidence: "High",
      roleRequirementTargeted: "Pragmatic threat prioritization and cross-engineering collaboration"
    });

  } else {
    // Other / General Role
    mustAskQuestions.push({
      id: "maq-1",
      question: `In your work at ${compName}, what were the top 2 quantitative KPIs you personally owned, and how did your performance track against those targets over the past 12-18 months?`,
      whyAsk: "Verifies concrete outcome ownership and data-backed accountability for the target role.",
      source: "Candidate LinkedIn Career History",
      confidence: "High",
      roleRequirementTargeted: "Track record of measurable business outcomes and individual ownership"
    });
    mustAskQuestions.push({
      id: "maq-2",
      question: `Looking at your responsibilities at ${compName}, what was the most demanding challenge you tackled, and what specific steps did you lead to solve it?`,
      whyAsk: "Evaluates problem-solving capability, autonomy, and resilience under pressure.",
      source: "Target Role JD (Core Competencies)",
      confidence: "High",
      roleRequirementTargeted: "High ownership, autonomy, and proactive execution"
    });
  }

  // Dynamically generated question targeting the selected job posting's required qualifications
  if (jobDescription.requiredQualifications && jobDescription.requiredQualifications.length > 0) {
    const topReq = jobDescription.requiredQualifications[0];
    mustAskQuestions.push({
      id: "maq-posting-requirement",
      question: `This Insider One posting for "${jobDescription.title}" specifically emphasizes: "${topReq}". Walk me through how your past projects at ${compName} demonstrate that you already excel at this.`,
      whyAsk: `Assesses direct competency fit against the specific qualifications listed in the active ${jobDescription.title} job posting.`,
      source: `Target Role JD (${jobDescription.title})`,
      confidence: "High",
      roleRequirementTargeted: topReq
    });
  }

  // Dynamically generated question targeting the selected job posting's key responsibilities
  if (jobDescription.responsibilities && jobDescription.responsibilities.length > 0) {
    const topResp = jobDescription.responsibilities[0];
    personalizedQuestions.unshift({
      id: "pq-posting-responsibility",
      focusArea: `Key Mandate: ${jobDescription.title}`,
      question: `In this role, a primary day-to-day responsibility will be: "${topResp}". How have you tackled similar operational demands in your current environment?`,
      whyAsk: `Validates day-one readiness for the specific responsibilities of the ${jobDescription.title} role.`,
      source: `Selected Job Posting: ${jobDescription.title}`,
      confidence: "High"
    });
  }

  // Common HR Screening Transition Question
  personalizedQuestions.push({
    id: "pq-common-hr",
    focusArea: "Career Transitions",
    question: `You've built solid experience at ${compName}. What makes this the right moment for a career transition, and what specific mandate at Insider One caught your attention?`,
    whyAsk: "Assesses authentic candidate motivation, push vs pull factors, and alignment with Insider One's rapid global expansion.",
    source: "HR Screening Best Practice",
    confidence: "High"
  });

  return { mustAskQuestions, personalizedQuestions };
}

type CompetitorEntry = { name: string; marketPosition: string; overlap: string; insiderVsThem: string };

/** Matches a company name against the competitor taxonomy (first word of each entry, e.g. "Emarsys (SAP)" → "emarsys"). */
function findKnownCompetitor(companyLower: string): { entry: CompetitorEntry; isDirect: boolean } | null {
  const { directCompetitors, adjacentCompetitors } = INSIDER_ONE_KNOWLEDGE.competitorTaxonomy;
  // "Dynamic Yield" needs both words, or "Microsoft Dynamics" would match.
  const key = (name: string) =>
    /^dynamic yield/i.test(name) ? 'dynamic yield' : name.toLowerCase().replace(/^twilio /, '').split(/[\s(/]/)[0];
  const matches = (c: CompetitorEntry) => new RegExp(`(^|[^a-z0-9])${key(c.name)}($|[^a-z0-9])`).test(companyLower);
  const direct = (directCompetitors as CompetitorEntry[]).find(matches);
  if (direct) return { entry: direct, isDirect: true };
  const adjacent = (adjacentCompetitors as CompetitorEntry[]).find(matches);
  return adjacent ? { entry: adjacent, isDirect: false } : null;
}

export function generateDeterministicBrief(
  candidate: CandidateProfile,
  jobDescription: InsiderJobDescription,
  stage: InterviewStage = "Recruiter Screen",
  duration: InterviewDuration = 30,
  cvText?: string
): InterviewBrief {
  const experiences = candidate.experiences || [];
  const skills = candidate.skills || [];
  const firstExp = experiences[0];
  const secondExp = experiences[1];
  const flags = analyzeRole(jobDescription.title, jobDescription.department);

  const candidateCompanies = experiences.map(e => (e.company || '').toLowerCase());
  const hasBraze = candidateCompanies.some(c => c.includes("braze"));
  const hasIterable = candidateCompanies.some(c => c.includes("iterable"));
  const hasBloomreach = candidateCompanies.some(c => c.includes("bloomreach"));
  const hasSalesforce = candidateCompanies.some(c => c.includes("salesforce"));
  const hasKlaviyo = candidateCompanies.some(c => c.includes("klaviyo"));

  const competitiveIntelList: CompetitiveIntel[] = [];
  const companyContexts: CompanyContext[] = [];

  for (const exp of experiences) {
    const compLower = exp.company.toLowerCase();
    
    // Direct Competitor Checks
    if (compLower.includes("braze")) {
      competitiveIntelList.push({
        companyName: "Braze",
        classification: "Direct Competitor",
        confidence: "High",
        sources: ["Candidate LinkedIn", "Insider One Competitive Analysis"],
        whatTheyDo: "Cross-channel customer engagement platform specializing in mobile push, in-app messaging, email, and SMS lifecycle automation.",
        whyRelevant: "High category overlap with Insider One's Architect journey builder and mobile engagement. Braze is a primary competitor in Tier-1 enterprise RFPs.",
        candidateTransferablePerspective: "Deep visibility into enterprise CMO evaluation criteria, common objections regarding mobile push vs unified CDPs, and pricing friction points.",
        strategicQuestions: [
          "In enterprise evaluations involving Braze, what were the primary reasons prospects hesitated, and how did they view the need for an external CDP versus a unified engagement suite?",
          "How did clients respond when comparing Braze's push-first architecture with broader web personalization and predictive segmentation?"
        ]
      });
      companyContexts.push({
        companyName: "Braze",
        industry: "Customer Engagement & MarTech SaaS (Direct Competitor)",
        isDirectCompetitor: true,
        scaleAndBusinessModel: "Public B2B SaaS ($500M+ ARR) enterprise platform with high ACV subscriptions.",
        whatTheyDo: "Mobile-first lifecycle messaging and customer engagement platform.",
        candidatePedigreeAndPace: "High enterprise commercial rigor; familiar with competitive enterprise RFPs and multi-stakeholder procurement.",
        transferabilityToInsiderOne: "100% direct category alignment. Candidate already speaks the language of marketing automation, SDKs, and event-based triggers.",
        bridgeQuestions: [
          "What led you to consider Insider One over remaining in the Braze ecosystem?",
          "How do you view Insider One's unified CDP + Sirius AI advantage compared to Braze's modular approach?"
        ]
      });

    } else if (compLower.includes("iterable")) {
      competitiveIntelList.push({
        companyName: "Iterable",
        classification: "Direct Competitor",
        confidence: "High",
        sources: ["Candidate LinkedIn", "Insider One Competitive Analysis"],
        whatTheyDo: "Cross-channel marketing automation platform focused on email deliverability, push notifications, and lifecycle workflows.",
        whyRelevant: "Direct overlap with Insider One's customer journey orchestration, targeting growth and lifecycle marketing teams.",
        candidateTransferablePerspective: "Strong familiarity with email deliverability benchmarks, journey triggers, and client retention dynamics.",
        strategicQuestions: [
          "How did enterprise clients at Iterable typically balance email-first strategies with conversational channels like WhatsApp and web personalization?",
          "When enterprise clients evaluated alternatives, what platform gaps or integration friction points did you observe?"
        ]
      });
      companyContexts.push({
        companyName: "Iterable",
        industry: "Cross-Channel Marketing Automation (Direct Competitor)",
        isDirectCompetitor: true,
        scaleAndBusinessModel: "Growth-stage B2B SaaS platform focused on mid-market and enterprise digital brands.",
        whatTheyDo: "Cross-channel marketing automation and lifecycle campaign management.",
        candidatePedigreeAndPace: "Agile, data-driven customer success and sales culture.",
        transferabilityToInsiderOne: "Direct transferability to Insider's Architect journey builder and email/SMS channels.",
        bridgeQuestions: [
          "What made you look for new opportunities outside Iterable at this stage?",
          "How do you see customer needs shifting from pure email automation toward omnichannel AI orchestration?"
        ]
      });

    } else if (compLower.includes("bloomreach")) {
      competitiveIntelList.push({
        companyName: "Bloomreach",
        classification: "Direct Competitor",
        confidence: "High",
        sources: ["Candidate LinkedIn", "Insider One Competitive Analysis"],
        whatTheyDo: "Commerce experience cloud combining commerce search with Exponea (CDP, web personalization, marketing automation).",
        whyRelevant: "Direct competitor in CDP, AI product recommendations, and e-commerce personalization.",
        candidateTransferablePerspective: "Hands-on experience architecting customer data layers and search personalization for enterprise retail.",
        strategicQuestions: [
          "Having worked with Bloomreach's CDP and search modules, what were the most complex architectural friction points clients encountered during data ingestion?",
          "How did enterprise buyers view the value proposition of bundled search vs standalone omnichannel journey platforms?"
        ]
      });
      companyContexts.push({
        companyName: "Bloomreach",
        industry: "Commerce Experience & CDP (Direct Competitor)",
        isDirectCompetitor: true,
        scaleAndBusinessModel: "Enterprise commerce software combining CDP (Exponea) and AI search.",
        whatTheyDo: "E-commerce search, customer data platform, and marketing automation.",
        candidatePedigreeAndPace: "Deep e-commerce solutions architecture and enterprise client consultative sales.",
        transferabilityToInsiderOne: "Very high transferability in CDP, product recommendation algorithms, and e-commerce data structures.",
        bridgeQuestions: [
          "What advantages do you see in Insider One's real-time unified architecture over Bloomreach's multi-product acquisitions?"
        ]
      });

    } else if (compLower.includes("salesforce")) {
      competitiveIntelList.push({
        companyName: "Salesforce Marketing Cloud",
        classification: "Adjacent Competitor",
        confidence: "High",
        sources: ["Candidate LinkedIn", "Company Public Profile"],
        whatTheyDo: "Global CRM giant with Salesforce Marketing Cloud (ExactTarget, Journey Builder).",
        whyRelevant: "Legacy marketing cloud monolith that Insider One regularly displaces due to faster time-to-value and modern unified architecture.",
        candidateTransferablePerspective: "Enterprise procurement navigation and familiarity with systems integrators (Deloitte, Accenture).",
        strategicQuestions: [
          "When prospects considered moving away from Salesforce Marketing Cloud, what was the primary catalyst that made them willing to endure migration friction?"
        ]
      });
      companyContexts.push({
        companyName: "Salesforce Marketing Cloud",
        industry: "Enterprise Cloud Monolith (Legacy Competitor)",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Fortune 100 enterprise software vendor with extensive partner and SI networks.",
        whatTheyDo: "Global enterprise CRM and Marketing Cloud suites.",
        candidatePedigreeAndPace: "Accustomed to Fortune 500 procurement protocols and complex multi-stakeholder deals.",
        transferabilityToInsiderOne: "Exceptional knowledge of the legacy pain points that Insider One actively solves.",
        bridgeQuestions: [
          "How do you feel about moving from a massive corporate ecosystem like Salesforce to an agile, fast-paced unicorn environment?"
        ]
      });

    } else if (compLower.includes("klaviyo")) {
      competitiveIntelList.push({
        companyName: "Klaviyo",
        classification: "Adjacent Competitor",
        confidence: "High",
        sources: ["Candidate LinkedIn", "Company Public Profile"],
        whatTheyDo: "E-commerce marketing automation platform popular with direct-to-consumer (DTC) brands.",
        whyRelevant: "Adjacent competitor in e-commerce email/SMS, though traditionally SMB/Mid-Market focused compared to Insider One's enterprise footprint.",
        candidateTransferablePerspective: "Rapid product-led growth velocity and automation UX intuition.",
        strategicQuestions: [
          "How did customer needs evolve when transitioning from SMB automation to complex enterprise multi-brand journey orchestration?"
        ]
      });
      companyContexts.push({
        companyName: "Klaviyo",
        industry: "DTC Marketing Automation SaaS (Adjacent Competitor)",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Public SaaS company serving 140,000+ merchants primarily in SMB and mid-market e-commerce.",
        whatTheyDo: "Marketing automation for Shopify and e-commerce stores.",
        candidatePedigreeAndPace: "High velocity, product-led growth, clean UI/UX and rapid feature iteration.",
        transferabilityToInsiderOne: "Strong product and automation instincts, with opportunity to scale into enterprise complexity at Insider One.",
        bridgeQuestions: [
          "At Klaviyo, the focus is largely SMB/Mid-Market DTC. How do you feel about tackling complex enterprise requirements (security, multi-tenant CDP, global localization) at Insider One?"
        ]
      });

    // NON-COMPETITOR RECOGNIZED COMPANIES (Rich Pedigree & Context)
    } else if (compLower.includes("trendyol")) {
      companyContexts.push({
        companyName: exp.company || "Trendyol Group",
        industry: "E-Commerce Marketplace & High-Throughput Tech (Decacorn)",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Turkey's leading e-commerce decacorn (Alibaba subsidiary), 30M+ active users, 300K+ merchants, handling hundreds of thousands of requests per second during peak campaigns.",
        whatTheyDo: "Multi-category e-commerce platform with extensive logistics, fintech, and microservices cloud infrastructure.",
        candidatePedigreeAndPace: "High-pressure engineering and operational excellence. Talent from Trendyol is battle-tested in high-throughput event processing, zero-downtime deployments, distributed microservices, and aggressive quarterly delivery targets.",
        transferabilityToInsiderOne: "Insider One's Customer Data Platform and Architect journey engine process billions of real-time events monthly for global retail brands. Trendyol's high-QPS, high-availability mindset transfers 1:1 to Insider One's engineering and product standards.",
        bridgeQuestions: [
          "At Trendyol, you worked with massive peak event traffic. How do you approach data ingestion consistency and sub-50ms latency when architecting event streams for multi-tenant global software?",
          "Coming from a consumer marketplace scaleup, how do you see yourself transitioning to Insider One's enterprise B2B SaaS environment?"
        ]
      });

    } else if (compLower.includes("datadog")) {
      companyContexts.push({
        companyName: exp.company || "Datadog",
        industry: "Cloud Observability & DevSecOps B2B SaaS (Enterprise)",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Public B2B SaaS leader ($2B+ ARR) selling multi-year recurring enterprise contracts to global Fortune 500 engineering and IT organizations.",
        whatTheyDo: "Cloud-scale monitoring, log management, APM, and cloud security platform for modern infrastructure.",
        candidatePedigreeAndPace: "Elite enterprise consultative sales and engineering rigor. Datadog alumni possess rigorous MEDDPICC sales execution, high quota discipline, and exceptional ability to navigate technical buying committees.",
        transferabilityToInsiderOne: "The enterprise commercial motion, 6-figure ACV deal cycles, and land-and-expand revenue models match Insider One's global expansion motion directly.",
        bridgeQuestions: [
          "At Datadog, your primary buyers were technical leaders (CTOs, VP Engineering). At Insider One, the buyer committee is led by CMOs, Chief Digital Officers, and Heads of CRM. How will you pivot your consultative value engineering from IT observability to marketing ROI and customer revenue?",
          "What was your playbook at Datadog for turning technical champions into aggressive internal sponsors who could push a 6-figure deal through procurement?"
        ]
      });

    } else if (compLower.includes("getir")) {
      companyContexts.push({
        companyName: exp.company || "Getir",
        industry: "On-Demand Delivery & Logistics Tech",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Pioneer in ultrafast 10-minute grocery delivery with dynamic real-time dispatching and localized micro-warehouses.",
        whatTheyDo: "On-demand mobile delivery application and geospatial routing infrastructure.",
        candidatePedigreeAndPace: "Hyper-growth startup pace; accustomed to high ambiguity, rapid feature shipping, lean team structures, and rapid problem-solving.",
        transferabilityToInsiderOne: "Hands-on experience in real-time mobile push notifications, rapid customer conversion experiments, and agile engineering aligns with Insider One's speed of execution.",
        bridgeQuestions: [
          "How did you manage technical debt and operational stability during rapid scaling at Getir?",
          "What lessons from Getir's hyper-growth culture do you bring to Insider One's high-ownership environment?"
        ]
      });

    } else if (compLower.includes("cisco") || compLower.includes("appdynamics")) {
      companyContexts.push({
        companyName: exp.company || "Cisco AppDynamics",
        industry: "Enterprise Application Performance & Infrastructure",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Global enterprise software vendor selling mission-critical APM infrastructure to enterprise CIOs.",
        whatTheyDo: "Application performance monitoring and business observability.",
        candidatePedigreeAndPace: "Seasoned enterprise sales and engineering; deep familiarity with complex multi-year licensing agreements and enterprise security reviews.",
        transferabilityToInsiderOne: "Provides rock-solid enterprise procurement navigation and contract negotiation rigor for Insider One's Tier-1 prospects.",
        bridgeQuestions: [
          "How did you establish urgency with enterprise customers when selling software that wasn't an immediate compliance mandate?"
        ]
      });

    } else if (findKnownCompetitor(compLower)) {
      // Any other competitor from the Insider One taxonomy (MoEngage, CleverTap, Emarsys, Adobe, Tealium…)
      const { entry, isDirect } = findKnownCompetitor(compLower)!;
      const label = isDirect ? "Direct Competitor" : "Adjacent Competitor";
      competitiveIntelList.push({
        companyName: exp.company,
        classification: label,
        confidence: "High",
        sources: ["Candidate LinkedIn", "Insider One Competitive Analysis"],
        whatTheyDo: entry.marketPosition,
        whyRelevant: `Overlap with Insider One: ${entry.overlap}`,
        candidateTransferablePerspective: `Knows how ${exp.company} positions against Insider One in deals. ${entry.insiderVsThem}`,
        strategicQuestions: [
          `When prospects compared ${exp.company} with a unified platform like Insider One, what decided the deal?`,
          `What do customers of ${exp.company} most often ask for that the product does not solve today?`
        ]
      });
      companyContexts.push({
        companyName: exp.company,
        industry: `Customer Engagement & MarTech SaaS (${label})`,
        isDirectCompetitor: isDirect,
        scaleAndBusinessModel: entry.marketPosition,
        whatTheyDo: entry.overlap,
        candidatePedigreeAndPace: "Sold or built in the same category, so the candidate already knows the buyer, the RFP process and the common objections.",
        transferabilityToInsiderOne: isDirect
          ? "Direct category alignment. Probe for non-compete or non-solicit terms early."
          : "Strong adjacent category knowledge that carries over to Insider One's platform story.",
        bridgeQuestions: [
          `What led you to consider Insider One over staying at ${exp.company}?`,
          `Where did ${exp.company} lose deals, and to whom?`
        ]
      });

    } else {
      // Default Non-Competitor Employer Intelligence
      companyContexts.push({
        companyName: exp.company,
        industry: exp.skills?.[0] ? `${exp.skills[0]} Technology / Services` : "Technology / Enterprise",
        isDirectCompetitor: false,
        scaleAndBusinessModel: "Established industry player operating with dedicated regional and international client accounts.",
        whatTheyDo: `${exp.company} provides products/services in the ${exp.skills?.[0] || 'technology'} domain.`,
        candidatePedigreeAndPace: `Experience at ${exp.company} demonstrates steady domain execution, role stability, and hands-on functional proficiency.`,
        transferabilityToInsiderOne: "Brings strong domain fundamentals and fresh external perspective to Insider One's high-ownership culture.",
        bridgeQuestions: [
          `In your day-to-day role at ${exp.company}, what was your operating cadence and how did you prioritize competing priorities?`,
          `What attracts you to Insider One's AI Customer Engagement Platform compared to the business model at ${exp.company}?`
        ]
      });
    }
  }

  // Generate Questions tailored to the specific role
  const { mustAskQuestions, personalizedQuestions } = generateDeterministicQuestions(candidate, jobDescription);

  // Follow-up branching questions
  const followUpQuestions = [
    {
      id: "fu-1",
      primaryQuestion: flags.isEngineering 
        ? `What was the most challenging technical tradeoff you made at ${firstExp?.company || 'your current company'}?`
        : flags.isSales 
          ? `What was the largest enterprise contract you personally closed at ${firstExp?.company || 'your current company'}?`
          : `What was the single highest-impact initiative you spearheaded at ${firstExp?.company || 'your current company'}?`,
      context: "Critical baseline question to gauge real scope of authority, autonomy, and individual contribution.",
      branches: [
        {
          ifCandidateSays: "The project/deal had massive scope with multiple teams involved",
          thenAsk: "Which specific components or decisions did you personally author and own end-to-end?",
          rationale: "Isolates individual contribution from team momentum."
        },
        {
          ifCandidateSays: "It encountered serious technical friction or pushback along the way",
          thenAsk: "What was the exact turning point that allowed you to overcome that resistance?",
          rationale: "Evaluates resilience, persuasion, and problem-solving under pressure."
        }
      ]
    }
  ];

  // Areas to clarify in the recruiter screen
  const areasToClarify = [];
  if (flags.isSales) {
    areasToClarify.push({
      id: "atc-1",
      topic: "Specific Quota & ACV Dollar Values",
      observedFact: `Profile claims quota achievement and enterprise wins at ${firstExp?.company}.`,
      unclearOrMissing: "Actual annual ARR dollar target and average contract value (ACV) are not stated in the profile.",
      suggestedPrompt: "Could you share what your assigned annual ARR quota was in dollars, and the breakdown between new logo ACV and expansion?",
      source: "Candidate LinkedIn Experience"
    });
  } else if (flags.isEngineering) {
    areasToClarify.push({
      id: "atc-1",
      topic: "Actual Production Scale & On-Call Ownership",
      observedFact: `Profile lists distributed systems and microservices at ${firstExp?.company}.`,
      unclearOrMissing: "Specific scale numbers (QPS, concurrent users, data volume) and on-call frequency are unstated.",
      suggestedPrompt: "What was the peak scale of events your team's services handled, and what did your on-call incident responsibility look like?",
      source: "Candidate Experience Description"
    });
  } else if (flags.isCSM) {
    areasToClarify.push({
      id: "atc-1",
      topic: "Portfolio ARR & Expansion Responsibility",
      observedFact: `Profile highlights retention and customer success metrics at ${firstExp?.company}.`,
      unclearOrMissing: "Total portfolio ARR size and commercial negotiation ownership are unstated.",
      suggestedPrompt: "When expanding customer contracts, did you handle commercial negotiation directly or transition it to an AE?",
      source: "Candidate LinkedIn Experience"
    });
  }

  // Short tenure check
  const shortTenure = experiences.find(e => e.dates.includes("mos") && !e.dates.includes("yr") || e.dates.includes("9 mos") || e.dates.includes("10 mos"));
  if (shortTenure) {
    areasToClarify.push({
      id: "atc-2",
      topic: `Tenure Context at ${shortTenure.company}`,
      observedFact: `Candidate was at ${shortTenure.company} for ${shortTenure.duration || 'a relatively short period'}.`,
      unclearOrMissing: "Context regarding the reason for the short transition.",
      suggestedPrompt: `I noticed your tenure at ${shortTenure.company} was around ${shortTenure.duration || '9 months'}. Could you share context on what led to your transition?`,
      source: "LinkedIn Timeline"
    });
  }

  const roleFitEvidence = {
    strongEvidence: [
      {
        point: `Direct experience in target domain (${firstExp?.company}) operating in ${firstExp?.title}.`,
        source: "LinkedIn Experience & Skills",
        relevance: `Direct functional alignment with Insider One's ${jobDescription.title} requirements.`
      },
      {
        point: `Upward career trajectory and consistent role advancement across respected technology organizations (${experiences.map(e => e.company).join(' → ')}).`,
        source: "Career History",
        relevance: "Demonstrates sustained performance, adaptability, and high professional standards."
      }
    ],
    needsValidation: [
      {
        requirement: jobDescription.requiredQualifications[0] || "Core functional competency",
        gapOrAmbiguity: "Depth of individual ownership requires validation during the recruiter screen.",
        howToValidate: "Ask Must-Ask Question #1 to verify verified metrics and scope."
      },
      {
        requirement: "Motivation and alignment with Insider One's high-ownership culture",
        gapOrAmbiguity: `Reason for leaving ${firstExp?.company} and appetite for Insider One's fast-paced environment.`,
        howToValidate: "Explore career transition motivation during minutes 3-10 of the interview."
      }
    ]
  };

  const briefSummary = {
    snapshot: `${candidate.name} is a proven ${candidate.currentRole} at ${candidate.currentCompany} with ${Math.max(4, experiences.length * 2.5)}+ years of professional experience. Evaluated specifically for Insider One's ${jobDescription.title} role, background exhibits strong functional alignment.`,
    keyStrengths: [
      `Relevant pedigree from ${firstExp?.company || 'current role'} (${hasBraze ? 'Direct MarTech Competitor' : hasIterable ? 'Direct MarTech Competitor' : 'High-Rigor Tech Scaleup'})`,
      `Verified competencies in ${skills.slice(0, 4).join(', ') || 'domain execution'}`,
      `Strong upward career momentum across leading tech environments`
    ],
    topConsiderations: [
      areasToClarify[0]?.topic ? `Validate ${areasToClarify[0].topic} directly in the HR interview.` : "Validate individual scope and hands-on deliverables.",
      `Assess motivation for joining Insider One's global expansion and cultural fit.`
    ]
  };

  const sourceCitations: SourceCitation[] = [
    {
      sourceName: "Candidate LinkedIn Profile",
      sourceType: "LinkedIn",
      reliability: "High",
      detail: `Publicly visible profile for ${candidate.name} (${candidate.currentRole} at ${candidate.currentCompany}).`
    },
    {
      sourceName: `Insider One Careers (${jobDescription.title})`,
      sourceType: "Insider One Careers",
      reliability: "High",
      detail: `Official job specifications, required qualifications, and core competencies for ${jobDescription.title}.`
    },
    {
      sourceName: `${firstExp?.company || 'Company'} Public Intelligence`,
      sourceType: "Company Website",
      reliability: "High",
      detail: "Product portfolio, market categorization, and business model analysis."
    },
    {
      sourceName: "Insider One Competitive Knowledge Base",
      sourceType: "Insider One Knowledge Base",
      reliability: "High",
      detail: "Insider One platform capabilities (Sirius AI, Architect, CDP) and market positioning."
    }
  ];

  if (cvText) {
    sourceCitations.push({
      sourceName: "Candidate Uploaded CV / Resume",
      sourceType: "Candidate CV",
      reliability: "High",
      detail: "Additional candidate achievements and career verification provided via direct document upload."
    });
  }

  return {
    candidateId: candidate.id,
    candidateName: candidate.name,
    targetRoleTitle: jobDescription.title,
    matchedJobDescription: jobDescription,
    isJdMatchedFromCareers: !jobDescription.id.startsWith("custom-"),
    interviewStage: stage,
    interviewDuration: duration,
    generatedAt: new Date().toISOString(),
    briefSummary,
    mustAskQuestions,
    personalizedQuestions,
    followUpQuestions,
    competitiveIntelligence: competitiveIntelList,
    companyContexts,
    areasToClarify,
    roleFitEvidence,
    interviewFlow: getStandardHrInterviewFlow(duration),
    sourceCitations,
    meta: { source: 'offline-template' }
  };
}
