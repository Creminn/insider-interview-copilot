import React from 'react';
import { CheckCircle2, CloudOff, Database, ExternalLink, Globe, Search, Sparkles, XCircle, AlertTriangle, Swords, Building2, Users } from 'lucide-react';
import { BriefMeta, CompetitorClassification, InterviewDuration } from '../../types';

/** Green / red flags under a question. */
export const QuestionFlags: React.FC<{ greenFlags?: string[]; redFlags?: string[]; compact?: boolean }> = ({
  greenFlags,
  redFlags,
  compact,
}) => {
  if (!greenFlags?.length && !redFlags?.length) return null;
  return (
    <div className={`grid ${compact ? 'grid-cols-1 gap-1.5' : 'grid-cols-1 md:grid-cols-2 gap-2'} text-[11px]`}>
      {greenFlags && greenFlags.length > 0 && (
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-md p-2">
          <div className="font-semibold text-emerald-800 mb-1">Listen for</div>
          <ul className="space-y-0.5">
            {greenFlags.map((f, i) => (
              <li key={i} className="flex gap-1.5 text-slate-700 leading-snug">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {redFlags && redFlags.length > 0 && (
        <div className="bg-red-50/60 border border-red-200/80 rounded-md p-2">
          <div className="font-semibold text-[#B91C1C] mb-1">Red flags</div>
          <ul className="space-y-0.5">
            {redFlags.map((f, i) => (
              <li key={i} className="flex gap-1.5 text-slate-700 leading-snug">
                <XCircle className="w-3 h-3 text-[#E92E2F] shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/** Small pill telling the viewer how the brief was produced. */
export const BriefSourceBadge: React.FC<{ meta?: BriefMeta; generatedAt?: string }> = ({ meta, generatedAt }) => {
  const source = meta?.source || 'offline-template';
  const config = {
    'live-ai': { label: 'Live AI · web research', icon: Sparkles, cls: 'bg-orange-50 text-[#C2410C] border-orange-200' },
    'cached-ai': { label: 'AI brief · prepared', icon: Database, cls: 'bg-slate-100 text-slate-700 border-slate-200' },
    'offline-template': { label: 'Offline template', icon: CloudOff, cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  }[source];
  const Icon = config.icon;
  const when = generatedAt ? new Date(generatedAt) : null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${config.cls}`}
      title={[
        when ? `Generated ${when.toLocaleString()}` : '',
        meta?.model ? `Model: ${meta.model}` : '',
        meta?.generatedInMs ? `${(meta.generatedInMs / 1000).toFixed(1)}s` : '',
        meta?.usedCustomPrompt ? 'Custom prompt' : '',
      ]
        .filter(Boolean)
        .join(' · ')}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
};

const COMPETITOR_STYLE: Record<CompetitorClassification, { cls: string; icon: React.ElementType; title: string; body: string }> = {
  'Direct Competitor': {
    cls: 'bg-gradient-to-r from-red-50 to-orange-50 border-red-200 text-[#B91C1C]',
    icon: Swords,
    title: 'Direct competitor',
    body: 'Deep category knowledge and competitive insight. Ask about methodology, never about confidential customer or pricing details.',
  },
  'Adjacent Competitor': {
    cls: 'bg-orange-50/70 border-orange-200 text-[#C2410C]',
    icon: AlertTriangle,
    title: 'Adjacent competitor',
    body: 'Overlapping MarTech / data domain. Probe how their experience maps to Insider One’s unified CDP and journey orchestration.',
  },
  'Relevant Industry Experience': {
    cls: 'bg-sky-50 border-sky-200 text-sky-800',
    icon: Users,
    title: 'Relevant industry experience',
    body: 'Brings buyer-side or SaaS perspective. Validate how quickly they can ramp on customer engagement technology.',
  },
  'No Meaningful Competitive Relevance': {
    cls: 'bg-slate-50 border-slate-200 text-slate-700',
    icon: Building2,
    title: 'No competitive overlap',
    body: 'Focus the screen on transferable skills, pace and motivation.',
  },
};

export const CompetitorAlert: React.FC<{ status?: CompetitorClassification; company: string; compact?: boolean }> = ({
  status,
  company,
  compact,
}) => {
  if (!status) return null;
  const s = COMPETITOR_STYLE[status];
  const Icon = s.icon;
  return (
    <div className={`border rounded-xl ${compact ? 'p-2.5' : 'p-3.5'} flex gap-2.5 items-start ${s.cls}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="text-xs leading-snug">
        <div className="font-bold">
          {company}: {s.title}
        </div>
        {!compact && <div className="text-slate-600 mt-0.5">{s.body}</div>}
      </div>
    </div>
  );
};

export const WebResearch: React.FC<{ meta?: BriefMeta }> = ({ meta }) => {
  if (!meta?.webSources?.length && !meta?.searchQueries?.length) return null;
  return (
    <div className="space-y-2">
      {meta.webSources && meta.webSources.length > 0 && (
        <div className="space-y-1">
          {meta.webSources.map((s, i) => (
            <a
              key={i}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-[11px] text-slate-700 hover:text-[#E92E2F] truncate"
            >
              <Globe className="w-3 h-3 shrink-0 text-slate-400" />
              <span className="truncate">{s.title}</span>
              <ExternalLink className="w-3 h-3 shrink-0 text-slate-300" />
            </a>
          ))}
        </div>
      )}
      {meta.searchQueries && meta.searchQueries.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {meta.searchQueries.map((q, i) => (
            <span key={i} className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
              <Search className="w-2.5 h-2.5" />
              {q}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const DURATIONS: InterviewDuration[] = [15, 30, 45, 60];

export const DurationSelector: React.FC<{
  value: InterviewDuration;
  onChange: (d: InterviewDuration) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled }) => (
  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="radiogroup" aria-label="Interview length">
    {DURATIONS.map((d) => (
      <button
        key={d}
        role="radio"
        aria-checked={value === d}
        disabled={disabled}
        onClick={() => onChange(d)}
        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed ${
          value === d ? 'bg-white text-[#18181B] shadow-xs border border-slate-200' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {d} min
      </button>
    ))}
  </div>
);
