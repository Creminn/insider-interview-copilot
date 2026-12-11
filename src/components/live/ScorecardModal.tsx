import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, FileCheck2, Loader2, RefreshCw, X } from 'lucide-react';
import type { CandidateProfile, InsiderJobDescription } from '../../types';
import type { LiveQuestionState, ResultSource, ScorecardData, ScorecardRecommendation } from '../../types/interview';
import { averageRating } from '../../data/interviewFallbacks';
import { fetchScorecard } from '../../services/interviewApi';
import { CopyButton, SourceBadge } from './shared';

interface ScorecardModalProps {
  open: boolean;
  onClose: () => void;
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
  questions: LiveQuestionState[];
  overallNotes: string;
  onOverallNotesChange: (notes: string) => void;
}

const REC_STYLES: Record<ScorecardRecommendation, string> = {
  'Strong Yes': 'bg-emerald-600 text-white',
  Yes: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Lean No': 'bg-amber-50 text-amber-700 border border-amber-200',
  No: 'bg-red-50 text-insider-red border border-red-200',
  'Not rated': 'bg-slate-100 text-slate-600 border border-slate-200',
};

export function ScorecardModal({ open, onClose, candidate, jd, questions, overallNotes, onOverallNotesChange }: ScorecardModalProps) {
  const [result, setResult] = useState<{ data: ScorecardData; source: ResultSource } | null>(null);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);

  const generate = async () => {
    const id = ++reqId.current;
    setLoading(true);
    try {
      const res = await fetchScorecard({ candidate, jd, questions, overallNotes });
      if (id === reqId.current) setResult(res);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  // Generate once each time the modal opens.
  useEffect(() => {
    if (open) {
      setResult(null);
      generate();
    } else {
      reqId.current++;
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const asked = questions.filter((q) => q.asked).length;
  const avg = averageRating(questions);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-insider-dark">
              <FileCheck2 className="h-4 w-4 text-insider-red" /> Recruiter screen scorecard
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {candidate.name} · {jd?.title || candidate.currentRole} · {asked}/{questions.length} questions asked
              {avg !== null ? ` · avg ${avg}/5` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {result && <SourceBadge source={result.source} />}
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Overall notes */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Overall recruiter notes</label>
            <div className="mt-1 flex gap-2">
              <textarea
                value={overallNotes}
                onChange={(e) => onOverallNotesChange(e.target.value)}
                rows={2}
                placeholder="Compensation expectations, notice period, overall impression…"
                className="flex-1 resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-insider-orange focus:outline-none"
              />
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="bg-insider-gradient inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                Regenerate
              </button>
            </div>
          </div>

          {loading && !result && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-insider-orange" />
              <p className="text-xs">Compiling scorecard…</p>
            </div>
          )}

          {result && (
            <div className={`space-y-4 ${loading ? 'opacity-50' : ''}`}>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <Award className="h-5 w-5 text-insider-orange" />
                <span className="text-xs font-semibold text-slate-600">Recommendation</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${REC_STYLES[result.data.recommendation]}`}>
                  {result.data.recommendation}
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Highlights
                  </h4>
                  <ul className="space-y-1.5">
                    {result.data.highlights.map((h, i) => (
                      <li key={i} className="text-xs leading-snug text-slate-700">• {h}</li>
                    ))}
                    {!result.data.highlights.length && <li className="text-xs text-slate-400">None recorded</li>}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Concerns
                  </h4>
                  <ul className="space-y-1.5">
                    {result.data.concerns.map((c, i) => (
                      <li key={i} className="text-xs leading-snug text-slate-700">• {c}</li>
                    ))}
                    {!result.data.concerns.length && <li className="text-xs text-slate-400">None recorded</li>}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Markdown for ATS</span>
                  <CopyButton text={result.data.summaryMarkdown} label="Copy Markdown" />
                </div>
                <pre className="custom-scrollbar max-h-72 overflow-auto whitespace-pre-wrap bg-slate-50 px-3 py-2.5 font-mono text-[11px] leading-relaxed text-slate-700">
                  {result.data.summaryMarkdown}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
