import React, { useEffect, useState } from 'react';
import {
  Captions,
  CaptionsOff,
  FileCheck2,
  MessageSquareQuote,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  ShieldCheck,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import type { CandidateProfile } from '../../types';
import type { SampleAnswer } from '../../data/sampleAnswers';
import { initialsOf } from './shared';

interface MeetStageProps {
  candidate: CandidateProfile;
  roleTitle: string;
  samples: SampleAnswer[];
  currentAnswer: string;
  activeSampleId: string | null;
  onSelectSample: (sample: SampleAnswer) => void;
  callActive: boolean;
  onEndCall: () => void;
  onRejoin: () => void;
  onOpenScorecard: () => void;
  listening: boolean;
}

const QUALITY_STYLES: Record<SampleAnswer['quality'], { label: string; cls: string }> = {
  concrete: { label: 'Concrete', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  vague: { label: 'Vague', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  risk: { label: 'Risk signal', cls: 'bg-red-50 text-insider-red border-red-200' },
  mixed: { label: 'Mixed', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
};

function formatTime(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = m.toString().padStart(2, '0');
  const ss = s.toString().padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function MeetStage({
  candidate,
  roleTitle,
  samples,
  currentAnswer,
  activeSampleId,
  onSelectSample,
  callActive,
  onEndCall,
  onRejoin,
  onOpenScorecard,
  listening,
}: MeetStageProps) {
  const [seconds, setSeconds] = useState(0);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);

  // Reset timer when switching candidate.
  useEffect(() => setSeconds(0), [candidate.id]);

  useEffect(() => {
    if (!callActive) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [callActive]);

  const candidateSpeaking = callActive && (listening || !!currentAnswer.trim());
  const caption = currentAnswer.trim().length > 220 ? `…${currentAnswer.trim().slice(-220)}` : currentAnswer.trim();

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {/* Meeting header (light chrome) */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${callActive ? 'animate-pulse bg-emerald-500' : 'bg-slate-300'}`} />
            <span className="text-xs font-bold text-insider-dark">Google Meet</span>
            <span className="text-xs text-slate-300">|</span>
            <span className="truncate text-xs font-medium text-slate-600">
              Recruiter screen · {candidate.name} · {roleTitle}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            <Users className="h-3 w-3" /> 2
          </span>
          <span className="font-mono-numbers rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
            {formatTime(seconds)}
          </span>
        </div>
      </div>

      {/* Video stage (dark, mimics Meet) */}
      <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-xl bg-[#202124] shadow-sm">
        {/* Candidate tile */}
        <div
          className={`absolute inset-3 flex flex-col items-center justify-center rounded-lg bg-[#3c4043] transition-shadow ${
            candidateSpeaking ? 'ring-[3px] ring-[#8ab4f8]' : ''
          }`}
        >
          {candidate.avatarUrl ? (
            <img
              src={candidate.avatarUrl}
              alt={candidate.name}
              className="h-28 w-28 rounded-full object-cover shadow-lg"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-insider-gradient text-4xl font-bold text-white shadow-lg">
              {initialsOf(candidate.name)}
            </div>
          )}
          {candidateSpeaking && (
            <div className="mt-4 flex h-4 items-end gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="w-1 animate-pulse rounded-full bg-[#8ab4f8]"
                  style={{ height: `${8 + ((i * 5) % 10)}px`, animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
          )}

          <div className="absolute bottom-2.5 left-3 max-w-[32%] truncate rounded bg-black/40 px-2 py-1 text-[11px] font-medium text-white" title={`${candidate.name} · ${candidate.currentRole}, ${candidate.currentCompany}`}>
            {candidate.name}
            <span className="text-white/60"> · {candidate.currentCompany}</span>
          </div>

          {/* Captions */}
          {captionsOn && caption && callActive && (
            <div className="absolute bottom-16 left-1/2 w-[86%] -translate-x-1/2 rounded-lg bg-black/70 px-4 py-2.5 text-center text-[13px] leading-relaxed text-white">
              <span className="mr-1 font-semibold text-[#8ab4f8]">{candidate.name.split(' ')[0]}:</span>
              {caption}
            </div>
          )}
        </div>

        {/* Recruiter tile (picture-in-picture) */}
        <div className="absolute right-6 top-6 flex h-[92px] w-[150px] flex-col items-center justify-center rounded-lg border border-white/10 bg-[#28292c] shadow-lg">
          {camOn ? (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700">TA</div>
          ) : (
            <VideoOff className="h-5 w-5 text-white/50" />
          )}
          <div className="absolute bottom-1 left-2 flex items-center gap-1 text-[10px] text-white/80">
            {!micOn && <MicOff className="h-2.5 w-2.5 text-red-400" />}
            You (Recruiter)
          </div>
        </div>

        <div className="absolute left-6 top-6 inline-flex items-center gap-1 rounded bg-black/40 px-2 py-1 text-[10px] font-semibold text-white/80">
          <ShieldCheck className="h-3 w-3 text-emerald-400" /> Copilot visible only to you
        </div>

        {/* Call ended overlay */}
        {!callActive && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#202124]/95 text-white">
            <p className="text-lg font-semibold">You left the call</p>
            <p className="text-xs text-white/60">Duration {formatTime(seconds)}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRejoin}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Rejoin
              </button>
              <button
                type="button"
                onClick={onOpenScorecard}
                className="bg-insider-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
              >
                <FileCheck2 className="h-3.5 w-3.5" /> Open scorecard
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/30 px-2 py-1.5 backdrop-blur">
          <button
            type="button"
            onClick={() => setMicOn((v) => !v)}
            title={micOn ? 'Mute' : 'Unmute'}
            className={`flex h-9 w-9 items-center justify-center rounded-full ${micOn ? 'bg-[#3c4043] text-white hover:bg-[#4a4d51]' : 'bg-[#ea4335] text-white'}`}
          >
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setCamOn((v) => !v)}
            title={camOn ? 'Turn off camera' : 'Turn on camera'}
            className={`flex h-9 w-9 items-center justify-center rounded-full ${camOn ? 'bg-[#3c4043] text-white hover:bg-[#4a4d51]' : 'bg-[#ea4335] text-white'}`}
          >
            {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setCaptionsOn((v) => !v)}
            title={captionsOn ? 'Hide captions' : 'Show captions'}
            className={`flex h-9 w-9 items-center justify-center rounded-full ${captionsOn ? 'bg-[#8ab4f8] text-[#202124]' : 'bg-[#3c4043] text-white hover:bg-[#4a4d51]'}`}
          >
            {captionsOn ? <Captions className="h-4 w-4" /> : <CaptionsOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onEndCall}
            disabled={!callActive}
            title="Leave call"
            className="flex h-9 w-14 items-center justify-center rounded-full bg-[#ea4335] text-white hover:bg-[#d33426] disabled:opacity-50"
          >
            <PhoneOff className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Candidate says… strip (light chrome) */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <MessageSquareQuote className="h-3.5 w-3.5 text-insider-orange" />
            Candidate says…
          </h4>
          <span className="text-[10px] text-slate-400">Click to simulate an answer</span>
        </div>
        <div className="custom-scrollbar flex gap-2 overflow-x-auto pb-1">
          {samples.map((s) => {
            const q = QUALITY_STYLES[s.quality];
            const active = s.id === activeSampleId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSample(s)}
                title={s.answer}
                className={`flex w-[210px] shrink-0 flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-colors ${
                  active ? 'border-insider-orange bg-orange-50/60' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-bold text-slate-700">{s.label}</span>
                  <span className={`shrink-0 rounded border px-1.5 py-px text-[9px] font-semibold ${q.cls}`}>{q.label}</span>
                </div>
                <span className="line-clamp-2 text-[10px] leading-snug text-slate-500">“{s.answer}”</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
