import React, { useState } from 'react';
import { ProsConsData, ProConItem } from '../types';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Sparkles, 
  HelpCircle, 
  TrendingUp, 
  Tag, 
  ChevronDown, 
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProsConsViewProps {
  data: ProsConsData;
}

export default function ProsConsView({ data }: ProsConsViewProps) {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Extract all unique categories
  const categories = Array.from(
    new Set([
      ...data.pros.map(p => p.category),
      ...data.cons.map(c => c.category)
    ])
  );

  const filteredPros = filterCategory === 'all' 
    ? data.pros 
    : data.pros.filter(p => p.category === filterCategory);

  const filteredCons = filterCategory === 'all' 
    ? data.cons 
    : data.cons.filter(c => c.category === filterCategory);

  // Math to get overall score weight
  const totalProWeight = data.pros.reduce((sum, item) => sum + item.impact, 0);
  const totalConWeight = data.cons.reduce((sum, item) => sum + item.impact, 0);
  const totalWeight = totalProWeight + totalConWeight;
  
  const proPercentage = totalWeight > 0 
    ? Math.round((totalProWeight / totalWeight) * 100) 
    : 50;

  // Verdict style helpers
  const getVerdictStyle = (score: number) => {
    if (score >= 75) return {
      bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-100 shadow-[0_0_25px_rgba(16,185,129,0.15)]',
      text: 'text-emerald-400 font-extrabold',
      badge: 'bg-emerald-500/30 text-emerald-200 border-emerald-500/40 font-bold',
      gradient: 'from-emerald-500 to-teal-500'
    };
    if (score >= 45) return {
      bg: 'bg-amber-500/15 border-amber-500/30 text-amber-100 shadow-[0_0_25px_rgba(245,158,11,0.15)]',
      text: 'text-amber-400 font-extrabold',
      badge: 'bg-amber-500/30 text-amber-200 border-amber-500/40 font-bold',
      gradient: 'from-amber-500 to-orange-500'
    };
    return {
      bg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-100 shadow-[0_0_25px_rgba(99,102,241,0.15)]',
      text: 'text-indigo-400 font-extrabold',
      badge: 'bg-indigo-500/30 text-indigo-200 border-indigo-500/40 font-bold',
      gradient: 'from-indigo-500 to-violet-500'
    };
  };

  const vStyle = getVerdictStyle(data.verdictScore);

  const renderImpactBars = (impact: number, isPro: boolean) => {
    const bars = [];
    const activeColor = isPro ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]';
    const inactiveColor = 'bg-slate-800';

    for (let i = 1; i <= 5; i++) {
      bars.push(
        <div 
          key={i} 
          className={`w-1.5 h-3.5 rounded-sm transition-all ${
            i <= impact ? activeColor : inactiveColor
          }`}
          title={`Impact level ${impact} of 5`}
        />
      );
    }
    return <div className="flex gap-0.5">{bars}</div>;
  };

  return (
    <div className="space-y-8">
      {/* 1. OVERARCHING VERDICT BOARD */}
      <div className={`p-6 md:p-8 rounded-2xl border ${vStyle.bg} shadow-2xl backdrop-blur-xl transition-all relative overflow-hidden`}>
        {/* Subtle background glow effect */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-white/5 blur-2xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Gauge score visualization */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center text-center py-2 border-b lg:border-b-0 lg:border-r border-white/10 pr-0 lg:pr-6">
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* SVG Arc Progress ring */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="58"
                  stroke="#1e293b"
                  strokeWidth="10"
                  fill="transparent"
                  className="opacity-70"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="11"
                  fill="transparent"
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * data.verdictScore) / 100}
                  className={`transition-all duration-1000 ${vStyle.text}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-4xl font-display font-bold text-white">
                  {data.verdictScore}%
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  AI Conviction
                </span>
              </div>
            </div>
            <div className="mt-2">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${vStyle.badge}`}>
                {data.verdictScore >= 75 ? 'Strong Verdict' : data.verdictScore >= 45 ? 'Leaning Verdict' : 'Uncertain/Toss-up'}
              </span>
            </div>
          </div>

          {/* Verdict Text Description */}
          <div className="lg:col-span-8 flex flex-col justify-center space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">
                The AI Tiebreaker Verdict
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-display font-semibold text-white leading-snug">
              {data.verdict}
            </h3>
            <p className="text-sm text-slate-300 font-normal leading-relaxed">
              <strong className="text-white">The Core Tension:</strong> {data.summary}
            </p>
          </div>
        </div>
      </div>

      {/* CATEGORY FILTER SELECTOR */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-none">
          <span className="text-xs font-medium text-slate-400 whitespace-nowrap flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-indigo-400" />
            Filter Domain:
          </span>
          <button
            onClick={() => setFilterCategory('all')}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
              filterCategory === 'all'
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/20'
            }`}
          >
            All Factors
          </button>
          {categories.map((cat, i) => (
            <button
              key={i}
              onClick={() => setFilterCategory(cat)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
                filterCategory === cat
                  ? 'bg-indigo-500/25 border-indigo-400/30 text-white'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* 2. SIDE BY SIDE SPLIT VIEW (PROS VS CONS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PROS COLUMN */}
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500 text-white p-1 rounded-lg">
                <ThumbsUp className="w-4 h-4" />
              </span>
              <h4 className="font-display font-semibold text-emerald-200 text-sm md:text-base">Pros / Advantages</h4>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md">
              {filteredPros.length} factors
            </span>
          </div>

          <div className="space-y-3">
            {filteredPros.length === 0 ? (
              <div className="text-center p-8 bg-white/5 rounded-xl border border-dashed border-white/10 text-slate-500 text-sm">
                No Pros fit this filter criteria.
              </div>
            ) : (
              filteredPros.map((pro, idx) => {
                const itemId = `pro-${idx}`;
                const isExpanded = !!expandedItems[itemId];

                return (
                  <motion.div 
                    layout
                    key={itemId}
                    className="bg-white/5 rounded-xl border border-white/10 p-4 shadow-sm hover:bg-white/10 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => toggleExpand(itemId)}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/25 border border-emerald-400/20 px-1.5 py-0.5 rounded">
                            {pro.category}
                          </span>
                        </div>
                        <h5 className="font-semibold text-white text-sm md:text-base pr-4">
                          {pro.title}
                        </h5>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        {renderImpactBars(pro.impact, true)}
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                          Impact {pro.impact}
                        </span>
                      </div>
                    </div>

                    <div className={`mt-2.5 text-xs md:text-sm text-slate-300 leading-relaxed ${
                      isExpanded ? '' : 'line-clamp-2'
                    }`}>
                      {pro.description}
                    </div>

                    <div className="mt-2 flex justify-end">
                      <span className="text-[10px] font-semibold text-indigo-400 flex items-center gap-0.5 hover:text-indigo-300">
                        {isExpanded ? (
                          <>Collapse <ChevronUp className="w-3 h-3" /></>
                        ) : (
                          <>Read Details <ChevronDown className="w-3 h-3" /></>
                        )}
                      </span>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* CONS COLUMN */}
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
            <div className="flex items-center gap-2">
              <span className="bg-rose-500 text-white p-1 rounded-lg">
                <ThumbsDown className="w-4 h-4" />
              </span>
              <h4 className="font-display font-semibold text-rose-200 text-sm md:text-base">Cons / Disadvantages</h4>
            </div>
            <span className="text-xs font-mono font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-md">
              {filteredCons.length} factors
            </span>
          </div>

          <div className="space-y-3">
            {filteredCons.length === 0 ? (
              <div className="text-center p-8 bg-white/5 rounded-xl border border-dashed border-white/10 text-slate-500 text-sm">
                No Cons fit this filter criteria.
              </div>
            ) : (
              filteredCons.map((con, idx) => {
                const itemId = `con-${idx}`;
                const isExpanded = !!expandedItems[itemId];

                return (
                  <motion.div 
                    layout
                    key={itemId}
                    className="bg-white/5 rounded-xl border border-white/10 p-4 shadow-sm hover:bg-white/10 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => toggleExpand(itemId)}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-300 bg-rose-500/25 border border-rose-400/20 px-1.5 py-0.5 rounded">
                            {con.category}
                          </span>
                        </div>
                        <h5 className="font-semibold text-white text-sm md:text-base pr-4">
                          {con.title}
                        </h5>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        {renderImpactBars(con.impact, false)}
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                          Impact {con.impact}
                        </span>
                      </div>
                    </div>

                    <div className={`mt-2.5 text-xs md:text-sm text-slate-300 leading-relaxed ${
                      isExpanded ? '' : 'line-clamp-2'
                    }`}>
                      {con.description}
                    </div>

                    <div className="mt-2 flex justify-end">
                      <span className="text-[10px] font-semibold text-indigo-400 flex items-center gap-0.5 hover:text-indigo-300">
                        {isExpanded ? (
                          <>Collapse <ChevronUp className="w-3 h-3" /></>
                        ) : (
                          <>Read Details <ChevronDown className="w-3 h-3" /></>
                        )}
                      </span>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 3. KEY CONSIDERATIONS */}
      {data.keyConsiderations && data.keyConsiderations.length > 0 && (
        <div className="glass-panel text-white rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <h4 className="font-display font-semibold text-lg text-indigo-300 flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-indigo-400" />
            Decision Self-Check: Questions to Ask Yourself
          </h4>
          <p className="text-slate-300 text-sm mb-6">
            AI recommends checking in with your personal values by reflecting on these key questions before making the final call:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.keyConsiderations.map((item, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-xl flex gap-3">
                <span className="text-xl font-display font-bold text-indigo-400">0{idx + 1}</span>
                <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-normal">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
