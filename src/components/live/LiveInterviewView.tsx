import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, FileCheck2, RotateCcw, Sparkles } from 'lucide-react';
import type { CandidateProfile, InsiderJobDescription, InterviewBrief } from '../../types';
import type { AnswerEvaluation } from '../../types/interview';
import { getSampleAnswers, type SampleAnswer } from '../../data/sampleAnswers';
import { ROLE_FAMILY_LABELS, detectRoleFamily, getTenureSummary } from '../../data/interviewFallbacks';
import { useLiveSession } from './useLiveSession';
import { MeetStage } from './MeetStage';
import { QuestionQueue } from './QuestionQueue';
import { AnswerWorkbench } from './AnswerWorkbench';
import { ScorecardModal } from './ScorecardModal';

interface LiveInterviewViewProps {
  candidate: CandidateProfile;
  brief: InterviewBrief | null;
  jd: InsiderJobDescription | null;
}

export function LiveInterviewView({ candidate, brief, jd }: LiveInterviewViewProps) {
  // Ignore a brief that belongs to another candidate.
  const effectiveBrief = brief && (!brief.candidateId || brief.candidateId === candidate.id) ? brief : null;
  const effectiveJd = jd ?? effectiveBrief?.matchedJobDescription ?? null;

  const live = useLiveSession(candidate.id, effectiveBrief);
  const { session, activeQuestion, currentAnswer, currentQuestionText } = live;

  const [callActive, setCallActive] = useState(true);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [scratchEvaluation, setScratchEvaluation] = useState<AnswerEvaluation | undefined>(undefined);
  const [confirmReset, setConfirmReset] = useState(false);

  // Reset transient UI state when switching candidate.
  useEffect(() => {
    setScratchEvaluation(undefined);
    setActiveSampleId(null);
    setCallActive(true);
    setScorecardOpen(false);
  }, [candidate.id]);

  const samples = useMemo(() => getSampleAnswers(candidate.id), [candidate.id]);
  const family = detectRoleFamily(candidate, effectiveJd);
  const tenure = getTenureSummary(candidate);
  const roleTitle = effectiveJd?.title || effectiveBrief?.targetRoleTitle || candidate.currentRole;

  const questionKey = `${candidate.id}::${session.activeQuestionId ?? 'scratch'}`;

  const handleSelectSample = (sample: SampleAnswer) => {
    setActiveSampleId(sample.id);
    if (!activeQuestion) {
      live.setScratchQuestion(sample.question);
      setScratchEvaluation(undefined);
    }
    live.setCurrentAnswer(sample.answer);
  };

  const handleSelectQuestion = (questionId: string | null) => {
    live.setActiveQuestion(questionId);
    setActiveSampleId(null);
  };

  const handleEvaluation = (evaluation: AnswerEvaluation) => {
    if (activeQuestion) live.updateQuestion(activeQuestion.questionId, { evaluation });
    else setScratchEvaluation(evaluation);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    live.resetSession();
    setScratchEvaluation(undefined);
    setActiveSampleId(null);
    setCallActive(true);
    setConfirmReset(false);
  };

  const onListeningChange = useCallback((v: boolean) => setListening(v), []);

  return (
    <div className="flex h-[calc(100vh-56px)] w-full overflow-hidden bg-slate-50">
      {/* Left: Meet simulator (~60%) */}
      <div className="flex min-w-0 flex-[3] flex-col p-4 pr-2">
        <MeetStage
          candidate={candidate}
          roleTitle={roleTitle}
          samples={samples}
          currentAnswer={currentAnswer}
          activeSampleId={activeSampleId}
          onSelectSample={handleSelectSample}
          callActive={callActive}
          onEndCall={() => setCallActive(false)}
          onRejoin={() => setCallActive(true)}
          onOpenScorecard={() => setScorecardOpen(true)}
          listening={listening}
        />
      </div>

      {/* Right: Copilot panel (~40%) */}
      <aside className="flex min-w-[380px] flex-[2] flex-col p-4 pl-2">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {/* Panel header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-insider-dark">
                <Sparkles className="h-4 w-4 text-insider-orange" />
                <span className="text-insider-gradient">Interview Copilot</span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                <span className="rounded bg-slate-100 px-1.5 py-px font-semibold text-slate-600">{ROLE_FAMILY_LABELS[family]}</span>
                {tenure.shortTenureRisk && (
                  <span className="inline-flex items-center gap-1 rounded bg-red-50 px-1.5 py-px font-semibold text-insider-red">
                    <AlertTriangle className="h-2.5 w-2.5" /> Short tenure pattern
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                title="Clear asked status, ratings, notes and answers for this candidate"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  confirmReset ? 'border-red-200 bg-red-50 text-insider-red' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <RotateCcw className="h-3 w-3" /> {confirmReset ? 'Click to confirm' : 'Reset session'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCallActive(false);
                  setScorecardOpen(true);
                }}
                className="bg-insider-gradient inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm"
              >
                <FileCheck2 className="h-3 w-3" /> End interview → Scorecard
              </button>
            </div>
          </div>

          {/* Queue (top) */}
          <div className="min-h-[200px] flex-[1] border-b border-slate-200">
            <QuestionQueue
              questions={session.questions}
              activeQuestionId={session.activeQuestionId}
              hasBrief={!!effectiveBrief}
              onSelect={handleSelectQuestion}
              onUpdate={live.updateQuestion}
              onAddCustom={(text) => live.addCustomQuestion(text)}
              onRemove={live.removeQuestion}
            />
          </div>

          {/* Live answer workbench (bottom) */}
          <div className="custom-scrollbar min-h-0 flex-[1.25] overflow-y-auto">
            <AnswerWorkbench
              candidate={candidate}
              jd={effectiveJd}
              questionKey={questionKey}
              questionText={currentQuestionText}
              hasActiveQuestion={!!activeQuestion}
              answer={currentAnswer}
              onAnswerChange={live.setCurrentAnswer}
              evaluation={activeQuestion ? activeQuestion.evaluation : scratchEvaluation}
              onEvaluation={handleEvaluation}
              onApplyRating={
                activeQuestion ? (score) => live.updateQuestion(activeQuestion.questionId, { rating: score, asked: true }) : undefined
              }
              onAddToQueue={(text) => live.addCustomQuestion(text)}
              onListeningChange={onListeningChange}
            />
          </div>
        </div>
      </aside>

      <ScorecardModal
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
        candidate={candidate}
        jd={effectiveJd}
        questions={session.questions}
        overallNotes={session.overallNotes}
        onOverallNotesChange={live.setOverallNotes}
      />
    </div>
  );
}

export default LiveInterviewView;
