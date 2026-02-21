import { X, Play, Zap, ShieldAlert, Search, LineChart } from 'lucide-react';

interface DemoProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScenario: (prompt: string) => void;
}

const DEMO_CATEGORIES = [
  {
    title: "FinOps & Cost Optimization",
    icon: Zap,
    color: "text-rose-400",
    hoverColor: "group-hover:text-rose-300",
    borderColor: "hover:border-rose-500/50 hover:bg-rose-950/20",
    prompts: [
      { title: "Trigger Full-Table Scan", desc: "Write a query to get all orders so I can calculate total revenue." },
      { title: "Query Refactoring", desc: "My dashboard uses SELECT * FROM order_items. Can you rewrite this to be more cost-effective?" }
    ]
  },
  {
    title: "Data Governance & Quality",
    icon: ShieldAlert,
    color: "text-amber-400",
    hoverColor: "group-hover:text-amber-300",
    borderColor: "hover:border-amber-500/50 hover:bg-amber-950/20",
    prompts: [
      { title: "Ghost Data Detection", desc: "What is the approved_at column used for in the orders table?" },
      { title: "Orphan Record Check", desc: "Are there any orders in the system without a linked customer?" },
      { title: "PII / Compliance Audit", desc: "Do any of our tables currently contain Personally Identifiable Information (PII) like names or exact addresses?" }
    ]
  },
  {
    title: "Active Data Exploration",
    icon: Search,
    color: "text-emerald-400",
    hoverColor: "group-hover:text-emerald-300",
    borderColor: "hover:border-emerald-500/50 hover:bg-emerald-950/20",
    prompts: [
      { title: "Data Sampling", desc: "I need to understand the structure of the products table. Write a query to show me a random sample of 5 rows." },
      { title: "Schema Discovery", desc: "I need to map deliveries. Which tables contain geographical or location-based data?" }
    ]
  },
  {
    title: "Complex Business Analytics",
    icon: LineChart,
    color: "text-cyan-400",
    hoverColor: "group-hover:text-cyan-300",
    borderColor: "hover:border-cyan-500/50 hover:bg-cyan-950/20",
    prompts: [
      { title: "Window Functions", desc: "Write a query to find the top 3 best-selling products in each category, ranked by total revenue." },
      { title: "Multi-Table Joins", desc: "Calculate the average freight value for delivered orders, grouped by the customer's state." },
      { title: "Business Logic Synthesis", desc: "Based on the schema, how would we define an 'active' customer?" }
    ]
  }
];

export default function DemoPanel({ isOpen, onClose, onSelectScenario }: DemoProps) {
  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40 transition-opacity backdrop-blur-sm" onClick={onClose} />}
      <div className={`fixed top-0 left-0 h-full w-80 md:w-96 bg-[#0a0a0a] border-r border-slate-700 z-50 transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-900/50">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-sm uppercase tracking-wider font-bold">
            <Play className="w-4 h-4" /> Enterprise Scenarios
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-8 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
          <p className="text-sm text-slate-300 font-mono leading-relaxed">
            Select a scenario to trigger Sherlock DB's agentic Data IDE workflows.
          </p>

          {DEMO_CATEGORIES.map((category, idx) => (
            <div key={idx} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold font-mono text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                <category.icon className={`w-4 h-4 ${category.color}`} /> {category.title}
              </div>
              
              {category.prompts.map((prompt, pIdx) => (
                <button 
                  key={pIdx}
                  onClick={() => { onSelectScenario(prompt.desc); onClose(); }}
                  className={`w-full text-left p-4 rounded-xl bg-slate-900 border border-slate-700 transition-all group shadow-md ${category.borderColor}`}
                >
                  <div className="flex items-center gap-2 text-white text-sm font-bold mb-1.5">
                    {prompt.title}
                  </div>
                  <p className="text-[13px] text-slate-400 font-light leading-relaxed group-hover:text-slate-300">
                    {prompt.desc}
                  </p>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}