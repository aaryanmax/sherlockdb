import { useState, useEffect } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Brain, Database, DollarSign, 
  ShieldCheck, Activity, Network, Zap, Target, Server
} from 'lucide-react';

interface PresentProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Present({ isOpen, onClose }: PresentProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    // SLIDE 1: Title
    <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
      <div className="p-6 bg-cyan-950/30 border border-cyan-800 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] mb-4">
        <Database className="w-24 h-24 text-cyan-400" />
      </div>
      <h1 className="text-6xl font-bold text-white tracking-tight">Sherlock DB</h1>
      <p className="text-2xl text-cyan-400 font-mono tracking-widest uppercase">The Agentic Data Steward</p>
      <p className="text-slate-400 mt-8 max-w-2xl text-lg">Enterprise-grade natural language data operations with built-in FinOps, Governance, and Self-Healing Memory.</p>
    </div>,

    // SLIDE 2: The Problem
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-rose-400 flex items-center gap-4"><Activity className="w-10 h-10" /> The Enterprise Data Crisis</h2>
      <div className="grid grid-cols-2 gap-6 mt-8">
        <div className="bg-slate-900/80 p-8 rounded-2xl border border-rose-900/30">
          <h3 className="text-xl font-bold text-white mb-3">1. Data Decay</h3>
          <p className="text-slate-400 text-lg">Documentation goes stale the minute it's written. Ghost data bloats warehouse costs.</p>
        </div>
        <div className="bg-slate-900/80 p-8 rounded-2xl border border-rose-900/30">
          <h3 className="text-xl font-bold text-white mb-3">2. Blind FinOps</h3>
          <p className="text-slate-400 text-lg">Business users run heavy queries without knowing the compute cost until the monthly bill arrives.</p>
        </div>
        <div className="bg-slate-900/80 p-8 rounded-2xl border border-rose-900/30">
          <h3 className="text-xl font-bold text-white mb-3">3. AI Hallucinations</h3>
          <p className="text-slate-400 text-lg">Standard GenAI writes bad SQL, doesn't know local business logic, and repeats the same mistakes.</p>
        </div>
      </div>
    </div>,

    // SLIDE 3: The Solution
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-emerald-400 flex items-center gap-4"><Target className="w-10 h-10" /> The Sherlock Solution</h2>
      <p className="text-2xl text-slate-300 leading-relaxed">A unified observability and querying platform that sits between your users and your data warehouse.</p>
      <ul className="space-y-6 mt-4 text-xl text-slate-400">
        <li className="flex items-center gap-4"><span className="text-emerald-400">✓</span> Conversational DB Execution (DuckDB)</li>
        <li className="flex items-center gap-4"><span className="text-emerald-400">✓</span> Deterministic Cost Forecasting</li>
        <li className="flex items-center gap-4"><span className="text-emerald-400">✓</span> Active Schema Health Monitoring</li>
        <li className="flex items-center gap-4"><span className="text-emerald-400">✓</span> Human-in-the-loop (RLHF) Learning</li>
      </ul>
    </div>,

    // SLIDE 4: Architecture
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-indigo-400 flex items-center gap-4"><Server className="w-10 h-10" /> Technical Architecture</h2>
      <div className="bg-slate-900/80 p-10 rounded-2xl border border-indigo-900/50">
        <div className="flex justify-between items-center text-center">
          <div className="space-y-3"><div className="w-20 h-20 bg-blue-900/30 rounded-xl flex items-center justify-center border border-blue-500/50 mx-auto text-blue-400 font-bold">React</div><p className="text-sm font-mono text-slate-400">Frontend</p></div>
          <div className="flex-1 h-1 bg-slate-800 mx-4 relative"><div className="absolute right-0 -top-1 w-3 h-3 bg-slate-600 rotate-45"></div></div>
          <div className="space-y-3"><div className="w-20 h-20 bg-emerald-900/30 rounded-xl flex items-center justify-center border border-emerald-500/50 mx-auto text-emerald-400 font-bold">FastAPI</div><p className="text-sm font-mono text-slate-400">Backend</p></div>
          <div className="flex-1 h-1 bg-slate-800 mx-4 relative"><div className="absolute right-0 -top-1 w-3 h-3 bg-slate-600 rotate-45"></div></div>
          <div className="space-y-3"><div className="w-20 h-20 bg-yellow-900/30 rounded-xl flex items-center justify-center border border-yellow-500/50 mx-auto text-yellow-400 font-bold">DuckDB</div><p className="text-sm font-mono text-slate-400">OLAP Engine</p></div>
        </div>
        <div className="mt-12 text-center p-4 bg-indigo-950/30 rounded-xl border border-indigo-500/30">
          <span className="text-indigo-400 font-bold flex items-center justify-center gap-2"><Brain className="w-5 h-5"/> Google Gemini API (Agentic Brain)</span>
        </div>
      </div>
    </div>,

    // SLIDE 5: Deterministic FinOps
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-cyan-400 flex items-center gap-4"><DollarSign className="w-10 h-10" /> Deterministic FinOps</h2>
      <p className="text-xl text-slate-300">Stop guessing what AI and Data operations cost. Sherlock DB tracks TCO down to the fraction of a cent.</p>
      <div className="grid grid-cols-2 gap-6 mt-4">
        <div className="bg-slate-900 p-8 rounded-xl border-l-4 border-l-indigo-500">
          <h4 className="text-indigo-400 font-bold mb-2">AI Inference Layer</h4>
          <p className="text-slate-400">Strict $0.0020 charge per generated query. $0.0150 for heavy document generation contexts.</p>
        </div>
        <div className="bg-slate-900 p-8 rounded-xl border-l-4 border-l-cyan-500">
          <h4 className="text-cyan-400 font-bold mb-2">Warehouse Compute Layer</h4>
          <p className="text-slate-400">Heuristic engine predicts cost before execution. Charges exact compute based on Aggregations, Joins, or Table Scans.</p>
        </div>
      </div>
    </div>,

    // SLIDE 6: Predictive Health Dashboard
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-emerald-400 flex items-center gap-4"><ShieldCheck className="w-10 h-10" /> Active Health & Diagnostics</h2>
      <div className="bg-slate-900/80 p-8 rounded-2xl border border-emerald-900/30 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <span className="text-xl text-white">Ghost Data Detection</span>
          <span className="text-slate-400">Cross-references schema vs 30-day query logs</span>
        </div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <span className="text-xl text-white">Null Anomaly Trajectory</span>
          <span className="text-slate-400">Predictive modeling of data decay</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl text-white">Auto-Remediation</span>
          <span className="text-slate-400">1-click automated `ALTER TABLE` scripts</span>
        </div>
      </div>
    </div>,

    // SLIDE 7: Lineage & Dictionaries
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-amber-400 flex items-center gap-4"><Network className="w-10 h-10" /> Schema Intelligence Studio</h2>
      <p className="text-xl text-slate-300">Fuses strict database metadata with AI-generated semantic context.</p>
      <div className="bg-[#050505] p-8 rounded-2xl border border-amber-900/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>
        <ul className="space-y-4 text-lg text-slate-400 relative z-10">
          <li>• Extracts live columns and types from target DuckDB.</li>
          <li>• Generates automated Markdown Data Dictionaries.</li>
          <li>• Renders complex Entity-Relationship Diagrams via Mermaid.js.</li>
          <li>• Allows human Stewards to annotate and export compliance artifacts.</li>
        </ul>
      </div>
    </div>,

    // SLIDE 8: Self-Healing Memory (RLHF)
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-purple-400 flex items-center gap-4"><Brain className="w-10 h-10" /> Self-Healing Memory (RLHF)</h2>
      <p className="text-xl text-slate-300">Sherlock DB never makes the same mistake twice.</p>
      <div className="bg-purple-950/20 p-8 rounded-2xl border border-purple-900/50">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-rose-950 flex items-center justify-center rounded-full text-rose-500 font-bold">1</div>
          <p className="text-lg text-slate-300">AI hallucinates a business rule.</p>
        </div>
        <div className="flex items-center gap-6 mt-6">
          <div className="w-12 h-12 bg-amber-950 flex items-center justify-center rounded-full text-amber-500 font-bold">2</div>
          <p className="text-lg text-slate-300">Human Engineer corrects the SQL via the inline editor.</p>
        </div>
        <div className="flex items-center gap-6 mt-6">
          <div className="w-12 h-12 bg-emerald-950 flex items-center justify-center rounded-full text-emerald-500 font-bold">3</div>
          <p className="text-lg text-slate-300">Sherlock saves the correction to local Vector Memory.</p>
        </div>
        <div className="flex items-center gap-6 mt-6">
          <div className="w-12 h-12 bg-cyan-950 flex items-center justify-center rounded-full text-cyan-500 font-bold">4</div>
          <p className="text-lg text-slate-300">Future queries automatically inherit the new enterprise logic.</p>
        </div>
      </div>
    </div>,

    // SLIDE 9: Live Charting
    <div className="flex flex-col justify-center h-full max-w-4xl mx-auto space-y-8">
      <h2 className="text-4xl font-bold text-blue-400 flex items-center gap-4"><Activity className="w-10 h-10" /> 1-Click Executive Charting</h2>
      <p className="text-xl text-slate-300">From Raw SQL to Boardroom-Ready visuals in milliseconds.</p>
      <div className="bg-slate-900 p-8 rounded-2xl border border-blue-900/30">
        <p className="text-lg text-slate-400 leading-relaxed mb-6">
          Query results are displayed in a clean, paginated data table. With a single click, Sherlock DB auto-detects the X and Y axes and renders a high-fidelity Recharts visualizer directly in the chat stream.
        </p>
        <div className="flex gap-4">
          <span className="px-4 py-2 bg-slate-800 rounded-lg text-sm font-mono text-slate-300 border border-slate-700">Auto-Axis Detection</span>
          <span className="px-4 py-2 bg-slate-800 rounded-lg text-sm font-mono text-slate-300 border border-slate-700">1-Click CSV Export</span>
        </div>
      </div>
    </div>,

    // SLIDE 10: Conclusion
    <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
      <Zap className="w-20 h-20 text-yellow-400 mb-4" />
      <h2 className="text-5xl font-bold text-white">Ready for the Enterprise</h2>
      <p className="text-2xl text-slate-400 max-w-2xl">Thank you for exploring Sherlock DB.</p>
      <div className="mt-12 p-6 bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md">
        <p className="text-sm font-mono text-cyan-400 uppercase tracking-widest font-bold mb-2">Live Demo Status</p>
        <p className="text-3xl font-bold text-white">Active</p>
      </div>
    </div>
  ];

  // Keyboard Navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1));
      if (e.key === 'ArrowLeft') setCurrentSlide(prev => Math.max(0, prev - 1));
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, slides.length, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] flex flex-col animate-in fade-in duration-300">
      
      {/* Header Controls */}
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-950 rounded-lg border border-cyan-800"><Database className="w-5 h-5 text-cyan-400" /></div>
          <span className="text-sm font-bold font-mono text-slate-400 tracking-widest uppercase">Sherlock DB Pitch Deck</span>
        </div>
        <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-colors">
          <X className="w-8 h-8" />
        </button>
      </div>

      {/* Main Slide Content */}
      <div className="flex-1 px-12 pb-12 overflow-hidden">
        {slides[currentSlide]}
      </div>

      {/* Footer Navigation & Progress */}
      <div className="p-6 flex flex-col items-center gap-4 bg-gradient-to-t from-black to-transparent">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
            disabled={currentSlide === 0}
            className="p-3 rounded-full bg-slate-900 border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="text-sm font-mono text-slate-500 font-bold">
            {currentSlide + 1} / {slides.length}
          </span>
          <button 
            onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
            disabled={currentSlide === slides.length - 1}
            className="p-3 rounded-full bg-slate-900 border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-cyan-500 transition-all duration-300"
            style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}