/**
 * Client wrappers for the interview copilot routes. Every call resolves —
 * on 503 (no API key), any non-OK status, invalid payload or network error it
 * falls back to the deterministic templates in `interviewFallbacks.ts`.
 */

import type { CandidateProfile, InsiderJobDescription } from '../types';
import type {
  AnswerEvaluation,
  ApiResult,
  LiveFollowUp,
  LiveQuestionState,
  PersonalizedPitch,
  PitchAngle,
  ProbeStyle,
  ScorecardData,
} from '../types/interview';
import {
  detectRoleFamily,
  getFallbackEvaluation,
  getFallbackFollowUps,
  getFallbackPitch,
  getFallbackScorecard,
} from '../data/interviewFallbacks';

const TIMEOUT_MS = 25000;

async function postJson<T>(url: string, body: unknown, isValid: (data: any) => boolean): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      if (res.status !== 503) console.warn(`[interviewApi] ${url} returned ${res.status}; using offline template.`);
      return null;
    }
    const data = await res.json();
    return isValid(data) ? (data as T) : null;
  } catch (err) {
    console.warn(`[interviewApi] ${url} failed; using offline template.`, err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPitch(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  angle: PitchAngle;
}): Promise<ApiResult<PersonalizedPitch>> {
  const data = await postJson<{ pitch: PersonalizedPitch }>('/api/interview/pitch', params, (d) => !!d?.pitch?.elevatorPitch);
  if (data) return { data: data.pitch, source: 'ai' };
  return { data: getFallbackPitch(params.candidate, params.jd, params.angle), source: 'fallback' };
}

export async function fetchLiveFollowUps(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  question: string;
  answer: string;
  probeStyle: ProbeStyle;
}): Promise<ApiResult<LiveFollowUp[]>> {
  const data = await postJson<{ followUps: LiveFollowUp[] }>(
    '/api/interview/live-followups',
    params,
    (d) => Array.isArray(d?.followUps) && d.followUps.length > 0,
  );
  if (data) return { data: data.followUps, source: 'ai' };
  const family = detectRoleFamily(params.candidate, params.jd);
  return { data: getFallbackFollowUps(family, params.answer, params.probeStyle), source: 'fallback' };
}

export async function fetchAnswerEvaluation(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  question: string;
  answer: string;
}): Promise<ApiResult<AnswerEvaluation>> {
  const data = await postJson<AnswerEvaluation>(
    '/api/interview/evaluate-answer',
    params,
    (d) => typeof d?.score === 'number' && !!d?.star,
  );
  if (data) return { data, source: 'ai' };
  return { data: getFallbackEvaluation(params.answer), source: 'fallback' };
}

export async function fetchScorecard(params: {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  questions: LiveQuestionState[];
  overallNotes: string;
}): Promise<ApiResult<ScorecardData>> {
  const data = await postJson<ScorecardData>(
    '/api/interview/scorecard',
    params,
    (d) => typeof d?.summaryMarkdown === 'string' && typeof d?.recommendation === 'string',
  );
  if (data) return { data, source: 'ai' };
  return {
    data: getFallbackScorecard(params.candidate, params.jd, params.questions, params.overallNotes),
    source: 'fallback',
  };
}
