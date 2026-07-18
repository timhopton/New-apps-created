import React, { useState, useEffect } from 'react';
import { ComparisonData } from '../types';
import { 
  Trophy, 
  HelpCircle, 
  TrendingUp, 
  Info, 
  CheckCircle, 
  Sparkles, 
  Sliders,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ComparisonViewProps {
  data: ComparisonData;
}

export default function ComparisonView({ data }: ComparisonViewProps) {
  // Store the weights for each criterion in state (default: 3)
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<string>('matrix'); // 'matrix' | 'leaderboard'
  const [hoveredCell, setHoveredCell] = useState<{ critIndex: number; optName: string } | null>(null);

  // Initialize weights
  useEffect(() => {
    if (data.criteria) {
      const initialWeights: Record<string, number> = {};
      data.criteria.forEach(c => {
        initialWeights[c.name] = 3; // default average weight
      });
      setWeights(initialWeights);
    }
  }, [data]);

  const handleWeightChange = (criterionName: string, value: number) => {
    setWeights(prev => ({ ...prev, [criterionName]: value }));
  };

  // Helper to get scores for an option
  const calculateOptionScores = (optionName: string) => {
    let rawTotal = 0;
    let weightedTotal = 0;
    let maxWeightedTotal = 0;

    data.criteria.forEach(c => {
      const weight = weights[c.name] ?? 3;
      const rating = c.ratings.find(r => r.option === optionName);
      const score = rating ? rating.score : 5;

      rawTotal += score;
      weightedTotal += score * weight;
      maxWeightedTotal += 10 * weight; // Max score is 10
    });

    const finalWeightedPercentage = maxWeightedTotal > 0 
      ? Math.round((weightedTotal / maxWeightedTotal) * 100) 
      : 50;

    const rawAverage = (rawTotal / data.criteria.length).toFixed(1);

    return {
      rawAverage,
      weightedTotal,
      percentage: finalWeightedPercentage,
      scoreRank: weightedTotal // for sorting
    };
  };

  // Calculate scores for all options and sort
  const leaderboard = data.options.map(opt => ({
    name: opt,
    ...calculateOptionScores(opt)
  })).sort((a, b) => b.percentage - a.percentage);

  const weightedWinner = leaderboard[0];

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-100 bg-emerald-500/30 border-emerald-500/40 font-extrabold shadow-[0_0_8px_rgba(16,185,129,0.25)]';
    if (score >= 5) return 'text-amber-100 bg-amber-500/30 border-amber-500/40 font-extrabold shadow-[0_0_8px_rgba(245,158,11,0.25)]';
    return 'text-rose-100 bg-rose-500/30 border-rose-500/40 font-extrabold shadow-[0_0_8px_rgba(244,63,94,0.25)]';
  };

  return (
    <div className="space-y-8">
      {/* 1. DYNAMIC LEADERBOARD / WINNER BANNER */}
      <div className="glass-panel text-white p-6 md:p-8 rounded-2xl border border-indigo-500/20 shadow-2xl relative overflow-hidden">
        {/* Abstract background graphics */}
        <div className="absolute right-0 bottom-0 -mb-12 -mr-12 w-64 h-64 rounded-full bg-indigo-500/20 blur-[100px]" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Winner highlight */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-5 bg-indigo-500/15 backdrop-blur-sm border border-indigo-500/30 rounded-2xl relative shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <span className="absolute top-2 left-2 bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
              <Trophy className="w-2.5 h-2.5" />
              Tiebreaker Winner
            </span>
            <Trophy className="w-12 h-12 text-amber-400 mb-2 mt-4 drop-shadow-[0_2px_12px_rgba(251,191,36,0.5)] animate-bounce" />
            <span className="text-xs font-mono font-extrabold text-indigo-300 uppercase tracking-widest">
              Top Ranked Option
            </span>
            <h3 className="text-xl md:text-2xl font-display font-extrabold text-white mt-1 line-clamp-1">
              {weightedWinner?.name}
            </h3>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-4xl font-mono font-extrabold text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.4)]">{weightedWinner?.percentage}%</span>
              <span className="text-xs text-slate-300 font-extrabold">match rate</span>
            </div>
          </div>

          {/* AI Recommendation Context */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-indigo-300">
                The AI Tiebreaker Strategy
              </span>
            </div>
            <p className="text-sm md:text-base text-slate-100 leading-relaxed font-semibold">
              <strong className="text-white text-base">Recommendation:</strong> {data.verdict}
            </p>
            {data.recommendedOption !== weightedWinner?.name && (
              <div className="bg-amber-500/15 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-[11px] text-amber-200 font-medium leading-relaxed">
                  <strong>Notice:</strong> Adjusting the criteria weights changed the mathematically optimal choice from the default AI suggestion (<em>{data.recommendedOption}</em>).
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. LIVE LEADERBOARD COMPONENT */}
      <div className="glass-panel rounded-2xl border border-white/15 p-6 shadow-2xl">
        <h4 className="font-display font-extrabold text-white text-base md:text-lg flex items-center gap-2 mb-2">
          <Sliders className="w-5 h-5 text-indigo-400 animate-pulse" />
          Live Preference Scoreboard
        </h4>
        <p className="text-xs text-slate-400 mb-4 font-medium">
          Below is how each option fares based on the criteria weights you set. Slide the criteria priorities below to resolve ties dynamically!
        </p>

        <div className="space-y-3">
          {leaderboard.map((item, idx) => (
            <div key={item.name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-white/10 border border-white/15 rounded-xl transition-all hover:bg-white/15">
              <div className="flex items-center gap-3">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-sm font-extrabold ${
                  idx === 0 ? 'bg-amber-500 text-white shadow-lg' : 'bg-white/15 text-slate-200'
                }`}>
                  {idx + 1}
                </span>
                <div>
                  <span className="font-bold text-white text-sm md:text-base">{item.name}</span>
                  <div className="text-[10px] font-mono font-bold text-indigo-300">
                    Raw Avg Score: {item.rawAverage}/10
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Score bar */}
                <div className="flex-1 sm:w-36 h-2.5 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      idx === 0 ? 'bg-gradient-to-r from-indigo-500 to-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.75)]' : 'bg-slate-500'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="text-sm font-mono font-extrabold text-indigo-300 w-12 text-right shrink-0">
                  {item.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. INTERACTIVE SLIDERS SECTION */}
      <div className="glass-panel rounded-2xl border border-white/15 p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6">
          <div>
            <h4 className="font-display font-bold text-white text-sm md:text-base">
              Set Your Priorities
            </h4>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Adjust how much weight (importance) each factor has in your final decision.
            </p>
          </div>
          <button
            onClick={() => {
              const reset: Record<string, number> = {};
              data.criteria.forEach(c => reset[c.name] = 3);
              setWeights(reset);
            }}
            className="text-xs font-bold text-indigo-200 bg-indigo-500/25 hover:bg-indigo-500/35 px-3.5 py-2 rounded-xl border border-indigo-500/40 transition-all cursor-pointer"
          >
            Reset Priorities (All 3/5)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.criteria.map((crit) => (
            <div key={crit.name} className="border border-white/15 rounded-xl p-4 bg-white/10 space-y-3 shadow-sm hover:border-white/25 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-bold text-white text-sm">{crit.name}</span>
                  <p className="text-xs text-slate-300 leading-normal line-clamp-1 font-medium" title={crit.description}>
                    {crit.description}
                  </p>
                </div>
                <span className="text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg bg-indigo-500/35 text-indigo-200 border border-indigo-400/35 shadow-[0_0_8px_rgba(99,102,241,0.2)]">
                  W: {weights[crit.name] ?? 3}x
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400">Low Priority</span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={weights[crit.name] ?? 3}
                  onChange={(e) => handleWeightChange(crit.name, Number(e.target.value))}
                  className="flex-1 accent-indigo-500 cursor-pointer h-1.5 bg-slate-900 rounded-lg appearance-none"
                />
                <span className="text-[10px] font-bold text-slate-400">Critical Factor</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. COMPARISON MATRIX DETAIL TABLE */}
      <div className="glass-panel rounded-2xl border border-white/15 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/15">
          <h4 className="font-display font-bold text-white text-base">
            Detailed Comparison Matrix
          </h4>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Review exactly why the AI rated each choice. Hover or tap on the cells below to read detailed justifications.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-white/5 border-b border-white/15">
                <th className="p-4 text-xs font-extrabold uppercase tracking-widest text-slate-300 w-1/4">Criterion</th>
                {data.options.map((opt) => (
                  <th key={opt} className="p-4 text-xs font-extrabold uppercase tracking-widest text-indigo-200 text-center">
                    {opt}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.criteria.map((crit, critIdx) => (
                <tr key={crit.name} className="border-b border-white/15 last:border-b-0 hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <span className="font-extrabold text-white text-base block">{crit.name}</span>
                    <span className="text-xs text-slate-200 font-medium mt-0.5 block leading-relaxed pr-2">
                      {crit.description}
                    </span>
                  </td>
                  {data.options.map((opt) => {
                    const rating = crit.ratings.find(r => r.option === opt);
                    const score = rating ? rating.score : 5;
                    const justification = rating ? rating.justification : 'No details';

                    return (
                      <td 
                        key={opt} 
                        className="p-4 text-center relative animate-fade-in"
                      >
                        <div className="flex flex-col items-center justify-center space-y-1.5">
                          <span className={`w-11 h-11 rounded-full flex items-center justify-center font-mono font-extrabold text-sm border-2 shadow-lg ${getScoreColor(score)}`}>
                            {score}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                            / 10
                          </span>
                        </div>

                        {/* Always display justification nicely below or on expand */}
                        <div className="mt-2 text-xs text-slate-100 max-w-[200px] mx-auto text-center line-clamp-3 hover:line-clamp-none transition-all leading-normal bg-white/10 p-2.5 rounded-xl border border-white/15 font-semibold">
                          {justification}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. KEY TRADEOFFS PANEL */}
      {data.keyTradeoffs && data.keyTradeoffs.length > 0 && (
        <div className="glass-panel text-white rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden border-indigo-500/20">
          <h4 className="font-display font-bold text-lg text-indigo-300 flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-indigo-400 animate-pulse" />
            Core Trade-Offs to Acknowledge
          </h4>
          <p className="text-slate-300 text-sm mb-6 font-medium leading-relaxed">
            In any complex decision, you must sacrifice certain elements. AI highlights these critical concessions that you must accept for this decision:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.keyTradeoffs.map((item, idx) => (
              <div key={idx} className="bg-white/10 border border-white/15 p-4 rounded-xl flex gap-3 shadow-md hover:bg-white/15 transition-all">
                <span className="text-xl font-display font-extrabold text-indigo-400">0{idx + 1}</span>
                <p className="text-xs md:text-sm text-slate-100 leading-relaxed font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
