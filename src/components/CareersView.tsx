import React, { useState, useMemo } from 'react';
import { Search, MapPin, Building, Briefcase, CheckCircle2, ArrowRight, RefreshCw, ExternalLink, Globe, Sparkles } from 'lucide-react';
import { INSIDER_CAREERS_CATALOG } from '../data/insiderCareers';
import { searchJobsCatalog } from '../services/liveCareersService';
import { InsiderJobDescription } from '../types';

interface CareersViewProps {
  onSelectRoleForInterview: (jd: InsiderJobDescription) => void;
  liveJobs?: InsiderJobDescription[];
  isLive?: boolean;
  onSyncJobs?: () => void;
  isSyncing?: boolean;
  lastSyncedTime?: string;
}

export const CareersView: React.FC<CareersViewProps> = ({ 
  onSelectRoleForInterview,
  liveJobs = INSIDER_CAREERS_CATALOG,
  isLive = true,
  onSyncJobs,
  isSyncing = false,
  lastSyncedTime
}) => {
  const [query, setQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedJd, setSelectedJd] = useState<InsiderJobDescription>(liveJobs[0] || INSIDER_CAREERS_CATALOG[0]);

  // Departments list with counts
  const departments = useMemo(() => {
    const map = new Map<string, number>();
    liveJobs.forEach(j => {
      const d = j.department || 'Other';
      map.set(d, (map.get(d) || 0) + 1);
    });
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return [{ name: 'All', count: liveJobs.length }, ...sorted.map(([name, count]) => ({ name, count }))];
  }, [liveJobs]);

  // Filtered jobs
  const jobs = useMemo(() => {
    let pool = liveJobs;
    if (selectedDept !== 'All') {
      pool = pool.filter(j => j.department === selectedDept);
    }
    if (query.trim()) {
      return searchJobsCatalog(query, pool);
    }
    return pool;
  }, [liveJobs, selectedDept, query]);

  return (
    <div className="flex-1 bg-slate-50 overflow-y-auto custom-scrollbar p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Live Banner & Header Title */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-display">
                {isLive ? `Live Feed: ${liveJobs.length} Open Positions from Lever` : 'Official Catalog'}
              </span>
              {lastSyncedTime && (
                <span className="text-xs text-slate-400 hidden sm:inline">
                  (Synced: {lastSyncedTime})
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 font-display">
              Insider One Live Careers & Competency Frameworks
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Real-time job postings pulled directly from Insider One's Lever ATS. When you select a role, the Copilot automatically extracts its real responsibilities, requirements, and competency benchmarks to evaluate the candidate.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onSyncJobs && (
              <button
                onClick={onSyncJobs}
                disabled={isSyncing}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 border border-slate-200 cursor-pointer disabled:opacity-50"
                title="Fetch latest open roles from Lever"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Live Jobs'}</span>
              </button>
            )}

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search live jobs or skills..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Department Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs custom-scrollbar">
          {departments.map(d => (
            <button
              key={d.name}
              onClick={() => setSelectedDept(d.name)}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedDept === d.name
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <span>{d.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedDept === d.name ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {d.count}
              </span>
            </button>
          ))}
        </div>

        {/* Two-Column Grid: Role List vs Role Full Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Role Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-display">
                Matching Open Positions ({jobs.length})
              </h2>
              <span className="text-[11px] text-slate-400">Click a card to preview</span>
            </div>

            <div className="space-y-2.5 max-h-[75vh] overflow-y-auto custom-scrollbar pr-1">
              {jobs.map(jd => {
                const isSelected = selectedJd.id === jd.id;
                return (
                  <div
                    key={jd.id}
                    onClick={() => setSelectedJd(jd)}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-slate-900 shadow-sm ring-1 ring-slate-900'
                        : 'bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">
                        {jd.title}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRoleForInterview(jd);
                        }}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer shadow-2xs"
                        title="Prepare candidate for this role"
                      >
                        Select Role
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-[11px] mt-2 flex-wrap">
                      <span className="font-semibold text-slate-700">{jd.department}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {jd.location}
                      </span>
                      {jd.isLive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded">Live</span>
                        </>
                      )}
                    </div>

                    <p className="text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {jd.overview}
                    </p>
                  </div>
                );
              })}

              {jobs.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-500">
                  No open jobs found matching your filters. Try clearing the search or choosing "All" departments.
                </div>
              )}
            </div>
          </div>

          {/* Right: Full Selected Role Details (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5 sticky top-6">
            <div className="border-b border-slate-200 pb-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900 font-display">
                    {selectedJd.title}
                  </h2>
                  {selectedJd.isLive && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Live Lever Job
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                  <span className="font-semibold text-slate-800">{selectedJd.department}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {selectedJd.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedJd.employmentType}</span>
                  <span aria-hidden="true">·</span>
                  <span>Seniority: {selectedJd.seniority}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedJd.url && (
                  <a
                    href={selectedJd.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                    title="View official job posting on Lever"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  onClick={() => onSelectRoleForInterview(selectedJd)}
                  className="px-4 py-2 bg-[#E92E2F] hover:bg-[#D42627] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap cursor-pointer hover:shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>Prepare Candidate For Role</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>

            {/* Overview */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                ROLE OVERVIEW
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedJd.overview}
              </p>
            </div>

            {/* Responsibilities */}
            {selectedJd.responsibilities && selectedJd.responsibilities.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                  WHAT YOU WILL DO / KEY RESPONSIBILITIES ({selectedJd.responsibilities.length})
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 leading-relaxed max-h-56 overflow-y-auto custom-scrollbar pr-2">
                  {selectedJd.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Qualifications */}
            {selectedJd.requiredQualifications && selectedJd.requiredQualifications.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                  WHAT YOU WILL NEED / REQUIREMENTS ({selectedJd.requiredQualifications.length})
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 leading-relaxed max-h-56 overflow-y-auto custom-scrollbar pr-2">
                  {selectedJd.requiredQualifications.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Competencies and KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                  CORE COMPETENCIES BENCHMARK
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJd.coreCompetencies.map((c, i) => (
                    <span key={i} className="text-[11px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium border border-slate-200/60">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                  DOMAIN & PLATFORM KNOWLEDGE
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJd.domainKnowledge.map((d, i) => (
                    <span key={i} className="text-[11px] bg-sky-50 text-sky-800 px-2 py-0.5 rounded font-medium border border-sky-100">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
