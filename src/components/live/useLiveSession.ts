import { useCallback, useEffect, useMemo, useState } from 'react';
import type { InterviewBrief } from '../../types';
import type { LiveQuestionState } from '../../types/interview';

export const LIVE_SESSION_STORAGE_KEY = 'insider_copilot_live_session_v1';

export interface LiveSession {
  candidateId: string;
  questions: LiveQuestionState[];
  activeQuestionId: string | null;
  /** Answer captured while no question is selected. */
  scratchAnswer: string;
  /** Question context for the scratch answer (e.g. from a sample-answer chip). */
  scratchQuestion: string;
  overallNotes: string;
  updatedAt: number;
}

type SessionMap = Record<string, LiveSession>;

function loadSessions(): SessionMap {
  try {
    const raw = localStorage.getItem(LIVE_SESSION_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function emptySession(candidateId: string): LiveSession {
  return {
    candidateId,
    questions: [],
    activeQuestionId: null,
    scratchAnswer: '',
    scratchQuestion: '',
    overallNotes: '',
    updatedAt: Date.now(),
  };
}

/** Questions derived from the brief (must-ask first, then personalized). */
export function questionsFromBrief(brief: InterviewBrief | null): LiveQuestionState[] {
  if (!brief) return [];
  const must = (brief.mustAskQuestions || []).map<LiveQuestionState>((q) => ({
    questionId: `must-${q.id}`,
    text: q.question,
    source: 'must-ask',
    asked: false,
    notes: '',
    whyAsk: q.whyAsk,
  }));
  const pers = (brief.personalizedQuestions || []).map<LiveQuestionState>((q) => ({
    questionId: `pers-${q.id}`,
    text: q.question,
    source: 'personalized',
    asked: false,
    notes: '',
    whyAsk: q.whyAsk,
  }));
  return [...must, ...pers];
}

function hasProgress(q: LiveQuestionState) {
  return q.asked || q.rating !== undefined || !!q.notes?.trim() || !!q.answer?.trim();
}

/** Merge freshly derived brief questions into stored state without losing progress. */
function mergeQuestions(existing: LiveQuestionState[], base: LiveQuestionState[]): LiveQuestionState[] {
  const byId = new Map(existing.map((q) => [q.questionId, q]));
  const baseIds = new Set(base.map((q) => q.questionId));
  const merged = base.map((b) => {
    const prev = byId.get(b.questionId);
    return prev ? { ...b, ...prev, text: b.text, whyAsk: b.whyAsk, source: b.source } : b;
  });
  // Keep custom questions and any stale brief questions that already have progress.
  const extras = existing.filter((q) => !baseIds.has(q.questionId) && (q.source === 'custom' || hasProgress(q)));
  return [...merged, ...extras];
}

export function useLiveSession(candidateId: string, brief: InterviewBrief | null) {
  const [sessions, setSessions] = useState<SessionMap>(() => loadSessions());

  const baseQuestions = useMemo(() => questionsFromBrief(brief), [brief]);
  const baseSignature = baseQuestions.map((q) => `${q.questionId}:${q.text}`).join('|');

  // Sync brief questions into the session whenever the candidate or brief changes.
  useEffect(() => {
    setSessions((prev) => {
      const current = prev[candidateId] ?? emptySession(candidateId);
      const merged = mergeQuestions(current.questions, baseQuestions);
      const unchanged =
        prev[candidateId] &&
        merged.length === current.questions.length &&
        merged.every((q, i) => q === current.questions[i] || JSON.stringify(q) === JSON.stringify(current.questions[i]));
      if (unchanged) return prev;
      return { ...prev, [candidateId]: { ...current, questions: merged, updatedAt: Date.now() } };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateId, baseSignature]);

  // Persist.
  useEffect(() => {
    try {
      localStorage.setItem(LIVE_SESSION_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      /* storage full or unavailable: ignore for the demo */
    }
  }, [sessions]);

  const session = sessions[candidateId] ?? { ...emptySession(candidateId), questions: baseQuestions };

  const update = useCallback(
    (fn: (s: LiveSession) => LiveSession) => {
      setSessions((prev) => {
        const current = prev[candidateId] ?? { ...emptySession(candidateId), questions: questionsFromBrief(brief) };
        return { ...prev, [candidateId]: { ...fn(current), updatedAt: Date.now() } };
      });
    },
    [candidateId, brief],
  );

  const updateQuestion = useCallback(
    (questionId: string, patch: Partial<LiveQuestionState>) =>
      update((s) => ({
        ...s,
        questions: s.questions.map((q) => (q.questionId === questionId ? { ...q, ...patch } : q)),
      })),
    [update],
  );

  const addCustomQuestion = useCallback(
    (text: string, makeActive = false) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      update((s) => ({
        ...s,
        questions: [...s.questions, { questionId: id, text: trimmed, source: 'custom', asked: false, notes: '' }],
        activeQuestionId: makeActive ? id : s.activeQuestionId,
      }));
    },
    [update],
  );

  const removeQuestion = useCallback(
    (questionId: string) =>
      update((s) => ({
        ...s,
        questions: s.questions.filter((q) => q.questionId !== questionId),
        activeQuestionId: s.activeQuestionId === questionId ? null : s.activeQuestionId,
      })),
    [update],
  );

  const setActiveQuestion = useCallback(
    (questionId: string | null) => update((s) => ({ ...s, activeQuestionId: questionId })),
    [update],
  );

  /** Writes the answer to the active question, or to the scratch answer. */
  const setCurrentAnswer = useCallback(
    (answer: string) =>
      update((s) =>
        s.activeQuestionId && s.questions.some((q) => q.questionId === s.activeQuestionId)
          ? { ...s, questions: s.questions.map((q) => (q.questionId === s.activeQuestionId ? { ...q, answer } : q)) }
          : { ...s, scratchAnswer: answer },
      ),
    [update],
  );

  const setScratchQuestion = useCallback((text: string) => update((s) => ({ ...s, scratchQuestion: text })), [update]);

  const setOverallNotes = useCallback((overallNotes: string) => update((s) => ({ ...s, overallNotes })), [update]);

  const resetSession = useCallback(() => {
    setSessions((prev) => ({
      ...prev,
      [candidateId]: { ...emptySession(candidateId), questions: questionsFromBrief(brief) },
    }));
  }, [candidateId, brief]);

  const activeQuestion = session.questions.find((q) => q.questionId === session.activeQuestionId) ?? null;
  const currentAnswer = activeQuestion ? activeQuestion.answer ?? '' : session.scratchAnswer;
  const currentQuestionText = activeQuestion ? activeQuestion.text : session.scratchQuestion;

  return {
    session,
    activeQuestion,
    currentAnswer,
    currentQuestionText,
    updateQuestion,
    addCustomQuestion,
    removeQuestion,
    setActiveQuestion,
    setCurrentAnswer,
    setScratchQuestion,
    setOverallNotes,
    resetSession,
  };
}
