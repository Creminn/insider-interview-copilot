import React, { useState } from 'react';
import { 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Upload, 
  Search, 
  Clock, 
  Copy, 
  Check, 
  FileText, 
  Building, 
  AlertCircle, 
  HelpCircle, 
  Layers, 
  Share2,
  FileCheck,
  TrendingUp,
  ShieldCheck,
  Briefcase,
  Maximize2,
  ChevronRight,
  ArrowRight,
  RefreshCw,
  MapPin,
  NotebookPen,
  Megaphone,
  ListChecks
} from 'lucide-react';
import { BriefSourceBadge, CompetitorAlert, DurationSelector, QuestionFlags, WebResearch } from './brief/BriefBits';
import { 
  CandidateProfile, 
  InterviewBrief, 
  InterviewDuration, 
  InterviewStage, 
  InsiderJobDescription 
} from '../types';

interface SidebarProps {
  candidate: CandidateProfile;
  brief: InterviewBrief | null;
  targetRole: string;
  onChangeTargetRole: (role: string) => void;
  matchedJd: InsiderJobDescription | null;
  onOpenRoleSelector: () => void;
  allJobs?: InsiderJobDescription[];
  onSelectJd?: (jd: InsiderJobDescription) => void;
  matchedReason?: string;
  interviewStage?: InterviewStage;
  onChangeStage?: (stage: InterviewStage) => void;
  interviewDuration?: InterviewDuration;
  onChangeDuration?: (duration: InterviewDuration) => void;
  onOpenCvModal: () => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
  onOpenFullPage?: () => void;
  notes: string;
  onChangeNotes: (notes: string) => void;
  pitchPanel?: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({
  candidate,
  brief,
  targetRole,
  onChangeTargetRole,
  matchedJd,
  onOpenRoleSelector,
  allJobs,
  onSelectJd,
  matchedReason,
  interviewStage = "Recruiter Screen",
  onChangeStage,
  interviewDuration = 30,
  onChangeDuration,
  onOpenCvModal,
  onRunAnalysis,
  isAnalyzing,
  onOpenFullPage,
  notes,
  onChangeNotes,
  pitchPanel
}) => {
  const [activeTab, setActiveTab] = useState<'prep' | 'pitch' | 'notes'>('prep');
  // Collapsible section state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    brief: true,
    mustAsk: true,
    personalized: true,
    followUp: true,
    competitive: true,
    companyContext: true,
    areasToClarify: true,
    roleFit: true,
    interviewFlow: true,
    sources: true
  });

  const [copiedQuestionId, setCopiedQuestionId] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [activeQuestionCategory, setActiveQuestionCategory] = useState<string>('All');

  // Split all open jobs by candidate location match for the quick dropdown
  const { locationJobs, otherJobs } = React.useMemo(() => {
    if (!allJobs || allJobs.length === 0) return { locationJobs: [], otherJobs: [] };
    const locLower = (candidate.location || '').toLowerCase();
    const locKeys = locLower
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2 && !['and', 'the', 'hybrid', 'remote', 'area', 'greater', 'base'].includes(w));
    
    const locMatched: InsiderJobDescription[] = [];
    const others: InsiderJobDescription[] = [];

    allJobs.forEach(j => {
      const jLoc = (j.location || '').toLowerCase();
      const jTitle = (j.title || '').toLowerCase();
      const matches = locKeys.some(k => jLoc.includes(k) || jTitle.includes(k));
      if (matches) {
        locMatched.push(j);
      } else {
        others.push(j);
      }
    });

    return { locationJobs: locMatched, otherJobs: others };
  }, [allJobs, candidate.location]);

  const isLocationAligned = React.useMemo(() => {
    if (!matchedJd) return false;
    const cLoc = (candidate.location || '').toLowerCase();
    const jLoc = (matchedJd.location || '').toLowerCase();
    const keys = cLoc.split(/[^a-z0-9]+/).filter(w => w.length > 2 && !['and', 'the', 'hybrid', 'remote', 'area', 'greater', 'base'].includes(w));
    return keys.some(k => jLoc.includes(k)) || 
      jLoc.includes('remote') || 
      jLoc.includes('global') || 
      (cLoc.includes('london') && jLoc.includes('united kingdom')) || 
      (cLoc.includes('new york') && jLoc.includes('united states')) ||
      (cLoc.includes('turkey') && jLoc.includes('turkiye')) ||
      (cLoc.includes('france') && jLoc.includes('paris'));
  }, [candidate.location, matchedJd]);

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedQuestionId(id);
    setTimeout(() => setCopiedQuestionId(null), 1800);
  };

  const handleCopyFullBrief = () => {
    if (!brief) return;
    const text = `
# INSIDER ONE INTERVIEW COPILOT: ${candidate.name}
Role: ${targetRole} | Recruiter screen | ${interviewDuration} min

## 60-SECOND BRIEF
${brief.briefSummary.snapshot}

Key Strengths:
${brief.briefSummary.keyStrengths.map(s => `- ${s}`).join('\n')}

Top Considerations:
${brief.briefSummary.topConsiderations.map(c => `- ${c}`).join('\n')}

## MUST-ASK QUESTIONS
${brief.mustAskQuestions.map((q, i) => `${i + 1}. ${q.question}\n   Why ask: ${q.whyAsk}\n   Source: ${q.source} (${q.confidence} confidence)`).join('\n\n')}

## AREAS TO CLARIFY
${brief.areasToClarify.map(a => `- ${a.topic}: ${a.suggestedPrompt} (Fact: ${a.observedFact})`).join('\n')}

## COMPETITIVE BACKGROUND
${brief.competitiveIntelligence.map(c => `${c.companyName} (${c.classification}): ${c.whyRelevant}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const categories = brief 
    ? ['All', ...Array.from(new Set(brief.personalizedQuestions.map(q => q.focusArea)))]
    : ['All'];

  const filteredPersonalizedQuestions = brief
    ? activeQuestionCategory === 'All'
      ? brief.personalizedQuestions
      : brief.personalizedQuestions.filter(q => q.focusArea === activeQuestionCategory)
    : [];

  return (
    <aside className="w-full h-full bg-white flex flex-col border-l border-slate-200 text-slate-800 text-sm min-h-0 select-text">
      {/* Top Header Section */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-insider-gradient text-white text-[9px] font-black flex items-center justify-center">I</span>
            INSIDER ONE INTERVIEW COPILOT
          </span>
          {brief && (
            <button
              onClick={handleCopyFullBrief}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium transition-colors px-1.5 py-0.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Copy the brief as text"
            >
              {copiedBrief ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedBrief ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>

        {/* Candidate Info Lockup */}
        <div className="mb-3">
          <h2 className="text-base font-bold text-slate-900 leading-tight">
            {candidate.name}
          </h2>
          <div className="text-xs text-slate-600 mt-0.5 leading-snug">
            {candidate.currentRole} at <span className="font-medium text-slate-900">{candidate.currentCompany}</span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
            <span>{candidate.location}</span>
            <span aria-hidden="true">·</span>
            <span>{candidate.isCustom ? 'Imported profile' : 'LinkedIn profile detected'}</span>
          </div>
        </div>

        {/* Primary actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (brief && onOpenFullPage) {
                onOpenFullPage();
              } else {
                onRunAnalysis();
              }
            }}
            disabled={isAnalyzing}
            className="flex-1 py-2.5 px-3 bg-insider-gradient disabled:opacity-60 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer hover:shadow-md"
          >
            {brief && !isAnalyzing ? <Maximize2 className="w-4 h-4" /> : <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />}
            <span className="font-bold text-xs sm:text-sm truncate">
              {isAnalyzing ? 'Preparing brief…' : brief ? 'Open full dossier' : 'Prepare interview'}
            </span>
          </button>

          {brief && (
            <button
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="p-2.5 bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 rounded-lg transition-colors border border-slate-200 shrink-0 cursor-pointer disabled:opacity-50"
              title="Regenerate live with AI web research"
            >
              <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
        {brief && !isAnalyzing && (
          <div className="mt-2 flex items-center justify-between">
            <BriefSourceBadge meta={brief.meta} generatedAt={brief.generatedAt} />
            <span className="text-[10px] text-slate-400">{new Date(brief.generatedAt).toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* Configuration Controls Bar */}
      <div className="p-4 border-b border-slate-200 bg-white shrink-0 space-y-3">
        {/* Role & Matched Open Job Posting (Matching Candidate Location & Role) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <label htmlFor="role-select" className="flex items-center gap-1.5">
              <span>TARGET JOB POSTING</span>
              <span className="text-[10px] font-normal text-slate-500">(Role & Location Matched)</span>
            </label>
            <button
              onClick={onOpenRoleSelector}
              className="text-[#E92E2F] hover:text-[#B91C1C] font-semibold underline transition-colors cursor-pointer text-xs"
            >
              Browse {allJobs?.length || ''} roles
            </button>
          </div>

          {/* Quick Dropdown: Switch posting manually anytime */}
          {allJobs && allJobs.length > 0 && (
            <div>
              <select
                id="role-select"
                value={matchedJd?.id || ''}
                onChange={(e) => {
                  const selected = allJobs.find(j => j.id === e.target.value);
                  if (selected && onSelectJd) {
                    onSelectJd(selected);
                  }
                }}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:ring-1 focus:ring-[#18181B] transition-all cursor-pointer"
                title="Pick any open Insider One posting"
              >
                {matchedJd && !allJobs.some(j => j.id === matchedJd.id) && (
                  <option value={matchedJd.id}>
                    [{matchedJd.location}] {matchedJd.title} (Selected)
                  </option>
                )}
                {locationJobs.length > 0 && (
                  <optgroup label={`📍 Candidate Location Matches (${candidate.location})`}>
                    {locationJobs.map(j => (
                      <option key={j.id} value={j.id}>
                        [{j.location}] {j.title}
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="🌐 All Insider One Open Postings">
                  {otherJobs.map(j => (
                    <option key={j.id} value={j.id}>
                      [{j.location}] {j.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          )}

          {/* Active Matched Job Card with Location Alignment Badge */}
          {matchedJd ? (
            <div className="bg-slate-50/90 border border-slate-200 rounded-lg p-2.5 text-xs space-y-1.5">
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 leading-snug truncate flex items-center gap-1.5">
                    <span className="truncate">{matchedJd.title}</span>
                    {matchedJd.isLive && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300 shrink-0">
                        Live ATS
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-slate-700 font-medium">{matchedJd.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1 font-semibold text-slate-800">
                      <MapPin className="w-3 h-3 text-[#E92E2F] shrink-0" />
                      {matchedJd.location}
                    </span>
                  </div>
                </div>
                <button
                  onClick={onOpenRoleSelector}
                  className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
                  title="Browse and change the posting"
                >
                  Change
                </button>
              </div>

              {/* Location Match Confirmation Badge */}
              <div className="pt-1.5 border-t border-slate-200/80 flex items-center gap-1.5 text-[11px]">
                {isLocationAligned ? (
                  <span className="text-emerald-700 flex items-center gap-1 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Location match: {candidate.location} ↔ {matchedJd.location}</span>
                  </span>
                ) : (
                  <span className="text-amber-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Different location: {matchedJd.location}</span>
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="relative">
              <input
                id="role-input"
                type="text"
                value={targetRole}
                onChange={(e) => onChangeTargetRole(e.target.value)}
                placeholder="e.g. Enterprise Account Executive..."
                className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white"
              />
            </div>
          )}
        </div>

        {/* Optional CV Trigger */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-slate-600">
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {candidate.cvUploaded ? `CV Uploaded (${candidate.cvFileName})` : 'CV: Optional'}
            </span>
          </div>
          <button
            onClick={onOpenCvModal}
            className="text-xs text-slate-700 hover:text-slate-950 font-medium underline transition-colors"
          >
            {candidate.cvUploaded ? 'Replace CV' : 'Upload CV'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
          <span className="text-slate-600 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Recruiter screen
          </span>
          <DurationSelector
            value={interviewDuration}
            onChange={(d) => onChangeDuration?.(d)}
            disabled={isAnalyzing}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white shrink-0 px-2" role="tablist">
        {([
          { id: 'prep', label: 'Interview prep', icon: ListChecks },
          { id: 'pitch', label: 'Pitch Insider', icon: Megaphone },
          { id: 'notes', label: 'Notes', icon: NotebookPen },
        ] as const).map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'border-[#E92E2F] text-[#18181B]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
            {t.id === 'notes' && notes.trim() && <span className="w-1.5 h-1.5 rounded-full bg-[#FF6126]" />}
          </button>
        ))}
      </div>

      {activeTab === 'pitch' && (
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4">
          {pitchPanel || <div className="text-xs text-slate-500">Pitch generator unavailable.</div>}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="flex-1 min-h-0 flex flex-col p-4 gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">Notes on {candidate.name}</span>
            <span className="text-slate-400">Saved on this device</span>
          </div>
          <textarea
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder="Impressions, answers worth remembering, compensation expectations, next steps…"
            className="flex-1 min-h-[240px] w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#E92E2F] resize-none"
          />
        </div>
      )}

      {/* Main Scrollable Content */}
      {activeTab === 'prep' && (
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {brief && !isAnalyzing && (
          <CompetitorAlert
            status={brief.meta?.competitorStatus || brief.competitiveIntelligence.find(c => c.companyName.toLowerCase().includes((candidate.currentCompany || '').toLowerCase().split(' ')[0]))?.classification}
            company={candidate.currentCompany}
            compact
          />
        )}
        {/* Loading State Skeleton */}
        {isAnalyzing && (
          <div className="py-8 space-y-4 text-center">
            <div className="inline-flex p-3 bg-slate-100 rounded-full text-slate-700 animate-pulse">
              <Sparkles className="w-6 h-6 animate-spin" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-900">
                Synthesizing Recruiter Brief
              </div>
              <div className="text-xs text-slate-500 max-w-xs mx-auto">
                Researching the candidate's employers on the web, comparing the profile with the Insider One posting and drafting evidence-backed questions…
              </div>
            </div>
            <div className="space-y-2 pt-2 max-w-sm mx-auto text-left">
              <div className="h-3 bg-slate-200 rounded animate-pulse w-3/4"></div>
              <div className="h-3 bg-slate-200 rounded animate-pulse w-full"></div>
              <div className="h-3 bg-slate-200 rounded animate-pulse w-5/6"></div>
            </div>
          </div>
        )}

        {/* Populated Brief View */}
        {!isAnalyzing && brief && (
          <>
            {/* 1. 60-Second Brief */}
            <section className="bg-slate-50 rounded-lg p-3.5 border border-slate-200/80">
              <div 
                onClick={() => toggleSection('brief')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 text-sm">⭐</span>
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    60-SECOND BRIEF
                  </h3>
                </div>
                {openSections.brief ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.brief && (
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 space-y-2.5 text-xs text-slate-700">
                  <p className="leading-relaxed font-normal text-slate-800">
                    {brief.briefSummary.snapshot}
                  </p>

                  <div>
                    <span className="font-semibold text-slate-900 block mb-1">Key Strengths & Evidence:</span>
                    <ul className="space-y-1 list-disc pl-4 text-slate-700">
                      {brief.briefSummary.keyStrengths.map((str, idx) => (
                        <li key={idx} className="leading-snug">{str}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-900 block mb-1">Top Considerations:</span>
                    <ul className="space-y-1 list-disc pl-4 text-slate-600">
                      {brief.briefSummary.topConsiderations.map((con, idx) => (
                        <li key={idx} className="leading-snug">{con}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

            {/* 2. Must-Ask Questions */}
            <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
              <div 
                onClick={() => toggleSection('mustAsk')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-rose-600 text-sm">🎯</span>
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    MUST-ASK QUESTIONS ({brief.mustAskQuestions.length})
                  </h3>
                </div>
                {openSections.mustAsk ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.mustAsk && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3">
                  {brief.mustAskQuestions.map((q, idx) => (
                    <div 
                      key={q.id || idx}
                      className="p-3 bg-slate-50/80 rounded-md border border-slate-200/60 relative group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-slate-900 text-xs leading-snug">
                          {idx + 1}. "{q.question}"
                        </div>
                        <button
                          onClick={() => copyToClipboard(q.question, q.id)}
                          className="shrink-0 text-slate-400 hover:text-slate-800 transition-colors p-1"
                          title="Copy question"
                        >
                          {copiedQuestionId === q.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-200/50 text-[11px] space-y-1">
                        <div className="text-slate-600">
                          <strong className="text-slate-800 font-medium">Why ask:</strong> {q.whyAsk}
                        </div>
                        <div className="flex items-center gap-2 text-slate-500">
                          <span>Source: {q.source}</span>
                          <span aria-hidden="true">·</span>
                          <span>Confidence: {q.confidence}</span>
                          {q.roleRequirementTargeted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[150px]" title={q.roleRequirementTargeted}>
                                Req: {q.roleRequirementTargeted}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="pt-1.5">
                          <QuestionFlags greenFlags={q.greenFlags} redFlags={q.redFlags} compact />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. Personalized Questions */}
            <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
              <div 
                onClick={() => toggleSection('personalized')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sky-600 text-sm">💬</span>
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    PERSONALIZED QUESTIONS ({brief.personalizedQuestions.length})
                  </h3>
                </div>
                {openSections.personalized ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.personalized && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3">
                  {/* Category Filter Tabs */}
                  {categories.length > 2 && (
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
                      {categories.map(cat => (
                        <button
                          key={cat}
                          onClick={() => setActiveQuestionCategory(cat)}
                          className={`px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                            activeQuestionCategory === cat
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {filteredPersonalizedQuestions.map((q, idx) => (
                      <div key={q.id || idx} className="p-2.5 bg-slate-50/60 rounded border border-slate-200/50">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-medium text-slate-900 leading-snug">
                            "{q.question}"
                          </div>
                          <button
                            onClick={() => copyToClipboard(q.question, q.id)}
                            className="text-slate-400 hover:text-slate-800 transition-colors p-1"
                            title="Copy question"
                          >
                            {copiedQuestionId === q.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="mt-1.5 text-[11px] text-slate-600">
                          <strong className="text-slate-700 font-medium">Why ask:</strong> {q.whyAsk}
                        </div>
                        <div className="mt-1 text-[10px] text-slate-500 flex items-center gap-2">
                          <span>Focus: {q.focusArea}</span>
                          <span aria-hidden="true">·</span>
                          <span>Source: {q.source}</span>
                        </div>
                        {(q.greenFlags?.length || q.redFlags?.length) ? (
                          <div className="mt-1.5">
                            <QuestionFlags greenFlags={q.greenFlags} redFlags={q.redFlags} compact />
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 4. Follow-Up Questions (Branching Logic) */}
            {brief.followUpQuestions.length > 0 && (
              <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
                <div 
                  onClick={() => toggleSection('followUp')}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-600 text-sm">↪</span>
                    <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                      FOLLOW-UP QUESTIONS
                    </h3>
                  </div>
                  {openSections.followUp ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>

                {openSections.followUp && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3">
                    {brief.followUpQuestions.map((fu, idx) => (
                      <div key={fu.id || idx} className="p-3 bg-slate-50 rounded-md border border-slate-200/60">
                        <div className="text-xs font-semibold text-slate-900 mb-1">
                          Primary: "{fu.primaryQuestion}"
                        </div>
                        {fu.context && (
                          <div className="text-[11px] text-slate-500 mb-2 italic">
                            Context: {fu.context}
                          </div>
                        )}
                        <div className="space-y-1.5 pl-2 border-l-2 border-slate-300">
                          {fu.branches.map((b, bIdx) => (
                            <div key={bIdx} className="text-xs text-slate-700">
                              <span className="font-semibold text-slate-900">{b.ifCandidateSays}:</span>
                              <div className="text-slate-800 mt-0.5 bg-white p-1.5 rounded border border-slate-200">
                                ↪ "{b.thenAsk}"
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 5. Competitive Background */}
            {brief.competitiveIntelligence.length > 0 && (
              <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
                <div 
                  onClick={() => toggleSection('competitive')}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-amber-600 text-sm">⚡</span>
                    <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                      COMPETITIVE BACKGROUND ({brief.competitiveIntelligence.length})
                    </h3>
                  </div>
                  {openSections.competitive ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>

                {openSections.competitive && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3">
                    {brief.competitiveIntelligence.map((comp, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-md border border-slate-200/70 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{comp.companyName}</span>
                          <span className="text-[11px] font-semibold text-slate-700">
                            {comp.classification}
                          </span>
                        </div>

                        <div className="text-xs text-slate-700 space-y-1">
                          <div>
                            <strong className="text-slate-900 font-medium">What they do:</strong> {comp.whatTheyDo}
                          </div>
                          <div>
                            <strong className="text-slate-900 font-medium">Why relevant to Insider One:</strong> {comp.whyRelevant}
                          </div>
                          <div>
                            <strong className="text-slate-900 font-medium">Candidate's transferable perspective:</strong> {comp.candidateTransferablePerspective}
                          </div>
                        </div>

                        {comp.strategicQuestions && comp.strategicQuestions.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/50">
                            <span className="text-[11px] font-semibold text-slate-900 block mb-1">
                              Targeted Questions (without testing Insider One trivia):
                            </span>
                            <div className="space-y-1.5">
                              {comp.strategicQuestions.map((sq, sqIdx) => (
                                <div key={sqIdx} className="text-xs text-slate-800 bg-white p-2 rounded border border-slate-200 flex items-start justify-between gap-2">
                                  <span>"{sq}"</span>
                                  <button
                                    onClick={() => copyToClipboard(sq, `cq-${idx}-${sqIdx}`)}
                                    className="shrink-0 text-slate-400 hover:text-slate-700 p-0.5"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 6. Company & Employer Intelligence */}
            {brief.companyContexts.length > 0 && (
              <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
                <div 
                  onClick={() => toggleSection('companyContext')}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600 text-sm">🏢</span>
                    <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                      EMPLOYER INTELLIGENCE ({brief.companyContexts.length})
                    </h3>
                  </div>
                  {openSections.companyContext ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>

                {openSections.companyContext && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3">
                    {brief.companyContexts.map((cc, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 text-xs space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-1.5">
                          <strong className="text-slate-900 font-bold">{cc.companyName}</strong>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            cc.isDirectCompetitor 
                              ? 'bg-red-100 text-red-800 border border-red-200' 
                              : 'bg-blue-50 text-blue-800 border border-blue-200'
                          }`}>
                            {cc.isDirectCompetitor ? 'Direct Competitor' : 'Non-Direct Competitor'}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-500 italic">
                          {cc.industry}
                        </div>

                        <div className="space-y-1.5 text-slate-700 text-xs">
                          <div>
                            <span className="text-slate-900 font-semibold">Scale & Model:</span>{' '}
                            <span className="text-slate-600">{cc.scaleAndBusinessModel || cc.whatTheyDo}</span>
                          </div>

                          {cc.candidatePedigreeAndPace && (
                            <div>
                              <span className="text-slate-900 font-semibold">Candidate Pedigree & Pace:</span>{' '}
                              <span className="text-slate-600">{cc.candidatePedigreeAndPace}</span>
                            </div>
                          )}

                          <div>
                            <span className="text-emerald-900 font-semibold">Transferability to Insider:</span>{' '}
                            <span className="text-emerald-800">{cc.transferabilityToInsiderOne || cc.whyRelevantToInsiderOne}</span>
                          </div>
                        </div>

                        {cc.bridgeQuestions && cc.bridgeQuestions.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/60 space-y-1.5">
                            <span className="text-[11px] font-bold text-slate-900 block">
                              HR Screen Bridge Questions:
                            </span>
                            {cc.bridgeQuestions.map((bq, bIdx) => (
                              <div key={bIdx} className="p-2 bg-white rounded border border-slate-200 flex items-start justify-between gap-2 text-xs text-slate-800">
                                <span>"{bq}"</span>
                                <button
                                  onClick={() => copyToClipboard(bq, `sb-bq-${idx}-${bIdx}`)}
                                  className="text-slate-400 hover:text-slate-700 shrink-0 p-0.5 cursor-pointer"
                                  title="Copy question"
                                >
                                  {copiedQuestionId === `sb-bq-${idx}-${bIdx}` ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 7. Areas to Clarify */}
            <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
              <div 
                onClick={() => toggleSection('areasToClarify')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 text-sm">🔎</span>
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    AREAS TO CLARIFY ({brief.areasToClarify.length})
                  </h3>
                </div>
                {openSections.areasToClarify ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.areasToClarify && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2.5">
                  <p className="text-[11px] text-slate-500 italic">
                    Gaps or ambiguities to validate constructively during the interview:
                  </p>
                  {brief.areasToClarify.map((area, idx) => (
                    <div key={area.id || idx} className="p-2.5 bg-amber-50/50 rounded border border-amber-200/70 text-xs space-y-1">
                      <div className="font-semibold text-slate-900">
                        {area.topic}
                      </div>
                      <div className="text-slate-600 text-[11px]">
                        <strong className="text-slate-700">Profile states:</strong> {area.observedFact}
                      </div>
                      <div className="text-slate-600 text-[11px]">
                        <strong className="text-slate-700">Missing / Unclear:</strong> {area.unclearOrMissing}
                      </div>
                      <div className="pt-1 text-slate-900 font-medium bg-white p-2 rounded border border-amber-200/60 flex items-start justify-between gap-2">
                        <span>"{area.suggestedPrompt}"</span>
                        <button
                          onClick={() => copyToClipboard(area.suggestedPrompt, `atc-${idx}`)}
                          className="shrink-0 text-slate-400 hover:text-slate-700 p-0.5"
                          title="Copy prompt"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 8. Role Fit Evidence */}
            <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
              <div 
                onClick={() => toggleSection('roleFit')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 text-sm">🎯</span>
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    ROLE FIT EVIDENCE
                  </h3>
                </div>
                {openSections.roleFit ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.roleFit && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Strong Evidence
                    </span>
                    <ul className="space-y-1.5 pl-3 border-l-2 border-emerald-300">
                      {brief.roleFitEvidence.strongEvidence.map((se, idx) => (
                        <li key={idx} className="text-slate-700 leading-snug">
                          <div className="font-medium text-slate-900">{se.point}</div>
                          <div className="text-[11px] text-slate-500">Source: {se.source} · {se.relevance}</div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-semibold text-amber-800 flex items-center gap-1.5 mb-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      Needs Validation
                    </span>
                    <ul className="space-y-1.5 pl-3 border-l-2 border-amber-300">
                      {brief.roleFitEvidence.needsValidation.map((nv, idx) => (
                        <li key={idx} className="text-slate-700 leading-snug">
                          <div className="font-medium text-slate-900">{nv.requirement}</div>
                          <div className="text-[11px] text-slate-600">{nv.gapOrAmbiguity}</div>
                          <div className="text-[11px] text-slate-500 italic">Validation: {nv.howToValidate}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

            {/* 9. Interview Flow (Timeline) */}
            <section className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs">
              <div 
                onClick={() => toggleSection('interviewFlow')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-wide font-display">
                    INTERVIEW FLOW ({interviewDuration} MIN)
                  </h3>
                </div>
                {openSections.interviewFlow ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </div>

              {openSections.interviewFlow && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2">
                  {brief.interviewFlow.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      <span className="font-mono-numbers text-[11px] font-semibold text-slate-600 shrink-0 w-16 pt-0.5">
                        {step.timeRange}
                      </span>
                      <div className="flex-1 pb-2 border-b border-slate-100 last:border-0">
                        <div className="font-semibold text-slate-900">{step.phase}</div>
                        <div className="text-slate-600 text-[11px]">{step.focus}</div>
                        <div className="text-slate-500 text-[11px] italic mt-0.5">{step.keyAction}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 11. Sources & Confidence Breakdown */}
            <section className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 text-xs">
              <div 
                onClick={() => toggleSection('sources')}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 tracking-wide font-display">
                    SOURCES & WEB RESEARCH
                  </span>
                </div>
                {openSections.sources ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
              </div>

              {openSections.sources && (
                <div className="mt-3 pt-2 border-t border-slate-200/60 space-y-2">
                  <WebResearch meta={brief.meta} />
                  {brief.sourceCitations.map((sc, idx) => (
                    <div key={idx} className="text-[11px] text-slate-600">
                      <div className="font-semibold text-slate-800">
                        {sc.sourceName} <span className="text-slate-400 font-normal">({sc.reliability} Confidence)</span>
                      </div>
                      <div className="text-slate-500">{sc.detail}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Empty state when brief has not been generated yet */}
        {!isAnalyzing && !brief && (
          <div className="text-center py-12 px-4 space-y-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-slate-900">
                Ready to Prepare Interview
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Review the matched Insider One posting and interview length, then generate a candidate-specific brief.
              </p>
            </div>
            <button
              onClick={onRunAnalysis}
              className="py-2 px-4 bg-insider-gradient text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate brief</span>
            </button>
          </div>
        )}
      </div>
      )}
    </aside>
  );
};
