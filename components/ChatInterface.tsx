
import React, { useState, useRef, useEffect } from 'react';
import { Message, TeamType } from '../types';
import { TEAM_CONFIGS } from '../constants';

interface ChatInterfaceProps {
  messages: Message[];
  isProcessing: boolean;
  onSendMessage: (text: string) => void;
  activeTeam: TeamType;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  isProcessing, 
  onSendMessage,
  activeTeam
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev + (prev.length ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, we'd upload this. For now, we'll simulate adding it to the message.
      setInput((prev) => `${prev} [Attached: ${file.name}] `);
    }
  };

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  const currentTheme = TEAM_CONFIGS[activeTeam];

  return (
    <div className="flex flex-col h-full w-full bg-slate-50">
      
      {/* Scrollable Message List */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 md:px-24 py-10 space-y-12"
      >
        <div className="max-w-4xl mx-auto flex flex-col gap-10">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const teamInfo = TEAM_CONFIGS[msg.team || TeamType.GENERAL];
            
            return (
              <div key={msg.id} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`flex flex-col ${isUser ? 'max-w-[80%] items-end' : 'w-full max-w-[90%] items-start'}`}>
                  
                  {!isUser && (
                    <div className="flex items-center gap-3 mb-3 ml-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${teamInfo.bg} border-2 ${teamInfo.border} shadow-sm`}>
                        <i className={`fa-solid ${teamInfo.icon} ${teamInfo.color} text-[10px]`}></i>
                      </div>
                      <span className={`text-[11px] font-black uppercase tracking-[0.2em] ${teamInfo.color}`}>
                        {teamInfo.label} Specialist
                      </span>
                    </div>
                  )}

                  <div className={`relative px-8 py-6 rounded-3xl border-2 transition-all duration-300 ${
                    isUser 
                    ? 'bg-orange-600 border-orange-700 text-white rounded-tr-none shadow-xl shadow-orange-600/20' 
                    : 'bg-white border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                  }`}>
                    <div className="prose prose-slate max-w-none text-[16px] leading-relaxed font-semibold">
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i} className={line.trim() === '' ? 'h-4' : 'mb-4 last:mb-0'}>{line}</p>
                      ))}
                    </div>

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <i className="fa-solid fa-link text-[10px] text-orange-600"></i>
                          <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Validated Sources</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {msg.sources.map((src, i) => (
                            <a 
                              key={i} 
                              href={src.uri} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="p-3 bg-slate-50 border-2 border-slate-100 rounded-xl hover:border-orange-500 hover:bg-white hover:shadow-md transition-all group flex items-center justify-between"
                            >
                              <span className="text-[12px] font-bold text-slate-700 truncate pr-4">{src.title}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square text-[10px] text-slate-400 group-hover:text-orange-600"></i>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-2 px-2 flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {!isUser && <i className="fa-solid fa-check-double text-orange-600 text-[8px]"></i>}
                  </div>
                </div>
              </div>
            );
          })}
          
          {isProcessing && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex gap-5 items-center px-8 py-5 bg-white border-2 border-slate-200 rounded-3xl shadow-sm">
                <div className="flex gap-2">
                  <div className="w-2.5 h-2.5 bg-orange-600 rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2.5 h-2.5 bg-orange-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Agent Synchronization...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Robust Input Area - Pinned to bottom */}
      <div className="px-10 pb-10 pt-6 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] z-10 shrink-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex items-center gap-5">
            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Submit inquiry to ${currentTheme.label} cluster...`}
                className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-8 py-5 text-[16px] text-slate-900 focus:outline-none focus:border-orange-500/50 focus:bg-white focus:shadow-2xl transition-all placeholder:text-slate-400 font-bold pr-32"
                disabled={isProcessing}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <button 
                  type="button" 
                  onClick={handleFileClick}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-orange-600 hover:bg-slate-100 transition-all"
                >
                  <i className="fa-solid fa-paperclip text-lg"></i>
                </button>
                <button 
                  type="button" 
                  onClick={toggleListening}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    isListening 
                    ? 'bg-red-50 text-red-600 shadow-inner' 
                    : 'text-slate-400 hover:text-orange-600 hover:bg-slate-100'
                  }`}
                >
                  <i className={`fa-solid ${isListening ? 'fa-stop' : 'fa-microphone'} text-lg ${isListening ? 'animate-pulse' : ''}`}></i>
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              className={`flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl transition-all duration-300 ${
                !input.trim() || isProcessing 
                ? 'bg-slate-200 text-slate-400' 
                : 'bg-orange-600 text-white shadow-xl shadow-orange-600/30 hover:bg-orange-700 hover:scale-105 active:scale-95'
              }`}
            >
              <i className="fa-solid fa-paper-plane text-xl"></i>
            </button>
          </form>
          <p className="text-[9px] text-center mt-4 text-slate-400 font-bold uppercase tracking-widest">
            {currentTheme.tagline} • Multi-Agent Orchestration Active
          </p>
        </div>
      </div>
    </div>
  );
};
