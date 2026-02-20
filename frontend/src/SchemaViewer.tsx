import { X, Database, Table2, Key, Hash, Calendar, Type, Download, Sparkles, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

// --- INTERFACES: Typescript definitions for our real data ---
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
}

export default function SchemaViewer({ isOpen, onClose }: SchemaViewerProps) {
  // --- STATE MANAGEMENT ---
  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [activeTable, setActiveTable] = useState<TableSchema | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // --- DATA FETCHING: Pull real CSV schemas from backend when modal opens ---
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch('http://localhost:8000/api/schema')
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setSchemas(data);
            setActiveTable(data[0]); // Default to first table
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  // --- ACTION: Trigger AI Documentation Generation ---
  const handleGenerateDocs = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('http://localhost:8000/api/generate-docs');
      const data = await res.json();

      // Create and trigger download for Markdown file
      const mdBlob = new Blob([data.markdown], { type: 'text/markdown' });
      const mdUrl = URL.createObjectURL(mdBlob);
      const mdLink = document.createElement('a');
      mdLink.href = mdUrl;
      mdLink.download = 'Sherlock_DB_Dictionary.md';
      mdLink.click();

      // Create and trigger download for JSON file
      const jsonBlob = new Blob([data.json], { type: 'application/json' });
      const jsonUrl = URL.createObjectURL(jsonBlob);
      const jsonLink = document.createElement('a');
      jsonLink.href = jsonUrl;
      jsonLink.download = 'Sherlock_DB_Metadata.json';
      jsonLink.click();

    } catch (e) {
      alert("Error generating documentation.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6">
      <div className="bg-[#0a0a0a] border border-slate-700 w-full max-w-5xl h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* --- HEADER BLOCK --- */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3 text-white">
            <div className="p-2 bg-cyan-950 rounded-lg border border-cyan-800">
              <Database className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-bold text-lg tracking-wide">Data Dictionary Visualizer</h2>
              <p className="text-xs font-mono text-cyan-500">Target: Local Kaggle CSVs</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Generate Docs Button */}
            <button 
              onClick={handleGenerateDocs}
              disabled={isGenerating || isLoading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
            >
              {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isGenerating ? 'Synthesizing...' : 'Generate AI Docs (MD/JSON)'}
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* --- BODY BLOCK --- */}
        <div className="flex flex-1 overflow-hidden">
          
          {isLoading ? (
            // Loading State
            <div className="flex flex-1 items-center justify-center flex-col gap-4">
              <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
              <p className="text-slate-400 font-mono text-sm">Extracting schemas from real CSVs...</p>
            </div>
          ) : (
            <>
              {/* Left Sidebar: Real Table List */}
              <div className="w-1/3 border-r border-slate-800 bg-[#050505] overflow-y-auto p-4 space-y-2">
                <div className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-4 font-bold">Extracted Schemas</div>
                {schemas.map((table) => (
                  <button
                    key={table.name}
                    onClick={() => setActiveTable(table)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                      activeTable?.name === table.name 
                        ? 'bg-cyan-950/40 border-cyan-700 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Table2 className={`w-4 h-4 ${activeTable?.name === table.name ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                      <span className={`text-sm font-mono truncate ${activeTable?.name === table.name ? 'text-white font-bold' : 'text-slate-300'}`}>
                        {table.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Right Panel: Column Details */}
              {activeTable && (
                <div className="w-2/3 bg-[#0a0a0a] overflow-y-auto p-6">
                  <div className="mb-6 pb-6 border-b border-slate-800">
                    <h3 className="text-2xl font-bold text-white font-mono mb-2 flex items-center gap-3">
                      {activeTable.name}
                    </h3>
                    <p className="text-slate-400 text-sm mb-4">{activeTable.description}</p>
                    <div className="flex gap-4">
                      <span className="bg-slate-900 border border-slate-700 text-slate-300 px-3 py-1 rounded text-xs font-mono">
                        Rows: <span className="text-white font-bold">{activeTable.rows}</span>
                      </span>
                      <span className="bg-slate-900 border border-slate-700 text-slate-300 px-3 py-1 rounded text-xs font-mono">
                        Format: <span className="text-white font-bold">DuckDB/CSV</span>
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">
                      <div className="col-span-5">Column Name</div>
                      <div className="col-span-3">Type</div>
                      <div className="col-span-4">Context</div>
                    </div>
                    
                    {activeTable.columns.map((col, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-4 items-center bg-slate-900/50 border border-slate-800 p-4 rounded-xl hover:bg-slate-900 transition-colors">
                        <div className="col-span-5 flex items-center gap-2 truncate">
                          {col.isKey ? <Key className="w-4 h-4 text-amber-500 flex-shrink-0" /> : <div className="w-4 h-4 flex-shrink-0" />}
                          <span className="text-sm font-mono text-white font-bold truncate">{col.name}</span>
                        </div>
                        <div className="col-span-3 flex items-center gap-1.5">
                          {col.type.includes('VARCHAR') && <Type className="w-3.5 h-3.5 text-cyan-500" />}
                          {(col.type.includes('INT') || col.type.includes('DOUBLE')) ? <Hash className="w-3.5 h-3.5 text-emerald-500" /> : null}
                          {col.type.includes('TIMESTAMP') || col.type.includes('DATE') ? <Calendar className="w-3.5 h-3.5 text-indigo-400" /> : null}
                          <span className="text-xs font-mono text-slate-400 truncate">{col.type}</span>
                        </div>
                        <div className="col-span-4 text-xs text-slate-400 font-light truncate">
                          {col.desc}
                        </div>
                      </div>
                    ))}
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