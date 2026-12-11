/**
 * Types for the Pitch + Live Interview (recruiter screen) features.
 * Kept separate from `./index.ts` so the two features can evolve independently.
 */

/** Broad role family used to adapt pitches, probes and metrics. */
export type RoleFamily =
  | 'sales'
  | 'customer-success'
  | 'solutions'
  | 'product'
  | 'engineering'
  | 'general';

export type CompetitorTier = 'direct' | 'adjacent' | 'other';

/* ------------------------------------------------------------------ */
/* Pitch                                                               */
/* ------------------------------------------------------------------ */

export type PitchAngle = 'growth' | 'product' | 'territory' | 'career';

export interface CompetitorComparison {
  theirPain: string;
  insiderEdge: string;
}

export interface RoleMetric {
  label: string;
  value: string;
}

export interface ObjectionHandler {
  objection: string;
  response: string;
}

export interface PersonalizedPitch {
  /** 30-second, say-it-out-loud pitch. */
  elevatorPitch: string;
  /** Why now, given the candidate's tenure at their current company. */
  tenureAngle: string;
  competitorComparisons: CompetitorComparison[];
  roleMetrics: RoleMetric[];
  growthPath: string;
  inMailDraft: { subject: string; body: string };
  objections: ObjectionHandler[];
}

/* ------------------------------------------------------------------ */
/* Live interview                                                      */
/* ------------------------------------------------------------------ */

export type ProbeStyle = 'dig-deeper' | 'quantify' | 'challenge' | 'ownership' | 'motivation';

export type FollowUpTarget = 'depth' | 'metrics' | 'trade-off' | 'ownership' | 'motivation' | 'red-flag';

export interface LiveFollowUp {
  /** Exact question to say out loud. */
  prompt: string;
  /** What the probe is meant to expose. */
  intent: string;
  target: FollowUpTarget;
  /** One signal to listen for in the reply. */
  listenFor?: string;
}

export type StarRating = 'strong' | 'partial' | 'missing';

export interface StarComponent {
  rating: StarRating;
  comment: string;
}

export interface AnswerEvaluation {
  /** 1 (weak / evasive) to 5 (exceptional). */
  score: number;
  summary: string;
  star: {
    situation: StarComponent;
    task: StarComponent;
    action: StarComponent;
    result: StarComponent;
  };
  strengths: string[];
  gaps: string[];
  suggestedFollowUp: string;
}

export type LiveQuestionSource = 'must-ask' | 'personalized' | 'custom';

export interface LiveQuestionState {
  questionId: string;
  text: string;
  source: LiveQuestionSource;
  asked: boolean;
  /** 1–5 recruiter rating. */
  rating?: number;
  notes: string;
  answer?: string;
  /** Optional context carried over from the brief. */
  whyAsk?: string;
  /** Last evaluation produced for this question's answer. */
  evaluation?: AnswerEvaluation;
}

export type ScorecardRecommendation = 'Strong Yes' | 'Yes' | 'Lean No' | 'No' | 'Not rated';

export interface ScorecardData {
  summaryMarkdown: string;
  recommendation: ScorecardRecommendation;
  highlights: string[];
  concerns: string[];
}

/* ------------------------------------------------------------------ */
/* API envelopes                                                       */
/* ------------------------------------------------------------------ */

export type ResultSource = 'ai' | 'fallback';

export interface ApiResult<T> {
  data: T;
  source: ResultSource;
}
