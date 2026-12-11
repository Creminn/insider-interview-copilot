import React, { useEffect, useState } from 'react';
import { Info, RotateCcw, Save } from 'lucide-react';
import { ModalShell, btnPrimary, btnSecondary } from './ModalShell';

interface PromptSettingsModalProps {
  onClose: () => void;
  customPrompt: string;
  onSave: (prompt: string) => void;
}

/** Edit the AI instruction used for brief generation. Empty = Insider One default. */
export const PromptSettingsModal: React.FC<PromptSettingsModalProps> = ({ onClose, customPrompt, onSave }) => {
  const [defaultPrompt, setDefaultPrompt] = useState('');
  const [draft, setDraft] = useState(customPrompt);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/default-prompt')
      .then((r) => r.json())
      .then((d) => {
        setDefaultPrompt(d.systemInstruction || '');
        if (!customPrompt) setDraft(d.systemInstruction || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [customPrompt]);

  const isDefault = draft.trim() === defaultPrompt.trim();

  return (
    <ModalShell
      title="Prompt settings"
      subtitle="The instruction the AI follows when it writes a brief. Changes apply to the next live generation."
      onClose={onClose}
      width="max-w-3xl"
      footer={
        <>
          <button className={`${btnSecondary} mr-auto`} onClick={() => setDraft(defaultPrompt)} disabled={loading || isDefault}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Insider One default
          </button>
          <button className={btnSecondary} onClick={onClose}>
            Cancel
          </button>
          <button
            className={btnPrimary}
            disabled={loading || !draft.trim()}
            onClick={() => {
              onSave(isDefault ? '' : draft.trim());
              onClose();
            }}
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 flex gap-2">
          <Info className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            Tune tone, focus areas, competitor rules or culture values. The output format (sections, flags, agenda) is fixed by the app, so the brief
            layout always works. {customPrompt ? <strong className="text-[#C2410C]">A custom prompt is active.</strong> : 'Using the default prompt.'}
          </span>
        </div>
        <textarea
          value={loading ? 'Loading…' : draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={loading}
          rows={22}
          spellCheck={false}
          className="w-full font-mono text-[11px] leading-relaxed p-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
        />
      </div>
    </ModalShell>
  );
};
