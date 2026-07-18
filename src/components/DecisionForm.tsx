import React, { useState } from 'react';
import { AnalysisType, Decision } from '../types';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Scale, 
  Columns, 
  FileText, 
  HelpCircle,
  Lightbulb,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

interface DecisionFormProps {
  onSubmit: (formData: {
    title: string;
    context: string;
    type: AnalysisType;
    options: string[];
  }) => void;
  isLoading: boolean;
}

export default function DecisionForm({ onSubmit, isLoading }: DecisionFormProps) {
  const [type, setType] = useState<AnalysisType>('pros-cons');
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [showExamples, setShowExamples] = useState(false);

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Filter valid options for comparison
    const validOptions = type === 'comparison' 
      ? options.map(o => o.trim()).filter(Boolean)
      : [];

    onSubmit({
      title: title.trim(),
      context: context.trim(),
      type,
      options: validOptions
    });
  };

  const applyExample = (ex: { title: string; context: string; type: AnalysisType; options?: string[] }) => {
    setTitle(ex.title);
    setContext(ex.context);
    setType(ex.type);
    if (ex.options) {
      setOptions(ex.options);
    } else {
      setOptions(['', '']);
    }
    setShowExamples(false);
  };

  const examples = [
    {
      title: "Should I buy a fully electric vehicle?",
      context: "I drive about 40 miles round-trip for work daily. I have a garage to install a charger, but I love taking occasional 300+ mile road trips to national parks twice a year. Gas prices are high in my area.",
      type: "pros-cons" as AnalysisType,
      label: "EV Pros/Cons"
    },
    {
      title: "Choosing our next family vacation spot",
      context: "We want a 5-day trip for a family of four (2 adults, kids aged 8 and 12) during spring break. Looking for a balance of adventure, relaxation, and reasonable flight times.",
      type: "comparison" as AnalysisType,
      options: ["Costa Rica (Ecotourism)", "Hawaii (Beach Resort)", "Orlando (Theme Parks)"],
      label: "Vacation Comparison"
    },
    {
      title: "Accepting a Senior PM role at a pre-revenue startup",
      context: "Currently stable at a 5,000-person firm with average salary. The startup offers a 15% salary cut but 1.5% equity, a high-growth environment, and a lot of ownership, but only 12 months of runway.",
      type: "swot" as AnalysisType,
      label: "Startup SWOT"
    }
  ];

  return (
    <div id="decision-form-container" className="glass-panel rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Analysis Type Selector */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => { setType('pros-cons'); }}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all cursor-pointer ${
                type === 'pros-cons'
                  ? 'border-indigo-400 bg-indigo-500/20 text-white ring-2 ring-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.25)] font-bold'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white hover:border-white/20'
              }`}
            >
              <Scale className={`w-6 h-6 mb-2 ${type === 'pros-cons' ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className={`text-sm ${type === 'pros-cons' ? 'font-bold text-white' : 'font-semibold text-slate-200'}`}>Pros & Cons List</span>
              <span className="text-xs text-slate-400 mt-1 font-medium">Symmetrical balance of positive vs negative impacts</span>
            </button>

            <button
              type="button"
              onClick={() => { setType('comparison'); }}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all cursor-pointer ${
                type === 'comparison'
                  ? 'border-indigo-400 bg-indigo-500/20 text-white ring-2 ring-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.25)] font-bold'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white hover:border-white/20'
              }`}
            >
              <Columns className={`w-6 h-6 mb-2 ${type === 'comparison' ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className={`text-sm ${type === 'comparison' ? 'font-bold text-white' : 'font-semibold text-slate-200'}`}>Comparison Matrix</span>
              <span className="text-xs text-slate-400 mt-1 font-medium">Multi-option scoring across analytical criteria</span>
            </button>

            <button
              type="button"
              onClick={() => { setType('swot'); }}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all cursor-pointer ${
                type === 'swot'
                  ? 'border-indigo-400 bg-indigo-500/20 text-white ring-2 ring-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.25)] font-bold'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white hover:border-white/20'
              }`}
            >
              <FileText className={`w-6 h-6 mb-2 ${type === 'swot' ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className={`text-sm ${type === 'swot' ? 'font-bold text-white' : 'font-semibold text-slate-200'}`}>SWOT Analysis</span>
              <span className="text-xs text-slate-400 mt-1 font-medium">Strategic view: internal factors vs external risks</span>
            </button>
          </div>
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="decision-title" className="block text-xs font-bold uppercase tracking-widest text-indigo-300 mb-2">
            {type === 'swot' ? 'What startup, option, or plan are you analyzing?' : 'What decision are you trying to make?'}
          </label>
          <input
            id="decision-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === 'pros-cons' ? "e.g., Should I buy a fully electric vehicle?" :
              type === 'comparison' ? "e.g., Deciding on our next family vacation spot" :
              "e.g., Accepting a Senior Product Manager role at a pre-revenue startup"
            }
            className="w-full px-4 py-3.5 rounded-xl border border-white/15 bg-white/5 focus:bg-white/10 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20 outline-none transition-all text-white font-bold placeholder:text-slate-500 text-base shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
          />
        </div>

        {/* Options Input (For Comparison type only) */}
        {type === 'comparison' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-3"
          >
            <label className="block text-xs font-bold uppercase tracking-widest text-indigo-300">
              Identify the Options (Minimum 2)
            </label>
            <div className="space-y-2.5">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-sm font-mono font-extrabold text-indigo-400 w-5">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  <input
                    type="text"
                    required
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/15 bg-white/5 focus:bg-white/10 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20 outline-none transition-all text-white font-semibold text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="text-rose-400 hover:text-rose-300 p-2.5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                      title="Remove option"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddOption}
              className="mt-2 text-xs font-bold text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/35 px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-indigo-400" />
              Add Option
            </button>
          </motion.div>
        )}

        {/* Background Context Input */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="decision-context" className="block text-xs font-bold uppercase tracking-widest text-indigo-300">
              Provide Context & Preferences (Highly Recommended)
            </label>
            <span className="text-xs text-indigo-400 font-bold flex items-center gap-1">
              <Info className="w-4 h-4 text-indigo-400" />
              Helps AI tailor the scoring
            </span>
          </div>
          <textarea
            id="decision-context"
            rows={4}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g., Add details about your current situation, budget, long-term goals, or things that are absolute dealbreakers for you. This helps the AI customize the analysis so it fits your real life."
            className="w-full px-4 py-3.5 rounded-xl border border-white/15 bg-white/5 focus:bg-white/10 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/20 outline-none transition-all text-white text-sm font-semibold placeholder:text-slate-500 resize-none shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !title.trim()}
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 border border-indigo-400/30 disabled:from-slate-800 disabled:to-slate-800 disabled:opacity-40 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer text-sm md:text-base"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Consulting the AI Tiebreaker...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-indigo-200 animate-pulse" />
              <span>Get AI Recommendation</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
