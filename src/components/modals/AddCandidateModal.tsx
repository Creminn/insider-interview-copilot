import React, { useRef, useState } from 'react';
import { AlertCircle, ClipboardPaste, FileText, Loader2, Sparkles, Upload } from 'lucide-react';
import { CandidateProfile } from '../../types';
import { ModalShell, btnPrimary, btnSecondary } from './ModalShell';
import { fileToBase64, fileToText, isTextFile, mimeFor, MAX_UPLOAD_MB } from '../../utils/files';

interface AddCandidateModalProps {
  onClose: () => void;
  onAdd: (candidate: CandidateProfile) => void;
}

/**
 * Creates a candidate from pasted LinkedIn text or an uploaded CV / LinkedIn PDF.
 * No LinkedIn connection is needed: the recruiter brings the profile in.
 */
export const AddCandidateModal: React.FC<AddCandidateModalProps> = ({ onClose, onAdd }) => {
  const [mode, setMode] = useState<'paste' | 'upload'>('paste');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = async (f?: File) => {
    setError('');
    if (!f) return;
    if (f.size > MAX_UPLOAD_MB * 1024 * 1024) return setError(`File is larger than ${MAX_UPLOAD_MB} MB.`);
    if (isTextFile(f)) {
      setText(await fileToText(f));
      setMode('paste');
      return;
    }
    setFile(f);
  };

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      const attachment =
        mode === 'upload' && file ? { name: file.name, mimeType: mimeFor(file), base64: await fileToBase64(file) } : undefined;
      const res = await fetch('/api/parse-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'paste' ? { rawText: text } : { file: attachment }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        throw new Error('Live AI is offline (no Gemini API key). Add GEMINI_API_KEY to app/.env.local and restart to import new candidates.');
      }
      if (!res.ok) throw new Error(data.message || data.error || `Import failed (${res.status})`);
      const candidate: CandidateProfile = attachment
        ? { ...data, cvUploaded: true, cvFileName: attachment.name, cvAttachment: attachment }
        : { ...data, cvUploaded: false };
      onAdd(candidate);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = mode === 'paste' ? text.trim().length > 80 : Boolean(file);

  return (
    <ModalShell
      title="Add a candidate"
      subtitle="Paste a LinkedIn profile or upload a CV. AI turns it into a structured profile; nothing connects to LinkedIn."
      onClose={onClose}
      width="max-w-xl"
      footer={
        <>
          <button className={btnSecondary} onClick={onClose}>
            Cancel
          </button>
          <button className={btnPrimary} onClick={submit} disabled={!canSubmit || loading}>
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? 'Reading profile…' : 'Import candidate'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {(
            [
              { id: 'paste', label: 'Paste profile text', icon: ClipboardPaste },
              { id: 'upload', label: 'Upload PDF / CV', icon: Upload },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 cursor-pointer ${
                mode === m.id ? 'bg-white shadow-xs border border-slate-200 text-slate-900' : 'text-slate-500'
              }`}
            >
              <m.icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'paste' ? (
          <div className="space-y-1.5">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              placeholder="Open the candidate's LinkedIn profile, select all (Cmd+A), copy and paste here. Headline, About and Experience sections are enough."
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
            />
            <div className="text-[11px] text-slate-400">{text.trim().length} characters</div>
          </div>
        ) : (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-8 text-center cursor-pointer bg-slate-50"
          >
            <input ref={inputRef} type="file" accept=".pdf,application/pdf,.txt" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            {file ? (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
                <FileText className="w-5 h-5 text-[#E92E2F]" />
                {file.name}
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                <div className="text-sm font-semibold text-slate-800">Drop a CV or LinkedIn “Save to PDF” file</div>
                <div className="text-xs text-slate-500">On LinkedIn: profile → More → Save to PDF</div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="text-xs text-[#B91C1C] bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            {error}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
