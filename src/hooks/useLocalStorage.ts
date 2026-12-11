import { useEffect, useState } from 'react';

/** useState that persists to localStorage under `key`. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`Could not persist ${key}:`, err);
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export const STORAGE_KEYS = {
  notes: 'insider_copilot_notes_v1',
  history: 'insider_copilot_brief_history_v1',
  customPrompt: 'insider_copilot_custom_prompt_v1',
  customCandidates: 'insider_copilot_custom_candidates_v1',
  duration: 'insider_copilot_duration_v1',
} as const;
