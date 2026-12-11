import React, { useState, useMemo } from 'react';
import { Search, X, Check, Briefcase, MapPin, Building, Sparkles, RefreshCw, ExternalLink, Globe } from 'lucide-react';
import { InsiderJobDescription } from '../types';
import { INSIDER_CAREERS_CATALOG, synthesizeFallbackJd } from '../data/insiderCareers';
import { searchJobsCatalog } from '../services/liveCareersService';

interface RoleSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedJd: InsiderJobDescription | null;
  onSelectJd: (jd: InsiderJobDescription) => void;
  customRoleName: string;
  onSelectCustomRole: (roleName: string) => void;
  liveJobs?: InsiderJobDescription[];
  isLive?: boolean;
  onSyncJobs?: () => void;
  isSyncing?: boolean;
  lastSyncedTime?: string;
  candidateLocation?: string;
  candidateName?: string;
}

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({
  isOpen,
  onClose,
  selectedJd,
  onSelectJd,
  customRoleName,
  onSelectCustomRole,
  liveJobs = INSIDER_CAREERS_CATALOG,
  isLive = true,
  onSyncJobs,
  isSyncing = false,
  lastSyncedTime,
  candidateLocation = '',
  candidateName = ''
}) => {
  if (!isOpen) return null;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [onlyCandidateLocation, setOnlyCandidateLocation] = useState<boolean>(false);
  const [activePreviewJd, setActivePreviewJd] = useState<InsiderJobDescription>(
    selectedJd || liveJobs[0] || INSIDER_CAREERS_CATALOG[0]
  );
  const [customInput, setCustomInput] = useState(customRoleName);

  // Candidate location keywords
  const locationKeys = useMemo(() => {
    if (!candidateLocation) return [];
    return candidateLocation
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2 && !['and', 'the', 'hybrid', 'remote', 'area', 'greater', 'base'].includes(w));
  }, [candidateLocation]);

  // Check if a job matches candidate location
  const isJobLocationMatch = (jd: InsiderJobDescription) => {
    if (locationKeys.length === 0) return true;
    const l = (jd.location || '').toLowerCase();
    const t = (jd.title || '').toLowerCase();
    return locationKeys.some(k => l.includes(k) || t.includes(k)) || 
      l.includes('remote') || 
      l.includes('global') ||
      (candidateLocation.toLowerCase().includes('london') && l.includes('united kingdom')) ||
      (candidateLocation.toLowerCase().includes('new york') && l.includes('united states'));
  };

  // Count jobs matching candidate location
  const locationMatchCount = useMemo(() => {
    if (!candidateLocation) return 0;
    return liveJobs.filter(isJobLocationMatch).length;
  }, [liveJobs, candidateLocation]);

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

  // Filtered jobs by department, location toggle, and search query
  const filteredJds = useMemo(() => {
    let pool = liveJobs;
    if (onlyCandidateLocation && candidateLocation) {
      pool = pool.filter(isJobLocationMatch);
    }
    if (selectedDept !== 'All') {
      pool = pool.filter(j => j.department === selectedDept);
    }
    if (searchQuery.trim()) {
      return searchJobsCatalog(searchQuery, pool);
    }
    return pool;
  }, [liveJobs, selectedDept, searchQuery, onlyCandidateLocation, candidateLocation]);

  const handleApplyCustom = () => {
    if (customInput.trim()) {
      const synthesized = synthesizeFallbackJd(customInput.trim());
      onSelectJd(synthesized);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#18181B] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E92E2F]/20 border border-[#E92E2F]/40 flex items-center justify-center text-[#E92E2F]">
              <Briefcase className="w-5 h-5 text-[#E92E2F]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold font-display text-white">
                  Insider One Careers — Open Job Postings
                </h2>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-[#FF6126]/15 text-[#FF6126] border border-[#FF6126]/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6126] animate-pulse"></span>
                  <span>{isLive ? `Live ATS: ${liveJobs.length} Open Roles` : 'Curated Catalog'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-2 flex-wrap">
                <span>Real-time feed from jobs.lever.co/insiderone</span>
                {lastSyncedTime && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FF6126]">Last synced: {lastSyncedTime}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onSyncJobs && (
              <button
                onClick={onSyncJobs}
                disabled={isSyncing}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Sync latest live job postings from Lever"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Live Jobs'}</span>
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Department & Location Filters Bar */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 py-2 gap-1.5 overflow-x-auto text-xs shrink-0 custom-scrollbar items-center">
          {candidateLocation && (
            <button
              onClick={() => setOnlyCandidateLocation(!onlyCandidateLocation)}
              className={`px-3 py-1 rounded-full font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer border ${
                onlyCandidateLocation
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
              title={`Only show roles near ${candidateLocation}`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Near candidate ({candidateLocation})</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                onlyCandidateLocation ? 'bg-emerald-800 text-white' : 'bg-emerald-200 text-emerald-900 font-bold'
              }`}>
                {locationMatchCount}
              </span>
            </button>
          )}

          {candidateLocation && <div className="h-4 w-px bg-slate-300 mx-1 shrink-0"></div>}

          {departments.slice(0, 8).map(d => (
            <button
              key={d.name}
              onClick={() => setSelectedDept(d.name)}
              className={`px-3 py-1 rounded-full font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedDept === d.name
                  ? 'bg-[#18181B] text-white font-semibold shadow-xs'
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

        {/* Modal Body: Two columns (Role List + Role Detail Preview) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Left Column: Search & Job Openings (5 cols) */}
          <div className="md:col-span-5 p-4 flex flex-col overflow-hidden bg-slate-50/50">
            {/* Search Input */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, location, or keyword..."
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            {/* Openings List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
              {filteredJds.map(jd => {
                const isSelected = activePreviewJd?.id === jd.id;
                const isChosenRole = selectedJd?.id === jd.id;
                const locMatchesCandidate = isJobLocationMatch(jd);
                return (
                  <div
                    key={jd.id}
                    onClick={() => setActivePreviewJd(jd)}
                    className={`p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-slate-900 shadow-xs ring-1 ring-slate-900'
                        : 'bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="font-semibold text-slate-900 leading-snug">
                        {jd.title}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {isChosenRole && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            <Check className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        )}
                        {locMatchesCandidate && candidateLocation && (
                          <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                            📍 Lokasyon
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                      <span className="text-slate-700 font-medium">{jd.department}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#E92E2F]" />
                        {jd.location}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredJds.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500">
                  No open positions found matching "{searchQuery}". You can enter a custom role below.
                </div>
              )}
            </div>

            {/* Custom Role Input Box */}
            <div className="pt-3 mt-3 border-t border-slate-200">
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                ENTER CUSTOM ROLE TITLE (IF NOT IN LIVE CAREERS)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="e.g. VP of Global Strategic Partnerships"
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <button
                  onClick={handleApplyCustom}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                >
                  Use Custom
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: JD Detailed Preview (7 cols) */}
          <div className="md:col-span-7 p-6 overflow-y-auto custom-scrollbar flex flex-col">
            {activePreviewJd ? (
              <div className="space-y-4">
                <div className="border-b border-slate-200 pb-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">
                          {activePreviewJd.title}
                        </h3>
                        {activePreviewJd.isLive && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                            Live Lever Posting
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 mt-1.5 flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800">{activePreviewJd.department}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {activePreviewJd.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activePreviewJd.employmentType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activePreviewJd.seniority}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {activePreviewJd.url && (
                        <a
                          href={activePreviewJd.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                          title="Open official live job posting on Lever"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => {
                          onSelectJd(activePreviewJd);
                          onClose();
                        }}
                        className="px-4 py-2 bg-[#E92E2F] hover:bg-[#D42627] text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4 text-white" />
                        <span>Select Role for Interview</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Overview */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1 font-display">
                    ROLE OVERVIEW
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                    {activePreviewJd.overview}
                  </p>
                </div>

                {/* Key Responsibilities */}
                {activePreviewJd.responsibilities && activePreviewJd.responsibilities.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1 font-display">
                      WHAT YOU WILL DO / RESPONSIBILITIES ({activePreviewJd.responsibilities.length})
                    </h4>
                    <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 leading-relaxed">
                      {activePreviewJd.responsibilities.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Required Qualifications */}
                {activePreviewJd.requiredQualifications && activePreviewJd.requiredQualifications.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1 font-display">
                      WHAT YOU WILL NEED / REQUIREMENTS ({activePreviewJd.requiredQualifications.length})
                    </h4>
                    <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 leading-relaxed">
                      {activePreviewJd.requiredQualifications.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Core Competencies & Domain Knowledge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                      CORE COMPETENCIES BENCHMARK
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {activePreviewJd.coreCompetencies.map((c, i) => (
                        <span key={i} className="text-[11px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium border border-slate-200/60">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1.5 font-display">
                      DOMAIN & PLATFORM KNOWLEDGE
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {activePreviewJd.domainKnowledge.map((d, i) => (
                        <span key={i} className="text-[11px] bg-sky-50 text-sky-800 px-2 py-0.5 rounded font-medium border border-sky-100">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 text-xs">
                Select a position from the left to view the job description.
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <span>Direct integration with Insider One global careers catalog ({liveJobs.length} live positions)</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-slate-700 hover:text-slate-900 font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
