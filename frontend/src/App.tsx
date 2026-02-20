import { useState } from 'react';
import { 
  Terminal, Database, AlertTriangle, Activity, Send, ChevronRight, Fingerprint, 
  Menu, PanelRightClose, PanelRightOpen, DollarSign, BookOpen, Power, StopCircle, 
  PlayCircle, Settings2, ArrowUp, ArrowDown, EyeOff, Plus, ShieldCheck, Gauge, HardDrive
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DemoPanel from './Demo';
import SchemaViewer from './SchemaViewer'; 

type Message = {
  role: 'user' | 'agent';
  text: string;
  sql_query?: string | null;
  confidence?: 'High' | 'Medium' | 'Low';
  reason?: string;
  action?: 'drop_column' | 'optimize_query' | null;
  target?: string | null;
  queryResult?: any[] | null;
  queryError?: string | null;
  isExecuting?: boolean;
};

// Define all possible HUD Blocks
const ALL_HUD_BLOCKS = [
  { id: 'session_finops', name: 'Session FinOps', icon: DollarSign },
  { id: 'schema_health', name: 'Data Health Score', icon: ShieldCheck },
  { id: 'query_metrics', name: 'Query Performance', icon: Gauge },
  { id: 'target_connection', name: 'Target Connection', icon: Database },
  { id: 'storage_stats', name: 'Storage Optimizer', icon: HardDrive }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'agent', 
      text: 'Connection established. I am Sherlock DB. I am currently monitoring schemas and analyzing query execution logs. How can I optimize your data today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isHudOpen, setIsHudOpen] = useState(true);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isSchemaOpen, setIsSchemaOpen] = useState(false); 
  const [sessionCost, setSessionCost] = useState(0.0000);
  const [isSessionActive, setIsSessionActive] = useState(false);

  // --- NEW: HUD CUSTOMIZATION STATE ---
  // Default blocks that show up on load
  const [activeHudBlocks, setActiveHudBlocks] = useState<string[]>([
    'session_finops', 
    'schema_health', 
    'target_connection',
    'query_metrics'
  ]);
  const [isHudEditMode, setIsHudEditMode] = useState(false);

  // HUD Ordering Logic
  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const newBlocks = [...activeHudBlocks];
    if (direction === 'up' && index > 0) {
      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
    } else if (direction === 'down' && index < newBlocks.length - 1) {
      [newBlocks[index + 1], newBlocks[index]] = [newBlocks[index], newBlocks[index + 1]];
    }
    setActiveHudBlocks(newBlocks);
  };

  const removeBlock = (id: string) => {
    setActiveHudBlocks(activeHudBlocks.filter(blockId => blockId !== id));
  };

  const addBlock = (id: string) => {
    if (!activeHudBlocks.includes(id)) {
      setActiveHudBlocks([...activeHudBlocks, id]);
    }
  };

  // --- SESSION CONTROLS ---
  const handleStartSession = () => {
    setIsSessionActive(true);
    setMessages(prev => [...prev, { role: 'agent', text: '🟢 **Compute Warehouse spun up.** Telemetry active. Ready for queries.' }]);
  };

  const handleEndSession = () => {
    setIsSessionActive(false);
    setSessionCost(0.0000);
    setMessages([
      { role: 'agent', text: '🔴 **Session Terminated.** Compute warehouse suspended. Session logs flushed.' },
      { role: 'agent', text: 'Connection established. I am Sherlock DB. Ready to optimize your data.' }
    ]);
  };

  // --- DIRECT QUERY EXECUTION LOGIC ---
  const handleExecuteQuery = async (msgIndex: number, sqlQuery: string) => {
    setMessages(prev => {
      const updated = [...prev];
      updated[msgIndex] = { ...updated[msgIndex], isExecuting: true, queryError: null };
      return updated;
    });

    try {
      const response = await fetch('http://localhost:8000/api/execute-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery })
      });
      const resData = await response.json();

      setMessages(prev => {
        const updated = [...prev];
        if (resData.status === 'success') {
          updated[msgIndex] = { ...updated[msgIndex], queryResult: resData.data, isExecuting: false };
        } else {
          updated[msgIndex] = { ...updated[msgIndex], queryError: resData.message, isExecuting: false };
        }
        return updated;
      });

      setSessionCost(prev => prev + (Math.random() * 0.15 + 0.05));
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[msgIndex] = { ...updated[msgIndex], queryError: "Network error connecting to DB.", isExecuting: false };
        return updated;
      });
    }
  };

  // --- MAIN CHAT HANDLER ---
  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !isSessionActive) return; 
    
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);
    
    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText })
      });
      
      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: 'agent', 
        text: data.reply_text || data.reply || "Error parsing response",
        sql_query: data.sql_query, 
        confidence: data.confidence_level,
        reason: data.grounding_reason,
        action: data.actionable_flag,
        target: data.action_target
      }]);
      
      let computeCost = 0.0002; 
      if (data.sql_query || (data.reply_text || "").toLowerCase().includes('cost warning')) {
        computeCost += (Math.random() * 0.04 + 0.02); 
      }
      setSessionCost(prev => prev + computeCost);
      
    } catch (error) {
      setMessages(prev => [...prev, { role: 'agent', text: 'Error: Telemetry link to backend severed. Is FastAPI running?' }]);
    } finally {
      setIsTyping(false);
    }
  };

  // --- HUD BLOCK RENDERING HELPER ---
  const renderHudBlock = (blockId: string) => {
    switch (blockId) {
      case 'session_finops':
        return (
          <div className={`p-5 rounded-xl border shadow-md relative overflow-hidden transition-colors duration-500 ${isSessionActive ? 'bg-[#0f172a] border-indigo-900/50' : 'bg-slate-900 border-slate-700 opacity-70'}`}>
            {isSessionActive && <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>}
            <div className={`flex items-center gap-2 text-xs font-mono uppercase mb-3 font-bold ${isSessionActive ? 'text-indigo-400' : 'text-slate-500'}`}>
              <DollarSign className="w-4 h-4" /> Session FinOps
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <div className={`text-3xl font-bold ${isSessionActive ? 'text-white' : 'text-slate-600'}`}>${sessionCost.toFixed(4)}</div>
              <div className={`text-xs font-mono ${isSessionActive ? 'text-indigo-300' : 'text-slate-600'}`}>USD</div>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              {isSessionActive ? 'Active compute & inference spend.' : 'Warehouse suspended. No costs incurring.'}
            </div>
          </div>
        );
      
      case 'schema_health':
        return (
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono uppercase mb-3 font-bold">
              <ShieldCheck className="w-4 h-4" /> Data Health Score
            </div>
            <div className="flex items-end gap-3 mb-3">
              <div className="text-2xl font-bold text-white">92<span className="text-emerald-500 text-lg">%</span></div>
              <div className="text-xs text-slate-400 font-mono mb-1">Excellent</div>
            </div>
            <div className="space-y-2 text-xs font-mono text-slate-300">
              <div className="flex justify-between border-b border-slate-800 pb-1"><span>Documented Cols:</span> <span className="text-white font-bold">100%</span></div>
              <div className="flex justify-between border-b border-slate-800 pb-1"><span>Primary Keys:</span> <span className="text-emerald-400 font-bold">Valid</span></div>
              <div className="flex justify-between text-amber-400"><span>Ghost Data Flags:</span> <span className="font-bold">1 Alert</span></div>
            </div>
          </div>
        );

      case 'query_metrics':
        return (
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase mb-3 font-bold">
              <Gauge className="w-4 h-4" /> Query Performance
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#050505] p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-500 font-mono mb-1">Avg Latency</div>
                <div className="text-lg font-bold text-white">42<span className="text-xs text-slate-400 ml-1">ms</span></div>
              </div>
              <div className="bg-[#050505] p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-500 font-mono mb-1">Cache Hit</div>
                <div className="text-lg font-bold text-white">88<span className="text-xs text-slate-400 ml-1">%</span></div>
              </div>
            </div>
          </div>
        );

      case 'target_connection':
        return (
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md">
            <div className="flex items-center gap-2 text-slate-300 text-xs font-mono uppercase mb-3 font-bold">
              <Database className="w-4 h-4 text-cyan-400" /> Target Connection
            </div>
            <div className="text-base font-semibold text-white">Local CSV Storage</div>
            <div className="mt-3 flex gap-4 text-sm font-mono bg-[#050505] p-3 rounded-lg border border-slate-800">
              <div><span className="text-slate-400">Engine:</span> <span className="text-cyan-400 font-bold ml-1">DuckDB</span></div>
            </div>
          </div>
        );

      case 'storage_stats':
        return (
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono uppercase mb-3 font-bold">
              <HardDrive className="w-4 h-4" /> Storage Optimizer
            </div>
            <div className="mb-2 flex justify-between text-xs font-mono">
              <span className="text-slate-400">In-Memory Limits</span>
              <span className="text-white font-bold">24MB / 1GB</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mb-3">
              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '15%' }}></div>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">DuckDB compression active. Parquet conversion recommended for scaling.</div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#050505] text-slate-50 font-sans overflow-hidden selection:bg-cyan-700 selection:text-white relative">
      
      <DemoPanel isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} onSelectScenario={(prompt) => setInput(prompt)} />
      <SchemaViewer isOpen={isSchemaOpen} onClose={() => setIsSchemaOpen(false)} />

      <div className={`flex flex-col relative z-10 transition-all duration-300 ease-in-out ${isHudOpen ? 'w-full lg:w-2/3' : 'w-full'}`}>
        
        <header className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-[#0a0a0a]">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDemoOpen(true)} className="p-2 -ml-2 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div className="p-2 bg-cyan-900/60 rounded-lg border border-cyan-500/50 hidden sm:block">
              <Fingerprint className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">SHERLOCK_DB</h1>
              <p className="text-[11px] sm:text-xs text-cyan-400 font-mono tracking-wider font-semibold">AGENTIC.STEWARD // v2.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-5">
            <button onClick={() => setIsSchemaOpen(true)} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm font-semibold text-slate-200 transition-colors">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">View Schemas</span>
            </button>

            {isSessionActive ? (
              <div className="flex items-center gap-2 bg-emerald-950/30 px-3 py-1.5 rounded-md border border-emerald-900/50">
                <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span>
                <span className="text-xs font-mono text-emerald-400 uppercase font-bold hidden sm:inline mr-2">Compute Active</span>
                <button onClick={handleEndSession} className="text-rose-400 hover:text-rose-300" title="End Session"><StopCircle className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-md border border-slate-700">
                <div className="h-2.5 w-2.5 rounded-full bg-slate-500"></div>
                <span className="text-xs font-mono text-slate-400 uppercase font-bold hidden sm:inline">Suspended</span>
              </div>
            )}

            <button onClick={() => setIsHudOpen(!isHudOpen)} className="p-2 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded-lg hidden lg:block border border-slate-700">
              {isHudOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[95%] sm:max-w-[85%] flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'agent' ? (
                    <div className="w-9 h-9 rounded-lg border border-cyan-700 bg-cyan-950 flex items-center justify-center shadow-md">
                      <Terminal className="w-5 h-5 text-cyan-300" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md">U</div>
                  )}
                </div>

                <div className="flex flex-col gap-2 max-w-full min-w-0">
                  {msg.role === 'agent' && msg.confidence && (
                    <div className="flex items-center gap-2 mb-1 pl-1">
                      <span className={`flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border font-bold ${
                        msg.confidence === 'High' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800' :
                        msg.confidence === 'Medium' ? 'bg-amber-950/40 text-amber-400 border-amber-800' :
                        'bg-rose-950/40 text-rose-400 border-rose-800'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {msg.confidence} Confidence
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono truncate max-w-sm hidden sm:block" title={msg.reason}>{msg.reason}</span>
                    </div>
                  )}

                  <div className={`p-5 rounded-2xl leading-relaxed text-[15px] overflow-hidden shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 border border-indigo-500 text-white rounded-tr-sm' 
                      : 'bg-slate-900 border border-slate-700 text-slate-50 rounded-tl-sm'
                  }`}>
                    <div className="font-normal tracking-wide overflow-x-auto">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-cyan-300 bg-cyan-950/30 px-1 rounded" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 text-slate-100 space-y-1" {...props} />,
                          code: ({node, className, children, ...props}: any) => {
                            return <code className="bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded text-[13px] font-mono border border-slate-600 break-all font-semibold" {...props}>{children}</code>;
                          }
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>

                    {msg.sql_query && (
                      <div className="mt-4 mb-2 rounded-xl border border-slate-600 bg-[#000] shadow-lg max-w-full overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-600">
                          <span className="text-[11px] font-mono text-slate-300 uppercase tracking-widest font-bold">SQL QUERY</span>
                          {!msg.queryResult && !msg.isExecuting && (
                            <button onClick={() => handleExecuteQuery(idx, msg.sql_query!)} className="flex items-center gap-1.5 text-[11px] bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/50 px-2 py-1 rounded font-mono transition-colors font-bold">
                              <PlayCircle className="w-3.5 h-3.5" /> Execute in DuckDB
                            </button>
                          )}
                          {msg.isExecuting && (
                            <span className="flex items-center gap-2 text-[11px] text-cyan-400 font-mono font-bold"><Activity className="w-3.5 h-3.5 animate-spin" /> Querying...</span>
                          )}
                        </div>
                        <pre className="p-4 overflow-x-auto"><code className="text-emerald-300 font-mono text-[13px] block leading-loose">{msg.sql_query}</code></pre>

                        {msg.queryError && (
                          <div className="p-3 bg-rose-950/50 border-t border-rose-900/50 text-rose-400 text-xs font-mono overflow-x-auto">
                            <strong>Error Executing Query:</strong> {msg.queryError}
                          </div>
                        )}

                        {msg.queryResult && (
                          <div className="border-t border-slate-700 bg-slate-900/80">
                            {msg.queryResult.length === 0 ? (
                              <div className="p-4 text-xs font-mono text-slate-400">Query executed successfully (0 rows returned).</div>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-300 whitespace-nowrap">
                                  <thead className="bg-slate-800/80 text-slate-400 font-mono border-b border-slate-700">
                                    <tr>
                                      {Object.keys(msg.queryResult[0]).map(key => (
                                        <th key={key} className="px-4 py-2 font-semibold">{key}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {msg.queryResult.slice(0, 5).map((row, i) => (
                                      <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-800/50">
                                        {Object.values(row).map((val: any, j) => (
                                          <td key={j} className="px-4 py-2 font-mono text-[11px]">{val !== null ? String(val) : 'NULL'}</td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                {msg.queryResult.length > 5 && (
                                  <div className="px-4 py-2 text-[10px] text-slate-500 font-mono bg-slate-800/30 text-center border-t border-slate-700/50">
                                    Showing Top 5 of {msg.queryResult.length} Rows
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {msg.action === 'drop_column' && msg.target && (
                      <div className="mt-5 pt-4 border-t border-slate-700/50">
                        <p className="text-xs text-slate-400 mb-3 font-mono">Suggested Remediation Script:</p>
                        <button onClick={() => setInput(`Generate ALTER TABLE script to DROP ${msg.target}`)} className="flex items-center gap-2 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800 text-rose-300 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors shadow-sm">
                          <AlertTriangle className="w-4 h-4" /> Auto-Fix: Drop Asset '{msg.target}'
                        </button>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-sm bg-slate-900 border border-slate-700 px-4 py-2 rounded-lg">
                <Activity className="w-4 h-4 animate-pulse" /> Processing telemetry...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 bg-[#0a0a0a] border-t border-slate-800 relative">
          {!isSessionActive && (
            <div className="absolute inset-0 z-20 bg-[#0a0a0a]/80 backdrop-blur-sm flex items-center justify-center border-t border-slate-800">
              <button onClick={handleStartSession} className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transform hover:-translate-y-0.5">
                <Power className="w-5 h-5" /> Start Compute Session
              </button>
            </div>
          )}
          <form onSubmit={handleSend} className={`relative flex items-center ${!isSessionActive ? 'opacity-30 pointer-events-none' : ''}`}>
            <ChevronRight className="absolute left-4 w-6 h-6 text-cyan-500" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or request a query..."
              disabled={!isSessionActive}
              className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl py-4 pl-14 pr-16 text-[15px] text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-medium shadow-inner disabled:bg-slate-900/50"
            />
            <button type="submit" disabled={isTyping || !input.trim() || !isSessionActive} className="absolute right-3 p-2.5 bg-cyan-600 text-white hover:bg-cyan-500 rounded-lg transition-colors disabled:opacity-50 disabled:bg-slate-700 shadow-md">
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* --- RIGHT PANEL: LIVE INTELLIGENCE HUD --- */}
      <div className={`hidden lg:flex flex-col border-l border-slate-700 bg-[#0a0a0a] overflow-y-auto transition-all duration-300 ease-in-out shadow-[-10px_0_20px_rgba(0,0,0,0.5)] ${isHudOpen ? 'w-1/3 opacity-100' : 'w-0 opacity-0 border-none'}`}>
        {isHudOpen && (
          <div className="p-6 h-full flex flex-col">
            
            {/* HUD Header with Settings Toggle */}
            <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-sm">
              <h2 className="text-sm font-bold font-mono tracking-widest text-slate-200 uppercase flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" /> Observability HUD
              </h2>
              <button 
                onClick={() => setIsHudEditMode(!isHudEditMode)}
                className={`p-1.5 rounded transition-colors ${isHudEditMode ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Customize HUD Layout"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            </div>

            {/* Render Active HUD Blocks */}
            <div className="space-y-5 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              {activeHudBlocks.map((blockId, index) => (
                <div key={blockId} className="relative group">
                  
{/* Edit Controls (Only visible in Edit Mode) */}
                  {isHudEditMode && (
                    <div className="absolute right-2 top-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-1 rounded-lg border border-slate-600 shadow-lg">
                      <button onClick={() => moveBlock(index, 'up')} disabled={index === 0} className="p-1 text-slate-300 hover:text-cyan-400 disabled:opacity-30 hover:bg-slate-700 rounded transition-colors"><ArrowUp className="w-4 h-4" /></button>
                      <button onClick={() => moveBlock(index, 'down')} disabled={index === activeHudBlocks.length - 1} className="p-1 text-slate-300 hover:text-cyan-400 disabled:opacity-30 hover:bg-slate-700 rounded transition-colors"><ArrowDown className="w-4 h-4" /></button>
                      <div className="w-px h-4 bg-slate-600 mx-0.5"></div>
                      <button onClick={() => removeBlock(blockId)} className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded transition-colors"><EyeOff className="w-4 h-4" /></button>
                    </div>
                  )}

                  {/* Wrapper for Edit Mode styling */}
                  <div className={`transition-all ${isHudEditMode ? 'ring-2 ring-indigo-500/50 rounded-xl opacity-80 scale-[0.98]' : ''}`}>
                    {renderHudBlock(blockId)}
                  </div>
                </div>
              ))}

              {activeHudBlocks.length === 0 && (
                <div className="text-center p-8 border-2 border-dashed border-slate-800 rounded-xl text-slate-500 font-mono text-xs">
                  All blocks hidden. Edit HUD to add blocks.
                </div>
              )}
            </div>

            {/* Inactive Blocks Palette (Only visible in Edit Mode) */}
            {isHudEditMode && (
              <div className="mt-6 pt-6 border-t border-slate-800">
                <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3 font-bold">Available Blocks</h3>
                <div className="flex flex-wrap gap-2">
                  {ALL_HUD_BLOCKS.filter(b => !activeHudBlocks.includes(b.id)).map(block => (
                    <button 
                      key={block.id}
                      onClick={() => addBlock(block.id)}
                      className="flex items-center gap-1.5 bg-[#111] border border-slate-700 hover:border-cyan-500/50 text-slate-300 px-3 py-1.5 rounded-lg text-[11px] font-mono transition-colors"
                    >
                      <Plus className="w-3 h-3 text-emerald-400" /> {block.name}
                    </button>
                  ))}
                  {ALL_HUD_BLOCKS.filter(b => !activeHudBlocks.includes(b.id)).length === 0 && (
                    <span className="text-[11px] text-slate-600 font-mono italic">All blocks are active.</span>
                  )}
                </div>
              </div>
            )}
            
            {!isHudEditMode && (
              <div className="mt-auto pt-6 text-[11px] text-slate-500 font-mono text-center font-semibold">
                Powered by Gemini • Hackfest 2.0 CogniThread
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}