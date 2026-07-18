import React, { useState, useEffect } from 'react';
import { Decision, AnalysisType } from './types';
import DecisionForm from './components/DecisionForm';
import ProsConsView from './components/ProsConsView';
import ComparisonView from './components/ComparisonView';
import SwotView from './components/SwotView';
import HistorySidebar from './components/HistorySidebar';
import { 
  Sparkles, 
  Menu, 
  X, 
  Scale, 
  Columns, 
  FileText, 
  ArrowLeft,
  Calendar,
  AlertCircle,
  PenSquare,
  BookmarkCheck,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('tiebreaker_decisions');
      if (stored) {
        const parsed = JSON.parse(stored) as Decision[];
        setDecisions(parsed);
        if (parsed.length > 0) {
          // Default to the most recent decision
          setActiveId(parsed[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load decisions from localStorage', err);
    }
  }, []);

  // Save history to localStorage whenever it changes
  const saveDecisions = (updatedDecisions: Decision[]) => {
    setDecisions(updatedDecisions);
    try {
      localStorage.setItem('tiebreaker_decisions', JSON.stringify(updatedDecisions));
    } catch (err) {
      console.error('Failed to save decisions to localStorage', err);
    }
  };

  const handleCreateAnalysis = async (formData: {
    title: string;
    context: string;
    type: AnalysisType;
    options: string[];
  }) => {
    setIsLoading(true);
    setDemoActive(false);
    setError(null);
    setLoadingMessage("Deconstructing query parameters...");

    const messages = [
      "Analyzing decision dimensions...",
      "Identifying critical constraints...",
      "Evaluating option relationships...",
      "Formulating tailored tradeoffs...",
      "Polishing strategic verdict..."
    ];
    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingMessage(messages[msgIndex % messages.length]);
      msgIndex++;
    }, 2200);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          decision: formData.title
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'The analysis request failed.');
      }

      // Create new decision record
      const newDecision: Decision = {
        id: Math.random().toString(36).substring(2, 11),
        title: formData.title,
        context: formData.context,
        type: formData.type,
        options: formData.options,
        createdAt: new Date().toISOString(),
        analysisResult: result,
        userNotes: ''
      };

      const updated = [newDecision, ...decisions];
      saveDecisions(updated);
      setActiveId(newDecision.id);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'Something went wrong. Please check your internet connection and try again.');
    } finally {
      clearInterval(interval);
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleRunDemo = () => {
    setIsLoading(true);
    setDemoActive(true);
    setLoadingMessage("Simulating input: 'Series A FinTech vs Big Tech'...");
    
    setTimeout(() => {
      setLoadingMessage("Creating criteria priorities & weighing compensation vs learning-speed...");
    }, 1000);

    setTimeout(() => {
      setLoadingMessage("Rendering fully interactive decision matrix & tradeoffs...");
    }, 2000);

    setTimeout(() => {
      const mockResult = {
        success: true,
        type: 'comparison' as AnalysisType,
        data: {
          options: ["High-Growth Series A FinTech", "Stable Big Tech Corp"],
          criteria: [
            {
              name: "Financial Compensation",
              description: "Base salary, liquid cash bonuses, and the risk/reward ratio of equity package.",
              ratings: [
                { option: "High-Growth Series A FinTech", score: 6, justification: "Higher risk with lower base salary, but massive upside if equity valuation increases 10x." },
                { option: "Stable Big Tech Corp", score: 9, justification: "High base salary with liquid RSUs and predictable bonuses. Extremely safe and immediate cash flow." }
              ]
            },
            {
              name: "Career Growth & Agency",
              description: "Responsibility, learning speed, ability to make decisions, and speed of promotion.",
              ratings: [
                { option: "High-Growth Series A FinTech", score: 10, justification: "Flat hierarchy. You will own entire products, wear many hats, and accelerate your career at lightning speed." },
                { option: "Stable Big Tech Corp", score: 5, justification: "Slower promotion cycles, narrower responsibilities, and higher bureaucracy. Growth is steady but incremental." }
              ]
            },
            {
              name: "Work-Life Balance",
              description: "Working hours, stress levels, flexibility, and predictability of schedules.",
              ratings: [
                { option: "High-Growth Series A FinTech", score: 4, justification: "Fast-paced environment with high pressure to deliver. Expect occasional long nights and tight deadlines." },
                { option: "Stable Big Tech Corp", score: 8, justification: "Established processes, generous time off, and structured, predictable work schedules with low volatility." }
              ]
            },
            {
              name: "Company Culture & Mission",
              description: "Alignment with team values, sense of shared purpose, and day-to-day friction.",
              ratings: [
                { option: "High-Growth Series A FinTech", score: 9, justification: "A tight-knit, highly mission-driven team working on a greenfield product. Incredible sense of ownership." },
                { option: "Stable Big Tech Corp", score: 6, justification: "Large team where individual impact is diluted. Excellent benefits, but can feel like a small cog in a giant wheel." }
              ]
            }
          ],
          recommendedOption: "High-Growth Series A FinTech",
          verdict: "If you prioritize long-term career growth, high agency, and massive equity upside, the FinTech startup is the mathematically optimal choice. However, if your family's immediate financial security and predictable work-life balance are absolute boundaries, you should slide the 'Work-Life Balance' priority to 5/5 to see how the matrix shifts in favor of Big Tech.",
          keyTradeoffs: [
            "Sacrificing 30% of guaranteed liquid income for high-upside equity options.",
            "Accepting higher work-week volatility and tighter deadlines in exchange for faster promotion speed.",
            "Trading a well-known brand on your resume for direct product ownership and flat-organization influence."
          ]
        }
      };

      const demoDecision: Decision = {
        id: "demo-tour-career",
        title: "Should I join a Series-A FinTech Startup or stay at Big Tech?",
        context: "I value fast career growth and equity upside but have a family and care about some stability. Big Tech has higher base pay.",
        type: "comparison",
        options: ["High-Growth Series A FinTech", "Stable Big Tech Corp"],
        createdAt: new Date().toISOString(),
        analysisResult: mockResult,
        userNotes: "Simulated Notes: Sliding 'Work-Life Balance' to 5/5 immediately shifts the match rate to favor Big Tech! This live tiebreaker is fantastic."
      };

      const updated = [demoDecision, ...decisions.filter(d => d.id !== "demo-tour-career")];
      saveDecisions(updated);
      setActiveId(demoDecision.id);
      setIsLoading(false);
      setDemoActive(false);
      setLoadingMessage(null);
    }, 3000);
  };

  const handleDeleteDecision = (id: string) => {
    const filtered = decisions.filter(d => d.id !== id);
    saveDecisions(filtered);
    
    if (activeId === id) {
      if (filtered.length > 0) {
        setActiveId(filtered[0].id);
      } else {
        setActiveId(null);
      }
    }
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    const updated = decisions.map(d => {
      if (d.id === id) {
        return { ...d, userNotes: notes };
      }
      return d;
    });
    saveDecisions(updated);
  };

  const handleNewDecision = () => {
    setActiveId(null);
    setError(null);
    setSidebarOpen(false);
  };

  const activeDecision = decisions.find(d => d.id === activeId);

  const getFormatIcon = (type: string) => {
    switch (type) {
      case 'pros-cons':
        return <Scale className="w-5 h-5 text-emerald-600 animate-pulse" />;
      case 'comparison':
        return <Columns className="w-5 h-5 text-indigo-600 animate-pulse" />;
      case 'swot':
        return <FileText className="w-5 h-5 text-amber-500 animate-pulse" />;
      default:
        return <Scale className="w-5 h-5 text-slate-500 animate-pulse" />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 relative overflow-x-hidden">
      {/* GLOWING AMBIENT BACKGROUND SPHERES */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] bg-indigo-600/15 rounded-full blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[50%] bg-blue-600/15 rounded-full blur-[130px]" />
        <div className="absolute top-[25%] right-[10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[110px]" />
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:block w-80 shrink-0 h-screen sticky top-0 z-20">
        <HistorySidebar
          decisions={decisions}
          activeId={activeId}
          onSelect={(id) => {
            setActiveId(id);
            setError(null);
          }}
          onDelete={handleDeleteDecision}
          onNewDecision={handleNewDecision}
        />
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/80 z-30 lg:hidden"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-80 bg-slate-950 z-40 lg:hidden shadow-2xl border-r border-white/10"
            >
              <div className="absolute right-4 top-4 z-50">
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <HistorySidebar
                decisions={decisions}
                activeId={activeId}
                onSelect={(id) => {
                  setActiveId(id);
                  setError(null);
                  setSidebarOpen(false);
                }}
                onDelete={handleDeleteDecision}
                onNewDecision={handleNewDecision}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10">
        {/* TOP MOBILE / HEADER BAR */}
        <header className="sticky top-0 bg-slate-950/40 backdrop-blur-md border-b border-white/10 px-4 py-4 z-10 flex items-center justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg lg:hidden cursor-pointer transition-all"
              aria-label="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-base text-white">The Tiebreaker</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeId && (
              <button
                onClick={handleNewDecision}
                className="text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/10 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                New Analysis
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-1 p-4 md:p-8 max-w-4xl w-full mx-auto space-y-6 relative z-10">
          
          {/* Global error banner */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h5 className="font-semibold text-sm text-rose-100">Analysis Execution Failed</h5>
                <p className="text-xs text-rose-300 leading-relaxed font-normal">{error}</p>
                <div className="pt-1.5">
                  <span className="text-xs font-semibold text-rose-200 bg-white/5 border border-white/10 px-2 py-1 rounded">
                    Your Gemini key in Secrets panel is used for requests.
                  </span>
                </div>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="glass-panel rounded-2xl p-8 md:p-12 text-center space-y-6 flex flex-col items-center justify-center min-h-[380px] shadow-2xl relative overflow-hidden border-indigo-500/20">
              <div className="absolute inset-0 bg-indigo-500/5 animate-pulse pointer-events-none" />
              <div className="relative">
                {/* Multi-ring spinning circles */}
                <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <div className="w-10 h-10 rounded-full border-4 border-purple-500/20 border-b-purple-500 animate-spin absolute top-3 left-3 direction-reverse" />
              </div>
              <div className="space-y-3 max-w-md relative z-10">
                <h4 className="text-lg font-bold text-white tracking-tight animate-pulse flex items-center justify-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  {demoActive ? "Simulating Demo Tour..." : "Consulting the AI Tiebreaker..."}
                </h4>
                <p className="text-sm text-indigo-200 font-semibold h-10 flex items-center justify-center">
                  {loadingMessage || "Formulating optimal analytical framework..."}
                </p>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mt-6">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: demoActive ? 3 : 11, ease: "easeInOut" }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_12px_rgba(99,102,241,0.6)]"
                  />
                </div>
              </div>
            </div>
          ) : activeDecision && activeDecision.analysisResult ? (
            /* IF DECISION SELECTED & HAS DATA */
            <div className="space-y-8 pb-12">
              
              {/* Back navigation button (only visible if there was no sidebar or narrow view) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleNewDecision}
                  className="text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Analyze Something Else
                </button>
              </div>

              {/* DECISION MASTER HEADER */}
              <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1 bg-white/10 border border-white/10 rounded-md shrink-0">
                        {getFormatIcon(activeDecision.type)}
                      </span>
                      <span className="text-xs font-mono font-bold uppercase text-indigo-400 tracking-wider">
                        {activeDecision.type === 'pros-cons' ? 'Pros & Cons Listing' : 
                         activeDecision.type === 'comparison' ? 'Multi-Option Comparison' : 
                         'SWOT Strategic Evaluation'}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-display font-bold text-white">
                      {activeDecision.title}
                    </h2>
                  </div>
                </div>

                {activeDecision.context && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                      Your Context Details
                    </span>
                    <p className="text-xs md:text-sm text-slate-300 font-normal leading-relaxed">
                      {activeDecision.context}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    Analyzed on {new Date(activeDecision.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* DYNAMIC VIEW PORT based on type */}
              <div className="space-y-6">
                {activeDecision.type === 'pros-cons' && (
                  <ProsConsView data={activeDecision.analysisResult.data as any} />
                )}
                {activeDecision.type === 'comparison' && (
                  <ComparisonView data={activeDecision.analysisResult.data as any} />
                )}
                {activeDecision.type === 'swot' && (
                  <SwotView data={activeDecision.analysisResult.data as any} />
                )}
              </div>

              {/* USER SCRATCHPAD / INTERACTIVE NOTES */}
              <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-display font-semibold text-white text-sm md:text-base flex items-center gap-2">
                    <PenSquare className="w-4 h-4 text-indigo-400" />
                    My Personal Tiebreaker Notes
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Auto-saved locally
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={activeDecision.userNotes || ''}
                  onChange={(e) => handleUpdateNotes(activeDecision.id, e.target.value)}
                  placeholder="Jot down your own immediate reactions, internal biases, next steps, or notes here as you contemplate. This is saved together with this decision's analysis in your history!"
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus:bg-white/10 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-900 outline-none transition-all text-slate-200 text-xs md:text-sm placeholder:text-slate-500 resize-none"
                />
              </div>

            </div>
          ) : (
            /* IF NO DECISION SELECTED: SHOW FORM */
            <div className="space-y-6 py-4">
              <div className="text-center space-y-2 max-w-lg mx-auto">
                <h1 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
                  Overcome Indecision. <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-600">
                    Break the Tie.
                  </span>
                </h1>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                  Decisions can be complex. Enter your dilemma, customize background preferences, and let AI build you a rigorous decision layout.
                </p>
              </div>

              {/* INTERACTIVE DEMO CTA */}
              <div className="glass-panel rounded-2xl p-5 border border-indigo-500/35 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-indigo-500/10 blur-xl pointer-events-none" />
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0 mt-0.5 animate-pulse">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm md:text-base font-bold text-white flex items-center gap-1.5">
                      💡 Quick Demo Walkthrough
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded-full">
                        Explore Immediately
                      </span>
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed font-semibold">
                      Want to see exactly how the interactive scores, tiebreaker sliders, and tradeoffs work? Click below to instantly load a simulated career dilemma tour.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleRunDemo}
                  className="w-full md:w-auto bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white text-xs font-extrabold py-3 px-5 rounded-xl shadow-lg border border-indigo-500/40 hover:scale-[1.03] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                >
                  Start Simulated Tour 🚀
                </button>
              </div>

              <DecisionForm onSubmit={handleCreateAnalysis} isLoading={isLoading} />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
