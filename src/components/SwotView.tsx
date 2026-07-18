import React, { useState } from 'react';
import { SwotData, SwotItem } from '../types';
import { 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp,
  Sparkles,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

interface SwotViewProps {
  data: SwotData;
}

export default function SwotView({ data }: SwotViewProps) {
  const [activeTab, setActiveTab] = useState<'matrix' | 'strategies'>('matrix');

  const getSignificanceBadge = (sig: string) => {
    const s = sig.toLowerCase();
    if (s.includes('high')) return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    if (s.includes('medium')) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    return 'bg-white/5 text-slate-300 border-white/15';
  };

  const renderSwotItem = (item: SwotItem, idx: number, prefix: string) => (
    <div key={`${prefix}-${idx}`} className="p-3 bg-white/10 border border-white/15 rounded-xl shadow-md hover:bg-white/15 hover:border-white/25 transition-colors">
      <div className="flex justify-between items-start gap-2 mb-1.5">
        <span className="font-bold text-white text-sm leading-tight">{item.title}</span>
        <span className={`text-[9px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${getSignificanceBadge(item.significance)}`}>
          {item.significance} Priority
        </span>
      </div>
      <p className="text-xs text-slate-200 leading-normal font-medium">{item.description}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* 1. OVERALL STRATEGIC VERDICT */}
      <div className="glass-panel text-white rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden border-indigo-500/20">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
          <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-indigo-300">
            Strategic SWOT Verdict
          </span>
        </div>
        <h3 className="text-base md:text-lg font-display font-semibold text-white leading-relaxed">
          {data.overallVerdict}
        </h3>
      </div>

      {/* MATRIX VS STRATEGIES TOGGLE */}
      <div className="flex border-b border-white/15">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2.5 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'border-indigo-400 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          SWOT 2x2 Matrix
        </button>
        <button
          onClick={() => setActiveTab('strategies')}
          className={`px-4 py-2.5 text-sm font-extrabold border-b-2 transition-all cursor-pointer ${
            activeTab === 'strategies'
              ? 'border-indigo-400 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Actionable Action Plans
        </button>
      </div>

      {activeTab === 'matrix' ? (
        /* SWOT 2x2 GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* STRENGTHS (Internal, Helpful) */}
          <div className="bg-emerald-500/15 border border-emerald-500/35 rounded-2xl p-5 space-y-4 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
            <div className="flex justify-between items-center pb-2 border-b border-emerald-500/30">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="font-display font-extrabold text-emerald-200 text-sm md:text-base">Strengths</h4>
              </div>
              <span className="text-[10px] font-mono font-extrabold uppercase text-emerald-300 bg-emerald-500/25 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                Internal / Beneficial
              </span>
            </div>
            <div className="space-y-3">
              {data.strengths.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No strengths identified.</p>
              ) : (
                data.strengths.map((item, idx) => renderSwotItem(item, idx, 'strength'))
              )}
            </div>
          </div>

          {/* WEAKNESSES (Internal, Harmful) */}
          <div className="bg-amber-500/15 border border-amber-500/35 rounded-2xl p-5 space-y-4 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
            <div className="flex justify-between items-center pb-2 border-b border-amber-500/30">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h4 className="font-display font-extrabold text-amber-200 text-sm md:text-base">Weaknesses</h4>
              </div>
              <span className="text-[10px] font-mono font-extrabold uppercase text-amber-300 bg-amber-500/25 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                Internal / Constraints
              </span>
            </div>
            <div className="space-y-3">
              {data.weaknesses.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No weaknesses identified.</p>
              ) : (
                data.weaknesses.map((item, idx) => renderSwotItem(item, idx, 'weakness'))
              )}
            </div>
          </div>

          {/* OPPORTUNITIES (External, Helpful) */}
          <div className="bg-indigo-500/15 border border-indigo-500/35 rounded-2xl p-5 space-y-4 shadow-[0_0_15px_rgba(99,102,241,0.05)]">
            <div className="flex justify-between items-center pb-2 border-b border-indigo-500/30">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                <h4 className="font-display font-extrabold text-indigo-200 text-sm md:text-base">Opportunities</h4>
              </div>
              <span className="text-[10px] font-mono font-extrabold uppercase text-indigo-300 bg-indigo-500/25 px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                External / Favorable
              </span>
            </div>
            <div className="space-y-3">
              {data.opportunities.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No opportunities identified.</p>
              ) : (
                data.opportunities.map((item, idx) => renderSwotItem(item, idx, 'opportunity'))
              )}
            </div>
          </div>

          {/* THREATS (External, Harmful) */}
          <div className="bg-rose-500/15 border border-rose-500/35 rounded-2xl p-5 space-y-4 shadow-[0_0_15px_rgba(244,63,94,0.05)]">
            <div className="flex justify-between items-center pb-2 border-b border-rose-500/30">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-rose-400" />
                <h4 className="font-display font-extrabold text-rose-200 text-sm md:text-base">Threats</h4>
              </div>
              <span className="text-[10px] font-mono font-extrabold uppercase text-rose-300 bg-rose-500/25 px-2.5 py-0.5 rounded-full border border-rose-400/30">
                External / Challenges
              </span>
            </div>
            <div className="space-y-3">
              {data.threats.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No threats identified.</p>
              ) : (
                data.threats.map((item, idx) => renderSwotItem(item, idx, 'threat'))
              )}
            </div>
          </div>

        </div>
      ) : (
        /* DYNAMIC STRATEGIC ADVICE PANEL */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* S-O: Leverage Strengths */}
            <div className="glass-panel rounded-xl p-5 shadow-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
                <h5 className="font-semibold text-sm md:text-base">Leverage Your Strengths</h5>
              </div>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-normal">
                {data.actionableAdvice.leverageStrengths}
              </p>
            </div>

            {/* W-O: Mitigate Weaknesses */}
            <div className="glass-panel rounded-xl p-5 shadow-2xl space-y-2">
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h5 className="font-semibold text-sm md:text-base">Mitigate Your Weaknesses</h5>
              </div>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-normal">
                {data.actionableAdvice.mitigateWeaknesses}
              </p>
            </div>

            {/* S-T: Capitalize Opportunities */}
            <div className="glass-panel rounded-xl p-5 shadow-2xl space-y-2">
              <div className="flex items-center gap-2 text-indigo-400">
                <TrendingUp className="w-5 h-5" />
                <h5 className="font-semibold text-sm md:text-base">Capitalize on Opportunities</h5>
              </div>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-normal">
                {data.actionableAdvice.capitalizeOpportunities}
              </p>
            </div>

            {/* W-T: Neutralize Threats */}
            <div className="glass-panel rounded-xl p-5 shadow-2xl space-y-2">
              <div className="flex items-center gap-2 text-rose-400">
                <Activity className="w-5 h-5" />
                <h5 className="font-semibold text-sm md:text-base">Neutralize Threat Hazards</h5>
              </div>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-normal">
                {data.actionableAdvice.neutralizeThreats}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
