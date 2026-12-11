import React, { useState } from 'react';
import { CheckCircle2, Circle, ClipboardList, Plus, Star, StickyNote, Trash2 } from 'lucide-react';
import type { LiveQuestionState } from '../../types/interview';

interface QuestionQueueProps {
  questions: LiveQuestionState[];
  activeQuestionId: string | null;
  hasBrief: boolean;
  onSelect: (questionId: string | null) => void;
  onUpdate: (questionId: string, patch: Partial<LiveQuestionState>) => void;
  onAddCustom: (text: string) => void;
  onRemove: (questionId: string) => void;
}

const SOURCE_STYLES: Record<LiveQuestionState['source'], { label: string; cls: string }> = {
  'must-ask': { label: 'Must-ask', cls: 'bg-red-50 text-insider-red border-red-100' },
  personalized: { label: 'Personalized', cls: 'bg-orange-50 text-orange-700 border-orange-100' },
  custom: { label: 'Custom', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
};

export function StarRatingInput({ value, onChange, size = 'sm' }: { value?: number; onChange: (v: number | undefined) => void; size?: 'sm' | 'md' }) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;
  const cls = size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          title={`${n}/5`}
          onMouseEnter={() => setHover(n)}
          onClick={(e) => {
            e.stopPropagation();
            onChange(value === n ? undefined : n);
          }}
          className="p-0.5"
        >
          <Star className={`${cls} ${n <= shown ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>
      ))}
    </div>
  );
}

export function QuestionQueue({ questions, activeQuestionId, hasBrief, onSelect, onUpdate, onAddCustom, onRemove }: QuestionQueueProps) {
  const [draft, setDraft] = useState('');
  const askedCount = questions.filter((q) => q.asked).length;
  const mustAsk = questions.filter((q) => q.source === 'must-ask');
  const mustAskDone = mustAsk.filter((q) => q.asked).length;

  const submit = () => {
    if (!draft.trim()) return;
    onAddCustom(draft);
    setDraft('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <h3 className="flex items-center gap-1.5 text-xs font-bold text-insider-dark">
          <ClipboardList className="h-4 w-4 text-insider-red" />
          Question queue
        </h3>
        <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
          {mustAsk.length > 0 && (
            <span className={mustAskDone === mustAsk.length ? 'text-emerald-600' : ''}>
              Must-ask {mustAskDone}/{mustAsk.length}
            </span>
          )}
          <span>Asked {askedCount}/{questions.length}</span>
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 pb-2">
        {!hasBrief && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center">
            <p className="text-xs font-semibold text-slate-600">No interview brief yet</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Generate a brief first to load must-ask and personalized questions. You can still add custom questions below.
            </p>
          </div>
        )}

        {questions.map((q) => {
          const active = q.questionId === activeQuestionId;
          const src = SOURCE_STYLES[q.source];
          return (
            <div
              key={q.questionId}
              onClick={() => onSelect(active ? null : q.questionId)}
              className={`cursor-pointer rounded-xl border p-2.5 transition-colors ${
                active
                  ? 'border-insider-orange bg-orange-50/40 shadow-xs'
                  : q.asked
                    ? 'border-slate-200 bg-slate-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  title={q.asked ? 'Mark as not asked' : 'Mark asked'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate(q.questionId, { asked: !q.asked });
                  }}
                  className="mt-0.5 shrink-0"
                >
                  {q.asked ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4 text-slate-300 hover:text-slate-500" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs leading-snug ${q.asked && !active ? 'text-slate-500' : 'font-medium text-slate-800'}`}>{q.text}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded border px-1.5 py-px text-[9px] font-semibold ${src.cls}`}>{src.label}</span>
                    {q.rating !== undefined && <span className="text-[10px] font-semibold text-amber-600">{q.rating}/5</span>}
                    {q.answer?.trim() && <span className="text-[10px] text-slate-400">Answer captured</span>}
                    {q.notes?.trim() && <StickyNote className="h-3 w-3 text-slate-400" />}
                  </div>
                </div>
                {q.source === 'custom' && (
                  <button
                    type="button"
                    title="Remove question"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(q.questionId);
                    }}
                    className="shrink-0 rounded p-0.5 text-slate-300 hover:bg-slate-100 hover:text-slate-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {active && (
                <div className="mt-2.5 space-y-2 border-t border-orange-100 pt-2.5" onClick={(e) => e.stopPropagation()}>
                  {q.whyAsk && <p className="text-[11px] italic leading-snug text-slate-500">Why ask: {q.whyAsk}</p>}
                  <div className="flex items-center justify-between gap-2">
                    <StarRatingInput value={q.rating} onChange={(rating) => onUpdate(q.questionId, { rating })} size="md" />
                    <button
                      type="button"
                      onClick={() => onUpdate(q.questionId, { asked: !q.asked })}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        q.asked ? 'bg-emerald-50 text-emerald-700' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {q.asked ? 'Asked' : 'Mark asked'}
                    </button>
                  </div>
                  <textarea
                    value={q.notes}
                    onChange={(e) => onUpdate(q.questionId, { notes: e.target.value })}
                    rows={2}
                    placeholder="Notes for this question…"
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700 placeholder:text-slate-400 focus:border-insider-orange focus:outline-none"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5 border-t border-slate-100 px-4 py-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Add a custom question…"
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs placeholder:text-slate-400 focus:border-insider-orange focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!draft.trim()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </div>
  );
}
