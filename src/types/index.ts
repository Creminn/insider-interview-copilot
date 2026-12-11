export type InterviewStage =
  | 'Recruiter Screen'
  | 'Hiring Manager Interview'
  | 'Functional Interview'
  | 'Role Play'
  | 'Final Interview'
  | 'Other';

export type InterviewDuration = 15 | 30 | 45 | 60;

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type CompetitorClassification =
  | 'Direct Competitor'
  | 'Adjacent Competitor'
  | 'Relevant Industry Experience'
  | 'No Meaningful Competitive Relevance';

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  dates: string;
  duration?: string;
  location?: string;
  description: string[];
  skills?: string[];
}

export interface Education {
  school: string;
  degree: string;
  fieldOfStudy?: string;
  dates?: string;
}

export interface CandidateProfile {
  id: string;
  name: string;
  headline: string;
  currentRole: string;
  currentCompany: string;
  location: string;
  linkedinUrl: string;
  avatarUrl?: string;
  about: string;
  experiences: WorkExperience[];
  education: Education[];
  skills: string[];
  certifications?: string[];
  cvFileName?: string;
  cvUploaded?: boolean;
  cvContentSnippet?: string;
  /** Raw PDF/DOCX attachment sent to Gemini as inline data (base64, no data: prefix) */
  cvAttachment?: { name: string; mimeType: string; base64: string };
  /** True for profiles created in-app from a pasted profile or uploaded CV */
  isCustom?: boolean;
}

export interface InsiderJobDescription {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  seniority: string;
  overview: string;
  responsibilities: string[];
  requiredQualifications: string[];
  preferredQualifications: string[];
  coreCompetencies: string[];
  successIndicators: string[];
  domainKnowledge: string[];
  url?: string;
  lastUpdated?: string;
  isLive?: boolean;
  applyUrl?: string;
  workplaceType?: string;
}

export interface MustAskQuestion {
  id: string;
  question: string;
  whyAsk: string;
  source: string;
  confidence: ConfidenceLevel;
  roleRequirementTargeted?: string;
  greenFlags?: string[];
  redFlags?: string[];
}

export interface PersonalizedQuestion {
  id: string;
  focusArea: string;
  question: string;
  whyAsk: string;
  source: string;
  confidence: ConfidenceLevel;
  greenFlags?: string[];
  redFlags?: string[];
}

export interface FollowUpBranch {
  ifCandidateSays: string;
  thenAsk: string;
  rationale?: string;
}

export interface FollowUpQuestion {
  id: string;
  primaryQuestion: string;
  context: string;
  branches: FollowUpBranch[];
}

export interface CompetitiveIntel {
  companyName: string;
  classification: CompetitorClassification;
  confidence: ConfidenceLevel;
  sources: string[];
  whatTheyDo: string;
  whyRelevant: string;
  candidateTransferablePerspective: string;
  strategicQuestions: string[];
}

export interface CompanyContext {
  companyName: string;
  industry: string;
  isDirectCompetitor?: boolean;
  scaleAndBusinessModel?: string;
  whatTheyDo: string;
  mainProduct?: string;
  targetCustomers?: string;
  candidatePedigreeAndPace?: string;
  transferabilityToInsiderOne?: string;
  whyRelevantToInsiderOne?: string;
  bridgeQuestions?: string[];
  competitiveRelevance?: string;
}

export interface AreaToClarify {
  id: string;
  topic: string;
  observedFact: string; // What the profile/CV actually says
  unclearOrMissing: string; // What needs clarification
  suggestedPrompt: string; // Neutral curiosity question
  source: string;
}

export interface FitEvidenceItem {
  point: string;
  source: string;
  relevance: string;
}

export interface ValidationNeededItem {
  requirement: string;
  gapOrAmbiguity: string;
  howToValidate: string;
}

export interface InterviewFlowStep {
  timeRange: string;
  phase: string;
  focus: string;
  allocatedMinutes: number;
  keyAction: string;
}

export interface SourceCitation {
  sourceName: string;
  sourceType: string;
  reliability: ConfidenceLevel;
  detail: string;
}

export interface InterviewBrief {
  candidateId: string;
  candidateName: string;
  targetRoleTitle: string;
  matchedJobDescription?: InsiderJobDescription;
  isJdMatchedFromCareers: boolean;
  interviewStage: InterviewStage;
  interviewDuration: InterviewDuration;
  generatedAt: string;
  
  // 60-Second Brief
  briefSummary: {
    snapshot: string;
    keyStrengths: string[];
    topConsiderations: string[];
  };

  // Must-Ask Questions
  mustAskQuestions: MustAskQuestion[];

  // Personalized Questions
  personalizedQuestions: PersonalizedQuestion[];

  // Follow-Up Questions
  followUpQuestions: FollowUpQuestion[];

  // Competitive Intelligence
  competitiveIntelligence: CompetitiveIntel[];

  // Company Context
  companyContexts: CompanyContext[];

  // Areas to Clarify
  areasToClarify: AreaToClarify[];

  // Role Fit Evidence
  roleFitEvidence: {
    strongEvidence: FitEvidenceItem[];
    needsValidation: ValidationNeededItem[];
  };

  // Interview Flow
  interviewFlow: InterviewFlowStep[];

  // Sources & Confidence
  sourceCitations: SourceCitation[];

  // How this brief was produced (cached / live AI / offline template) + web research
  meta?: BriefMeta;
}

export type BriefSource = 'live-ai' | 'cached-ai' | 'offline-template';

export interface WebSource {
  title: string;
  url: string;
}

export interface BriefMeta {
  source: BriefSource;
  model?: string;
  generatedInMs?: number;
  webSources?: WebSource[];
  searchQueries?: string[];
  researchSummary?: string;
  /** Overall competitor status of the candidate's current employer */
  competitorStatus?: CompetitorClassification;
  usedCustomPrompt?: boolean;
}

export interface BriefHistoryItem {
  id: string;
  candidateId: string;
  candidateName: string;
  currentCompany: string;
  targetRoleTitle: string;
  savedAt: string;
  brief: InterviewBrief;
}

export interface AnalysisRequestPayload {
  candidate: CandidateProfile;
  targetRole: string;
  customJobDescription?: string;
  selectedJdId?: string;
  interviewStage: InterviewStage;
  interviewDuration: InterviewDuration;
  cvText?: string;
  customSystemInstruction?: string;
}
