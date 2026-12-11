import React from 'react';
import { CandidateProfile } from '../types';
import { FileText, Columns, Radio, Briefcase, History, SlidersHorizontal, UserPlus, Puzzle } from 'lucide-react';

export type AppTab = 'dossier' | 'linkedin' | 'live' | 'careers';

interface HeaderProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  candidate: CandidateProfile;
  candidatesList: CandidateProfile[];
  onSelectCandidate: (candidate: CandidateProfile) => void;
  aiStatus: { enabled: boolean; model?: string } | null;
  historyCount: number;
  onOpenHistory: () => void;
  onOpenPromptSettings: () => void;
  onOpenAddCandidate: () => void;
  onOpenExtension: () => void;
  hasCustomPrompt: boolean;
}

const TABS: { id: AppTab; label: string; icon: React.ElementType }[] = [
  { id: 'dossier', label: 'Interview dossier', icon: FileText },
  { id: 'linkedin', label: 'LinkedIn + Copilot', icon: Columns },
  { id: 'live', label: 'Live interview', icon: Radio },
  { id: 'careers', label: 'Open roles', icon: Briefcase },
];

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  candidate,
  candidatesList,
  onSelectCandidate,
  aiStatus,
  historyCount,
  onOpenHistory,
  onOpenPromptSettings,
  onOpenAddCandidate,
  onOpenExtension,
  hasCustomPrompt,
}) => {
  const iconBtn =
    'relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200';

  return (
    <header className="sticky top-0 z-50 h-14 flex items-center justify-between gap-3 px-4 sm:px-6 bg-white border-b border-slate-200 shadow-xs">
      {/* Brand */}
      <button onClick={() => onSelectTab('dossier')} className="flex items-center gap-2.5 shrink-0 cursor-pointer">
        <div className="w-8 h-8 rounded-lg bg-insider-gradient flex items-center justify-center shadow-sm">
          <span className="text-white font-black text-sm">I</span>
        </div>
        <div className="text-left leading-tight">
          <div className="text-sm font-bold text-[#18181B]">Insider One</div>
          <div className="text-[11px] text-slate-500 hidden sm:block">Interview Copilot</div>
        </div>
      </button>

      {/* Tabs */}
      <nav className="flex items-center gap-1 overflow-x-auto custom-scrollbar" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={currentTab === t.id}
            onClick={() => onSelectTab(t.id)}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
              currentTab === t.id ? 'bg-red-50 text-[#E92E2F]' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.label}</span>
          </button>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-1.5 shrink-0">
        {aiStatus && (
          <span
            className={`hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              aiStatus.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
            title={aiStatus.enabled ? `Gemini model: ${aiStatus.model}` : 'No GEMINI_API_KEY: prepared and offline briefs only'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${aiStatus.enabled ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {aiStatus.enabled ? 'Live AI' : 'Offline demo mode'}
          </span>
        )}

        <select
          value={candidate.id}
          onChange={(e) => {
            const selected = candidatesList.find((c) => c.id === e.target.value);
            if (selected) onSelectCandidate(selected);
          }}
          className="text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-2 cursor-pointer max-w-[230px] truncate focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
          title="Switch candidate"
          aria-label="Candidate"
        >
          {candidatesList.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {c.currentCompany}
            </option>
          ))}
        </select>

        <button onClick={onOpenAddCandidate} className={iconBtn} title="Add candidate from LinkedIn text or CV">
          <UserPlus className="w-4 h-4" />
        </button>
        <button onClick={onOpenHistory} className={iconBtn} title="Brief history">
          <History className="w-4 h-4" />
          {historyCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#E92E2F] text-white text-[9px] font-bold flex items-center justify-center">
              {historyCount}
            </span>
          )}
        </button>
        <button onClick={onOpenPromptSettings} className={iconBtn} title="Prompt settings">
          <SlidersHorizontal className="w-4 h-4" />
          {hasCustomPrompt && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#FF6126]" />}
        </button>
        <button onClick={onOpenExtension} className={iconBtn} title="Chrome extension">
          <Puzzle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
