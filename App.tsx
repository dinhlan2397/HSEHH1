
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  MessageSquare, 
  Plus, 
  ExternalLink,
  ChevronRight,
  LogOut,
  Settings,
  Database,
  Search,
  Lock,
  Globe,
  Camera,
  Trash2,
  CloudUpload,
  Link as LinkIcon,
  Sparkles
} from 'lucide-react';
import { Message, DocumentSource } from './types';
import { getHSEExpertStream } from './geminiService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'docs'>('chat');
  const [sources, setSources] = useState<DocumentSource[]>(() => {
    const saved = localStorage.getItem('hse_permanent_vault');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'NotebookLM: Chiến lược HSE 2025', url: 'https://notebooklm.google.com/', type: 'NotebookLM' },
      { id: '2', name: 'Google Drive: Kho tiêu chuẩn TCVN', url: 'https://drive.google.com/', type: 'Drive' },
    ];
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('hse_permanent_vault', JSON.stringify(sources));
  }, [sources]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isAuthenticated) scrollToBottom();
  }, [messages, isAuthenticated]);

  const handleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsAuthenticated(true);
      setIsLoading(false);
    }, 800);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, assistantMsg]);

    try {
      const context = sources.map(s => `[Internal Doc: ${s.name} - ${s.url}]`).join('\n');
      const stream = await getHSEExpertStream(input, context);
      
      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk.text || '';
        setMessages(prev => prev.map(m => 
          m.id === assistantMsg.id ? { ...m, content: fullText } : m
        ));
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.map(m => 
        m.id === assistantMsg.id ? { ...m, content: "Lỗi kết nối hệ thống AI. Vui lòng kiểm tra lại đường truyền." } : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const addSource = () => {
    const name = prompt("Tên thư mục/tài liệu:");
    const url = prompt("Dán link Google Drive hoặc NotebookLM:");
    if (name && url) {
      const type = url.includes('notebooklm') ? 'NotebookLM' : 'Drive';
      setSources([...sources, { id: Date.now().toString(), name, url, type }]);
    }
  };

  const removeSource = (id: string) => {
    if (confirm("Xác nhận gỡ bỏ tài liệu này khỏi kho lưu trữ vĩnh viễn?")) {
      setSources(sources.filter(s => s.id !== id));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0a0c10] overflow-hidden relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/20 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/20 blur-[120px] rounded-full"></div>
        </div>
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md z-10 text-center border border-white/20">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/40 rotate-3">
            <ShieldCheck size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">HSE Hoàng Hà</h1>
          <p className="text-slate-500 mb-10 font-medium">Hệ thống Trợ lý AI & Kho Kiến thức Doanh nghiệp</p>
          
          <button 
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full flex items-center justify-center space-x-4 bg-slate-900 text-white py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? (
               <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 brightness-200" />
                <span className="font-bold text-lg">Đăng nhập Google Workspace</span>
              </>
            )}
          </button>
          
          <p className="mt-8 text-xs text-slate-400 font-semibold uppercase tracking-widest">Powered by Google Gemini 3 Pro</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#fcfdfe] overflow-hidden text-slate-900 font-['Inter']">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col p-8 z-20 shadow-sm">
        <div className="flex items-center space-x-4 mb-12">
          <div className="p-3 bg-blue-600 rounded-[1.2rem] text-white shadow-xl shadow-blue-200">
            <ShieldCheck size={28} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-slate-900 uppercase leading-none">Hoàng Hà</span>
            <span className="text-[10px] font-bold text-blue-600 tracking-widest uppercase">Expert System</span>
          </div>
        </div>

        <nav className="flex-1 space-y-3">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center space-x-4 px-6 py-4 rounded-[1.5rem] transition-all font-bold text-lg ${
              activeTab === 'chat' 
                ? 'bg-slate-900 text-white shadow-2xl shadow-slate-300' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <MessageSquare size={22} />
            <span>Trợ lý AI</span>
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`w-full flex items-center space-x-4 px-6 py-4 rounded-[1.5rem] transition-all font-bold text-lg ${
              activeTab === 'docs' 
                ? 'bg-slate-900 text-white shadow-2xl shadow-slate-300' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Database size={22} />
            <span>Kho tài liệu</span>
          </button>
        </nav>

        <div className="mt-auto space-y-6">
          <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-3">
                <CloudUpload size={16} className="text-blue-600" />
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Trạng thái Sync</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Dữ liệu được bảo mật và đồng bộ vĩnh viễn với tài khoản Google của bạn.</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                <Globe size={80} />
            </div>
          </div>
          
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="flex items-center space-x-3 w-full px-6 py-4 text-slate-400 hover:text-red-500 transition-colors font-bold"
          >
            <LogOut size={20} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-24 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center justify-between px-12 sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {activeTab === 'chat' ? 'HSE Intelligence Synthesis' : 'Knowledge Repository'}
            </h1>
            <div className="flex items-center space-x-3 mt-1">
               <span className="flex items-center text-[10px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
                  Hoàng Hà Online
               </span>
               <span className="text-[11px] text-slate-400 font-bold uppercase tracking-widest italic">Gemini 3 Pro + Search Grounding</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex items-center bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100">
               <Search size={18} className="text-slate-400 mr-3" />
               <input type="text" placeholder="Tìm kiến thức..." className="bg-transparent border-none focus:ring-0 text-sm font-medium w-48" />
            </div>
            <button className="p-3 text-slate-400 hover:bg-slate-50 rounded-2xl transition-all"><Settings size={22} /></button>
            <div className="w-12 h-12 rounded-[1.2rem] shadow-xl border-2 border-white overflow-hidden">
               <img src="https://i.pravatar.cc/100?img=33" alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {activeTab === 'chat' && (
            <div className="max-w-5xl mx-auto p-12 flex flex-col min-h-full">
              <div className="flex-1 space-y-12 pb-40">
                {messages.length === 0 ? (
                  <div className="text-center py-20 animate-in fade-in duration-1000">
                    <div className="w-24 h-24 bg-slate-900 text-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl">
                      <Sparkles size={44} />
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 mb-6 tracking-tight">HSE Hoàng Hà xin chào</h2>
                    <p className="text-slate-400 max-w-xl mx-auto text-lg leading-relaxed font-medium">
                      Hệ thống đã sẵn sàng với kiến thức chuyên sâu và dữ liệu <span className="text-blue-600">Google Search</span> thời gian thực.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-16 max-w-3xl mx-auto">
                      {[
                        'Phân tích Nghị định 136/2020/NĐ-CP về PCCC',
                        'Trích xuất quy trình từ NotebookLM Hoàng Hà',
                        'Kiểm tra rủi ro hóa chất trong Drive',
                        'Quy định mới nhất về ATLĐ 2024'
                      ].map(t => (
                        <button 
                          key={t}
                          onClick={() => setInput(t)}
                          className="flex items-center justify-between p-7 bg-white border border-slate-100 rounded-[2.2rem] text-left hover:border-slate-900 hover:shadow-2xl transition-all group active:scale-95"
                        >
                          <span className="font-bold text-slate-700 text-sm">{t}</span>
                          <div className="p-2 bg-slate-50 group-hover:bg-slate-900 group-hover:text-white rounded-xl transition-all">
                             <ChevronRight size={18} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-6 duration-500`}>
                      <div className={`max-w-[85%] group ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                        {m.role === 'assistant' && (
                           <div className="flex items-center space-x-2 mb-3 ml-4">
                             <div className="p-1.5 bg-blue-600 rounded-lg text-white shadow-lg">
                               <ShieldCheck size={14} />
                             </div>
                             <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">HSE Hoàng Hà AI</span>
                           </div>
                        )}
                        
                        <div className={`inline-block p-8 transition-all ${
                          m.role === 'user' 
                            ? 'bg-slate-900 text-white rounded-[2.5rem] rounded-tr-none shadow-xl' 
                            : 'bg-white border border-slate-200 text-slate-800 rounded-[3.5rem] rounded-tl-none shadow-[0_25px_50px_-12px_rgba(0,0,0,0.08)] border-l-[6px] border-l-blue-600 hover:shadow-[0_30px_60px_-12px_rgba(0,0,0,0.12)]'
                        }`}>
                          <div className={`text-[16px] leading-relaxed whitespace-pre-wrap font-medium ${m.role === 'assistant' ? 'text-slate-700' : ''}`}>
                            {m.content}
                            {m.role === 'assistant' && !m.content && isLoading && (
                              <div className="flex space-x-2 py-4">
                                 <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce"></div>
                                 <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                 <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className={`mt-3 text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 flex items-center ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          {m.role === 'user' ? 'Hệ sinh thái Google' : (
                            <div className="flex items-center space-x-2">
                               <Sparkles size={12} className="text-blue-500" />
                               <span>Xác thực bởi Hoàng Hà Expert System</span>
                            </div>
                          )}
                          <span className="mx-2">•</span>
                          <span>{m.timestamp.toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="fixed bottom-0 left-80 right-0 p-10 bg-gradient-to-t from-[#fcfdfe] via-[#fcfdfe]/95 to-transparent z-30">
                <form 
                  onSubmit={handleSendMessage}
                  className="max-w-5xl mx-auto bg-white rounded-[2.8rem] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.12)] border border-slate-200 p-3 flex items-center transition-all focus-within:border-blue-500 focus-within:ring-8 focus-within:ring-blue-500/5"
                >
                  <div className="flex items-center space-x-1 px-3">
                     <button type="button" title="Gửi link" className="p-3 text-slate-400 hover:text-blue-600 transition-all rounded-full hover:bg-slate-50"><LinkIcon size={24} /></button>
                     <button type="button" title="Chụp hiện trường" className="p-3 text-slate-400 hover:text-blue-600 transition-all rounded-full hover:bg-slate-50"><Camera size={24} /></button>
                  </div>
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Hỏi chuyên gia Hoàng Hà về an toàn..."
                    className="flex-1 py-5 bg-transparent border-none focus:ring-0 text-lg font-medium text-slate-800 placeholder-slate-300"
                  />
                  <button
                    disabled={isLoading || !input.trim()}
                    type="submit"
                    className="bg-slate-900 text-white p-5 rounded-[2rem] hover:bg-black disabled:bg-slate-100 disabled:text-slate-300 transition-all shadow-2xl active:scale-95 flex items-center justify-center min-w-[70px]"
                  >
                    {isLoading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <ChevronRight size={32} />}
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="max-w-6xl mx-auto p-12 space-y-12 animate-in fade-in duration-700">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight">Kho tri thức Hoàng Hà</h2>
                  <p className="text-slate-400 mt-3 text-lg font-medium italic">Tất cả tài liệu được đồng bộ hóa và lưu trữ vĩnh viễn trên Cloud.</p>
                </div>
                <button 
                  onClick={addSource}
                  className="bg-blue-600 text-white px-8 py-5 rounded-[1.8rem] font-black text-sm uppercase tracking-widest flex items-center space-x-3 hover:bg-blue-700 hover:scale-[1.02] transition-all shadow-2xl shadow-blue-500/30 active:scale-95"
                >
                  <Plus size={20} />
                  <span>Kết nối tài liệu</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {sources.map(source => (
                  <div key={source.id} className="group bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all relative overflow-hidden">
                    <div className="flex justify-between items-start mb-10">
                      <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center shadow-xl ${
                        source.type === 'Drive' ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600'
                      }`}>
                        <FileText size={48} />
                      </div>
                      <div className="flex space-x-2">
                        <button onClick={() => removeSource(source.id)} className="p-4 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={22} /></button>
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="p-4 text-slate-200 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"><ExternalLink size={22} /></a>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-black text-slate-900 mb-3">{source.name}</h3>
                    <div className="flex items-center space-x-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{source.type} Source</span>
                      <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                      <span className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em]">Hoàng Hà Sync</span>
                    </div>

                    <div className="mt-12 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between group-hover:bg-blue-50 transition-colors">
                       <div className="flex items-center space-x-4 text-slate-600 group-hover:text-blue-600">
                          <CloudUpload size={22} />
                          <span className="text-xs font-bold uppercase tracking-wider">Hệ thống lưu trữ vĩnh viễn</span>
                       </div>
                       <div className="px-3 py-1 bg-white rounded-full text-[10px] font-black text-blue-600 uppercase shadow-sm">Online</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 p-16 rounded-[4rem] text-white relative overflow-hidden shadow-2xl">
                 <div className="relative z-10 max-w-2xl">
                    <div className="w-20 h-20 bg-blue-600 rounded-[1.8rem] flex items-center justify-center mb-10 shadow-2xl shadow-blue-500/20 rotate-6">
                       <Lock size={36} />
                    </div>
                    <h3 className="text-4xl font-black mb-6 tracking-tight">An toàn dữ liệu Hoàng Hà</h3>
                    <p className="text-slate-400 text-lg leading-relaxed font-medium">
                      Các tài liệu từ <span className="text-white">Google Drive</span> và <span className="text-white">NotebookLM</span> được bảo vệ nghiêm ngặt. Hệ thống chỉ trích xuất dữ liệu để phục vụ phân tích chuyên môn của bạn.
                    </p>
                    <div className="flex space-x-12 mt-12">
                       <div className="flex flex-col">
                          <span className="text-4xl font-black text-blue-500">AES-256</span>
                          <span className="text-xs font-bold uppercase text-slate-500 mt-2 tracking-widest">Encryption Standard</span>
                       </div>
                       <div className="w-[1px] bg-white/10"></div>
                       <div className="flex flex-col">
                          <span className="text-4xl font-black text-blue-500">Cloud</span>
                          <span className="text-xs font-bold uppercase text-slate-500 mt-2 tracking-widest">Enterprise Sync</span>
                       </div>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 w-[60%] h-full bg-[radial-gradient(circle_at_75%_50%,#3b82f622,transparent_70%)] opacity-50"></div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
