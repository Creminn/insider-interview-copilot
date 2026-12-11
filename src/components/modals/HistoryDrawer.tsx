import React, { useMemo, useState } from 'react';
import { History, Search, Trash2, X } from 'lucide-react';
import { BriefHistoryItem } from '../../types';
import { BriefSourceBadge } from '../brief/BriefBits';

interface HistoryDrawerProps {
  items: BriefHistoryItem[];
  onClose: () => void;
  onOpen: (item: BriefHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ items, onClose, onOpen, onDelete, onClear }) => {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return items;
    return items.filter((i) => `${i.candidateName} ${i.currentCompany} ${i.targetRoleTitle}`.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/30 backdrop-blur-xs" onMouseDown={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col border-l border-slate-200"
        onMouseDown={(e) => e.stopPropagation()}
        aria-label="Brief history"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#E92E2F]" />
            <h2 className="text-sm font-bold text-slate-900">Brief history</h2>
            <span className="text-xs text-slate-400">{items.length}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search candidate, company or role"
              className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#E92E2F]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {filtered.length === 0 && (
            <div className="text-center text-xs text-slate-500 py-12">
              {items.length === 0 ? 'Generated briefs will appear here.' : 'No matches.'}
            </div>
          )}
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group p-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 cursor-pointer transition-colors"
              onClick={() => onOpen(item)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">{item.candidateName}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.currentCompany} → {item.targetRoleTitle}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="p-1 text-slate-300 hover:text-[#E92E2F] opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <BriefSourceBadge meta={item.brief.meta} generatedAt={item.brief.generatedAt} />
                <span className="text-[10px] text-slate-400">
                  {new Date(item.savedAt).toLocaleString()} · {item.brief.interviewDuration} min
                </span>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="p-3 border-t border-slate-200">
            <button onClick={onClear} className="w-full text-xs font-semibold text-slate-500 hover:text-[#B91C1C] py-2 cursor-pointer">
              Clear history
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
