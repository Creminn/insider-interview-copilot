import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Sparkles, WifiOff } from 'lucide-react';
import type { ResultSource } from '../../types/interview';

/** Small "AI" vs "Offline template" badge. */
export function SourceBadge({ source }: { source: ResultSource }) {
  if (source === 'ai') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-insider-red">
        <Sparkles className="h-3 w-3" /> AI
      </span>
    );
  }
  return (
    <span
      title="AI is unavailable (no API key or network). Showing a deterministic template."
      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-500"
    >
      <WifiOff className="h-3 w-3" /> Offline template
    </span>
  );
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
}

/** Icon (or labelled) copy button with a short "copied" state. */
export function CopyButton({
  text,
  label,
  className = '',
  tone = 'light',
}: {
  text: string;
  label?: string;
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const base =
    tone === 'dark'
      ? 'text-slate-300 hover:text-white hover:bg-white/10'
      : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100';

  return (
    <button
      type="button"
      onClick={async (e) => {
        e.stopPropagation();
        await writeClipboard(text);
        setCopied(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
      title={copied ? 'Copied' : 'Copy'}
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold transition-colors ${base} ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      {label && <span>{copied ? 'Copied' : label}</span>}
    </button>
  );
}

export function initialsOf(name: string) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}
