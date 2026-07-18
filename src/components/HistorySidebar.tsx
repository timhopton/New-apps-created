import React from 'react';
import { Decision } from '../types';
import { 
  Scale, 
  Columns, 
  FileText, 
  Trash2, 
  PlusCircle, 
  ChevronRight,
  Sparkles,
  History
} from 'lucide-react';

interface HistorySidebarProps {
  decisions: Decision[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewDecision: () => void;
}

export default function HistorySidebar({
  decisions,
  activeId,
  onSelect,
  onDelete,
  onNewDecision,
}: HistorySidebarProps) {
  
  const getIcon = (type: string) => {
    switch (type) {
      case 'pros-cons':
        return <Scale className="w-4 h-4 text-emerald-400" />;
      case 'comparison':
        return <Columns className="w-4 h-4 text-indigo-400" />;
      case 'swot':
        return <FileText className="w-4 h-4 text-amber-400" />;
      default:
        return <Scale className="w-4 h-4 text-slate-400" />;
    }
  };

  const getFormatName = (type: string) => {
    switch (type) {
      case 'pros-cons': return 'Pros & Cons';
      case 'comparison': return 'Comparison';
      case 'swot': return 'SWOT Analysis';
      default: return 'Analysis';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/40 backdrop-blur-md border-r border-white/10 text-slate-100">
      {/* HEADER SECTION */}
      <div className="p-6 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-500/20 border border-indigo-400/30 rounded-lg flex items-center justify-center font-bold text-lg italic text-indigo-300">
            T
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-none tracking-tight text-white">The Tiebreaker</h1>
            <span className="text-[10px] font-mono font-semibold text-indigo-400 uppercase tracking-widest mt-0.5 block">
              AI Decision Engine
            </span>
          </div>
        </div>
      </div>

      {/* NEW DECISION BUTTON */}
      <div className="p-4 shrink-0">
        <button
          onClick={onNewDecision}
          className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold py-2.5 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          <PlusCircle className="w-4 h-4 text-indigo-400" />
          New Decision
        </button>
      </div>

      {/* SAVED DECISIONS LIST */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
        <div className="flex items-center gap-1.5 px-3 mb-2 text-slate-400">
          <History className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Decision History ({decisions.length})
          </span>
        </div>

        {decisions.length === 0 ? (
          <div className="text-center py-8 px-4 text-xs text-slate-500">
            No saved decisions yet. Create one to begin your journey.
          </div>
        ) : (
          decisions.map((dec) => {
            const isActive = dec.id === activeId;
            const formattedDate = new Date(dec.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric'
            });

            return (
              <div
                key={dec.id}
                className={`group flex items-center justify-between rounded-xl p-3 transition-all text-left cursor-pointer border ${
                  isActive
                    ? 'bg-white/10 border-white/20 text-white font-medium shadow-md'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
                onClick={() => onSelect(dec.id)}
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    isActive ? 'bg-white/10 border border-white/15' : 'bg-white/5 border border-white/5'
                  }`}>
                    {getIcon(dec.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs md:text-sm truncate leading-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {dec.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] font-mono text-slate-400 bg-white/5 px-1 py-0.2 rounded border border-white/5">
                        {getFormatName(dec.type)}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500">
                        {formattedDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(dec.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-rose-400 p-1 rounded hover:bg-white/10 transition-all cursor-pointer"
                    title="Delete Decision"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
                    isActive ? 'text-indigo-400 translate-x-0.5' : 'text-slate-600'
                  }`} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FOOTER METADATA */}
      <div className="p-4 border-t border-white/10 shrink-0 text-center">
        <span className="text-[10px] font-mono text-slate-600">
          The Tiebreaker v1.0 • Client Storage
        </span>
      </div>
    </div>
  );
}
