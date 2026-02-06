
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, TeamType, AgentLog } from './types';
import { GeminiService } from './geminiService';
import { TEAM_CONFIGS } from './constants';
import { ChatInterface } from './components/ChatInterface';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Record<TeamType, Message[]>>({
    [TeamType.GENERAL]: [],
    [TeamType.ENTERTAINMENT]: [],
    [TeamType.HEALTHCARE]: [],
    [TeamType.EDUCATION]: [],
    [TeamType.SECURITY]: [],
  });
  
  const [activeTeam, setActiveTeam] = useState<TeamType>(TeamType.GENERAL);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentLogs, setCurrentLogs] = useState<AgentLog[]>([]);
  const geminiRef = useRef<GeminiService | null>(null);

  useEffect(() => {
    geminiRef.current = new GeminiService();
    
    const initialMessages: Record<TeamType, Message[]> = {} as any;
    Object.values(TeamType).forEach((team) => {
      initialMessages[team] = [{
        id: `init-${team}`,
        role: 'assistant',
        content: TEAM_CONFIGS[team].welcome,
        team,
        timestamp: new Date()
      }];
    });
    setMessages(initialMessages);
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isProcessing || !geminiRef.current) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => ({
      ...prev,
      [activeTeam]: [...prev[activeTeam], userMsg]
    }));
    
    setIsProcessing(true);
    setCurrentLogs([{ agent: 'Supervisor', action: `Contextualizing request for ${activeTeam} node...`, status: 'pending' }]);

    try {
      let targetTeam = activeTeam;
      if (activeTeam === TeamType.GENERAL) {
        const { team, reasoning } = await geminiRef.current.classifyIntent(text);
        targetTeam = team;
        setCurrentLogs([{ agent: 'Supervisor', action: reasoning, status: 'complete' }]);
      }

      const { content, logs, sources } = await geminiRef.current.generateSpecialistResponse(text, targetTeam);
      
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content,
        team: targetTeam,
        timestamp: new Date(),
        logs,
        sources
      };

      setCurrentLogs(logs);
      setMessages(prev => ({
        ...prev,
        [activeTeam]: [...prev[activeTeam], assistantMsg]
      }));
    } catch (e) {
      console.error(e);
      setMessages(prev => ({
        ...prev,
        [activeTeam]: [...prev[activeTeam], {
          id: 'error-' + Date.now(),
          role: 'assistant',
          content: 'The specialist cluster is currently unresponsive. System integrity maintenance in progress.',
          timestamp: new Date()
        }]
      }));
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, activeTeam]);

  const team = TEAM_CONFIGS[activeTeam];

  return (
    <div className="flex h-screen w-full bg-white text-slate-900 overflow-hidden font-sans">
      
      {/* GLOBAL NAVIGATION BAR */}
      <nav className="w-24 flex flex-col items-center py-8 bg-slate-100 border-r border-slate-200 z-40 shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center mb-10 shadow-xl shadow-orange-600/30 ring-4 ring-orange-50">
          <i className="fa-solid fa-robot text-white text-lg"></i>
        </div>
        
        <div className="flex flex-col gap-8">
          {Object.values(TeamType).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTeam(t)}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 relative group ${
                activeTeam === t 
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' 
                : 'bg-white text-slate-500 hover:text-orange-600 hover:shadow-md border border-slate-200'
              }`}
            >
              <i className={`fa-solid ${TEAM_CONFIGS[t].icon} text-xl`}></i>
              <div className="absolute left-20 px-3 py-2 rounded-lg bg-slate-900 text-[11px] font-bold uppercase tracking-[0.1em] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all transform translate-x-2 group-hover:translate-x-0 shadow-2xl z-50">
                {TEAM_CONFIGS[t].label}
              </div>
              {activeTeam === t && (
                <div className="absolute -left-[4px] w-1.5 h-8 rounded-full bg-orange-600 shadow-[0_0_10px_rgba(234,88,12,0.5)]"></div>
              )}
            </button>
          ))}
        </div>

        <div className="mt-auto">
          <button className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-600 hover:shadow-md transition-all">
            <i className="fa-solid fa-sliders text-lg"></i>
          </button>
        </div>
      </nav>

      {/* LEFT DRAWER - INTERFACE TELEMETRY */}
      <aside className="w-80 border-r border-slate-200 flex flex-col z-30 relative bg-white shrink-0 overflow-hidden">
        <div className="p-10 border-b border-slate-100 bg-slate-50/30">
          <div className="flex flex-col gap-2">
            <h1 className={`text-2xl font-black tracking-tight heading ${team.color}`}>{team.label}</h1>
            <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-[0.15em] leading-tight">{team.tagline}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10">
          <section>
            <div className="flex items-center gap-2 px-2 mb-4">
              <i className="fa-solid fa-network-wired text-[10px] text-orange-600"></i>
              <span className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Expert Cluster Nodes</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {team.agents.map((agent, i) => (
                <div key={i} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 group transition-all hover:bg-white hover:border-orange-300 hover:shadow-sm">
                   <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${team.color.replace('text', 'bg')} shadow-[0_0_5px_currentColor]`}></div>
                      <span className="text-[12px] font-bold text-slate-700 tracking-tight truncate">{agent}</span>
                   </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 px-2 mb-4">
              <i className="fa-solid fa-terminal text-[10px] text-orange-600"></i>
              <span className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Active Logs</span>
            </div>
            <div className="space-y-4 px-2">
              {currentLogs.length === 0 ? (
                <div className="flex items-center gap-3 py-2 opacity-50">
                  <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Interface Standby</p>
                </div>
              ) : (
                currentLogs.map((log, i) => (
                  <div key={i} className="flex gap-4 items-start group animate-fade-in border-l-2 border-slate-100 pl-4 py-1">
                    <div className="pt-1">
                      <div className={`w-2 h-2 rounded-full ${log.status === 'complete' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-orange-500 animate-pulse'}`}></div>
                    </div>
                    <div>
                      <p className={`text-[11px] font-black uppercase tracking-wide leading-none ${log.status === 'complete' ? 'text-slate-600' : 'text-orange-600'}`}>{log.agent}</p>
                      <p className="text-[10px] text-slate-500 mt-1.5 font-semibold italic truncate max-w-[180px]">{log.action}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/80 backdrop-blur-md">
           <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">System Health</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase">Optimized Integrity</span>
              </div>
              <div className="flex gap-1.5 items-end h-4">
                <div className="w-1.5 h-3 bg-emerald-500 rounded-full"></div>
                <div className="w-1.5 h-2 bg-emerald-500 rounded-full"></div>
                <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
              </div>
           </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
        <header className="h-20 flex items-center justify-between px-10 border-b border-slate-200 bg-white z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${team.bg} border-2 ${team.border} shadow-sm`}>
               <i className={`fa-solid ${team.icon} ${team.color} text-lg`}></i>
            </div>
            <div className="flex flex-col">
              <span className="text-[14px] font-black text-slate-900 uppercase tracking-widest">{team.label} Interface</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-orange-500 animate-pulse' : 'bg-emerald-500 shadow-[0_0_5px_currentColor]'}`}></div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">{isProcessing ? 'Processing Input...' : 'Standby Mode'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5">
            {activeTeam === TeamType.HEALTHCARE && (
               <div className="bg-orange-600 text-white px-5 py-2 rounded-xl shadow-lg shadow-orange-600/20">
                  <span className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    Educational Protocol
                  </span>
               </div>
            )}
            <button 
              onClick={() => {
                if (geminiRef.current) geminiRef.current.clearHistory();
                setMessages(prev => ({
                  ...prev,
                  [activeTeam]: [{
                    id: `reset-${activeTeam}-${Date.now()}`,
                    role: 'assistant',
                    content: TEAM_CONFIGS[activeTeam].welcome,
                    team: activeTeam,
                    timestamp: new Date()
                  }]
                }));
              }}
              className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-orange-600 hover:bg-white hover:border-orange-200 transition-all flex items-center justify-center shadow-sm"
            >
               <i className="fa-solid fa-rotate text-sm"></i>
            </button>
          </div>
        </header>

        {/* This div must correctly contain the ChatInterface */}
        <div className="flex-1 overflow-hidden">
          <ChatInterface 
            messages={messages[activeTeam]} 
            isProcessing={isProcessing} 
            onSendMessage={handleSendMessage} 
            activeTeam={activeTeam}
          />
        </div>
      </main>

      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .heading { font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.02em; }
      `}</style>
    </div>
  );
};

export default App;
