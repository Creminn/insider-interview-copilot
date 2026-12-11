import React, { useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Clock,
  Loader2,
  Mail,
  Megaphone,
  MessageCircleQuestion,
  RefreshCw,
  Swords,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import type { CandidateProfile, InsiderJobDescription } from '../../types';
import type { PersonalizedPitch, PitchAngle, ResultSource } from '../../types/interview';
import { PITCH_ANGLES, ROLE_FAMILY_LABELS, classifyCompetitor, detectRoleFamily } from '../../data/interviewFallbacks';
import { fetchPitch } from '../../services/interviewApi';
import { CopyButton, SourceBadge } from '../live/shared';

interface PitchPanelProps {
  candidate: CandidateProfile;
  jd: InsiderJobDescription | null;
}

interface CachedPitch {
  pitch: PersonalizedPitch;
  source: ResultSource;
  generatedAt: number;
}

const cacheKey = (candidateId: string, jdId: string | undefined, angle: PitchAngle) => `${candidateId}::${jdId ?? 'none'}::${angle}`;

function Section({
  icon: Icon,
  title,
  copyText,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  copyText?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <Icon className="h-3.5 w-3.5 text-insider-orange" />
          {title}
        </h4>
        {copyText && <CopyButton text={copyText} />}
      </div>
      {children}
    </section>
  );
}

export function PitchPanel({ candidate, jd }: PitchPanelProps) {
  const [angle, setAngle] = useState<PitchAngle>('growth');
  const [cache, setCache] = useState<Record<string, CachedPitch>>({});
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({});
  const [openObjection, setOpenObjection] = useState<number | null>(0);

  const key = cacheKey(candidate.id, jd?.id, angle);
  const current = cache[key];
  const isLoading = !!loadingKeys[key];
  const family = detectRoleFamily(candidate, jd);
  const competitor = classifyCompetitor(candidate.currentCompany);

  const generate = async () => {
    const requestKey = key;
    if (loadingKeys[requestKey]) return;
    setLoadingKeys((s) => ({ ...s, [requestKey]: true }));
    try {
      const result = await fetchPitch({ candidate, jd, angle });
      setCache((c) => ({ ...c, [requestKey]: { pitch: result.data, source: result.source, generatedAt: Date.now() } }));
      setOpenObjection(0);
    } finally {
      setLoadingKeys((s) => {
        const next = { ...s };
        delete next[requestKey];
        return next;
      });
    }
  };

  const pitch = current?.pitch;
  const fullPitchText = pitch
    ? [
        `30-second pitch:\n${pitch.elevatorPitch}`,
        `Tenure angle:\n${pitch.tenureAngle}`,
        `Why Insider One:\n${pitch.competitorComparisons.map((c) => `- ${c.theirPain} -> ${c.insiderEdge}`).join('\n')}`,
        `Role metrics:\n${pitch.roleMetrics.map((m) => `- ${m.label}: ${m.value}`).join('\n')}`,
        `Growth path:\n${pitch.growthPath}`,
      ].join('\n\n')
    : '';

  return (
    <div className="flex w-full max-w-[460px] flex-col gap-3 text-slate-800">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-insider-dark">
              <Megaphone className="h-4 w-4 text-insider-red" />
              Candidate pitch
            </h3>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {candidate.name} · {candidate.currentCompany}
              {jd ? ` → ${jd.title}` : ''}
            </p>
          </div>
          {current && <SourceBadge source={current.source} />}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">{ROLE_FAMILY_LABELS[family]}</span>
          {competitor.tier !== 'other' && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                competitor.tier === 'direct' ? 'bg-red-50 text-insider-red' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {competitor.tier === 'direct' ? 'Direct competitor' : 'Adjacent competitor'}
            </span>
          )}
        </div>

        {/* Angle chips */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {PITCH_ANGLES.map((a) => {
            const active = a.id === angle;
            const cached = !!cache[cacheKey(candidate.id, jd?.id, a.id)];
            return (
              <button
                key={a.id}
                type="button"
                title={a.hint}
                onClick={() => setAngle(a.id)}
                className={`relative rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-insider-orange bg-orange-50 text-insider-red'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {a.label}
                {cached && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[10px] text-slate-400">{PITCH_ANGLES.find((a) => a.id === angle)?.hint}</p>

        <button
          type="button"
          onClick={generate}
          disabled={isLoading}
          className="bg-insider-gradient mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-70"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : current ? (
            <RefreshCw className="h-3.5 w-3.5" />
          ) : (
            <Wand2 className="h-3.5 w-3.5" />
          )}
          {isLoading ? 'Generating pitch…' : current ? 'Regenerate pitch' : 'Generate pitch'}
        </button>
      </div>

      {!pitch && !isLoading && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-5 text-center">
          <Megaphone className="mx-auto h-6 w-6 text-slate-300" />
          <p className="mt-2 text-xs font-semibold text-slate-600">No pitch yet for this angle</p>
          <p className="mt-1 text-[11px] text-slate-400">Pick an angle and click Generate pitch.</p>
        </div>
      )}

      {isLoading && !pitch && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      )}

      {pitch && (
        <div className={`flex flex-col gap-3 transition-opacity ${isLoading ? 'opacity-50' : ''}`}>
          <div className="flex justify-end">
            <CopyButton text={fullPitchText} label="Copy all" />
          </div>

          <Section icon={Megaphone} title="30-second pitch" copyText={pitch.elevatorPitch}>
            <p className="text-[13px] leading-relaxed text-slate-700">{pitch.elevatorPitch}</p>
          </Section>

          <Section icon={Clock} title="Tenure angle" copyText={pitch.tenureAngle}>
            <p className="text-xs leading-relaxed text-slate-600">{pitch.tenureAngle}</p>
          </Section>

          <Section
            icon={Swords}
            title={`${candidate.currentCompany} vs Insider One`}
            copyText={pitch.competitorComparisons.map((c) => `- ${c.theirPain}\n  Insider One: ${c.insiderEdge}`).join('\n')}
          >
            <div className="space-y-2">
              {pitch.competitorComparisons.map((c, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 text-[11px] leading-snug">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-600">
                    <div className="mb-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">Their pain</div>
                    {c.theirPain}
                  </div>
                  <div className="rounded-lg border border-orange-200 bg-orange-50/60 p-2 text-slate-700">
                    <div className="mb-0.5 text-[9px] font-bold uppercase tracking-wide text-insider-red">Insider edge</div>
                    {c.insiderEdge}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            icon={BarChart3}
            title="Role metrics"
            copyText={pitch.roleMetrics.map((m) => `${m.label}: ${m.value}`).join('\n')}
          >
            <div className="grid grid-cols-2 gap-2">
              {pitch.roleMetrics.map((m, i) => (
                <div key={i} className="rounded-lg border border-slate-200 p-2">
                  <div className="text-[10px] font-semibold text-slate-400">{m.label}</div>
                  <div className="mt-0.5 text-xs font-bold text-insider-dark">{m.value}</div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] italic text-slate-400">Demo figures from insiderFacts.ts</p>
          </Section>

          <Section icon={TrendingUp} title="Growth path" copyText={pitch.growthPath}>
            <p className="text-xs leading-relaxed text-slate-600">{pitch.growthPath}</p>
          </Section>

          <Section icon={Mail} title="InMail draft" copyText={`Subject: ${pitch.inMailDraft.subject}\n\n${pitch.inMailDraft.body}`}>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              <div className="text-[11px] font-bold text-slate-700">Subject: {pitch.inMailDraft.subject}</div>
              <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-600">{pitch.inMailDraft.body}</p>
            </div>
          </Section>

          <Section
            icon={MessageCircleQuestion}
            title="Objection handling"
            copyText={pitch.objections.map((o) => `Q: ${o.objection}\nA: ${o.response}`).join('\n\n')}
          >
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {pitch.objections.map((o, i) => {
                const open = openObjection === i;
                return (
                  <div key={i}>
                    <button
                      type="button"
                      onClick={() => setOpenObjection(open ? null : i)}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <span>“{o.objection}”</span>
                      <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && (
                      <div className="flex items-start gap-2 px-2.5 pb-2.5">
                        <p className="flex-1 text-[11px] leading-relaxed text-slate-600">{o.response}</p>
                        <CopyButton text={o.response} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>
        </div>
      )}
    </div>
  );
}

export default PitchPanel;
