import { useState, useRef } from 'react';
import { 
  Terminal, Database, AlertTriangle, Activity, Send, ChevronRight, Fingerprint, 
  Menu, PanelRightClose, PanelRightOpen, DollarSign, BookOpen, Power, StopCircle, 
  PlayCircle, Settings2, ArrowUp, ArrowDown, EyeOff, Plus, ShieldCheck, Gauge, HardDrive,
  HelpCircle, ChevronDown, ChevronUp, CheckCircle2, Brain, X, Copy, Check, Trash2, FileUp,
  BarChart3, Table2, Wrench, Type, MonitorPlay 
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DemoPanel from './Demo';
import SchemaViewer from './SchemaViewer'; 
import HealthDashboard from './HealthDashboard'; 
import DocumentationStudio from './DocumentationStudio';
import Present from './Present';

type Message = {
  role: 'user' | 'agent';
  text: string;
  sql_query?: string | null;
  confidence?: 'High' | 'Medium' | 'Low';
  reason?: string;
  grounding_trace?: string[];
  action?: 'drop_column' | 'optimize_query' | null;
  target?: string | null;
  queryResult?: any[] | null;
  queryError?: string | null;
  isExecuting?: boolean;
  showTrace?: boolean; 
  // NEW RLHF STATES:
  isEditingSql?: boolean;
  editedSql?: string;
  hasLearned?: boolean;
};

const ALL_HUD_BLOCKS = [
  { id: 'session_finops', name: 'Session FinOps', icon: DollarSign },
  { id: 'schema_health', name: 'Data Health Score', icon: ShieldCheck },
  { id: 'query_metrics', name: 'Query Performance', icon: Gauge },
  { id: 'target_connection', name: 'Target Connection', icon: Database },
  { id: 'storage_stats', name: 'Storage Optimizer', icon: HardDrive }
];

const getQueryEstimate = (sql: string) => {
  const upperSql = sql.toUpperCase();
  if (upperSql.includes('SELECT *')) {
    return { rawCost: 0.0450, cost: '~$0.0450', text: 'Full Table Scan Detected. High Compute.', color: 'text-rose-400', bg: 'bg-rose-950/30', border: 'border-rose-900/50' };
  }
  if (upperSql.includes('JOIN')) {
    return { rawCost: 0.0120, cost: '~$0.0120', text: 'Multi-Table Join Operation.', color: 'text-amber-400', bg: 'bg-amber-950/30', border: 'border-amber-900/50' };
  }
  if (upperSql.includes('GROUP BY') || upperSql.includes('ORDER BY')) {
    return { rawCost: 0.0080, cost: '~$0.0080', text: 'Aggregation Query. Medium Compute.', color: 'text-indigo-400', bg: 'bg-indigo-950/30', border: 'border-indigo-900/50' };
  }
  return { rawCost: 0.0010, cost: '< $0.0010', text: 'Optimized Lookup Query.', color: 'text-emerald-400', bg: 'bg-emerald-950/30', border: 'border-emerald-900/50' };
};

const DataVisualizer = ({ data }: { data: any[] }) => {
  const [visibleCount, setVisibleCount] = useState(5);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');

  if (!data || data.length === 0) {
    return (
      <div className="border-t border-slate-700 bg-slate-900/80 p-4 text-sm font-mono text-slate-400">
        Query executed successfully (0 rows returned).
      </div>
    );
  }

  const handleDownloadCsv = () => {
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
      Object.values(row).map(val => `"${String(val).replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sherlock_export_${new Date().getTime()}.csv`;
    a.click();
  };

  const keys = Object.keys(data[0]);
  const xAxisKey = keys.find(k => isNaN(Number(data[0][k]))) || keys[0]; 
  const yAxisKey = keys.find(k => !isNaN(Number(data[0][k])) && k !== xAxisKey) || keys[1] || keys[0]; 

  const chartData = data.slice(0, Math.max(visibleCount, 20)).map(row => ({
    ...row,
    [yAxisKey]: Number(row[yAxisKey]) || 0
  }));

  return (
    <div className="border-t border-slate-700 bg-slate-900/80">
      {viewMode === 'table' ? (
        <div className="overflow-x-auto max-h-[450px] scrollbar-thin scrollbar-thumb-slate-700">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-800/90 text-slate-300 font-sans text-sm border-b border-slate-700 sticky top-0 z-10 shadow-sm">
              <tr>
                {Object.keys(data[0]).map(key => (
                  <th key={key} className="px-5 py-3.5 font-bold tracking-wide">{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, visibleCount).map((row, i) => (
                <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-800/70 even:bg-slate-800/20 transition-colors">
                  {Object.values(row).map((val: any, j) => (
                    <td key={j} className="px-5 py-3 font-mono text-[13px] text-slate-300">
                      {val !== null ? String(val) : <span className="text-slate-600 italic">NULL</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-80 w-full p-6 bg-slate-900/50 animate-in fade-in duration-300">
          <div className="text-[12px] text-slate-400 font-sans mb-4 text-center flex items-center justify-center gap-2 uppercase tracking-widest font-bold border-b border-slate-700/50 pb-3">
             <BarChart3 className="w-4 h-4 text-cyan-400" />
             Auto-charted: <span className="text-cyan-400">{yAxisKey}</span> By <span className="text-indigo-400">{xAxisKey}</span>
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <RechartsBarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '13px', fontFamily: 'monospace' }}
                itemStyle={{ color: '#2dd4bf', fontWeight: 'bold' }}
                cursor={{ fill: '#1e293b' }}
              />
              <Bar dataKey={yAxisKey} fill="#6366f1" radius={[4, 4, 0, 0]} />
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      )}
      
      <div className="flex items-center justify-between px-5 py-3 bg-slate-800/40 border-t border-slate-700/50">
        <span className="text-xs text-slate-500 font-sans font-bold tracking-widest uppercase">
          {viewMode === 'table' ? `Showing ${Math.min(visibleCount, data.length)} of ${data.length} Rows` : `Charting Top ${Math.min(Math.max(visibleCount, 20), data.length)} Results`}
        </span>
        <div className="flex gap-3">
          <button 
            onClick={() => setViewMode(viewMode === 'table' ? 'chart' : 'table')}
            className={`flex items-center gap-1.5 text-xs font-bold font-sans px-3 py-2 rounded-lg border transition-all ${
              viewMode === 'table' 
                ? 'text-cyan-400 hover:text-cyan-300 bg-cyan-950/30 border-cyan-900/50 hover:bg-cyan-900/50'
                : 'text-slate-300 hover:text-white bg-slate-800/80 border-slate-600 hover:bg-slate-700'
            }`}
          >
            {viewMode === 'table' ? <><BarChart3 className="w-4 h-4" /> Visualize</> : <><Table2 className="w-4 h-4" /> Data Table</>}
          </button>

          {visibleCount < data.length && viewMode === 'table' && (
            <button 
              onClick={() => setVisibleCount(prev => prev + 50)}
              className="flex items-center gap-1 text-xs font-bold font-sans text-emerald-400 hover:text-emerald-300 bg-emerald-950/30 px-3 py-2 rounded-lg border border-emerald-900/50 transition-all hover:bg-emerald-900/50"
            >
              Load Next 50
            </button>
          )}
          <button 
            onClick={handleDownloadCsv} 
            className="flex items-center gap-1 text-xs font-bold font-sans text-indigo-400 hover:text-indigo-300 bg-indigo-950/30 px-3 py-2 rounded-lg border border-indigo-900/50 transition-all hover:bg-indigo-900/50 shadow-sm"
          >
            Export CSV
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'agent', 
      text: 'Connection established. I am Sherlock DB. I am currently monitoring schemas and analyzing query execution logs. How can I optimize your data today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // UI States
  const [isHudOpen, setIsHudOpen] = useState(true);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isSchemaOpen, setIsSchemaOpen] = useState(false); 
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isHealthOpen, setIsHealthOpen] = useState(false); 
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false);
  const [isPresentOpen, setIsPresentOpen] = useState(false);
  
  const [studioMarkdown, setStudioMarkdown] = useState('');
  const [studioJson, setStudioJson] = useState('');
  
  // NEW: Dynamic Font Scaling
  const [chatFontSize, setChatFontSize] = useState(16);

  // FinOps States
  const [llmCost, setLlmCost] = useState(0.0000);
  const [dbCost, setDbCost] = useState(0.0000);
  const sessionCost = llmCost + dbCost;
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isFinopsExpanded, setIsFinopsExpanded] = useState(false);

  // NEW: FinOps Cost Notification Pulse
  const [finopsPulse, setFinopsPulse] = useState(false);

  const triggerFinopsPulse = () => {
    setFinopsPulse(true);
    setTimeout(() => setFinopsPulse(false), 1000);
  };

  const handleBackgroundCost = (type: 'llm' | 'db', amount: number) => {
    if (!isSessionActive) return;
    if (type === 'llm') setLlmCost(prev => prev + amount);
    if (type === 'db') setDbCost(prev => prev + amount);
    triggerFinopsPulse();
  };
  
  // HUD Customization
  const [activeHudBlocks, setActiveHudBlocks] = useState<string[]>(['session_finops', 'schema_health', 'target_connection', 'query_metrics']);
  const [isHudEditMode, setIsHudEditMode] = useState(false);

  // Database Switcher States
  const [databases, setDatabases] = useState([{ id: '1', name: 'Olist eCommerce (CSV)' }]);
  const [activeDb, setActiveDb] = useState(databases[0]);
  const [isDbDropdownOpen, setIsDbDropdownOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Markdown File Upload Logic
  const mdFileInputRef = useRef<HTMLInputElement>(null);

  // --- Focus Mode Helper ---
  // Automatically hides the sidebar HUD when a main modal opens to prevent visual clutter
  const executeFocusMode = (modalSetter: React.Dispatch<React.SetStateAction<boolean>>) => {
    modalSetter(true);
    setIsToolsDropdownOpen(false);
    setIsHudOpen(false); 
  };

  const handleMdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setStudioMarkdown(content);
        setStudioJson('{}'); 
        executeFocusMode(setIsStudioOpen);
      };
      reader.readAsText(file);
    }
    if (mdFileInputRef.current) mdFileInputRef.current.value = '';
  };

  // Remove DB State
  const [dbToDelete, setDbToDelete] = useState<string | null>(null);
  const [copiedQueryIndex, setCopiedQueryIndex] = useState<number | null>(null);

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const newBlocks = [...activeHudBlocks];
    if (direction === 'up' && index > 0) {
      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
    } else if (direction === 'down' && index < newBlocks.length - 1) {
      [newBlocks[index + 1], newBlocks[index]] = [newBlocks[index], newBlocks[index + 1]];
    }
    setActiveHudBlocks(newBlocks);
  };
  const removeBlock = (id: string) => setActiveHudBlocks(activeHudBlocks.filter(blockId => blockId !== id));
  const addBlock = (id: string) => { if (!activeHudBlocks.includes(id)) setActiveHudBlocks([...activeHudBlocks, id]); };

  const updateMessage = (idx: number, updates: Partial<Message>) => {
    setMessages(prev => {
      const newMsgs = [...prev];
      newMsgs[idx] = { ...newMsgs[idx], ...updates };
      return newMsgs;
    });
  };

  const submitTeach = async (idx: number) => {
    const msg = messages[idx];
    // Find the original user question right above this message
    let userQuestion = "Unknown Query";
    if (idx > 0 && messages[idx - 1].role === 'user') {
      userQuestion = messages[idx - 1].text;
    }
    
    try {
      await fetch('http://localhost:8000/api/teach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userQuestion,
          bad_sql: msg.sql_query,
          good_sql: msg.editedSql || msg.sql_query
        })
      });
      
      // Update UI: Close editor, swap the SQL, and show success badge
      updateMessage(idx, { 
        isEditingSql: false, 
        sql_query: msg.editedSql || msg.sql_query, 
        hasLearned: true 
      });
      // Optionally charge a FinOps cost for training the model
      handleBackgroundCost('llm', 0.0050);
    } catch (err) {
      console.error("Error saving memory:", err);
    }
  };

  const handleStartSession = () => {
    setIsSessionActive(true);
    setMessages(prev => [...prev, { role: 'agent', text: '🟢 **Compute Warehouse spun up.** Telemetry active. Ready for queries.' }]);
  };

  const handleEndSession = () => {
    setIsSessionActive(false);
    setLlmCost(0.0000);
    setDbCost(0.0000);
    setMessages([
      { role: 'agent', text: '🔴 **Session Terminated.** Compute warehouse suspended. Session logs flushed.' },
      { role: 'agent', text: 'Connection established. I am Sherlock DB. Ready to optimize your data.' }
    ]);
  };

  const toggleTrace = (index: number) => {
    setMessages(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], showTrace: !updated[index].showTrace };
      return updated;
    });
  };

  const handleCopySql = (sql: string, idx: number) => {
    navigator.clipboard.writeText(sql);
    setCopiedQueryIndex(idx);
    setTimeout(() => setCopiedQueryIndex(null), 2000); 
  };

  const handleRemoveDb = (e: React.MouseEvent, dbId: string) => {
    e.stopPropagation(); 
    if (databases.length <= 1) {
      alert("Cannot remove the last database connection. Please upload another one first.");
      return;
    }
    if (dbToDelete === dbId) {
      const updatedDbs = databases.filter(db => db.id !== dbId);
      setDatabases(updatedDbs);
      if (activeDb.id === dbId) {
        setActiveDb(updatedDbs[0]);
        setMessages(prev => [...prev, { role: 'agent', text: `🔴 **Database Removed:** Connection severed. Automatically re-routed to \`${updatedDbs[0].name}\`.` }]);
      }
      setDbToDelete(null);
    } else {
      setDbToDelete(dbId);
      setTimeout(() => setDbToDelete(null), 3000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const defaultName = files.length === 1 
        ? files[0].name.split('.')[0].replace(/_/g, ' ')
        : `Custom Database (${files.length} Tables)`;
      const newDbName = prompt("Name your new database connection:", defaultName);
      if (newDbName) {
        const newDb = { id: Date.now().toString(), name: newDbName };
        setDatabases([...databases, newDb]);
        setActiveDb(newDb);
        setMessages(prev => [...prev, { 
          role: 'agent', 
          text: `🟢 **Database Switched:** Now connected to \`${newDbName}\`.\n\nSuccessfully mounted ${files.length} file(s) into memory. Ready for queries.` 
        }]);
      }
    }
    setIsDbDropdownOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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
      setDbCost(prev => prev + (Math.random() * 0.15 + 0.05));

      // FINOPS: Add exact deterministic cost based on query parsing
      const estCost = getQueryEstimate(sqlQuery).rawCost;
      setDbCost(prev => prev + estCost);
      triggerFinopsPulse();
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[msgIndex] = { ...updated[msgIndex], queryError: "Network error connecting to DB.", isExecuting: false };
        return updated;
      });
    }
  };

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
        grounding_trace: data.grounding_trace,
        action: data.actionable_flag,
        target: data.action_target,
        showTrace: false
      }]);
      
      // FINOPS: Strict $0.0020 AI token charge. $0.00 for DB Compute until they click Execute.
      setLlmCost(prev => prev + 0.0020); 
      triggerFinopsPulse();

    } catch (error) {
      setMessages(prev => [...prev, { role: 'agent', text: 'Error: Telemetry link to backend severed.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderHudBlock = (blockId: string) => {
    switch (blockId) {
      case 'session_finops':
        return (
          <div className={`p-5 rounded-xl border shadow-md relative overflow-hidden transition-all duration-300 ${finopsPulse ? 'bg-indigo-900/40 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.5)] scale-[1.02]' : isSessionActive ? 'bg-[#0f172a] border-indigo-900/50' : 'bg-slate-900 border-slate-700 opacity-70'}`}>
            {isSessionActive && <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>}
            
            <div className="flex items-center justify-between cursor-pointer group" onClick={() => setIsFinopsExpanded(!isFinopsExpanded)}>
              <div className={`flex items-center gap-2 text-xs font-mono uppercase font-bold ${isSessionActive ? 'text-indigo-400' : 'text-slate-500'}`}>
                <DollarSign className="w-4 h-4" /> Session FinOps
              </div>
              <button className="text-slate-500 group-hover:text-indigo-300 transition-colors">
                {isFinopsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {/* REMOVED TOOLTIP FROM HERE */}
            <div className="flex items-baseline gap-2 mb-2 mt-3 w-max">
              <div className={`text-3xl font-bold transition-colors ${finopsPulse ? 'text-white' : isSessionActive ? 'text-slate-100' : 'text-slate-600'}`}>${sessionCost.toFixed(4)}</div>
              <div className={`text-xs font-mono ${isSessionActive ? 'text-indigo-300' : 'text-slate-600'}`}>USD</div>
            </div>

            {isFinopsExpanded ? (
              <div className="mt-4 space-y-2 border-t border-indigo-900/30 pt-3">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5 text-indigo-400"/> AI Inference Spend</span>
                  <span>${llmCost.toFixed(4)}</span>
                </div>
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-cyan-400"/> DB Compute Spend</span>
                  <span>${dbCost.toFixed(4)}</span>
                </div>
              </div>
            ) : (
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                {isSessionActive ? 'View Platform Codex for Pricing Ledger.' : 'Warehouse suspended. No costs incurring.'}
              </div>
            )}
          </div>
        );
      case 'schema_health': return ( <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md"> <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono uppercase mb-3 font-bold"> <ShieldCheck className="w-4 h-4" /> Data Health Score </div> <div className="flex items-end gap-3 mb-3"> <div className="text-2xl font-bold text-white">92<span className="text-emerald-500 text-lg">%</span></div> <div className="text-xs text-slate-400 font-mono mb-1">Excellent</div> </div> <div className="space-y-2 text-xs font-mono text-slate-300"> <div className="flex justify-between border-b border-slate-800 pb-1"><span>Documented Cols:</span> <span className="text-white font-bold">100%</span></div> <div className="flex justify-between border-b border-slate-800 pb-1"><span>Primary Keys:</span> <span className="text-emerald-400 font-bold">Valid</span></div> <div className="flex justify-between text-amber-400"><span>Ghost Data Flags:</span> <span className="font-bold">1 Alert</span></div> </div> </div> );
      case 'query_metrics': return ( <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md"> <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase mb-3 font-bold"> <Gauge className="w-4 h-4" /> Query Performance </div> <div className="grid grid-cols-2 gap-4"> <div className="bg-[#050505] p-3 rounded-lg border border-slate-800"> <div className="text-xs text-slate-500 font-mono mb-1">Avg Latency</div> <div className="text-lg font-bold text-white">42<span className="text-xs text-slate-400 ml-1">ms</span></div> </div> <div className="bg-[#050505] p-3 rounded-lg border border-slate-800"> <div className="text-xs text-slate-500 font-mono mb-1">Cache Hit</div> <div className="text-lg font-bold text-white">88<span className="text-xs text-slate-400 ml-1">%</span></div> </div> </div> </div> );
      case 'target_connection': return ( <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md"> <div className="flex items-center gap-2 text-slate-300 text-xs font-mono uppercase mb-3 font-bold"> <Database className="w-4 h-4 text-cyan-400" /> Target Connection </div> <div className="text-base font-semibold text-white truncate" title={activeDb.name}>{activeDb.name}</div> <div className="mt-3 flex gap-4 text-sm font-mono bg-[#050505] p-3 rounded-lg border border-slate-800"> <div><span className="text-slate-400">Engine:</span> <span className="text-cyan-400 font-bold ml-1">DuckDB</span></div> </div> </div> );
      case 'storage_stats': return ( <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 shadow-md"> <div className="flex items-center gap-2 text-indigo-400 text-xs font-mono uppercase mb-3 font-bold"> <HardDrive className="w-4 h-4" /> Storage Optimizer </div> <div className="mb-2 flex justify-between text-xs font-mono"> <span className="text-slate-400">In-Memory Limits</span> <span className="text-white font-bold">24MB / 1GB</span> </div> <div className="w-full bg-slate-800 rounded-full h-1.5 mb-3"> <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '15%' }}></div> </div> <div className="text-[10px] text-slate-500 font-mono">DuckDB compression active. Parquet conversion recommended.</div> </div> );
      default: return null;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#050505] text-slate-50 font-sans overflow-hidden selection:bg-cyan-700 selection:text-white relative">
      
      {/* Modals */}
      <DemoPanel isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} onSelectScenario={(prompt) => setInput(prompt)} />

      <SchemaViewer 
        isOpen={isSchemaOpen} 
        onClose={() => setIsSchemaOpen(false)} 
        onDocsGenerated={(md, json) => {
          setStudioMarkdown(md);
          setStudioJson(json);
          setIsSchemaOpen(false); 
          executeFocusMode(setIsStudioOpen); 
        }} 
        onBackgroundCost={handleBackgroundCost} // <-- ADDED
      />
      
      <HealthDashboard 
        isOpen={isHealthOpen} 
        onClose={() => setIsHealthOpen(false)} 
        onGenerateFix={(prompt) => setInput(prompt)} 
        onBackgroundCost={handleBackgroundCost} // <-- ADDED
      />
      
      <DocumentationStudio 
        isOpen={isStudioOpen} 
        onClose={() => setIsStudioOpen(false)} 
        initialMarkdown={studioMarkdown} 
        jsonData={studioJson} 
      />

      <Present 
        isOpen={isPresentOpen} 
        onClose={() => setIsPresentOpen(false)} 
      /> {/* <-- ADD THIS */}
      
      {/* File Input for Database Upload (Hidden) */}
      <input type="file" ref={fileInputRef} className="hidden" accept=".csv,.db,.sqlite" multiple onChange={handleFileUpload} />
      <input type="file" ref={mdFileInputRef} className="hidden" accept=".md, .txt" onChange={handleMdUpload} />


      {/* Helpbook Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6" onClick={() => setIsHelpOpen(false)}>
          <div className="bg-[#0a0a0a] border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
              <div className="flex items-center gap-3 text-white">
                <div className="p-2.5 bg-indigo-950 rounded-lg border border-indigo-800"><BookOpen className="w-5 h-5 text-indigo-400" /></div>
                <div><h2 className="font-bold text-xl tracking-wide">Platform Codex</h2><p className="text-sm font-mono text-indigo-400">Sherlock DB Architecture Overview</p></div>
              </div>
              <button onClick={() => setIsHelpOpen(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#050505]">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-600 transition-colors">
                <h3 className="text-cyan-400 font-bold text-base flex items-center gap-2 mb-3 uppercase tracking-wider font-mono"><Brain className="w-5 h-5"/> The Agentic Brain</h3>
                <p className="text-[15px] text-slate-300 leading-relaxed font-normal">Sherlock DB transcends static wikis by fusing metadata with actual database telemetry. It actively mines query execution logs to detect data decay, ensuring documentation reflects reality.</p>
              </div>
<div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-600 transition-colors flex flex-col justify-center">
                <h3 className="text-indigo-400 font-bold text-base flex items-center gap-2 mb-4 uppercase tracking-wider font-mono"><DollarSign className="w-5 h-5"/> Pricing Ledger</h3>
                <div className="space-y-3 text-[13px] font-mono text-slate-300">
                  <div>
                    <div className="text-indigo-400 font-bold mb-1 flex items-center gap-1.5"><Brain className="w-3.5 h-3.5" /> AI Inference Engine</div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Generate Chat Insight</span> <span>$0.0020</span></div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Build Data Docs</span> <span>$0.0150</span></div>
                  </div>
                  <div>
                    <div className="text-cyan-400 font-bold mb-1 flex items-center gap-1.5"><Database className="w-3.5 h-3.5" /> DuckDB Compute</div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Optimized Lookup</span> <span>$0.0010</span></div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Aggregations</span> <span>$0.0080</span></div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Complex Joins</span> <span>$0.0120</span></div>
                    <div className="flex justify-between pl-5"><span className="text-slate-400">Full Table Scan</span> <span className="text-rose-400 font-bold">$0.0450</span></div>
                    <div className="flex justify-between pl-5 mt-1 pt-1 border-t border-slate-700/50"><span className="text-slate-400">Global Health Scan</span> <span>$0.0250</span></div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-600 transition-colors">
                <h3 className="text-emerald-400 font-bold text-base flex items-center gap-2 mb-3 uppercase tracking-wider font-mono"><ShieldCheck className="w-5 h-5"/> Traceable Confidence</h3>
                <p className="text-[15px] text-slate-300 leading-relaxed font-normal">Every AI insight is scored for hallucinations. Users can click any Confidence Badge to reveal the exact Traceability Matrix showing which schemas and logs grounded the response.</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-600 transition-colors">
                <h3 className="text-rose-400 font-bold text-base flex items-center gap-2 mb-3 uppercase tracking-wider font-mono"><PlayCircle className="w-5 h-5"/> Live Remediation</h3>
                <p className="text-[15px] text-slate-300 leading-relaxed font-normal">Sherlock DB acts on its insights. It executes user queries directly against DuckDB, and provides one-click scripts to automatically drop unused "Ghost Data".</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEFT PANEL: Chat Interface */}
      <div className={`flex flex-col relative z-10 transition-all duration-300 ease-in-out ${isHudOpen ? 'w-full lg:w-[calc(100%-320px)] xl:w-[calc(100%-384px)]' : 'w-full'}`}>
        
        <header className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-[#0a0a0a]">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDemoOpen(true)} className="p-2 -ml-2 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded-lg transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div className="p-2 bg-cyan-900/60 rounded-lg border border-cyan-500/50 hidden md:block">
              <Fingerprint className="w-5 h-5 text-cyan-300" />
            </div>
            
            {/* Database Switcher Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsDbDropdownOpen(!isDbDropdownOpen)}
                className="flex items-center gap-2 hover:bg-slate-800/80 p-1.5 -ml-1.5 rounded-lg transition-colors group"
              >
                <div className="text-left">
                  <h1 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                    SHERLOCK_DB 
                    <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isDbDropdownOpen ? 'rotate-180' : ''}`} />
                  </h1>
                  <p className="text-[11px] sm:text-xs text-cyan-400 font-mono tracking-wider font-semibold truncate max-w-[150px] sm:max-w-xs">
                    TARGET: {activeDb.name.toUpperCase()}
                  </p>
                </div>
              </button>

              {isDbDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsDbDropdownOpen(false)}></div>
                  <div className="absolute top-full left-0 mt-2 w-80 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-3 text-xs font-mono text-slate-400 uppercase tracking-widest border-b border-slate-700 font-bold">
                      Switch Connection
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {databases.map(db => (
                        <div key={db.id} className="flex items-stretch w-full group/db">
                          <button 
                            onClick={() => { setActiveDb(db); setIsDbDropdownOpen(false); setDbToDelete(null); }} 
                            className={`flex-1 text-left px-4 py-3 text-sm font-semibold hover:bg-slate-700 transition-colors flex items-center justify-between ${activeDb.id === db.id ? 'text-cyan-400 bg-slate-900/50' : 'text-slate-200'}`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Database className="w-4 h-4 flex-shrink-0" /> {db.name}
                            </span>
                            {activeDb.id === db.id && <Check className="w-4 h-4 text-cyan-400 flex-shrink-0" />}
                          </button>
                          
                          <button
                            onClick={(e) => handleRemoveDb(e, db.id)}
                            className={`px-4 flex items-center justify-center border-l border-slate-700/50 transition-colors ${
                              dbToDelete === db.id 
                                ? 'bg-rose-950/50 text-rose-400 hover:bg-rose-900/50' 
                                : 'bg-transparent text-slate-500 hover:text-rose-400 hover:bg-slate-700'
                            }`}
                            title={dbToDelete === db.id ? "Click again to confirm delete!" : "Remove database"}
                          >
                            {dbToDelete === db.id ? <AlertTriangle className="w-4 h-4 animate-pulse" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => { fileInputRef.current?.click(); setIsDbDropdownOpen(false); }} 
                      className="w-full text-left px-4 py-4 text-sm font-semibold text-indigo-300 hover:bg-indigo-950/50 transition-colors border-t border-slate-700 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Upload New Database...
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* --- NEW: PITCH DECK BUTTON --- */}
            <button onClick={() => setIsPresentOpen(true)} className="p-2 text-amber-400 hover:text-amber-300 hover:bg-amber-950/30 rounded-lg transition-colors border border-transparent hover:border-amber-500/30" title="Launch Pitch Deck">
              <MonitorPlay className="w-5 h-5" />
            </button>

            <button onClick={() => setIsHelpOpen(true)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-950/30 rounded-lg transition-colors border border-transparent hover:border-indigo-500/30 hidden md:block" title="Platform Codex">
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* --- REFINED UI: The Data Toolkit Dropdown --- */}
            <div className="relative">
              <button 
                onClick={() => setIsToolsDropdownOpen(!isToolsDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm font-semibold text-slate-200 transition-all shadow-sm"
              >
                <Wrench className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Data Toolkit</span>
                <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${isToolsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isToolsDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsToolsDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 bg-slate-800 border border-slate-600 rounded-xl shadow-2xl z-40 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-3 text-[10px] font-mono text-slate-400 uppercase tracking-widest border-b border-slate-700 font-bold bg-slate-900/50">
                      Platform Tools
                    </div>
                    
                    <button onClick={() => executeFocusMode(setIsHealthOpen)} className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors border-b border-slate-700/50">
                      <Activity className="w-4 h-4 text-rose-400" /> Global Health Scan
                    </button>

                    <button onClick={() => executeFocusMode(setIsSchemaOpen)} className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors border-b border-slate-700/50">
                      <BookOpen className="w-4 h-4 text-cyan-400" /> View Schemas & Lineage
                    </button>

                    <button onClick={() => mdFileInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors">
                      <FileUp className="w-4 h-4 text-emerald-400" /> Open .MD Artifact
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="w-px h-6 bg-slate-700 hidden sm:block mx-1"></div>

            {/* --- REFINED UI: Font Size Controllers --- */}
            <div className="hidden sm:flex items-center gap-0.5 bg-slate-900 border border-slate-700 p-1 rounded-lg">
              <button onClick={() => setChatFontSize(prev => Math.max(12, prev - 2))} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Decrease Font Size">
                <Type className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-500 w-5 text-center font-bold">{chatFontSize}</span>
              <button onClick={() => setChatFontSize(prev => Math.min(24, prev + 2))} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Increase Font Size">
                <Type className="w-4 h-4" />
              </button>
            </div>

            {isSessionActive ? (
              <div className="flex items-center gap-2 bg-emerald-950/30 px-3 py-2 rounded-lg border border-emerald-900/50 shadow-sm ml-1">
                <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span>
                <span className="text-xs font-sans text-emerald-400 font-bold hidden sm:inline mr-2 tracking-wide">Compute Active</span>
                <button onClick={handleEndSession} className="text-rose-400 hover:text-rose-300" title="End Session"><StopCircle className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-lg border border-slate-700 ml-1">
                <div className="h-2.5 w-2.5 rounded-full bg-slate-500"></div>
                <span className="text-xs font-sans text-slate-400 font-bold hidden sm:inline tracking-wide">Suspended</span>
              </div>
            )}

            <button onClick={() => setIsHudOpen(!isHudOpen)} className="p-2 ml-1 text-slate-300 hover:text-cyan-300 hover:bg-slate-800 rounded-lg hidden lg:block border border-slate-700 transition-colors bg-slate-900">
              {isHudOpen ? <PanelRightClose className="w-5 h-5" /> : <PanelRightOpen className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[95%] sm:max-w-[85%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'agent' ? (
                    <div className="w-10 h-10 rounded-xl border border-cyan-700 bg-cyan-950 flex items-center justify-center shadow-md">
                      <Terminal className="w-5 h-5 text-cyan-300" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md">U</div>
                  )}
                </div>

                <div className="flex flex-col gap-2 max-w-full min-w-0">
                  
                  {msg.role === 'agent' && msg.confidence && (
                    <div className="flex flex-col items-start gap-1 pl-1">
                      <button 
                        onClick={() => toggleTrace(idx)}
                        className={`flex items-center gap-1.5 text-[10px] font-sans uppercase tracking-widest px-2.5 py-1 rounded-md border font-bold transition-all ${
                          msg.confidence === 'High' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800 hover:bg-emerald-900/60' :
                          msg.confidence === 'Medium' ? 'bg-amber-950/40 text-amber-400 border-amber-800 hover:bg-amber-900/60' :
                          'bg-rose-950/40 text-rose-400 border-rose-800 hover:bg-rose-900/60'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {msg.confidence} Confidence
                        {msg.showTrace ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                      </button>
                      
                      {msg.showTrace && msg.grounding_trace && (
                        <div className="mt-1 mb-2 p-4 rounded-xl bg-slate-900/90 border border-slate-700 text-sm font-sans text-slate-300 shadow-lg w-full max-w-md animate-in fade-in slide-in-from-top-2">
                          <div className="text-[11px] text-slate-500 uppercase tracking-widest mb-3 font-bold flex items-center gap-2 border-b border-slate-700/50 pb-2">
                            <Activity className="w-3.5 h-3.5" /> Grounding Trace Executed
                          </div>
                          <ul className="space-y-2.5">
                            {msg.grounding_trace.map((step, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                                <span className="leading-snug text-[13px]">{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- REFINED UI: Dynamic Font Scaling injected here --- */}
                  <div className={`p-6 rounded-2xl leading-relaxed overflow-hidden shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 border border-indigo-500 text-white rounded-tr-sm' 
                      : 'bg-slate-900 border border-slate-700 text-slate-100 rounded-tl-sm'
                  }`} style={{ fontSize: `${chatFontSize}px` }}>
                    
                    <div className="font-sans overflow-x-auto">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-cyan-300 bg-cyan-950/30 px-1.5 py-0.5 rounded" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 text-slate-100 space-y-2" {...props} />,
                          code: ({node, className, children, ...props}: any) => {
                            // Ensure inline code blocks don't scale too crazily compared to text
                            return <code className="bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded font-mono border border-slate-600 break-all font-semibold" style={{ fontSize: '0.9em' }} {...props}>{children}</code>;
                          }
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>

                    {msg.sql_query && (
                      <div className="mt-6 mb-2 rounded-xl border border-slate-600 bg-[#000] shadow-lg max-w-full overflow-hidden text-base">
                        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-600">
                          <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">SQL QUERY</span>
                          
<div className="flex items-center gap-2">
                            {/* --- NEW RLHF 'TEACH' BUTTON --- */}
                            {msg.hasLearned ? (
                              <span className="flex items-center gap-1.5 text-[11px] bg-indigo-900/30 text-indigo-400 border border-indigo-500/50 px-2.5 py-1.5 rounded font-mono font-bold shadow-sm">
                                <Brain className="w-3.5 h-3.5" /> Memory Updated
                              </span>
                            ) : (
                              <button 
                                onClick={() => updateMessage(idx, { isEditingSql: !msg.isEditingSql, editedSql: msg.sql_query || '' })}
                                className="flex items-center gap-1.5 text-[11px] bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 border border-indigo-500/50 px-2.5 py-1.5 rounded font-mono transition-colors font-bold shadow-sm"
                              >
                                <Brain className="w-3.5 h-3.5" /> Teach
                              </button>
                            )}

                            <button 
                              onClick={() => handleCopySql(msg.sql_query!, idx)}
                              className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded font-mono transition-colors font-bold border ${
                                copiedQueryIndex === idx 
                                  ? 'bg-slate-600/20 text-slate-400 border-slate-500/50' 
                                  : 'bg-slate-700/50 hover:bg-slate-700 text-slate-300 border-slate-600'
                              }`}
                            >
                              {copiedQueryIndex === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>

                            {!msg.queryResult && !msg.isExecuting && (
                              <button onClick={() => handleExecuteQuery(idx, msg.sql_query!)} className="flex items-center gap-1.5 text-[11px] bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/50 px-3 py-1.5 rounded font-mono transition-colors font-bold shadow-sm">
                                <PlayCircle className="w-3.5 h-3.5" /> Execute in DuckDB
                              </button>
                            )}
                            {msg.isExecuting && (
                              <span className="flex items-center gap-2 text-[11px] text-cyan-400 font-mono font-bold"><Activity className="w-3.5 h-3.5 animate-spin" /> Executing...</span>
                            )}
                          </div>
                        </div>

                        {!msg.queryResult && !msg.isExecuting && (
                          <div className="bg-slate-900/80 px-4 py-2.5 border-b border-slate-700/50">
                            {(() => {
                              const est = getQueryEstimate(msg.sql_query!);
                              return (
                                <div className={`flex items-center gap-2 text-[11px] font-mono font-bold px-3 py-2 rounded border shadow-sm w-full ${est.color} ${est.bg} ${est.border}`}>
                                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                                  <span>Est. Compute Cost: <span className="text-white ml-1">{est.cost}</span></span>
                                  <span className="text-slate-500 font-normal opacity-50 ml-1 mr-1">|</span>
                                  <span className="uppercase tracking-wider">{est.text}</span>
                                </div>
                              );
                            })()}
                          </div>
                        )}

            {/* --- NEW RLHF EDITOR UI --- */}
                        {msg.isEditingSql ? (
                          <div className="p-5 bg-[#000]">
                            <div className="flex items-center gap-2 mb-3 text-indigo-400 text-xs font-bold font-mono uppercase tracking-wider">
                              <Brain className="w-4 h-4" /> Correct this logic for future queries:
                            </div>
                            <textarea
                              value={msg.editedSql || ''}
                              onChange={e => updateMessage(idx, { editedSql: e.target.value })}
                              className="w-full bg-slate-900 border-2 border-indigo-500/50 rounded-xl p-4 text-emerald-400 font-mono text-sm h-32 focus:border-indigo-400 outline-none shadow-inner resize-y"
                              spellCheck={false}
                            />
                            <div className="flex justify-end gap-3 mt-4">
                              <button onClick={() => updateMessage(idx, { isEditingSql: false })} className="text-xs text-slate-400 hover:text-white px-3 py-2 font-bold font-sans">Cancel</button>
                              <button onClick={() => submitTeach(idx)} className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all transform hover:-translate-y-0.5">
                                <CheckCircle2 className="w-4 h-4" /> Save Correction to Memory
                              </button>
                            </div>
                          </div>
                        ) : (
                          <pre className="p-5 overflow-x-auto"><code className="text-emerald-300 font-mono text-[14px] block leading-loose">{msg.sql_query}</code></pre>
                        )}

                        {msg.queryError && (
                          <div className="p-4 bg-rose-950/50 border-t border-rose-900/50 text-rose-400 text-sm font-mono overflow-x-auto">
                            <strong>Error Executing Query:</strong> {msg.queryError}
                          </div>
                        )}

                        {msg.queryResult && (
                          <DataVisualizer data={msg.queryResult} />
                        )}
                      </div>
                    )}

                    {msg.action === 'drop_column' && msg.target && (
                      <div className="mt-6 pt-5 border-t border-slate-700/50 text-base">
                        <p className="text-sm text-slate-400 mb-3 font-sans font-medium">Suggested Remediation Script:</p>
                        <button onClick={() => setInput(`Generate ALTER TABLE script to DROP ${msg.target}`)} className="flex items-center gap-2 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800 text-rose-300 px-5 py-3 rounded-xl text-sm font-mono transition-colors shadow-sm font-bold">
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
              <div className="flex items-center gap-2 text-cyan-400 font-sans font-bold text-sm bg-slate-900 border border-slate-700 px-5 py-3 rounded-xl shadow-sm">
                <Activity className="w-4 h-4 animate-pulse" /> Processing telemetry...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6 bg-[#0a0a0a] border-t border-slate-800 relative z-20">
          {!isSessionActive && (
            <div className="absolute inset-0 z-20 bg-[#0a0a0a]/80 backdrop-blur-sm flex items-center justify-center border-t border-slate-800">
              <button onClick={handleStartSession} className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transform hover:-translate-y-0.5 text-lg">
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
              className="w-full bg-slate-900 border-2 border-slate-700 rounded-2xl py-4 pl-14 pr-16 text-base text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-medium shadow-inner disabled:bg-slate-900/50"
            />
            <button type="submit" disabled={isTyping || !input.trim() || !isSessionActive} className="absolute right-3 p-3 bg-cyan-600 text-white hover:bg-cyan-500 rounded-xl transition-colors disabled:opacity-50 disabled:bg-slate-700 shadow-md">
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* --- REFINED UI: The Slimmer, Focused HUD Sidebar --- */}
      <div className={`hidden lg:flex flex-col border-l border-slate-700 bg-[#0a0a0a] overflow-y-auto transition-all duration-300 ease-in-out shadow-[-10px_0_20px_rgba(0,0,0,0.5)] z-0 ${isHudOpen ? 'w-80 xl:w-96 opacity-100' : 'w-0 opacity-0 border-none'}`}>
        {isHudOpen && (
          <div className="p-6 h-full flex flex-col min-w-[320px]">
            
            <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-sm">
              <h2 className="text-sm font-bold font-sans tracking-widest text-slate-200 uppercase flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" /> Observability HUD
              </h2>
              <button 
                onClick={() => setIsHudEditMode(!isHudEditMode)}
                className={`p-1.5 rounded transition-colors ${isHudEditMode ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Customize HUD Layout"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              {activeHudBlocks.map((blockId, index) => (
                <div key={blockId} className="relative group">
                  {isHudEditMode && (
                    <div className="absolute right-2 top-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-1 rounded-lg border border-slate-600 shadow-lg">
                      <button onClick={() => moveBlock(index, 'up')} disabled={index === 0} className="p-1 text-slate-300 hover:text-cyan-400 disabled:opacity-30 hover:bg-slate-700 rounded transition-colors"><ArrowUp className="w-4 h-4" /></button>
                      <button onClick={() => moveBlock(index, 'down')} disabled={index === activeHudBlocks.length - 1} className="p-1 text-slate-300 hover:text-cyan-400 disabled:opacity-30 hover:bg-slate-700 rounded transition-colors"><ArrowDown className="w-4 h-4" /></button>
                      <div className="w-px h-4 bg-slate-600 mx-0.5"></div>
                      <button onClick={() => removeBlock(blockId)} className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded transition-colors"><EyeOff className="w-4 h-4" /></button>
                    </div>
                  )}
                  <div className={`transition-all ${isHudEditMode ? 'ring-2 ring-indigo-500/50 rounded-xl opacity-80 scale-[0.98]' : ''}`}>
                    {renderHudBlock(blockId)}
                  </div>
                </div>
              ))}

              {activeHudBlocks.length === 0 && (
                <div className="text-center p-8 border-2 border-dashed border-slate-800 rounded-xl text-slate-500 font-sans font-medium text-sm">
                  All blocks hidden. Edit HUD to add blocks.
                </div>
              )}
            </div>

            {isHudEditMode && (
              <div className="mt-6 pt-6 border-t border-slate-800">
                <h3 className="text-xs font-sans text-slate-400 uppercase tracking-wider mb-3 font-bold">Available Blocks</h3>
                <div className="flex flex-wrap gap-2">
                  {ALL_HUD_BLOCKS.filter(b => !activeHudBlocks.includes(b.id)).map(block => (
                    <button 
                      key={block.id}
                      onClick={() => addBlock(block.id)}
                      className="flex items-center gap-1.5 bg-[#111] border border-slate-700 hover:border-cyan-500/50 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-colors"
                    >
                      <Plus className="w-3 h-3 text-emerald-400" /> {block.name}
                    </button>
                  ))}
                  {ALL_HUD_BLOCKS.filter(b => !activeHudBlocks.includes(b.id)).length === 0 && (
                    <span className="text-[11px] text-slate-600 font-sans italic">All blocks are active.</span>
                  )}
                </div>
              </div>
            )}
            
            {!isHudEditMode && (
              <div className="mt-auto pt-6 text-[11px] text-slate-500 font-sans text-center font-semibold tracking-wider">
                Powered by Gemini • Hackfest 2.0
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}