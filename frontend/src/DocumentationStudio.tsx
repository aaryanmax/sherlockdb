import { useState, useEffect, useRef } from 'react';
import { 
  X, Download, Edit3, Eye, MessageSquare, 
  Network, Code, CheckCircle2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';

interface DocumentationStudioProps {
  isOpen: boolean;
  onClose: () => void;
  initialMarkdown: string;
  jsonData: string;
}

// --- Dynamic Mermaid Renderer Component ---
const MermaidViewer = ({ chart }: { chart: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme: 'dark', fontFamily: 'monospace' });
    const renderChart = async () => {
      if (containerRef.current) {
        try {
          const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
          const { svg } = await mermaid.render(id, chart);
          containerRef.current.innerHTML = svg;
        } catch (error: any) {
          // If the AI writes bad syntax, render the error and the raw code so the user can fix it!
          containerRef.current.innerHTML = `
            <div class="text-rose-400 p-5 border border-rose-800 bg-rose-950/30 rounded-xl text-xs font-mono overflow-x-auto w-full text-left">
              <strong class="text-sm">⚠️ Diagram Syntax Error from AI</strong><br/><br/>
              ${error.message || 'Invalid Mermaid syntax generated.'}<br/><br/>
              <strong class="text-slate-400">Raw Generated Code (Fix this in the Markdown Editor):</strong><br/>
              <pre class="mt-2 p-3 bg-black rounded border border-rose-900/50 text-rose-300 leading-relaxed">${chart}</pre>
            </div>`;
        }
      }
    };
    renderChart();
  }, [chart]);

  return <div ref={containerRef} className="flex justify-center w-full overflow-x-auto my-6 p-6 bg-[#050505] border border-slate-800 rounded-xl shadow-inner" />;
};

export default function DocumentationStudio({ isOpen, onClose, initialMarkdown, jsonData }: DocumentationStudioProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setMarkdown(initialMarkdown);
  }, [initialMarkdown]);

  const handleDownload = () => {
    const mdBlob = new Blob([markdown], { type: 'text/markdown' });
    const mdUrl = URL.createObjectURL(mdBlob);
    const mdLink = document.createElement('a');
    mdLink.href = mdUrl;
    mdLink.download = 'Sherlock_DB_Architecture.md';
    mdLink.click();

    const jsonBlob = new Blob([jsonData], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = 'Sherlock_DB_Metadata.json';
    jsonLink.click();

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const insertAnnotation = () => {
    const note = `\n\n> 💡 **Steward Annotation (${new Date().toLocaleDateString()}):** \n> [Type your team note or compliance warning here...]\n\n`;
    setMarkdown(prev => prev + note);
    setActiveTab('edit'); // Switch to edit mode so they can type
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6">
      <div className="bg-[#0a0a0a] border border-slate-700 w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-indigo-950 rounded-lg border border-indigo-800 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
              <Network className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="font-bold text-xl tracking-wide">Data Architecture Studio</h2>
              <p className="text-sm font-mono text-indigo-400">Interactive Lineage & Dictionary</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-slate-900 p-1 rounded-lg border border-slate-700 mr-auto ml-10">
             <button onClick={() => setActiveTab('preview')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${activeTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
               <Eye className="w-4 h-4" /> Visual Preview
             </button>
             <button onClick={() => setActiveTab('edit')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${activeTab === 'edit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}>
               <Edit3 className="w-4 h-4" /> Markdown Editor
             </button>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={insertAnnotation} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 bg-amber-950/30 hover:bg-amber-900/50 border border-amber-900/50 px-4 py-2 rounded-lg text-sm font-bold transition-colors">
              <MessageSquare className="w-4 h-4" /> Add Annotation
            </button>
            <button onClick={handleDownload} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-md ${isSaved ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500'}`}>
              {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {isSaved ? 'Artifacts Exported!' : 'Export Artifacts'}
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex flex-1 overflow-hidden bg-[#050505]">
          {activeTab === 'preview' ? (
            <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-800 prose prose-invert prose-slate max-w-none">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  code({node, className, children, ...props}: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    // Intercept Mermaid blocks and render them visually
                    if (match && match[1] === 'mermaid') {
                      return <MermaidViewer chart={String(children).replace(/\n$/, '')} />;
                    }
                    // Standard syntax highlighting block
                    return match ? (
                      <div className="bg-slate-900 rounded-xl border border-slate-700 my-4 overflow-hidden">
                        <div className="flex items-center px-4 py-2 bg-slate-800 border-b border-slate-700 text-[11px] font-mono text-slate-400 uppercase font-bold"><Code className="w-3 h-3 mr-2" /> {match[1]}</div>
                        <pre className="p-4 overflow-x-auto"><code className="text-cyan-300 font-mono text-sm" {...props}>{children}</code></pre>
                      </div>
                    ) : (
                      <code className="bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded text-[13px] font-mono border border-slate-600" {...props}>{children}</code>
                    );
                  }
                }}
              >
                {markdown}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-4">
              <div className="flex items-center gap-2 mb-2 text-xs font-mono text-slate-500 uppercase font-bold tracking-widest pl-2">
                <Edit3 className="w-3.5 h-3.5" /> Raw Markdown Source
              </div>
              <textarea 
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                className="flex-1 w-full bg-slate-900/50 border border-slate-800 rounded-xl p-6 text-sm text-slate-300 font-mono leading-relaxed focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 resize-none scrollbar-thin scrollbar-thumb-slate-700"
                spellCheck={false}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}