import { 
  X, Database, Table2, Key, Hash, Calendar, Type, Download, 
  Sparkles, Loader2, ChevronDown, ChevronUp, BarChart2, BrainCircuit 
} from 'lucide-react';
import { useState, useEffect } from 'react';

// --- INTERFACES ---
interface Column {
  name: string;
  type: string;
  isKey: boolean;
  desc: string;
}

interface TableSchema {
  name: string;
  rows: string;
  description: string;
  columns: Column[];
}

interface SchemaViewerProps {
  isOpen: boolean;
  onClose: () => void;
  onDocsGenerated: (markdown: string, json: string) => void;
  onBackgroundCost?: (type: 'llm' | 'db', amount: number) => void; 
}

// --- AI MOCK GENERATORS FOR DEMO POLISH ---
// Generates smart-sounding AI context based on the column signature
const generateAIContext = (name: string, type: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('id')) return `Primary relational key. Used heavily in JOIN operations to map dimensional data. High cardinality expected.`;
  if (lowerName.includes('date') || type.includes('TIMESTAMP')) return `Temporal dimension. Critical for time-series forecasting, cohort analysis, and seasonality metrics.`;
  if (type.includes('DOUBLE') || type.includes('INT') || type.includes('DECIMAL')) return `Quantitative metric. Suitable for aggregations, averages, and statistical modeling.`;
  if (lowerName.includes('status') || lowerName.includes('state')) return `Stateful categorical attribute. Excellent candidate for GROUP BY segments and filtering.`;
  return `Categorical string attribute. Useful for descriptive analytics and text-based filtering.`;
};

// Generates simulated Data Health metrics for the visual graphs
const generateMockDistribution = (name: string) => {
  // Use string length to pseudo-randomize the bar widths so they look different per column
  const valid = Math.min(100, 75 + (name.length * 2)); 
  const nulls = Math.max(0, 100 - valid - (name.length % 5));
  const zeros = 100 - valid - nulls;

  return (
    <div className="space-y-2.5 mt-3">
      <div className="flex items-center gap-3 text-xs font-mono">
        <span className="w-10 text-slate-400 text-right">Valid</span> 
        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full" style={{width: `${valid}%`}}></div>
        </div> 
        <span className="text-emerald-400 font-bold w-8">{valid}%</span>
      </div>
      <div className="flex items-center gap-3 text-xs font-mono">
        <span className="w-10 text-slate-400 text-right">Nulls</span> 
        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-rose-500 rounded-full" style={{width: `${nulls}%`}}></div>
        </div> 
        <span className="text-rose-400 font-bold w-8">{nulls}%</span>
      </div>
      {zeros > 0 && (
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="w-10 text-slate-400 text-right">Zeros</span> 
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{width: `${zeros}%`}}></div>
          </div> 
          <span className="text-amber-400 font-bold w-8">{zeros}%</span>
        </div>
      )}
    </div>
  );
};

export default function SchemaViewer({ isOpen, onClose, onDocsGenerated, onBackgroundCost }: SchemaViewerProps) {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [activeTable, setActiveTable] = useState<TableSchema | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Track which column's dropdown is currently open
  const [expandedCol, setExpandedCol] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch('http://localhost:8000/api/schema')
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setSchemas(data);
            setActiveTable(data[0]);
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

// --- ACTION: Trigger AI Documentation Generation ---
  const handleGenerateDocs = async () => {
    setIsGenerating(true);
    if (onBackgroundCost) onBackgroundCost('llm', 0.0150);
    try {
      const res = await fetch('http://localhost:8000/api/generate-docs');
      const data = await res.json();
      
      // Instead of downloading, we send it to the new Studio Modal
      onDocsGenerated(data.markdown, data.json);
      
    } catch (e) {
      alert("Error generating documentation.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6">
      <div className="bg-[#0a0a0a] border border-slate-700 w-full max-w-6xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-cyan-950 rounded-lg border border-cyan-800 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              <Database className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-bold text-xl tracking-wide">Data Dictionary Visualizer</h2>
              <p className="text-sm font-mono text-cyan-500">Target: Local Kaggle CSVs</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={handleGenerateDocs}
              disabled={isGenerating || isLoading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md disabled:opacity-50"
            >
              {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isGenerating ? 'Synthesizing...' : 'Generate AI Docs'}
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex flex-1 overflow-hidden">
          
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center flex-col gap-4">
              <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
              <p className="text-slate-300 font-mono text-base tracking-wide">Extracting schemas & generating intelligence...</p>
            </div>
          ) : (
            <>
              {/* Left Sidebar */}
              <div className="w-1/3 border-r border-slate-800 bg-[#050505] overflow-y-auto p-5 space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
                <div className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-5 font-bold">Extracted Schemas</div>
                {schemas.map((table) => (
                  <button
                    key={table.name}
                    onClick={() => {
                      setActiveTable(table);
                      setExpandedCol(null); // Reset dropdowns on table change
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group ${
                      activeTable?.name === table.name 
                        ? 'bg-cyan-950/40 border-cyan-700 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <Table2 className={`w-5 h-5 flex-shrink-0 ${activeTable?.name === table.name ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                      <span className={`text-[15px] font-mono truncate ${activeTable?.name === table.name ? 'text-white font-bold' : 'text-slate-300'}`}>
                        {table.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right Panel */}
              {activeTable && (
                <div className="w-2/3 bg-[#0a0a0a] overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-800">
                  <div className="mb-8 pb-6 border-b border-slate-800">
                    <h3 className="text-3xl font-bold text-white font-mono mb-3 flex items-center gap-3">
                      {activeTable.name}
                    </h3>
                    <p className="text-slate-300 text-base mb-5 leading-relaxed">{activeTable.description}</p>
                    <div className="flex gap-4">
                      <span className="bg-slate-900 border border-slate-700 text-slate-200 px-4 py-1.5 rounded-lg text-sm font-mono shadow-sm">
                        Rows: <span className="text-emerald-400 font-bold ml-1">{activeTable.rows}</span>
                      </span>
                      <span className="bg-slate-900 border border-slate-700 text-slate-200 px-4 py-1.5 rounded-lg text-sm font-mono shadow-sm">
                        Format: <span className="text-cyan-400 font-bold ml-1">DuckDB/CSV</span>
                      </span>
                    </div>
                  </div>

                  {/* COLUMN LIST */}
                  <div className="space-y-4">
                    <div className="flex px-5 py-2 text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">
                      <div className="w-1/2">Column Name</div>
                      <div className="w-1/3">Data Type</div>
                      <div className="w-1/6 text-right">Inspect</div>
                    </div>
                    
                    {activeTable.columns.map((col, idx) => {
                      const isExpanded = expandedCol === col.name;
                      
                      return (
                        <div 
                          key={idx} 
                          className={`flex flex-col bg-slate-900/40 border transition-all rounded-xl shadow-sm overflow-hidden ${
                            isExpanded ? 'border-indigo-500/50 ring-1 ring-indigo-500/20' : 'border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          {/* Clickable Header Row */}
                          <div 
                            onClick={() => setExpandedCol(isExpanded ? null : col.name)}
                            className="flex items-center px-5 py-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                          >
                            <div className="w-1/2 flex items-center gap-3">
                              {col.isKey ? <Key className="w-4 h-4 text-amber-500 flex-shrink-0" /> : <div className="w-4 h-4 flex-shrink-0" />}
                              <span className="text-[15px] font-mono text-white font-bold tracking-wide break-all">{col.name}</span>
                            </div>
                            <div className="w-1/3 flex items-center gap-2">
                              {col.type.includes('VARCHAR') && <Type className="w-4 h-4 text-cyan-500" />}
                              {(col.type.includes('INT') || col.type.includes('DOUBLE')) ? <Hash className="w-4 h-4 text-emerald-500" /> : null}
                              {col.type.includes('TIMESTAMP') || col.type.includes('DATE') ? <Calendar className="w-4 h-4 text-indigo-400" /> : null}
                              <span className="text-sm font-mono text-slate-300">{col.type}</span>
                            </div>
                            <div className="w-1/6 flex justify-end text-slate-500">
                              {isExpanded ? <ChevronUp className="w-5 h-5 text-indigo-400" /> : <ChevronDown className="w-5 h-5" />}
                            </div>
                          </div>

                          {/* Expanded AI Context Dropdown */}
                          {isExpanded && (
                            <div className="p-5 bg-[#050505] border-t border-slate-800 flex flex-col xl:flex-row gap-6 animate-in slide-in-from-top-2 duration-200">
                              
                              {/* Left: AI Summary & Raw Text */}
                              <div className="flex-1 space-y-5">
                                <div>
                                  <h4 className="flex items-center gap-2 text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider mb-2">
                                    <BrainCircuit className="w-4 h-4" /> AI Semantic Analysis
                                  </h4>
                                  <p className="text-sm text-slate-200 leading-relaxed font-light">
                                    {generateAIContext(col.name, col.type)}
                                  </p>
                                </div>
                                
                                <div>
                                  <h4 className="text-xs font-mono text-slate-500 font-bold uppercase tracking-wider mb-2">Raw Metadata Details</h4>
                                  <p className="text-sm text-slate-400 whitespace-pre-wrap leading-relaxed">
                                    {col.desc}
                                  </p>
                                </div>
                              </div>

                              {/* Right: Data Health Graph */}
                              <div className="w-full xl:w-72 bg-slate-900/50 p-4 rounded-xl border border-slate-800 self-start">
                                <h4 className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider mb-1">
                                  <BarChart2 className="w-4 h-4" /> Data Health Profile
                                </h4>
                                {generateMockDistribution(col.name)}
                              </div>

                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}