import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiBookOpen, FiPlus, FiArrowRight, FiUser, FiActivity, FiSearch, FiMonitor, FiTarget, FiHelpCircle, FiSettings, FiLayout, FiCpu, FiMessageCircle, FiSmile } from 'react-icons/fi';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

/**
 * Dashboard.jsx
 * - Left sidebar with two sections (Teacher / Tutor)
 * - Right content area with heading + Class 6 dummy lesson
 * - Read-aloud with word-by-word highlight using SpeechSynthesis (onboundary fallback)
 * - Light reddish grid background overlay + glassmorphism panels
 *
 * Requirements:
 * - Put p1.png and p2.png in /public/
 * - TailwindCSS must be available in your project (used heavily)
 */

export default function Dashboard() {
  const { user } = useAuth();
  const [concept, setConcept] = useState({ title: 'Welcome to KrishGuru', text: 'Start your journey by creating a new AI-powered course on any topic!' });
  const [conceptLoading, setConceptLoading] = useState(true);

  // Flatten text into words for highlighting
  const words = concept.text.split(/\s+/).filter(Boolean);

  // TTS and highlighting state
  const [currentWordIdx, setCurrentWordIdx] = useState(-1);
  const [isReading, setIsReading] = useState(false);
  const [rate, setRate] = useState(1); // reading speed
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const utteranceRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const fallbackTimerRef = useRef(null);

  useEffect(() => {
    fetchCourses();
    fetchConcept();
  }, []);

  async function fetchConcept() {
    try {
      // Fetch a random educational "Did you know" or concept
      const { data } = await api.post('/api/ai/explain', {
        text: 'Give me a fascinating 3-sentence scientific or historical fact for a Class 6 student.',
        grade: 6,
        subject: 'General Knowledge'
      });
      setConcept({ title: 'Concept of the Day', text: data.explanation });
    } catch (e) {
      console.error('Failed to fetch concept');
    } finally {
      setConceptLoading(false);
    }
  }

  async function fetchCourses() {
    try {
      const { data } = await api.get('/api/courses');
      setCourses(data);
    } catch (e) {
      console.error('Failed to fetch courses');
    } finally {
      setCoursesLoading(false);
    }
  }

  // Highlight help: returns html with spans wrapped around words
  function renderHighlightedText() {
    let idx = 0;
    const paras = concept.text.split('\n\n');
    return paras.map((para, pIdx) => {
      const wordsInPara = para.split(/\s+/).filter(Boolean);
      const nodes = wordsInPara.map((w, wi) => {
        const thisIdx = idx++;
        const isActive = thisIdx === currentWordIdx;
        return (
          <span
            key={`${pIdx}-${wi}`}
            className={`inline-block mr-1 ${isActive
              ? "bg-indigo-500 text-white rounded-[6px] px-1 shadow-lg shadow-indigo-500/40 transform scale-105"
              : ""
              }`}
            style={{ transition: "background-color 180ms, transform 200ms" }}
          >
            {w}
            {wi !== wordsInPara.length - 1 ? " " : ""}
          </span>
        );
      });
      return (
        <p key={pIdx} className="text-white/90 leading-relaxed mb-4 text-base md:text-lg">
          {nodes}
        </p>
      );
    });
  }

  // Start reading logic
  function startReading() {
    stopReading(); // reset existing utterance
    const synth = synthRef.current;
    if (!("speechSynthesis" in window)) {
      alert("SpeechSynthesis not supported in this browser");
      return;
    }

    const utter = new SpeechSynthesisUtterance(concept.text);
    utter.rate = Math.max(0.6, Math.min(1.8, rate));
    utter.pitch = 1;
    utter.lang = "en-US";

    utter.onstart = () => {
      setIsReading(true);
    };

    // onboundary available in many browsers — use it to highlight words
    let fallbackIndex = 0;
    if ("onboundary" in utter) {
      utter.onboundary = (e) => {
        // boundaryCharOffset gives character offset — we use it to estimate word index
        // find which word contains the offset
        const charIdx = e.charIndex || 0;
        let cumulative = 0;
        for (let i = 0; i < words.length; i++) {
          cumulative += words[i].length + 1; // +1 for space
          if (charIdx <= cumulative) {
            setCurrentWordIdx(i);
            break;
          }
        }
      };
    } else {
      // fallback: estimate timing-based highlighting (coarse)
      const avgWordMs = 400 / utter.rate; // heuristic
      fallbackIndex = 0;
      setCurrentWordIdx(0);
      fallbackTimerRef.current = setInterval(() => {
        fallbackIndex++;
        if (fallbackIndex >= words.length) {
          clearInterval(fallbackTimerRef.current);
        }
        setCurrentWordIdx((prev) => Math.min(prev + 1, words.length - 1));
      }, avgWordMs);
    }

    utter.onend = () => {
      setIsReading(false);
      setCurrentWordIdx(-1);
      clearInterval(fallbackTimerRef.current);
    };

    utter.onerror = (err) => {
      console.error("TTS error:", err);
      setIsReading(false);
      clearInterval(fallbackTimerRef.current);
    };

    utteranceRef.current = utter;
    synth.speak(utter);
  }

  function pauseReading() {
    const synth = synthRef.current;
    if (synth.speaking) {
      synth.pause();
      setIsReading(false);
      clearInterval(fallbackTimerRef.current);
    }
  }

  function resumeReading() {
    const synth = synthRef.current;
    if (synth.paused) {
      synth.resume();
      setIsReading(true);
      // fallback: resume timer if needed
      if (!("onboundary" in SpeechSynthesisUtterance.prototype)) {
        const avgWordMs = 400 / rate;
        fallbackTimerRef.current = setInterval(() => {
          setCurrentWordIdx((prev) => {
            if (prev >= words.length - 1) {
              clearInterval(fallbackTimerRef.current);
              return prev;
            }
            return prev + 1;
          });
        }, avgWordMs);
      }
    }
  }

  function stopReading() {
    const synth = synthRef.current;
    if (synth.speaking || synth.paused) {
      synth.cancel();
    }
    utteranceRef.current = null;
    setIsReading(false);
    setCurrentWordIdx(-1);
    clearInterval(fallbackTimerRef.current);
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopReading();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Framer motion variants
  const fadeUp = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };
  const card = { hidden: { opacity: 0, scale: 0.98 }, show: { opacity: 1, scale: 1 } };

  return (
    <main className="min-h-screen bg-[#07020b] text-white pt-24">

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-purple-500/10 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8">
        {/* ========== SIDEBAR ========== */}
        <aside className="lg:w-[320px] shrink-0 space-y-6">
          <div className="glass p-6 rounded-[2rem] border-white/5 shadow-2xl space-y-8">
            {/* User Profile Summary */}
            <div className="flex items-center gap-4 pb-6 border-b border-white/5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <FiUser size={24} className="text-white" />
              </div>
              <div>
                <h4 className="font-black text-sm">{user?.name || 'Student'}</h4>
                <p className="text-xs text-gray-500">{user?.classLevel ? `Class ${user.classLevel}` : 'Explorer'}</p>
              </div>
            </div>

            {/* Menu Sections */}
            <div className="space-y-8">
              <nav className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 pl-2">Teaching Hub</label>
                <div className="space-y-1">
                  {[
                    { to: '/create-course', icon: FiPlus, label: 'Course Creator', badge: 'AI' },
                    { to: '/dashboard', icon: FiLayout, label: 'Dashboard', active: true },
                    { to: '/quiz', icon: FiActivity, label: 'Quiz Gen' },
                  ].map((item, i) => (
                    <Link
                      key={i}
                      to={item.to}
                      className={`flex items-center justify-between group px-4 py-3 rounded-xl transition-all ${item.active ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={18} />
                        <span className="text-sm font-bold">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[9px] font-black bg-white/10 px-1.5 py-0.5 rounded uppercase tracking-tighter">{item.badge}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </nav>

              <nav className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 pl-2">AI Tutoring</label>
                <div className="space-y-1">
                  {[
                    { to: '/tutor-one', icon: FiCpu, label: '1:1 Tutor' },
                    { to: '/notes', icon: FiMonitor, label: 'Smart Notes' },
                    { to: '/doubts', icon: FiMessageCircle, label: 'Doubt Solver' },
                    { to: '/practice', icon: FiTarget, label: 'Practice' },
                  ].map((item, i) => (
                    <Link
                      key={i}
                      to={item.to}
                      className="flex items-center gap-3 group px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all"
                    >
                      <item.icon size={18} />
                      <span className="text-sm font-bold">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </nav>
            </div>

            {/* Utility */}
            <div className="pt-6 border-t border-white/5 space-y-1">
              <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all">
                <FiSettings size={18} />
                <span className="text-sm font-bold">Settings</span>
              </Link>
              <Link to="/help" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all">
                <FiHelpCircle size={18} />
                <span className="text-sm font-bold">Help Center</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* ========== MAIN CONTENT ========== */}
        <div className="flex-1 space-y-8 min-w-0">
          {/* Enhanced Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-hidden rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 z-0 group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 z-1" />

            <div className="relative z-10 space-y-4 max-w-lg">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-xs font-black uppercase tracking-widest text-white/90">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Live: AI Learning Portal
              </div>
              <h1 className="text-4xl md:text-5xl font-black leading-tight drop-shadow-2xl">
                Ready to learn, <br /> {user?.name?.split(' ')[0] || 'Explorer'}?
              </h1>
              <p className="text-white/80 text-lg font-medium">Your curriculum is ready. What shall we master today?</p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-4">
              {[
                { label: 'Courses', val: courses.length, color: 'bg-green-500' },
                { label: 'Active', val: courses.filter(c => c.status === 'generating').length, color: 'bg-blue-400' },
                { label: 'Mastery', val: '86%', color: 'bg-pink-400' },
                { label: 'Class', val: user?.classLevel || '?', color: 'bg-yellow-400' }
              ].map((stat, i) => (
                <div key={i} className="glass bg-white/10 p-5 rounded-3xl border-white/10 min-w-[120px] text-center">
                  <div className="text-2xl font-black mb-1">{stat.val}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left Col: Lesson & Courses */}
            <div className="lg:col-span-8 space-y-8">
              {/* main lesson player panel */}
              <motion.section
                className="glass rounded-[3rem] border-white/5 p-8 shadow-2xl relative overflow-hidden"
                initial="hidden"
                animate="show"
                variants={fadeUp}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2" />

                <div className="relative z-10 space-y-8">
                  {/* Player Toolbar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <FiMonitor size={24} className="text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-black text-lg">{concept.title}</h3>
                        <p className="text-xs text-gray-500">{conceptLoading ? 'Thinking...' : 'AI Generated Content'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2 px-3">
                        <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">Speed</span>
                        <input
                          type="range"
                          min="0.6"
                          max="1.6"
                          step="0.1"
                          value={rate}
                          onChange={(e) => setRate(Number(e.target.value))}
                          className="h-1.5 w-20"
                        />
                      </div>
                      <div className="flex gap-1">
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          className="p-3 rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                          onClick={startReading}
                          title="Play"
                        >
                          {isReading ? <FiSearch className="animate-pulse" /> : <FiArrowRight />}
                        </motion.button>
                        <button className="p-3 rounded-xl bg-white/5 hover:bg-white/10" onClick={stopReading}><FiActivity /></button>
                      </div>
                    </div>
                  </div>

                  <div className="prose max-w-none text-xl leading-relaxed font-medium">
                    {renderHighlightedText()}
                  </div>
                </div>
              </motion.section>

              {/* Dynamic Courses */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-black flex items-center gap-3">
                    <span className="w-1.5 h-8 bg-indigo-500 rounded-full" />
                    Personalized AI Courses
                  </h3>
                  <Link
                    to="/create-course"
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
                  >
                    <FiPlus />
                    <span>Generate New</span>
                  </Link>
                </div>

                {coursesLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2].map(i => <div key={i} className="h-48 glass rounded-[2rem] animate-pulse" />)}
                  </div>
                ) : courses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {courses.map(c => (
                      <Link
                        key={c._id}
                        to={`/course/${c._id}`}
                        className="group relative glass p-6 rounded-[2.5rem] border-white/5 hover:border-indigo-500/30 hover:bg-white/5 transition-all shadow-xl"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-xl ${c.status === 'completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                            c.status === 'generating' ? 'bg-indigo-500/10 text-indigo-400 animate-pulse border border-indigo-500/20' :
                              'bg-red-500/10 text-red-500 border border-red-500/20'
                            }`}>
                            {c.status}
                          </span>
                          <FiArrowRight size={20} className="text-gray-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h4 className="font-black text-xl mb-2 group-hover:text-indigo-400 transition-colors">{c.title}</h4>
                        <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{c.description || 'Design your learning journey with our advanced AI curriculum model...'}</p>

                        <div className="mt-6 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className={`h-full ${c.status === 'completed' ? 'w-full bg-green-500' : 'w-1/3 bg-indigo-500 animate-pulse'}`} />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="glass p-16 rounded-[3rem] text-center border-dashed border-white/10">
                    <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-indigo-500 to-purple-600 mx-auto flex items-center justify-center mb-8 shadow-2xl">
                      <FiBookOpen size={40} className="text-white" />
                    </div>
                    <h4 className="text-2xl font-black mb-3">Your Journey Awaits</h4>
                    <p className="text-gray-500 max-w-sm mx-auto mb-10 text-lg leading-relaxed">You haven't generated any course yet. Let our AI build a custom learning path for you.</p>
                    <Link
                      to="/create-course"
                      className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/30 active:scale-95"
                    >
                      <FiPlus size={24} />
                      <span>Start Creating</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Visuals & Activity */}
            <aside className="lg:col-span-4 space-y-8">
              <div className="glass p-8 rounded-[3rem] border-white/5 shadow-2xl">
                <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-purple-500 rounded-full" />
                  Visual Insights
                </h3>
                <div className="space-y-6">
                  {courses.flatMap(c => c.modules).flatMap(m => m.slides).flatMap(s => s.visuals).slice(0, 3).length > 0 ? (
                    courses.flatMap(c => c.modules).flatMap(m => m.slides).flatMap(s => s.visuals).slice(0, 3).map((v, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.02, rotate: -0.5 }}
                        className="group relative rounded-3xl overflow-hidden border border-white/5 shadow-2xl"
                      >
                        <img src={v} alt={`Insight ${i + 1}`} className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                          <span className="text-xs font-black uppercase tracking-widest text-indigo-400">From your course</span>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    ['/p1.png', '/p2.png'].map((img, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.02, rotate: -0.5 }}
                        className="group relative rounded-3xl overflow-hidden border border-white/5 shadow-2xl"
                      >
                        <img src={img} alt={`Insight ${i + 1}`} className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                          <span className="text-xs font-black uppercase tracking-widest text-indigo-400">Recommendation</span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
                <button className="w-full mt-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-black text-gray-400 transition-all border border-white/5">
                  See All Materials
                </button>
              </div>

              {/* Activity Card */}
              <div className="glass p-8 rounded-[3rem] border-white/5 shadow-2xl">
                <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-cyan-400 rounded-full" />
                  Focus Timer
                </h3>
                <div className="bg-[#0f172a]/50 p-6 rounded-3xl text-center space-y-4 border border-white/5">
                  <div className="text-4xl font-black text-cyan-400 family-mono">25:00</div>
                  <button className="px-8 py-3 rounded-2xl bg-cyan-400/10 text-cyan-400 font-black text-sm hover:bg-cyan-400/20 transition-all">
                    Start Session
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* small bottom decorative note */}
      <div className="absolute bottom-6 right-6 text-white/40 text-sm z-10">
        VidAI • NEP/NCERT aligned • AI-powered learning
      </div>

      {/* Component-scoped small CSS for any finer styles */}
      <style>{`
        /* make range input styled lightly (tailwind might overwrite) */
        input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          height: 6px;
          background: linear-gradient(90deg, rgba(255,200,60,0.9), rgba(124,58,237,0.9));
          border-radius: 999px;
          outline: none;
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 3px 10px rgba(0,0,0,0.2);
          cursor: pointer;
        }
        /* ensure highlighted words don't break layout on wrap */
        .prose span { line-height: 1.6; }
      `}</style>
    </main>
  );
}
