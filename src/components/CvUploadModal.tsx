import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { CandidateProfile } from '../types';
import { ModalShell, btnPrimary, btnSecondary } from './modals/ModalShell';
import { fileToBase64, fileToText, isTextFile, mimeFor, MAX_UPLOAD_MB } from '../utils/files';

export interface CvPayload {
  fileName: string;
  text?: string;
  attachment?: { name: string; mimeType: string; base64: string };
}

interface CvUploadModalProps {
  onClose: () => void;
  candidate: CandidateProfile;
  onCvAttached: (cv: CvPayload) => void;
  onRemoveCv: () => void;
}

/** Attach a CV to the current candidate. PDFs are sent to Gemini as documents; text is pasted as-is. */
export const CvUploadModal: React.FC<CvUploadModalProps> = ({ onClose, candidate, onCvAttached, onRemoveCv }) => {
  const [cvText, setCvText] = useState(candidate.cvContentSnippet || '');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    setError('');
    if (!f) return;
    if (f.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setError(`File is larger than ${MAX_UPLOAD_MB} MB.`);
      return;
    }
    if (isTextFile(f)) {
      setCvText(await fileToText(f));
      setFile(null);
    } else {
      setFile(f);
    }
  };

  const handleSave = async () => {
    if (file) {
      onCvAttached({
        fileName: file.name,
        text: cvText.trim() || undefined,
        attachment: { name: file.name, mimeType: mimeFor(file), base64: await fileToBase64(file) },
      });
    } else if (cvText.trim()) {
      onCvAttached({ fileName: 'Pasted CV text', text: cvText.trim() });
    }
    onClose();
  };

  return (
    <ModalShell
      title="Attach CV"
      subtitle="Optional. The CV is read by the AI together with the LinkedIn profile on the next brief."
      onClose={onClose}
      footer={
        <>
          {candidate.cvUploaded && (
            <button
              className={`${btnSecondary} mr-auto text-[#B91C1C]`}
              onClick={() => {
                onRemoveCv();
                onClose();
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove CV
            </button>
          )}
          <button className={btnSecondary} onClick={onClose}>
            Cancel
          </button>
          <button className={btnPrimary} onClick={handleSave} disabled={!file && !cvText.trim()}>
            Attach CV
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {candidate.cvUploaded && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">{candidate.cvFileName} is attached</span>
          </div>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-[#E92E2F] bg-red-50/50' : 'border-slate-300 hover:border-slate-400 bg-slate-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          {file ? (
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
              <FileText className="w-5 h-5 text-[#E92E2F]" />
              {file.name}
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="w-6 h-6 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-slate-800">Drop a PDF CV or LinkedIn “Save to PDF” export</div>
              <div className="text-xs text-slate-500">or click to browse · max {MAX_UPLOAD_MB} MB</div>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">…or paste CV text</label>
          <textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            rows={6}
            placeholder="Paste the CV text here"
            className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
          />
        </div>

        {error && (
          <div className="text-xs text-[#B91C1C] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
