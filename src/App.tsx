import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppTab, Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LinkedInProfileView } from './components/LinkedInProfileView';
import { RoleSelectorModal } from './components/RoleSelectorModal';
import { CvPayload, CvUploadModal } from './components/CvUploadModal';
import { ExtensionDownloadModal } from './components/ExtensionDownloadModal';
import { CareersView } from './components/CareersView';
import { FullPageDossierView } from './components/FullPageDossierView';
import { AddCandidateModal } from './components/modals/AddCandidateModal';
import { PromptSettingsModal } from './components/modals/PromptSettingsModal';
import { HistoryDrawer } from './components/modals/HistoryDrawer';
import { PitchPanel } from './components/pitch/PitchPanel';
import { LiveInterviewView } from './components/live/LiveInterviewView';
import { SAMPLE_CANDIDATES } from './data/sampleCandidates';
import { CACHED_BRIEFS } from './data/cachedBriefs';
import { INSIDER_CAREERS_CATALOG, synthesizeFallbackJd } from './data/insiderCareers';
import { matchJobForCandidateLocationAndRole } from './services/liveCareersService';
import { generateDeterministicBrief } from './services/copilotEngine';
import { STORAGE_KEYS, useLocalStorage } from './hooks/useLocalStorage';
import {
  BriefHistoryItem,
  CandidateProfile,
  InsiderJobDescription,
  InterviewBrief,
  InterviewDuration,
} from './types';

const HISTORY_LIMIT = 25;

type AiStatus = { enabled: boolean; model?: string };

function pickJob(candidate: CandidateProfile, jobs: InsiderJobDescription[]) {
  const match = matchJobForCandidateLocationAndRole(candidate.currentRole, candidate.location, jobs);
  return match?.matchedJd ? { jd: match.matchedJd, reason: match.matchReason } : null;
}

/** localStorage has a ~5 MB quota: never persist raw CV files. */
function withoutAttachment(c: CandidateProfile): CandidateProfile {
  const { cvAttachment, ...rest } = c;
  return rest;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>('dossier');

  // Candidates: samples + imported (persisted) + in-session edits (CV attachments, profile edits)
  const [importedCandidates, setImportedCandidates] = useLocalStorage<CandidateProfile[]>(STORAGE_KEYS.customCandidates, []);
  const [overrides, setOverrides] = useState<Record<string, CandidateProfile>>({});
  const candidatesList = useMemo(
    () => [...SAMPLE_CANDIDATES, ...importedCandidates].map((c) => overrides[c.id] || c),
    [importedCandidates, overrides]
  );
  const [candidateId, setCandidateId] = useState<string>(SAMPLE_CANDIDATES[0].id);
  const candidate = candidatesList.find((c) => c.id === candidateId) || candidatesList[0];

  // Jobs
  const [liveJobs, setLiveJobs] = useState<InsiderJobDescription[]>(INSIDER_CAREERS_CATALOG);
  const [isLiveCareers, setIsLiveCareers] = useState(false);
  const [isSyncingJobs, setIsSyncingJobs] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState('');
  const [jobsReady, setJobsReady] = useState(false);
  const [jdByCandidate, setJdByCandidate] = useState<Record<string, { jd: InsiderJobDescription; reason: string }>>({});

  // Briefs
  const [briefs, setBriefs] = useState<Record<string, InterviewBrief>>({});
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [duration, setDuration] = useLocalStorage<InterviewDuration>(STORAGE_KEYS.duration, 30);
  const [history, setHistory] = useLocalStorage<BriefHistoryItem[]>(STORAGE_KEYS.history, []);
  const [notesByCandidate, setNotesByCandidate] = useLocalStorage<Record<string, string>>(STORAGE_KEYS.notes, {});
  const [customPrompt, setCustomPrompt] = useLocalStorage<string>(STORAGE_KEYS.customPrompt, '');
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [modal, setModal] = useState<null | 'role' | 'cv' | 'extension' | 'add' | 'prompt' | 'history'>(null);
  const [mobileSplitView, setMobileSplitView] = useState<'profile' | 'sidebar'>('profile');

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 5000);
  }, []);

  const jobsRef = useRef(liveJobs);
  jobsRef.current = liveJobs;

  const resolveJd = useCallback(
    (c: CandidateProfile) => jdByCandidate[c.id] || pickJob(c, jobsRef.current) || { jd: synthesizeFallbackJd(c.currentRole), reason: 'Synthesized from current role' },
    [jdByCandidate]
  );

  const addToHistory = useCallback(
    (c: CandidateProfile, brief: InterviewBrief) => {
      setHistory((prev) =>
        [
          {
            id: `${c.id}-${Date.now()}`,
            candidateId: c.id,
            candidateName: c.name,
            currentCompany: c.currentCompany,
            targetRoleTitle: brief.targetRoleTitle,
            savedAt: new Date().toISOString(),
            brief,
          },
          ...prev,
        ].slice(0, HISTORY_LIMIT)
      );
    },
    [setHistory]
  );

  /**
   * Generates a brief for an explicit candidate + posting (no stale React state).
   * Tries live AI when available; otherwise or on failure uses the offline template.
   */
  const generateBrief = useCallback(
    async (c: CandidateProfile, jd: InsiderJobDescription, opts: { userInitiated: boolean; durationOverride?: InterviewDuration }) => {
      const d = opts.durationOverride ?? duration;
      setAnalyzingId(c.id);
      let brief: InterviewBrief | null = null;
      try {
        if (aiStatus?.enabled !== false) {
          const res = await fetch('/api/analyze-candidate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              candidate: c,
              jobDescription: jd,
              interviewDuration: d,
              cvText: c.cvContentSnippet,
              customSystemInstruction: customPrompt || undefined,
            }),
          });
          if (res.ok) {
            brief = await res.json();
          } else if (opts.userInitiated) {
            const body = await res.json().catch(() => ({}));
            showToast(
              res.status === 503
                ? 'Live AI is offline (no Gemini API key). Showing the offline template.'
                : `Live generation failed: ${body.message || res.status}. Showing the offline template.`
            );
          }
        } else if (opts.userInitiated) {
          showToast('Live AI is offline (no Gemini API key). Showing the offline template.');
        }
      } catch (err) {
        if (opts.userInitiated) showToast('Could not reach the server. Showing the offline template.');
      }

      if (!brief) {
        brief = generateDeterministicBrief(c, jd, 'Recruiter Screen', d, c.cvContentSnippet);
      }
      setBriefs((prev) => ({ ...prev, [c.id]: brief! }));
      if (brief.meta?.source === 'live-ai' || opts.userInitiated) addToHistory(c, brief);
      setAnalyzingId((id) => (id === c.id ? null : id));
      return brief;
    },
    [aiStatus, customPrompt, duration, addToHistory, showToast]
  );

  /** Shows a brief for the candidate: session → prepared (cached) → generate. */
  const ensureBrief = useCallback(
    (c: CandidateProfile) => {
      if (briefs[c.id]) return;
      const cached = CACHED_BRIEFS[c.id];
      if (cached) {
        const prepared: InterviewBrief = { ...cached, meta: { ...(cached.meta || { source: 'cached-ai' }), source: 'cached-ai' } };
        setBriefs((prev) => ({ ...prev, [c.id]: prepared }));
        if (prepared.matchedJobDescription) {
          setJdByCandidate((prev) => ({ ...prev, [c.id]: { jd: prepared.matchedJobDescription!, reason: 'Posting used for the prepared brief' } }));
        }
        return;
      }
      const { jd, reason } = resolveJd(c);
      setJdByCandidate((prev) => (prev[c.id] ? prev : { ...prev, [c.id]: { jd, reason } }));
      generateBrief(c, jd, { userInitiated: false });
    },
    [briefs, resolveJd, generateBrief]
  );

  // Boot: AI status + live jobs
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setAiStatus({ enabled: Boolean(d.geminiEnabled), model: d.model }))
      .catch(() => setAiStatus({ enabled: false }));

    fetch('/api/careers/live-jobs')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.jobs?.length) {
          setLiveJobs(data.jobs);
          setIsLiveCareers(Boolean(data.isLive));
          setLastSyncedTime(data.lastUpdated || '');
        }
      })
      .catch((err) => console.warn('Live jobs fetch failed, keeping catalog:', err))
      .finally(() => setJobsReady(true));
  }, []);

  // Brief for the active candidate once we know whether AI is available
  useEffect(() => {
    if (aiStatus && jobsReady && candidate) ensureBrief(candidate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiStatus, jobsReady, candidate?.id]);

  const handleSyncJobs = async () => {
    setIsSyncingJobs(true);
    try {
      const res = await fetch('/api/careers/sync', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.jobs?.length) {
          setLiveJobs(data.jobs);
          setIsLiveCareers(Boolean(data.isLive));
          setLastSyncedTime(data.lastUpdated || '');
        }
      }
    } finally {
      setIsSyncingJobs(false);
    }
  };

  const handleSelectCandidate = (c: CandidateProfile) => {
    setCandidateId(c.id);
  };

  const handleSelectJd = (jd: InsiderJobDescription) => {
    setJdByCandidate((prev) => ({ ...prev, [candidate.id]: { jd, reason: `Selected posting (${jd.location})` } }));
    generateBrief(candidate, jd, { userInitiated: true });
  };

  const handleRegenerate = () => {
    generateBrief(candidate, resolveJd(candidate).jd, { userInitiated: true });
  };

  const handleChangeDuration = (d: InterviewDuration) => {
    if (d === duration) return;
    setDuration(d);
    generateBrief(candidate, resolveJd(candidate).jd, { userInitiated: true, durationOverride: d });
  };

  const updateCandidate = (updated: CandidateProfile) => {
    if (importedCandidates.some((c) => c.id === updated.id)) {
      setImportedCandidates((prev) => prev.map((c) => (c.id === updated.id ? withoutAttachment(updated) : c)));
    }
    setOverrides((prev) => ({ ...prev, [updated.id]: updated }));
  };

  const handleCvAttached = (cv: CvPayload) => {
    updateCandidate({
      ...candidate,
      cvUploaded: true,
      cvFileName: cv.fileName,
      cvContentSnippet: cv.text,
      cvAttachment: cv.attachment,
    });
    showToast('CV attached. Regenerate the brief to include it.');
  };

  const handleRemoveCv = () => {
    updateCandidate({ ...candidate, cvUploaded: false, cvFileName: undefined, cvContentSnippet: undefined, cvAttachment: undefined });
  };

  const handleAddCandidate = (c: CandidateProfile) => {
    setImportedCandidates((prev) => [...prev, withoutAttachment(c)]);
    if (c.cvAttachment) setOverrides((prev) => ({ ...prev, [c.id]: c }));
    setCandidateId(c.id);
    setCurrentTab('dossier');
    showToast(`${c.name} imported.`);
  };

  const handleOpenHistory = (item: BriefHistoryItem) => {
    const exists = candidatesList.some((c) => c.id === item.candidateId);
    if (exists) {
      setCandidateId(item.candidateId);
      setBriefs((prev) => ({ ...prev, [item.candidateId]: item.brief }));
      if (item.brief.matchedJobDescription) {
        setJdByCandidate((prev) => ({ ...prev, [item.candidateId]: { jd: item.brief.matchedJobDescription!, reason: 'From history' } }));
      }
      setCurrentTab('dossier');
    } else {
      showToast('That candidate is no longer in the list.');
    }
    setModal(null);
  };

  const notes = notesByCandidate[candidate.id] || '';
  const setNotes = (value: string) => setNotesByCandidate((prev) => ({ ...prev, [candidate.id]: value }));

  const brief = briefs[candidate.id] || null;
  const { jd: matchedJd, reason: matchedReason } = resolveJd(candidate);
  const isAnalyzing = analyzingId === candidate.id;

  const sidebar = (
    <Sidebar
      candidate={candidate}
      brief={brief}
      targetRole={matchedJd.title}
      onChangeTargetRole={(role) => role.trim() && handleSelectJd(synthesizeFallbackJd(role))}
      matchedJd={matchedJd}
      onOpenRoleSelector={() => setModal('role')}
      allJobs={liveJobs}
      onSelectJd={handleSelectJd}
      matchedReason={matchedReason}
      interviewDuration={duration}
      onChangeDuration={handleChangeDuration}
      onOpenCvModal={() => setModal('cv')}
      onRunAnalysis={brief ? handleRegenerate : () => generateBrief(candidate, matchedJd, { userInitiated: true })}
      isAnalyzing={isAnalyzing}
      onOpenFullPage={() => setCurrentTab('dossier')}
      notes={notes}
      onChangeNotes={setNotes}
      pitchPanel={<PitchPanel key={candidate.id} candidate={candidate} jd={matchedJd} />}
    />
  );

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 overflow-hidden">
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        candidate={candidate}
        candidatesList={candidatesList}
        onSelectCandidate={handleSelectCandidate}
        aiStatus={aiStatus}
        historyCount={history.length}
        onOpenHistory={() => setModal('history')}
        onOpenPromptSettings={() => setModal('prompt')}
        onOpenAddCandidate={() => setModal('add')}
        onOpenExtension={() => setModal('extension')}
        hasCustomPrompt={Boolean(customPrompt)}
      />

      <main className="flex-1 flex flex-col w-full min-h-0">
        {currentTab === 'dossier' && (
          <FullPageDossierView
            candidate={candidate}
            brief={brief}
            matchedJd={matchedJd}
            allJobs={liveJobs}
            onSelectJd={handleSelectJd}
            onOpenRoleSelector={() => setModal('role')}
            onRunAnalysis={handleRegenerate}
            isAnalyzing={isAnalyzing}
            onSwitchToSplit={() => setCurrentTab('linkedin')}
            onStartLive={() => setCurrentTab('live')}
            notes={notes}
            onChangeNotes={setNotes}
            duration={duration}
            onChangeDuration={handleChangeDuration}
          />
        )}

        {currentTab === 'linkedin' && (
          <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
            <div className="md:hidden flex border-b border-slate-200 bg-white p-2 justify-center gap-2 shrink-0">
              {(['profile', 'sidebar'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setMobileSplitView(v)}
                  className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold ${
                    mobileSplitView === v ? 'bg-[#18181B] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {v === 'profile' ? 'LinkedIn profile' : 'Copilot'}
                </button>
              ))}
            </div>
            <div className={`flex-1 min-h-0 h-full overflow-y-auto border-r border-slate-200 ${mobileSplitView === 'sidebar' ? 'hidden md:block' : 'block'}`}>
              <LinkedInProfileView
                key={candidate.id}
                candidate={candidate}
                onEditCandidate={updateCandidate}
                onOpenCvModal={() => setModal('cv')}
                targetRole={matchedJd.title}
              />
            </div>
            <div
              className={`w-full md:w-[460px] lg:w-[500px] min-h-0 h-full shrink-0 shadow-lg z-10 bg-white ${
                mobileSplitView === 'profile' ? 'hidden md:block' : 'block'
              }`}
            >
              {sidebar}
            </div>
          </div>
        )}

        {currentTab === 'live' && <LiveInterviewView key={candidate.id} candidate={candidate} brief={brief} jd={matchedJd} />}

        {currentTab === 'careers' && (
          <div className="flex-1 min-h-0 overflow-y-auto">
            <CareersView
              onSelectRoleForInterview={(jd) => {
                handleSelectJd(jd);
                setCurrentTab('dossier');
              }}
              liveJobs={liveJobs}
              isLive={isLiveCareers}
              onSyncJobs={handleSyncJobs}
              isSyncing={isSyncingJobs}
              lastSyncedTime={lastSyncedTime}
            />
          </div>
        )}
      </main>

      {modal === 'role' && (
        <RoleSelectorModal
          isOpen
          onClose={() => setModal(null)}
          selectedJd={matchedJd}
          onSelectJd={handleSelectJd}
          customRoleName={matchedJd.title}
          onSelectCustomRole={() => {}}
          liveJobs={liveJobs}
          isLive={isLiveCareers}
          onSyncJobs={handleSyncJobs}
          isSyncing={isSyncingJobs}
          lastSyncedTime={lastSyncedTime}
          candidateLocation={candidate.location}
          candidateName={candidate.name}
        />
      )}
      {modal === 'cv' && (
        <CvUploadModal onClose={() => setModal(null)} candidate={candidate} onCvAttached={handleCvAttached} onRemoveCv={handleRemoveCv} />
      )}
      {modal === 'extension' && <ExtensionDownloadModal isOpen onClose={() => setModal(null)} />}
      {modal === 'add' && <AddCandidateModal onClose={() => setModal(null)} onAdd={handleAddCandidate} />}
      {modal === 'prompt' && <PromptSettingsModal onClose={() => setModal(null)} customPrompt={customPrompt} onSave={setCustomPrompt} />}
      {modal === 'history' && (
        <HistoryDrawer
          items={history}
          onClose={() => setModal(null)}
          onOpen={handleOpenHistory}
          onDelete={(id) => setHistory((prev) => prev.filter((h) => h.id !== id))}
          onClear={() => setHistory([])}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] bg-[#18181B] text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-xl max-w-lg text-center">
          {toast}
        </div>
      )}
    </div>
  );
}
