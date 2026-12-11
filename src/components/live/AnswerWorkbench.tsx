import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  Eraser,
  Gauge,
  ListPlus,
  Loader2,
  Mic,
  MicOff,
  Radar,
  Star,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { CandidateProfile, InsiderJobDescription } from '../../types';
import type { AnswerEvaluation, LiveFollowUp, ProbeStyle, ResultSource, StarComponent } from '../../types/interview';
import { PROBE_STYLES } from '../../data/interviewFallbacks';
import { fetchAnswerEvaluation, fetchLiveFollowUps } from '../../services/interviewApi';
import { CopyButton, SourceBadge } from './shared';

interface AnswerWorkbenchProps {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  /** Changes when the target question changes (resets local results). */
  questionKey: string;
  questionText: string;
  hasActiveQuestion: boolean;
  answer: string;
  onAnswerChange: (text: string) => void;
  evaluation?: AnswerEvaluation;
  onEvaluation: (evaluation: AnswerEvaluation) => void;
  onApplyRating?: (score: number) => void;
  onAddToQueue: (text: string) => void;
  onListeningChange: (listening: boolean) => void;
}

const TARGET_STYLES: Record<LiveFollowUp['target'], string> = {
  depth: 'bg-sky-50 text-sky-700 border-sky-100',
  metrics: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'trade-off': 'bg-violet-50 text-violet-700 border-violet-100',
  ownership: 'bg-amber-50 text-amber-700 border-amber-100',
  motivation: 'bg-orange-50 text-orange-700 border-orange-100',
  'red-flag': 'bg-red-50 text-insider-red border-red-100',
};

const STAR_ICON: Record<StarComponent['rating'], React.ReactNode> = {
  strong: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
  partial: <CircleDashed className="h-3.5 w-3.5 text-amber-500" />,
  missing: <CircleSlash className="h-3.5 w-3.5 text-slate-300" />,
};

function getSpeechRecognitionCtor(): any {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function AnswerWorkbench({
  candidate,
  jd,
  questionKey,
  questionText,
  hasActiveQuestion,
  answer,
  onAnswerChange,
  evaluation,
  onEvaluation,
  onApplyRating,
  onAddToQueue,
  onListeningChange,
}: AnswerWorkbenchProps) {
  const [probeStyle, setProbeStyle] = useState<ProbeStyle>('dig-deeper');
  const [followUps, setFollowUps] = useState<LiveFollowUp[]>([]);
  const [followSource, setFollowSource] = useState<ResultSource | null>(null);
  const [evalSource, setEvalSource] = useState<ResultSource | null>(null);
  const [loadingFollow, setLoadingFollow] = useState(false);
  const [loadingEval, setLoadingEval] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechMsg, setSpeechMsg] = useState<string | null>(null);
  const [addedPrompts, setAddedPrompts] = useState<Record<string, boolean>>({});

  const recRef = useRef<any>(null);
  const baseRef = useRef('');
  const onChangeRef = useRef(onAnswerChange);
  onChangeRef.current = onAnswerChange;
  const keyRef = useRef(questionKey);

  const speechSupported = !!getSpeechRecognitionCtor();

  const stopListening = () => {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    recRef.current = null;
    setListening(false);
  };

  // Reset per-question local results; stop dictation when the target changes.
  useEffect(() => {
    keyRef.current = questionKey;
    setFollowUps([]);
    setFollowSource(null);
    setEvalSource(null);
    setAddedPrompts({});
    stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionKey]);

  useEffect(() => () => stopListening(), []);
  useEffect(() => onListeningChange(listening), [listening, onListeningChange]);

  const toggleDictation = () => {
    if (listening) {
      stopListening();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechMsg('Live dictation is not supported in this browser. Use Chrome, or type / click a "Candidate says…" chip.');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      baseRef.current = answer.trim() ? `${answer.trimEnd()} ` : '';
      rec.onresult = (event: any) => {
        let finalText = '';
        let interim = '';
        for (let i = 0; i < event.results.length; i++) {
          const r = event.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        onChangeRef.current(`${baseRef.current}${finalText}${interim}`.replace(/\s+/g, ' '));
      };
      rec.onerror = (e: any) => {
        setSpeechMsg(
          e?.error === 'not-allowed'
            ? 'Microphone permission was denied. Allow mic access or type the answer instead.'
            : 'Dictation stopped unexpectedly. Click the mic to try again.',
        );
        setListening(false);
      };
      rec.onend = () => {
        recRef.current = null;
        setListening(false);
      };
      rec.start();
      recRef.current = rec;
      setSpeechMsg(null);
      setListening(true);
    } catch {
      setSpeechMsg('Could not start dictation. Type the answer instead.');
    }
  };

  const canRun = answer.trim().length >= 5;

  const getFollowUps = async () => {
    if (!canRun || loadingFollow) return;
    const key = questionKey;
    setLoadingFollow(true);
    try {
      const res = await fetchLiveFollowUps({ candidate, jd, question: questionText, answer, probeStyle });
      if (keyRef.current !== key) return;
      setFollowUps(res.data);
      setFollowSource(res.source);
      setAddedPrompts({});
    } finally {
      setLoadingFollow(false);
    }
  };

  const evaluate = async () => {
    if (!canRun || loadingEval) return;
    const key = questionKey;
    setLoadingEval(true);
    try {
      const res = await fetchAnswerEvaluation({ candidate, jd, question: questionText, answer });
      if (keyRef.current !== key) return;
      onEvaluation(res.data);
      setEvalSource(res.source);
    } finally {
      setLoadingEval(false);
    }
  };

  const addToQueue = (text: string) => {
    onAddToQueue(text);
    setAddedPrompts((s) => ({ ...s, [text]: true }));
  };

  return (
    <div className="space-y-3 px-4 py-3">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-insider-dark">
            <Radar className="h-4 w-4 text-insider-red" />
            Live answer
          </h3>
          <span className="truncate text-[10px] text-slate-400">
            {hasActiveQuestion ? 'Saved to selected question' : 'No question selected'}
          </span>
        </div>
        {questionText && (
          <p className="mb-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] leading-snug text-slate-600">
            <span className="font-semibold text-slate-700">Q: </span>
            {questionText}
          </p>
        )}
        <div className={`relative rounded-xl border bg-white ${listening ? 'border-insider-red ring-2 ring-red-100' : 'border-slate-200'}`}>
          <textarea
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            rows={4}
            placeholder="Type, dictate, or click a “Candidate says…” chip to capture the answer…"
            className="w-full resize-none rounded-xl bg-transparent px-3 py-2.5 pr-20 text-xs leading-relaxed text-slate-700 placeholder:text-slate-400 focus:outline-none"
          />
          <div className="absolute right-2 top-2 flex gap-1">
            {answer && (
              <button
                type="button"
                title="Clear answer"
                onClick={() => onAnswerChange('')}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={toggleDictation}
              title={speechSupported ? (listening ? 'Stop dictation' : 'Start dictation (en-US)') : 'Dictation not supported in this browser'}
              className={`rounded-md p-1.5 ${
                listening ? 'animate-pulse bg-insider-red text-white' : speechSupported ? 'text-slate-500 hover:bg-slate-100' : 'text-slate-300'
              }`}
            >
              {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
        {listening && <p className="mt-1 text-[10px] font-semibold text-insider-red">Listening… speak in English</p>}
        {speechMsg && <p className="mt-1 text-[10px] text-amber-700">{speechMsg}</p>}
      </div>

      {/* Probe style */}
      <div>
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">Probe style</div>
        <div className="flex flex-wrap gap-1.5">
          {PROBE_STYLES.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.description}
              onClick={() => setProbeStyle(p.id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                probeStyle === p.id ? 'border-insider-orange bg-orange-50 text-insider-red' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={getFollowUps}
          disabled={!canRun || loadingFollow}
          className="bg-insider-gradient flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-50"
        >
          {loadingFollow ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Radar className="h-3.5 w-3.5" />}
          Get follow-ups
        </button>
        <button
          type="button"
          onClick={evaluate}
          disabled={!canRun || loadingEval}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {loadingEval ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Gauge className="h-3.5 w-3.5" />}
          Evaluate answer
        </button>
      </div>

      {/* Follow-ups */}
      {followUps.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Ask next</span>
            {followSource && <SourceBadge source={followSource} />}
          </div>
          {followUps.map((f, i) => (
            <div key={`${f.prompt}-${i}`} className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs">
              <div className="flex items-start gap-2">
                <p className="flex-1 text-xs font-medium leading-snug text-slate-800">{f.prompt}</p>
                <CopyButton text={f.prompt} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className={`rounded border px-1.5 py-px text-[9px] font-semibold capitalize ${TARGET_STYLES[f.target]}`}>{f.target.replace('-', ' ')}</span>
                <span className="text-[10px] text-slate-500">{f.intent}</span>
              </div>
              {f.listenFor && <p className="mt-1 text-[10px] italic text-slate-400">Listen for: {f.listenFor}</p>}
              <button
                type="button"
                disabled={addedPrompts[f.prompt]}
                onClick={() => addToQueue(f.prompt)}
                className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-insider-red hover:underline disabled:text-emerald-600 disabled:no-underline"
              >
                <ListPlus className="h-3 w-3" /> {addedPrompts[f.prompt] ? 'Added to queue' : 'Add to queue'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Evaluation */}
      {evaluation && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">STAR evaluation</span>
            <div className="flex items-center gap-2">
              {evalSource && <SourceBadge source={evalSource} />}
              <span className="inline-flex items-center gap-1 rounded-md bg-insider-dark px-2 py-0.5 text-[11px] font-bold text-white">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {evaluation.score}/5
              </span>
            </div>
          </div>
          <p className="mt-1.5 text-xs leading-snug text-slate-700">{evaluation.summary}</p>

          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {(['situation', 'task', 'action', 'result'] as const).map((k) => (
              <div key={k} className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                  {STAR_ICON[evaluation.star[k].rating]} {k}
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-600">{evaluation.star[k].comment}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 space-y-1">
            {evaluation.strengths.map((s, i) => (
              <p key={`s-${i}`} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                <ThumbsUp className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" /> {s}
              </p>
            ))}
            {evaluation.gaps.map((g, i) => (
              <p key={`g-${i}`} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                <ThumbsDown className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" /> {g}
              </p>
            ))}
          </div>

          <div className="mt-2 rounded-lg border border-orange-200 bg-orange-50/60 p-2">
            <div className="flex items-start gap-2">
              <p className="flex-1 text-[11px] font-medium text-slate-700">
                <span className="font-bold text-insider-red">Suggested follow-up: </span>
                {evaluation.suggestedFollowUp}
              </p>
              <CopyButton text={evaluation.suggestedFollowUp} />
            </div>
            <div className="mt-1 flex gap-3">
              <button
                type="button"
                disabled={addedPrompts[evaluation.suggestedFollowUp]}
                onClick={() => addToQueue(evaluation.suggestedFollowUp)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-insider-red hover:underline disabled:text-emerald-600 disabled:no-underline"
              >
                <ListPlus className="h-3 w-3" /> {addedPrompts[evaluation.suggestedFollowUp] ? 'Added to queue' : 'Add to queue'}
              </button>
              {onApplyRating && (
                <button
                  type="button"
                  onClick={() => onApplyRating(evaluation.score)}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 hover:underline"
                >
                  <Star className="h-3 w-3" /> Use {evaluation.score}/5 as rating
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
