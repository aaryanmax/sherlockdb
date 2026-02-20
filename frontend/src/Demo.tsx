import { X, Play, ShieldAlert, Zap } from 'lucide-react';

interface DemoProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScenario: (prompt: string) => void;
}

export default function DemoPanel({ isOpen, onClose, onSelectScenario }: DemoProps) {
  return (
    <>
      {/* Backdrop overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 transition-opacity backdrop-blur-sm"
          onClick={onClose}
        />
      )}
      
      {/* Slide-in panel */}
      <div 
        className={`fixed top-0 left-0 h-full w-80 bg-[#0a0a0a] border-r border-slate-700 z-50 transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-900/50">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-sm uppercase tracking-wider font-bold">
            <Play className="w-4 h-4" /> Demo Scenarios
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4 flex-1 overflow-y-auto">
          <p className="text-sm text-slate-300 font-mono mb-4 leading-relaxed">
            Select a scenario to auto-fill the chat and trigger Sherlock DB's agentic features.
          </p>

          {/* Scenario 1: Cost Alert */}
          <button 
            onClick={() => {
              onSelectScenario("Write a SQL query to get all orders so I can calculate total revenue.");
              onClose();
            }}
            className="w-full text-left p-4 rounded-xl bg-slate-900 border border-slate-600 hover:border-cyan-400 hover:bg-cyan-950/40 transition-all group shadow-md"
          >
            <div className="flex items-center gap-2 text-white text-sm font-bold mb-2">
              <Zap className="w-4 h-4 text-rose-400 group-hover:text-rose-300" /> Trigger FinOps Alert
            </div>
            <p className="text-sm text-slate-300 font-light leading-relaxed">
              Asks for a massive full-table scan to demonstrate cost interception and query optimization.
            </p>
          </button>

          {/* Scenario 2: Ghost Data */}
          <button 
            onClick={() => {
              onSelectScenario("What is the approved_at column used for in the orders table?");
              onClose();
            }}
            className="w-full text-left p-4 rounded-xl bg-slate-900 border border-slate-600 hover:border-cyan-400 hover:bg-cyan-950/40 transition-all group shadow-md"
          >
            <div className="flex items-center gap-2 text-white text-sm font-bold mb-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 group-hover:text-amber-300" /> Trigger Ghost Data
            </div>
            <p className="text-sm text-slate-300 font-light leading-relaxed">
              Asks about an unused column to demonstrate log-mining and auto-deprecation features.
            </p>
          </button>
        </div>
      </div>
    </>
  );
}