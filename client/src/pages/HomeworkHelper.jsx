import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMenu,
  FiChevronLeft,
  FiChevronRight,
  FiImage,
  FiSend,
  FiPlus,
  FiMessageSquare,
  FiTrash2,
  FiSmile,
  FiCpu,
  FiStar,
  FiZap,
  FiBookOpen,
  FiActivity,
  FiCopy,
  FiCheck,
  FiPlay,
  FiVolume2
} from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import api from '../lib/api';

export default function HomeworkHelper() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [previewSrc, setPreviewSrc] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // TTS State
  const [readingIdx, setReadingIdx] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function fetchChats() {
    try {
      const { data } = await api.get('/api/chat');
      setChats(data);
    } catch (err) {
      console.error('Failed to fetch chats', err);
    }
  }

  async function loadChat(id) {
    try {
      setLoading(true);
      const { data } = await api.get(`/api/chat/${id}`);
      setCurrentChatId(data._id);
      setMessages(data.messages);
      if (window.innerWidth < 768) setSidebarOpen(false);
    } catch (err) {
      console.error('Failed to load chat', err);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setCurrentChatId(null);
    setMessages([]);
    setInput('');
    setImageBase64('');
    setPreviewSrc('');
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  async function sendMessage() {
    if ((!input.trim() && !imageBase64) || loading) return;

    const userMsg = {
      role: 'user',
      content: input,
      image: imageBase64
    };

    // Optimistic Update
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    const currentImage = imageBase64;

    setInput('');
    setImageBase64('');
    setPreviewSrc('');
    setLoading(true);

    try {
      let chatId = currentChatId;

      if (!chatId) {
        // Create new chat first if needed
        const { data: newChat } = await api.post('/api/chat', {
          topic: currentInput.substring(0, 30),
          environment: 'classroom', // Default environment, could be dynamic
          type: 'tutor'
        });
        chatId = newChat._id;
        setCurrentChatId(chatId);
      }

      // Add placeholder for AI response
      setMessages(prev => [...prev, { role: 'model', content: '' }]);

      // STREAMING REQUEST using native fetch for ReadableStream support
      const token = localStorage.getItem('kg_token');
      const response = await fetch(`${api.defaults.baseURL}/api/chat/${chatId}/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: currentInput,
          imageBase64: currentImage
        })
      });

      if (!response.ok) throw new Error(response.statusText);
      if (!response.body) throw new Error('ReadableStream not supported');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonStr = line.slice(6);
              if (!jsonStr.trim()) continue;
              const data = JSON.parse(jsonStr);

              if (data.content) {
                aiContent += data.content;
                // Real-time update
                setMessages(prev => {
                  const newMsgs = [...prev];
                  const lastMsg = newMsgs[newMsgs.length - 1];
                  if (lastMsg.role === 'model') {
                    lastMsg.content = aiContent;
                  }
                  return newMsgs;
                });
              }
              if (data.done) {
                fetchChats(); // Refresh sidebar list
              }
            } catch (e) {
              console.warn('SSE Parse Error:', e);
            }
          }
        }
      }

    } catch (err) {
      console.error('Failed to send message', err);
      // Remove the optimistic empty message if failed
      setMessages(prev => prev.filter(m => m.content !== ''));
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const full = (reader.result || '').toString();
      const b64 = full.split(',')[1] || '';
      setImageBase64(b64);
      setPreviewSrc(full);
    };
    reader.readAsDataURL(f);
  }

  async function deleteChat(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this chat?')) return;
    try {
      await api.delete(`/api/chat/${id}`);
      setChats(chats.filter(c => c._id !== id));
      if (currentChatId === id) {
        startNewChat();
      }
    } catch (err) {
      console.error('Failed to delete chat', err);
    }
  }

  function stopReading() {
    const synth = synthRef.current;
    if (synth) synth.cancel();
    setReadingIdx(null);
    setIsPaused(false);
  }

  function speakMessage(text, idx) {
    if (readingIdx === idx) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    stopReading();
    const synth = synthRef.current;
    if (!synth) return;

    // Clean markdown
    const cleanText = text.replace(/\[|\]/g, '').replace(/\*\*|\*/g, '').replace(/#/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    // Premium Voice Selection
    const voices = synth.getVoices();
    const premiumVoice = voices.find(v =>
      (v.name.includes('Google') || v.name.includes('Premium') || v.name.includes('Enhanced'))
    ) || voices.find(v => v.lang.startsWith('en'));

    if (premiumVoice) utterance.voice = premiumVoice;

    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setReadingIdx(idx);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setReadingIdx(null);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setReadingIdx(null);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    synth.speak(utterance);
  }

  useEffect(() => {
    return () => { if (synthRef.current) synthRef.current.cancel(); };
  }, []);

  return (
    <div className="min-h-screen flex overflow-hidden h-screen font-sans relative text-gray-100 bg-[#0f1115]">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/home3.png"
          alt="Background"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1115]/90 via-[#0f1115]/80 to-[#0f1115]/95 backdrop-blur-[2px]"></div>
      </div>

      {/* Sidebar */}
      <aside className={`z-40 bg-[#1a1d24]/80 backdrop-blur-2xl border-r border-white/5 transition-all duration-300 flex flex-col ${sidebarOpen ? 'w-80' : 'w-0'} overflow-hidden shadow-2xl absolute md:relative h-full`}>
        <div className="p-6 flex items-center gap-3 shrink-0 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white shrink-0">
            <FiCpu size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 truncate">
              VidAI Tutor
            </h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest truncate">Super Smart Buddy</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-2 custom-scrollbar py-4">
          <div className="px-3 mb-4">
            <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em]">Recent Conversations</h3>
          </div>

          <div className="space-y-1">
            {chats.map(chat => (
              <motion.div
                layout
                key={chat._id}
                onClick={() => loadChat(chat._id)}
                className={`group flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all border ${currentChatId === chat._id
                  ? 'bg-white/10 shadow-lg border-white/10'
                  : 'hover:bg-white/5 border-transparent hover:border-white/5'
                  }`}
              >
                <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${currentChatId === chat._id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-500'}`}>
                  <FiMessageSquare size={16} />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className={`font-bold text-sm truncate ${currentChatId === chat._id ? 'text-white' : 'text-gray-400'}`}>
                    {chat.title || 'New Conversation'}
                  </h4>
                  <p className="text-[10px] text-gray-500 truncate font-medium uppercase">{chat.preview || 'No preview available'}</p>
                </div>

                <button
                  onClick={(e) => deleteChat(e, chat._id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-all text-gray-500"
                >
                  <FiTrash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </aside>

      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full relative z-10">
        {/* Header - Unified Controls */}
        <header className="h-16 flex items-center px-4 md:px-6 justify-between bg-[#0f1115]/80 backdrop-blur-xl border-b border-white/5 shrink-0 z-20">
          <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
            {/* Sidebar Toggle & New Chat Group */}
            <div className="flex items-center bg-white/5 p-1 rounded-2xl border border-white/5">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2.5 hover:bg-white/10 rounded-xl text-gray-400 transition-all hover:text-white active:scale-95"
                title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              >
                <FiMenu size={20} />
              </button>
              <div className="w-px h-6 bg-white/10 mx-1" />
              <button
                onClick={startNewChat}
                className="p-2.5 px-4 flex items-center gap-2 hover:bg-white/10 rounded-xl text-gray-300 transition-all hover:text-white active:scale-95 whitespace-nowrap"
                title="Start New Chat"
              >
                <FiPlus size={20} className="text-cyan-400 border-2 border-cyan-400 rounded-md p-0.5" />
                <span className="hidden sm:inline font-black text-xs uppercase tracking-widest">New Chat</span>
              </button>
            </div>

            <div className="h-8 w-px bg-white/5 mx-2 hidden lg:block" />

            <div className="min-w-0 flex flex-col">
              <h2 className="font-black text-sm md:text-base text-white truncate max-w-[150px] md:max-w-md tracking-tight">
                {currentChatId ? (chats.find(c => c._id === currentChatId)?.title || 'Chat Session') : 'Welcome to VidAI Tutor'}
              </h2>
              {currentChatId && (
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest">Online</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5">
              <FiStar className="text-yellow-400" size={12} />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">KrishGuru Pro</span>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-32 h-32 bg-gradient-to-br from-gray-800 to-gray-900 rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl shadow-black/50 rotate-3 hover:rotate-6 transition-transform cursor-pointer border border-white/10"
              >
                <img src="/home3.png" alt="Mascot" className="w-24 h-24 object-contain drop-shadow-lg" />
              </motion.div>
              <h3 className="text-4xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tight">
                Ready to Explore?
              </h3>
              <p className="max-w-md mx-auto text-lg text-gray-400 font-medium leading-relaxed">
                I'm your AI buddy! Ask me anything about school, homework, or just for fun facts! 🌟
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10 w-full max-w-2xl">
                {[
                  { icon: <FiStar className="text-yellow-400" />, text: 'Explain Photosynthesis 🌱' },
                  { icon: <FiZap className="text-cyan-400" />, text: 'Solve this equation ➗' },
                  { icon: <FiBookOpen className="text-purple-400" />, text: 'Summarize History 📜' },
                  { icon: <FiActivity className="text-pink-400" />, text: 'Science Quiz 🧪' }
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(item.text)}
                    className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-500/30 rounded-2xl text-left text-sm font-bold text-gray-300 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/10 flex items-center gap-3 group"
                  >
                    <span className="p-2 bg-white/5 rounded-lg group-hover:bg-cyan-500/20 transition-colors">{item.icon}</span>
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  key={idx}
                  className={`flex gap-4 md:gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg border border-white/10 ${msg.role === 'user'
                    ? 'bg-gradient-to-br from-cyan-600 to-blue-600 text-white'
                    : 'bg-[#1a1d24] text-cyan-400'
                    }`}>
                    {msg.role === 'user' ? <FiSmile size={24} /> : <FiCpu size={24} />}
                  </div>

                  <div className={`max-w-[85%] md:max-w-[75%] space-y-2`}>
                    <div className={`p-5 md:p-6 rounded-3xl shadow-xl transition-all hover:shadow-2xl ${msg.role === 'user'
                      ? 'bg-gradient-to-br from-cyan-600/90 to-blue-700/90 backdrop-blur-md text-white rounded-tr-sm border border-white/20'
                      : 'bg-[#1a1d24]/80 backdrop-blur-xl border border-white/10 text-gray-100 rounded-tl-sm'
                      }`}>
                      {msg.image && (
                        <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black/40">
                          <img
                            src={msg.image.startsWith('data:') ? msg.image : `data:image/jpeg;base64,${msg.image}`}
                            alt="User upload"
                            className="max-w-full h-auto object-contain max-h-[500px] mx-auto transition-transform hover:scale-[1.02] duration-500"
                          />
                        </div>
                      )}

                      <div className="markdown-container">
                        {msg.role === 'user' ? (
                          <p className="whitespace-pre-wrap text-lg leading-relaxed font-medium">{msg.content}</p>
                        ) : (
                          msg.content ? (
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{
                                code({ node, inline, className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || '');
                                  return !inline && match ? (
                                    <div className="relative group my-4 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                                      <div className="flex items-center justify-between px-4 py-2 bg-[#0d0f12] border-b border-white/5">
                                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{match[1]}</span>
                                        <button
                                          onClick={() => navigator.clipboard.writeText(String(children).replace(/\n$/, ''))}
                                          className="text-gray-500 hover:text-cyan-400 transition-colors"
                                        >
                                          <FiCopy size={14} />
                                        </button>
                                      </div>
                                      <SyntaxHighlighter
                                        style={atomDark}
                                        language={match[1]}
                                        PreTag="div"
                                        customStyle={{ margin: 0, background: '#1a1d24', padding: '1.5rem' }}
                                        {...props}
                                      >
                                        {String(children).replace(/\n$/, '')}
                                      </SyntaxHighlighter>
                                    </div>
                                  ) : (
                                    <code className="bg-white/10 px-1.5 py-0.5 rounded text-cyan-400 font-mono text-sm" {...props}>
                                      {children}
                                    </code>
                                  );
                                },
                                h2: ({ children }) => <h2 className="text-2xl font-black mt-8 mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-400 tracking-tight">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-xl font-extrabold mt-6 mb-3 text-white tracking-tight border-l-4 border-cyan-500 pl-4">{children}</h3>,
                                p: ({ children }) => <p className="mb-4 text-lg leading-relaxed font-medium text-gray-200">{children}</p>,
                                ul: ({ children }) => <ul className="mb-6 space-y-3 pl-6 list-none">{children}</ul>,
                                li: ({ children }) => (
                                  <li className="relative pl-7 flex items-start gap-2">
                                    <span className="absolute left-0 top-[0.6rem] w-2 h-2 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 shadow-sm" />
                                    <span className="text-gray-300 leading-relaxed">{children}</span>
                                  </li>
                                ),
                                strong: ({ children }) => <strong className="font-extrabold text-cyan-400">{children}</strong>,
                                blockquote: ({ children }) => (
                                  <blockquote className="border-l-4 border-indigo-500 bg-indigo-500/5 p-6 my-6 rounded-r-2xl italic shadow-inner">
                                    {children}
                                  </blockquote>
                                ),
                                table: ({ children }) => (
                                  <div className="overflow-x-auto my-8 rounded-2xl border border-white/10 shadow-2xl">
                                    <table className="w-full text-left border-collapse">{children}</table>
                                  </div>
                                ),
                                th: ({ children }) => <th className="bg-white/5 p-4 border-b border-white/10 font-black text-cyan-400">{children}</th>,
                                td: ({ children }) => <td className="p-4 border-b border-white/5 text-gray-300">{children}</td>,
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          ) : (
                            <div className="flex items-center gap-3 py-2">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                              <span className="text-xs font-bold text-cyan-500/50 uppercase tracking-widest ml-2 animate-pulse">Thinking...</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                    <div className={`text-xs font-black tracking-widest uppercase px-3 flex items-center justify-between gap-2 ${msg.role === 'user' ? 'flex-row-reverse text-cyan-400/60' : 'text-gray-500'}`}>
                      <div className="flex items-center gap-2">
                        {msg.role === 'user' ? (
                          <>YOU <FiSmile className="mb-0.5" /></>
                        ) : (
                          <><FiCpu className="mb-0.5" /> VIDAI TUTOR</>
                        )}
                      </div>

                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => speakMessage(msg.content, idx)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${readingIdx === idx
                              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400'
                              : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-400'
                              }`}
                          >
                            {readingIdx === idx ? (
                              isPaused ? <FiPlay size={10} /> : <div className="w-2 h-2 bg-cyan-400 rounded-sm animate-pulse" />
                            ) : <FiVolume2 size={12} />}
                            <span className="text-[10px] font-bold">{readingIdx === idx ? (isPaused ? 'RESUME' : 'READING') : 'READ ALOUD'}</span>
                          </button>

                          {readingIdx === idx && (
                            <button
                              onClick={stopReading}
                              className="p-1 px-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                            >
                              <span className="text-[10px] font-bold uppercase">Stop</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-[#0f1115]/80 backdrop-blur-xl border-t border-white/5 shrink-0 z-20">
          <div className="max-w-4xl mx-auto relative">
            <AnimatePresence>
              {previewSrc && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute bottom-full left-0 mb-4 p-2 bg-[#1a1d24] rounded-2xl border border-white/10 shadow-2xl"
                >
                  <div className="relative group">
                    <img src={previewSrc} alt="preview" className="h-40 rounded-xl object-cover" />
                    <button
                      onClick={() => { setPreviewSrc(''); setImageBase64(''); }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow-lg transition-transform hover:scale-110"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-end gap-3 bg-[#1a1d24] border border-white/10 rounded-[2rem] p-2 pl-4 focus-within:ring-2 focus-within:ring-cyan-500/30 focus-within:border-cyan-500/30 transition-all shadow-xl shadow-black/20">
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                onChange={onFile}
                className="hidden"
              />
              <button
                onClick={() => document.getElementById('image-upload').click()}
                className="p-3 text-gray-400 hover:text-cyan-400 hover:bg-white/5 rounded-2xl transition-all"
                title="Upload Image"
              >
                <FiImage size={24} />
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Type your question here..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-gray-200 placeholder-gray-500 resize-none py-3.5 text-lg max-h-32 custom-scrollbar font-medium"
                rows={1}
                style={{ minHeight: '52px' }}
              />

              <button
                onClick={sendMessage}
                disabled={(!input.trim() && !imageBase64) || loading}
                className="p-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-105 active:scale-95"
              >
                <FiSend size={22} />
              </button>
            </div>
            <p className="text-center text-xs text-gray-500 mt-3 font-semibold tracking-wide">
              VidAI can make mistakes. Always double-check important info! 🚀
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
