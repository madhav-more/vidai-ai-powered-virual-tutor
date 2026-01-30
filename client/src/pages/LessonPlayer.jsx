import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiBook, FiCpu, FiPlay, FiPause, FiRefreshCw, FiVolume2, FiInfo, FiSquare as FiStop } from 'react-icons/fi';
import api from '../lib/api';

export default function LessonPlayer() {
  const [subject, setSubject] = useState('Science');
  const [classLevel, setClassLevel] = useState(6);
  const [chapter, setChapter] = useState('Food: Where Does It Come From?');
  const [lesson, setLesson] = useState(null);
  const [explain, setExplain] = useState('');
  const [visuals, setVisuals] = useState([]);
  const [loading, setLoading] = useState(false);

  // TTS State
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(0);
  const [currentWordIdx, setCurrentWordIdx] = useState(-1);
  const [ttsUrl, setTtsUrl] = useState('');
  const synthRef = useRef(window.speechSynthesis);
  const utteranceRef = useRef(null);

  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v.filter(v => v.lang.startsWith('en')));
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  async function fetchLesson() {
    setLoading(true);
    try {
      const { data } = await api.get(`/api/lessons/${subject}/${classLevel}/${encodeURIComponent(chapter)}`);
      setLesson(data);
    } catch (e) {
      setLesson(null);
    } finally {
      setLoading(false);
    }
  }

  async function generateAI() {
    if (loading) return;
    setLoading(true);
    try {
      const { data } = await api.post('/api/lessons/explain', { text: lesson?.content?.text || chapter, grade: classLevel, subject });
      setExplain(data.explanation);
      setVisuals(data.visuals || []);
    } finally {
      setLoading(false);
    }
  }

  async function startReading() {
    if (!explain) return;
    stopReading();

    const synth = synthRef.current;
    if (!synth || !window.SpeechSynthesisUtterance) {
      alert('Your browser does not support Text-to-Speech.');
      return;
    }

    const cleanText = explain
      .replace(/\[|\]/g, '')
      .replace(/\*\*|\*/g, '')
      .replace(/#/g, '')
      .replace(/💡|📝|🚀|🌟/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voicesList = window.speechSynthesis.getVoices();

    if (voices[selectedVoice]) {
      utterance.voice = voices[selectedVoice];
    } else {
      const premiumVoice = voicesList.find(v =>
        (v.name.includes('Google') || v.name.includes('Premium') || v.name.includes('Enhanced')) &&
        v.lang.startsWith('en')
      );
      if (premiumVoice) utterance.voice = premiumVoice;
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsReading(true);
      setIsPaused(false);
      setCurrentWordIdx(0);
    };

    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIdx = event.charIndex;
        const words = cleanText.substring(0, charIdx).split(/\s+/).length;
        setCurrentWordIdx(words);
      }
    };

    utterance.onend = () => {
      setIsReading(false);
      setIsPaused(false);
      setCurrentWordIdx(-1);
    };

    utterance.onerror = () => {
      setIsReading(false);
      setIsPaused(false);
      setCurrentWordIdx(-1);
    };

    utteranceRef.current = utterance;
    synth.speak(utterance);
  }

  function pauseReading() {
    const synth = synthRef.current;
    if (synth.speaking && !synth.paused) {
      synth.pause();
      setIsPaused(true);
    }
  }

  function resumeReading() {
    const synth = synthRef.current;
    if (synth.paused) {
      synth.resume();
      setIsPaused(false);
    } else if (!isReading) {
      startReading();
    }
  }

  function stopReading() {
    const synth = synthRef.current;
    if (synth) synth.cancel();
    setIsReading(false);
    setIsPaused(false);
    setCurrentWordIdx(-1);
    setTtsUrl(''); // Stop ElevenLabs playback if any
  }

  async function speak() {
    if (!explain || loading) return;

    // Try ElevenLabs (High Quality)
    setLoading(true);
    try {
      const { data } = await api.post('/api/ai/tts', { text: explain });
      const fullUrl = data.url.startsWith('http') ? data.url : `${api.defaults.baseURL}${data.url}`;
      setTtsUrl(fullUrl);
      setLoading(false);
      return;
    } catch (err) {
      console.warn('ElevenLabs TTS failed, falling back to Browser Speech:', err);
    }

    setLoading(false);
    startReading();
  }

  useEffect(() => {
    return () => stopReading();
  }, []);

  useEffect(() => { fetchLesson(); }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-8 min-h-screen bg-[#0f1115]">
      {/* Header Banner */}
      <div className="rounded-[2rem] overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-8 shadow-2xl relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xl">
              <FiBook size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">AI Interactive Lesson</h1>
              <p className="text-indigo-100 font-medium">Explore concepts with VidAI's super-smart explanations! 🚀</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Sidebar - Controls */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="glass p-8 rounded-[2rem] space-y-6 border-white/10 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4">
              <FiInfo className="text-white/20" size={20} />
            </div>

            <h3 className="text-xl font-black text-white flex items-center gap-3">
              <span className="w-2 h-8 bg-indigo-500 rounded-full" />
              Lesson Settings
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/50 pl-1">Subject</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none" value={subject} onChange={(e) => setSubject(e.target.value)}>
                  {['Science', 'Mathematics', 'Social Studies', 'English', 'EVS'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/50 pl-1">Class Level</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none" value={classLevel} onChange={(e) => setClassLevel(Number(e.target.value))}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/50 pl-1">Chapter / Topic</label>
                <input className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none" value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="Type a chapter name..." />
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black text-white/50 uppercase tracking-[0.2em]">Voice Controls</span>
                <div className="flex gap-1">
                  <span className={`w-2 h-2 rounded-full ${isReading ? 'bg-green-500 animate-pulse' : 'bg-white/10'}`} />
                  <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-white/10'}`} />
                </div>
              </div>

              {voices.length > 0 && (
                <div className="px-1 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-1">Select Voice</label>
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[11px] text-white/80 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                  >
                    {voices.map((v, i) => (
                      <option key={i} value={i} className="bg-[#1a1d24]">{v.name} ({v.lang})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {!isReading || isPaused ? (
                  <button
                    onClick={resumeReading}
                    className="col-span-2 flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                  >
                    <div className="relative">
                      <FiPlay size={18} />
                      {voices.length > 0 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping" />}
                    </div>
                    {isPaused ? 'Resume' : 'Listen'}
                  </button>
                ) : (
                  <button
                    onClick={pauseReading}
                    className="col-span-2 flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-amber-500/80 hover:bg-amber-600 text-white font-black uppercase tracking-widest transition-all shadow-lg shadow-amber-500/20 active:scale-95"
                  >
                    <FiPause size={18} />
                    Pause
                  </button>
                )}

                <button
                  onClick={stopReading}
                  disabled={!isReading && !isPaused}
                  className="flex items-center justify-center px-4 py-4 rounded-2xl bg-red-500/20 hover:bg-red-500/30 text-red-400 font-black uppercase tracking-widest transition-all border border-red-500/20 active:scale-95 disabled:opacity-30"
                >
                  <FiStop size={18} />
                </button>
              </div>

              <button
                onClick={generateAI}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
              >
                <FiCpu size={18} />
                Ask AI to Explain
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content - Lesson & Explanation */}
        <section className="lg:col-span-8 space-y-8">
          {/* Main Topic Section */}
          <div className="glass p-8 md:p-10 rounded-[2rem] border-white/10 shadow-xl overflow-hidden relative min-h-[12rem]">
            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500" />
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight mb-6">
              {lesson?.content?.title || chapter}
            </h2>
            <p className="text-xl text-gray-300 leading-relaxed font-medium">
              {lesson?.content?.text || 'No textbook content found for this topic. Click "Ask AI to Explain" to get a custom learning experience!'}
            </p>
          </div>

          {/* AI Explanation Section */}
          {explain && (
            <div className="glass p-8 md:p-10 rounded-[2rem] border-white/10 shadow-2xl relative">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg text-white">
                  <FiCpu size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">VidAI Tutor Explanation</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Live Response</span>
                  </div>
                </div>
              </div>

              <div className="markdown-container prose-invert">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ children }) => <h2 className="text-3xl font-black mt-10 mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-400 tracking-tight">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-2xl font-extrabold mt-8 mb-4 text-white tracking-tight border-l-4 border-indigo-500 pl-5">{children}</h3>,
                    p: ({ children }) => <p className="mb-6 text-xl leading-relaxed text-gray-200 font-medium">{children}</p>,
                    ul: ({ children }) => <ul className="mb-8 space-y-4 pl-2 list-none">{children}</ul>,
                    li: ({ children }) => (
                      <li className="relative pl-8 flex items-start">
                        <span className="absolute left-0 top-2.5 w-3 h-3 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 shadow-md shadow-cyan-500/30" />
                        <span className="text-gray-200 text-lg leading-relaxed">{children}</span>
                      </li>
                    ),
                    strong: ({ children }) => <strong className="font-extrabold text-indigo-300 px-1 bg-white/5 rounded-md">{children}</strong>,
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-8 border-indigo-500 bg-white/5 p-8 my-8 rounded-r-3xl italic shadow-inner">
                        <span className="text-4xl text-white/10 absolute -mt-4 -ml-4">"</span>
                        <div className="relative z-10">{children}</div>
                      </blockquote>
                    )
                  }}
                >
                  {explain}
                </ReactMarkdown>
              </div>

              {/* Playback Progress Indicator */}
              <AnimatePresence>
                {(isReading || isPaused) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="mt-8 flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 shadow-inner"
                  >
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex gap-1 px-2">
                        {[1, 2, 3].map(i => (
                          <motion.div
                            key={i}
                            animate={{ height: isReading ? [8, 16, 8] : 8 }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            className={`w-1 rounded-full ${isReading ? 'bg-cyan-400' : 'bg-white/20'}`}
                          />
                        ))}
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${isReading ? 'text-cyan-400' : 'text-white/40'}`}>
                        {isReading ? 'Reading aloud...' : 'Paused'}
                      </span>
                    </div>
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                        animate={{
                          width: `${Math.min(100, (currentWordIdx / explain.split(/\s+/).length) * 100)}%`
                        }}
                        transition={{ type: 'spring', stiffness: 50 }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={isPaused ? resumeReading : pauseReading} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 transition-colors">
                        {isPaused ? <FiPlay size={14} className="text-emerald-400" /> : <FiPause size={14} />}
                      </button>
                      <button onClick={stopReading} className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors">
                        <FiStop size={14} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {ttsUrl && (
                <div className="mt-10 p-6 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 flex flex-col items-center gap-4">
                  <div className="flex items-center gap-2 text-indigo-300 font-black text-sm uppercase tracking-widest">
                    <FiVolume2 size={20} />
                    High-Quality Audio Ready
                  </div>
                  <audio className="w-full custom-audio" controls src={ttsUrl} autoPlay />
                </div>
              )}
            </div>
          )}

          {/* Visuals Section */}
          {visuals?.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3 px-2">
                <span className="w-2 h-8 bg-pink-500 rounded-full" />
                Visual Learning Materials
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visuals.map((v, i) => (
                  <div key={i} className="group overflow-hidden rounded-[2rem] border border-white/10 shadow-xl transition-all hover:scale-[1.03] hover:shadow-2xl hover:border-pink-500/30">
                    <img src={v} alt="visual" className="w-full h-64 object-cover transform transition-transform duration-700 group-hover:scale-110" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
