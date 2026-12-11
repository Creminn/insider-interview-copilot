import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  MapPin,
  Building2,
  Check,
  Copy,
  RefreshCw,
  FileText,
  ShieldCheck,
  AlertCircle,
  Briefcase,
  Minimize2,
  GitBranch,
  Target,
  MessageSquareQuote,
  Search,
  Timer,
  Scale,
  Globe,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { CandidateProfile, InterviewBrief, InsiderJobDescription, InterviewDuration } from '../types';
import { BriefSourceBadge, CompetitorAlert, DurationSelector, QuestionFlags, WebResearch } from './brief/BriefBits';

interface FullPageDossierViewProps {
  candidate: CandidateProfile;
  brief: InterviewBrief | null;
  matchedJd: InsiderJobDescription | null;
  allJobs: InsiderJobDescription[];
  onSelectJd: (jd: InsiderJobDescription) => void;
  onOpenRoleSelector: () => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
  onSwitchToSplit: () => void;
  onStartLive: () => void;
  notes: string;
  onChangeNotes: (notes: string) => void;
  duration: InterviewDuration;
  onChangeDuration: (d: InterviewDuration) => void;
}

const STOP = ['and', 'the', 'hybrid', 'remote', 'area', 'greater', 'base', 'united'];

function locationTokens(loc: string) {
  return (loc || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.includes(w));
}

const SectionHeader: React.FC<{ icon: React.ElementType; title: string; subtitle?: string; right?: React.ReactNode }> = ({
  icon: Icon,
  title,
  subtitle,
  right,
}) => (
  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 flex-wrap">
    <div className="flex items-start gap-2.5">
      <span className="w-8 h-8 rounded-lg bg-red-50 text-[#E92E2F] flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4" />
      </span>
      <div>
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
    {right}
  </div>
);

export const FullPageDossierView: React.FC<FullPageDossierViewProps> = ({
  candidate,
  brief,
  matchedJd,
  allJobs,
  onSelectJd,
  onOpenRoleSelector,
  onRunAnalysis,
  isAnalyzing,
  onSwitchToSplit,
  onStartLive,
  notes,
  onChangeNotes,
  duration,
  onChangeDuration,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const fullBriefText = useMemo(() => {
    if (!brief) return '';
    return `INSIDER ONE INTERVIEW BRIEF
Candidate: ${brief.candidateName} (${candidate.currentRole} at ${candidate.currentCompany})
Role: ${brief.targetRoleTitle}
Format: Recruiter screen · ${brief.interviewDuration} minutes

60-SECOND BRIEF
${brief.briefSummary.snapshot}
Strengths:
${brief.briefSummary.keyStrengths.map((s) => `- ${s}`).join('\n')}
Validate:
${brief.briefSummary.topConsiderations.map((c) => `- ${c}`).join('\n')}

MUST-ASK QUESTIONS
${brief.mustAskQuestions
  .map(
    (q, i) => `${i + 1}. ${q.question}
   Why: ${q.whyAsk}${q.greenFlags?.length ? `\n   Listen for: ${q.greenFlags.join('; ')}` : ''}${
      q.redFlags?.length ? `\n   Red flags: ${q.redFlags.join('; ')}` : ''
    }`
  )
  .join('\n')}

PERSONALIZED QUESTIONS
${brief.personalizedQuestions.map((q, i) => `${i + 1}. [${q.focusArea}] ${q.question}`).join('\n')}

AREAS TO CLARIFY
${brief.areasToClarify.map((a) => `- ${a.topic}: "${a.suggestedPrompt}"`).join('\n')}

AGENDA
${brief.interviewFlow.map((f) => `${f.timeRange} · ${f.phase}: ${f.keyAction}`).join('\n')}
${notes.trim() ? `\nNOTES\n${notes.trim()}` : ''}`.trim();
  }, [brief, candidate, notes]);

  const handleCopyAll = () => copyText(fullBriefText, 'all');

  const { locationJobs, otherJobs } = useMemo(() => {
    const keys = locationTokens(candidate.location);
    const loc: InsiderJobDescription[] = [];
    const other: InsiderJobDescription[] = [];
    (allJobs || []).forEach((j) => {
      const jl = (j.location || '').toLowerCase();
      (keys.some((k) => jl.includes(k)) ? loc : other).push(j);
    });
    return { locationJobs: loc, otherJobs: other };
  }, [allJobs, candidate.location]);

  const isLocationAligned = useMemo(() => {
    if (!matchedJd) return false;
    const jl = (matchedJd.location || '').toLowerCase();
    return locationTokens(candidate.location).some((k) => jl.includes(k)) || jl.includes('remote') || jl.includes('global');
  }, [candidate.location, matchedJd]);

  const categories = brief ? ['All', ...Array.from(new Set(brief.personalizedQuestions.map((q) => q.focusArea)))] : ['All'];
  const filteredPersonalized = brief
    ? activeCategory === 'All'
      ? brief.personalizedQuestions
      : brief.personalizedQuestions.filter((q) => q.focusArea === activeCategory)
    : [];

  const competitorStatus =
    brief?.meta?.competitorStatus ||
    brief?.competitiveIntelligence.find((c) =>
      c.companyName.toLowerCase().includes((candidate.currentCompany || '').toLowerCase().split(' ')[0])
    )?.classification;

  return (
    <div className="flex-1 w-full bg-slate-50 h-[calc(100vh-56px)] overflow-y-auto custom-scrollbar">
      {/* Action bar */}
      <div className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onSwitchToSplit}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>LinkedIn view</span>
            </button>
            {brief && !isAnalyzing && <BriefSourceBadge meta={brief.meta} generatedAt={brief.generatedAt} />}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <DurationSelector value={duration} onChange={onChangeDuration} disabled={isAnalyzing} />
            <button
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 border border-slate-300 cursor-pointer disabled:opacity-50"
              title="Regenerate with live AI web research"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>{isAnalyzing ? 'Generating…' : 'Regenerate live'}</span>
            </button>
            {brief && (
              <>
                <button
                  onClick={handleCopyAll}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 border border-slate-300 cursor-pointer"
                >
                  {copiedId === 'all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === 'all' ? 'Copied' : 'Copy brief'}</span>
                </button>
                <button
                  onClick={onStartLive}
                  className="px-3 py-1.5 bg-insider-gradient text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Start live interview</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 space-y-6 pb-20">
        {/* Hero */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-insider-gradient"></div>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pt-1">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#18181B] text-white flex items-center justify-center font-bold text-2xl shrink-0 shadow-md">
                {candidate.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold text-slate-900">{candidate.name}</h1>
                <div className="text-sm text-slate-700 font-medium">
                  {candidate.currentRole} at <span className="font-bold text-slate-900">{candidate.currentCompany}</span>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#E92E2F]" />
                    {candidate.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{candidate.experiences?.length || 0} roles on profile</span>
                  {candidate.cvUploaded && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#C2410C] font-medium">CV attached ({candidate.cvFileName})</span>
                    </>
                  )}
                </div>
                {brief && !isAnalyzing && (
                  <div className="pt-2 max-w-xl">
                    <CompetitorAlert status={competitorStatus} company={candidate.currentCompany} />
                  </div>
                )}
              </div>
            </div>

            {/* Target posting */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 min-w-[280px] md:max-w-sm space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#E92E2F]" />
                  Target posting
                </span>
                <button onClick={onOpenRoleSelector} className="text-xs font-semibold text-[#E92E2F] hover:text-[#B91C1C] underline cursor-pointer">
                  Browse all {allJobs.length} roles
                </button>
              </div>
              {allJobs.length > 0 && (
                <select
                  value={matchedJd?.id || ''}
                  onChange={(e) => {
                    const selected = allJobs.find((j) => j.id === e.target.value);
                    if (selected) onSelectJd(selected);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:ring-1 focus:ring-[#E92E2F] cursor-pointer"
                >
                  {matchedJd && !allJobs.some((j) => j.id === matchedJd.id) && (
                    <option value={matchedJd.id}>
                      [{matchedJd.location}] {matchedJd.title}
                    </option>
                  )}
                  {locationJobs.length > 0 && (
                    <optgroup label={`Near ${candidate.location}`}>
                      {locationJobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          [{j.location}] {j.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="All open postings">
                    {otherJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        [{j.location}] {j.title}
                      </option>
                    ))}
                  </optgroup>
                </select>
              )}
              {matchedJd && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80 gap-2">
                  <span className="text-slate-600 truncate">
                    {matchedJd.department} · {matchedJd.seniority}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {isLocationAligned ? (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Location match
                      </span>
                    ) : (
                      <span className="text-[11px] text-amber-700 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {matchedJd.location}
                      </span>
                    )}
                    {(matchedJd.url || matchedJd.applyUrl) && (
                      <a
                        href={matchedJd.url || matchedJd.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-[#E92E2F]"
                        title="Open in Lever"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {isAnalyzing && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
            <div className="inline-flex p-4 bg-red-50 rounded-full">
              <Sparkles className="w-8 h-8 animate-spin text-[#E92E2F]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Preparing the interview brief…</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Researching {candidate.currentCompany} and past employers on the web, matching the profile against the Insider One posting and drafting
                role-specific questions with green and red flags.
              </p>
            </div>
          </div>
        )}

        {!isAnalyzing && !brief && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <h3 className="text-base font-bold text-slate-900">No brief yet</h3>
            <p className="text-xs text-slate-500">Pick the target posting and interview length, then generate the brief.</p>
            <button onClick={onRunAnalysis} className="px-4 py-2 bg-insider-gradient text-white text-xs font-semibold rounded-lg cursor-pointer">
              Generate brief
            </button>
          </div>
        )}

        {!isAnalyzing && brief && (
          <div className="space-y-6">
            {/* 60-second brief */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <SectionHeader icon={Sparkles} title="60-second brief" subtitle="Read this right before you dial in" />
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-sm text-slate-800 leading-relaxed font-medium">
                {brief.briefSummary.snapshot}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Key strengths
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {brief.briefSummary.keyStrengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    Validate in this call
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {brief.briefSummary.topConsiderations.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Must-ask */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <SectionHeader
                icon={Target}
                title="Must-ask questions"
                subtitle={`Built from the ${brief.targetRoleTitle} requirements`}
                right={
                  <span className="text-xs font-bold text-[#E92E2F] bg-red-50 border border-red-200 px-3 py-1 rounded-full">
                    {brief.mustAskQuestions.length} questions
                  </span>
                }
              />
              <div className="grid grid-cols-1 gap-4">
                {brief.mustAskQuestions.map((q, idx) => (
                  <div key={q.id || idx} className="p-5 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#18181B] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-sm sm:text-base font-bold text-slate-900 leading-snug">“{q.question}”</div>
                          <div className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                            <strong className="text-slate-800">Why ask:</strong> {q.whyAsk}
                          </div>
                          <div className="mt-1.5 flex items-center gap-2 flex-wrap text-[11px] text-slate-500">
                            {q.roleRequirementTargeted && (
                              <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">{q.roleRequirementTargeted}</span>
                            )}
                            <span>Source: {q.source}</span>
                            <span>· {q.confidence} confidence</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => copyText(q.question, `maq-${idx}`)}
                        className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition-colors shrink-0 cursor-pointer border border-slate-200"
                        title="Copy question"
                      >
                        {copiedId === `maq-${idx}` ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="pl-10">
                      <QuestionFlags greenFlags={q.greenFlags} redFlags={q.redFlags} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Personalized */}
            {brief.personalizedQuestions.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <SectionHeader
                  icon={MessageSquareQuote}
                  title="Personalized deep-dive questions"
                  subtitle={`Based on ${candidate.name.split(' ')[0]}'s ${candidate.currentCompany} experience, metrics and career moves`}
                  right={
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                            activeCategory === cat ? 'bg-[#18181B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  }
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPersonalized.map((q, idx) => (
                    <div key={q.id || idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 flex flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#C2410C] bg-orange-50 px-2 py-0.5 rounded border border-orange-200 uppercase tracking-wide">
                          {q.focusArea}
                        </span>
                        <button
                          onClick={() => copyText(q.question, `pq-${idx}`)}
                          className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-200 cursor-pointer"
                          title="Copy question"
                        >
                          {copiedId === `pq-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <div className="text-sm font-bold text-slate-900 leading-snug">“{q.question}”</div>
                      <div className="text-xs text-slate-600">
                        <strong className="text-slate-700">Why:</strong> {q.whyAsk}
                      </div>
                      <div className="mt-auto">
                        <QuestionFlags greenFlags={q.greenFlags} redFlags={q.redFlags} compact />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Follow-up branches */}
            {brief.followUpQuestions.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <SectionHeader icon={GitBranch} title="Follow-up playbook" subtitle="If the candidate says X, ask Y" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {brief.followUpQuestions.map((f, idx) => (
                    <div key={f.id || idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900">“{f.primaryQuestion}”</div>
                        <div className="text-xs text-slate-500 mt-1">{f.context}</div>
                      </div>
                      <div className="space-y-2">
                        {f.branches.map((b, bi) => (
                          <div key={bi} className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs space-y-1">
                            <div className="text-slate-500">
                              <span className="font-semibold text-slate-700">If:</span> {b.ifCandidateSays}
                            </div>
                            <div className="text-slate-900 font-medium">
                              <span className="font-semibold text-[#E92E2F]">Then ask:</span> “{b.thenAsk}”
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Employer intelligence */}
            {brief.companyContexts?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <SectionHeader icon={Building2} title="Employer intelligence" subtitle="Scale, pace and how the experience transfers to Insider One" />
                <div className="grid grid-cols-1 gap-4">
                  {brief.companyContexts.map((cc, idx) => (
                    <div key={idx} className="p-5 rounded-xl border space-y-4 bg-slate-50 border-slate-200">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-slate-700" />
                          <h3 className="text-base font-bold text-slate-900">{cc.companyName}</h3>
                          <span className="text-xs text-slate-500">{cc.industry}</span>
                        </div>
                        {cc.isDirectCompetitor ? (
                          <span className="text-xs font-bold text-[#B91C1C] bg-red-50 border border-red-200 px-3 py-1 rounded-full">Direct competitor</span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-1 rounded-full">Not a direct competitor</span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                          <strong className="text-slate-800 block mb-1">Scale & business model</strong>
                          <p className="text-slate-600 leading-relaxed">{cc.scaleAndBusinessModel || cc.whatTheyDo}</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                          <strong className="text-slate-800 block mb-1">What it signals about the candidate</strong>
                          <p className="text-slate-600 leading-relaxed">{cc.candidatePedigreeAndPace || '—'}</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                          <strong className="text-slate-800 block mb-1">Transferability to Insider One</strong>
                          <p className="text-slate-600 leading-relaxed">{cc.transferabilityToInsiderOne || cc.whyRelevantToInsiderOne}</p>
                        </div>
                      </div>
                      {cc.bridgeQuestions && cc.bridgeQuestions.length > 0 && (
                        <div className="pt-3 border-t border-slate-200/80 space-y-2">
                          <span className="text-xs font-bold text-slate-800 block">Bridge questions</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {cc.bridgeQuestions.map((bq, bIdx) => (
                              <div key={bIdx} className="bg-white p-3 rounded-lg border border-slate-200 text-slate-800 font-medium leading-snug">
                                “{bq}”
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Areas to clarify */}
              {brief.areasToClarify?.length > 0 && (
                <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <SectionHeader icon={Search} title="Areas to clarify" subtitle="Gaps and ambiguities in the profile" />
                  <div className="space-y-3">
                    {brief.areasToClarify.map((item, idx) => (
                      <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          {item.topic}
                        </div>
                        <div className="text-slate-600">
                          <strong className="text-slate-700">Profile says:</strong> {item.observedFact}
                        </div>
                        <div className="text-slate-600">
                          <strong className="text-amber-800">Missing:</strong> {item.unclearOrMissing}
                        </div>
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-slate-900 font-medium">“{item.suggestedPrompt}”</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Role fit */}
              {(brief.roleFitEvidence?.strongEvidence?.length > 0 || brief.roleFitEvidence?.needsValidation?.length > 0) && (
                <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <SectionHeader icon={Scale} title="Role fit evidence" subtitle={`Against the ${brief.targetRoleTitle} posting`} />
                  <div className="space-y-2">
                    {brief.roleFitEvidence.strongEvidence.map((e, i) => (
                      <div key={i} className="flex gap-2 text-xs bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-900">{e.point}</div>
                          <div className="text-slate-600">{e.relevance}</div>
                        </div>
                      </div>
                    ))}
                    {brief.roleFitEvidence.needsValidation.map((v, i) => (
                      <div key={i} className="flex gap-2 text-xs bg-amber-50/60 border border-amber-200 rounded-lg p-2.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-900">{v.requirement}</div>
                          <div className="text-slate-600">{v.gapOrAmbiguity}</div>
                          <div className="text-slate-800 mt-0.5">
                            <strong>Validate:</strong> {v.howToValidate}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Flow */}
            {brief.interviewFlow?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <SectionHeader icon={Timer} title={`${brief.interviewDuration}-minute agenda`} subtitle="How to spend the call" />
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {brief.interviewFlow.map((flow, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                      <div className="font-mono font-bold text-xs text-white bg-[#18181B] px-2 py-0.5 rounded inline-block">{flow.timeRange}</div>
                      <div className="font-bold text-slate-900">{flow.phase}</div>
                      <div className="text-slate-600 leading-snug">{flow.focus}</div>
                      <div className="text-[11px] text-slate-500 italic">{flow.keyAction}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Research & sources */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <SectionHeader icon={Globe} title="Research & sources" subtitle="Where the brief's facts come from" />
              {brief.meta?.researchSummary && (
                <details className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <summary className="font-semibold text-slate-800 cursor-pointer">Web research notes</summary>
                  <div className="mt-2 whitespace-pre-wrap text-slate-600 leading-relaxed">{brief.meta.researchSummary}</div>
                </details>
              )}
              <WebResearch meta={brief.meta} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {brief.sourceCitations.map((sc, idx) => (
                  <div key={idx} className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <div className="font-semibold text-slate-800">
                      {sc.sourceName} <span className="text-slate-400 font-normal">· {sc.reliability}</span>
                    </div>
                    <div className="text-slate-500">{sc.detail}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Notes */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600" />
              Recruiter notes
            </h3>
            <span className="text-xs text-slate-400">Saved on this device</span>
          </div>
          <textarea
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder="Impressions, answers worth remembering, compensation expectations, next steps…"
            rows={4}
            className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
          />
        </section>
      </div>
    </div>
  );
};
