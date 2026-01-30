import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiSearch, FiArrowRight, FiRotateCcw, FiVolume2, FiSend,
    FiX, FiMoreHorizontal, FiChevronLeft, FiPlay, FiPause
} from 'react-icons/fi';
import {
    FaChalkboardTeacher, FaTree, FaWater, FaRocket, FaBookReader,
    FaHome, FaLayerGroup, FaCaretRight
} from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../lib/api';

const ENVIRONMENTS = [
    {
        id: 'classroom',
        name: 'Smart Classroom',
        icon: FaChalkboardTeacher,
        color: 'from-blue-400 to-indigo-600',
        bg: '/tutor_bg_classroom.png',
        avatar: '/p2.png',
        description: 'Structured learning in a tech-savvy room.'
    },
    {
        id: 'tree',
        name: 'Ancient Tree',
        icon: FaTree,
        color: 'from-green-400 to-emerald-600',
        bg: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?q=80&w=2000',
        avatar: '/p1.png',
        description: 'Vibrant nature for organic learning.'
    },
    {
        id: 'river',
        name: 'River Side',
        icon: FaWater,
        color: 'from-cyan-400 to-blue-600',
        bg: 'https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?q=80&w=2000',
        avatar: '/p2.png',
        description: 'Flowing ideas by the crystal water.'
    },
    {
        id: 'space',
        name: 'Space Port',
        icon: FaRocket,
        color: 'from-purple-400 to-fuchsia-600',
        bg: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000',
        avatar: '/p1.png',
        description: 'Exploration beyond the stars.'
    },
    {
        id: 'library',
        name: 'Wisdom Archive',
        icon: FaBookReader,
        color: 'from-琥珀-400 to-orange-600',
        bg: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2000',
        avatar: '/p2.png',
        description: 'Infinite knowledge in a classic hall.'
    }
];

export default function OneToOneTutor() {
    const [step, setStep] = useState(1); // 1: Search, 2: Environment, 3: Game
    const [topic, setTopic] = useState('');
    const [selectedEnv, setSelectedEnv] = useState(null);
    const [chatId, setChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [chats, setChats] = useState([]);
    const messagesEndRef = useRef(null);
    // TTS & Animation States
    const [readingIdx, setReadingIdx] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [ttsUrl, setTtsUrl] = useState('');
    const synthRef = useRef(window.speechSynthesis);
    const audioRef = useRef(null);

    // Auto-Speak Effect
    useEffect(() => {
        if (messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            if (lastMsg.role === 'model' && step === 3) {
                const timer = setTimeout(() => {
                    speakMessage(lastMsg.content, messages.length - 1);
                }, 500);
                return () => clearTimeout(timer);
            }
        }
    }, [messages.length, step]);

    useEffect(() => {
        fetchChats();
    }, []);

    async function fetchChats() {
        try {
            const { data } = await api.get('/api/chat');
            setChats(data.filter(c => c.type === 'tutor' || c.topic));
        } catch (err) {
            console.error('Failed to fetch chats', err);
        }
    }

    const startTutorSession = async (env) => {
        setSelectedEnv(env);
        setLoading(true);
        try {
            const { data } = await api.post('/api/chat', {
                type: 'tutor',
                environment: env.id,
                topic: topic
            });
            setChatId(data._id);
            setMessages(data.messages);
            setStep(3);
        } catch (err) {
            console.error('Failed to start session', err);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const currentInput = input;
        setMessages(prev => [...prev, { role: 'user', content: currentInput }]);
        setInput('');
        setLoading(true);
        try {
            const { data } = await api.post(`/api/chat/${chatId}/message`, {
                message: currentInput
            });
            setMessages(data.messages);
        } catch (err) {
            console.error('Failed to send message', err);
        } finally {
            setLoading(false);
        }
    };

    const speakMessage = async (text, idx) => {
        // Clean text for high-quality audio
        const cleanMessage = text
            .replace(/\[\[.*?\]\]/g, '') // Remove options
            .replace(/\[.*?\]/g, '')    // Remove emotional markers [Excited]
            .replace(/[#*`]/g, '')     // Remove markdown
            .replace(/💡|📝|🚀|🌟|🎨|🧬|🧪|🌍/g, '') // Remove emojis
            .trim();

        if (readingIdx === idx) {
            // Handle Toggle (Pause/Resume)
            if (audioRef.current) {
                // ElevenLabs Audio Toggle
                if (isPaused) {
                    audioRef.current.play();
                    setIsPaused(false);
                    setIsSpeaking(true);
                } else {
                    audioRef.current.pause();
                    setIsPaused(true);
                    setIsSpeaking(false);
                }
            } else if (synthRef.current.speaking || synthRef.current.paused) {
                // Browser TTS Toggle
                if (isPaused) {
                    synthRef.current.resume();
                    setIsPaused(false);
                    setIsSpeaking(true);
                } else {
                    synthRef.current.pause();
                    setIsPaused(true);
                    setIsSpeaking(false);
                }
            }
            return;
        }

        stopAudio();
        setReadingIdx(idx);

        // --- ENGINE 1: ELEVENLABS (High-End) ---
        try {
            setLoading(true);
            const { data } = await api.post('/api/ai/tts', { text: cleanMessage });

            const baseUrl = api.defaults.baseURL || window.location.origin;
            const fullUrl = data.url.startsWith('http') ? data.url : `${baseUrl.replace(/\/api$/, '')}${data.url}`;

            const audio = new Audio(fullUrl);
            audioRef.current = audio;
            setTtsUrl(fullUrl);

            audio.onplay = () => {
                setIsSpeaking(true);
                setIsPaused(false);
            };

            audio.onended = () => {
                setReadingIdx(null);
                setIsSpeaking(false);
                setTtsUrl('');
                audioRef.current = null;
            };

            audio.onerror = (e) => {
                console.warn('ElevenLabs playback error:', e);
                setTtsUrl('');
                audioRef.current = null;
                startBrowserTTS(cleanMessage, idx);
            };

            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(err => {
                    console.warn("Audio play blocked by browser:", err.name);
                    if (err.name === 'NotAllowedError') {
                        setIsPaused(true); // Let user click play manually
                        setIsSpeaking(false);
                    } else {
                        startBrowserTTS(cleanMessage, idx);
                    }
                });
            }
            setLoading(false);
        } catch (err) {
            console.warn('ElevenLabs API failed, using fallback:', err.message);
            setLoading(false);
            startBrowserTTS(cleanMessage, idx);
        }
    };

    const startBrowserTTS = (cleanMessage, idx) => {
        // Break text into sentences for better stability
        const chunks = cleanMessage.match(/[^.!?]+[.!?]+/g) || [cleanMessage];
        let currentChunk = 0;

        const speakNextChunk = () => {
            if (currentChunk >= chunks.length) {
                setReadingIdx(null);
                setIsSpeaking(false);
                setIsPaused(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(chunks[currentChunk].replace(/[#*`]/g, ''));
            const voices = synthRef.current.getVoices();
            const preferredVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US')) || voices[0];
            if (preferredVoice) utterance.voice = preferredVoice;

            utterance.rate = 1.0;
            utterance.pitch = 1.1;

            utterance.onstart = () => {
                setIsSpeaking(true);
                setIsPaused(false);
            };

            utterance.onend = () => {
                currentChunk++;
                speakNextChunk();
            };

            utterance.onerror = () => {
                setReadingIdx(null);
                setIsSpeaking(false);
            };

            synthRef.current.speak(utterance);
        };

        speakNextChunk();
    };

    const stopAudio = () => {
        // Stop Browser TTS
        synthRef.current.cancel();

        // Stop HTML5 Audio
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = "";
            audioRef.current = null;
        }

        setReadingIdx(null);
        setIsSpeaking(false);
        setIsPaused(false);
        setTtsUrl('');
    };

    const getOptions = (content) => {
        const matches = content.match(/\[\[(.*?)\]\]/g);
        if (!matches) return [];
        return matches.flatMap(m =>
            m.replace(/\[\[|\]\]/g, '')
                .split(',')
                .map(s => s.trim())
                .filter(s => s.length > 0)
        );
    };

    // --- RENDER MODES ---

    if (step === 1) {
        return (
            <div className="min-h-screen bg-[#07020b] text-white flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,#1a0b2e_0%,#07020b_100%)]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-3xl w-full text-center space-y-12"
                >
                    <div className="space-y-4">
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="inline-block p-6 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-[2.5rem] shadow-[0_0_50px_rgba(79,70,229,0.3)]"
                        >
                            <img src="/p2.png" alt="Avatar" className="w-20 h-20 object-contain" />
                        </motion.div>
                        <h1 className="text-5xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            What shall we learn?
                        </h1>
                        <p className="text-gray-400 text-xl font-medium">Step into a new world of knowledge with your AI buddy.</p>
                    </div>

                    <div className="relative group max-w-2xl mx-auto">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
                        <div className="relative flex items-center bg-[#1a0b2e] border border-white/10 rounded-[2.5rem] p-3 pl-8 shadow-2xl">
                            <FiSearch className="text-indigo-400" size={28} />
                            <input
                                type="text"
                                placeholder="Topic (e.g. Science of Stars, Ancient India)"
                                className="bg-transparent border-none focus:ring-0 flex-1 px-6 py-4 text-2xl text-white placeholder-gray-600"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && topic.trim() && setStep(2)}
                            />
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => topic.trim() && setStep(2)}
                                className="p-5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2rem] text-white shadow-lg"
                            >
                                <FiArrowRight size={28} />
                            </motion.button>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-4">
                        {['Space Tech', 'Dinosaurs', 'Climate Change', 'Robotics'].map(t => (
                            <button
                                key={t}
                                onClick={() => { setTopic(t); setStep(2); }}
                                className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-sm font-bold text-gray-400 hover:text-white transition-all transform hover:-translate-y-1"
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </motion.div>
            </div>
        );
    }

    if (step === 2) {
        return (
            <div className="min-h-screen bg-[#07020b] text-white p-8 bg-[radial-gradient(circle_at_50%_50%,#1a0b2e_0%,#07020b_100%)]">
                <div className="max-w-6xl mx-auto space-y-12">
                    <div className="flex items-center gap-6">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            onClick={() => setStep(1)}
                            className="p-4 bg-white/5 hover:bg-white/10 rounded-3xl text-indigo-400 border border-white/5"
                        >
                            <FiChevronLeft size={32} />
                        </motion.button>
                        <div>
                            <h2 className="text-4xl font-black tracking-tight">Where shall we go?</h2>
                            <p className="text-gray-500 text-lg">Pick a <b>learning space</b> for your lesson on {topic}.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {ENVIRONMENTS.map((env) => (
                            <motion.div
                                key={env.id}
                                whileHover={{ scale: 1.02, y: -10 }}
                                onClick={() => startTutorSession(env)}
                                className="group relative cursor-pointer h-[400px] rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl"
                            >
                                <img src={env.bg} alt={env.name} className="absolute inset-0 w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />

                                <div className="absolute inset-0 p-10 flex flex-col justify-end">
                                    <div className={`w-16 h-16 rounded-[1.5rem] bg-gradient-to-tr ${env.color} flex items-center justify-center mb-6 shadow-2xl`}>
                                        <env.icon size={32} className="text-white" />
                                    </div>
                                    <h3 className="text-3xl font-black mb-3">{env.name}</h3>
                                    <p className="text-gray-400 leading-relaxed font-medium">{env.description}</p>
                                </div>

                                <div className="absolute top-8 right-8 scale-0 group-hover:scale-100 transition-transform duration-500">
                                    <div className="bg-white/20 backdrop-blur-xl px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border border-white/20">
                                        Let's Go!
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // STEP 3: THE GAME FRAME
    const lastMessage = messages[messages.length - 1];
    const tutorResponse = messages.filter(m => m.role === 'model').slice(-1)[0];

    return (
        <div className="h-screen bg-[#07020b] overflow-hidden flex flex-col items-center justify-center p-4">
            {/* THE GAME CONTAINER (Theatrical Frame) */}
            <div className="relative w-full max-w-[1280px] aspect-[16/9] rounded-[3rem] overflow-hidden border-8 border-[#1a0b2e] shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col">

                {/* Immersive Background */}
                <div className="absolute inset-0 z-0">
                    <img src={selectedEnv.bg} alt="Environment" className="w-full h-full object-cover transition-transform duration-[20s] scale-110 animate-slow-drift" />
                    <div className="absolute inset-0 bg-black/30" />
                </div>

                {/* THEMED HEADER */}
                <header className="relative z-20 w-full p-6 flex items-center justify-between pointer-events-none">
                    <div className="pointer-events-auto bg-[#1a0b2e]/80 backdrop-blur-2xl border border-white/10 rounded-[2rem] px-8 py-3 flex items-center gap-6 shadow-2xl">
                        <div className="text-left">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Grade 1 • Learning</span>
                            <h2 className="text-white font-black text-lg uppercase tracking-tight">{topic} - <span className="text-indigo-300">EXPLORATION</span></h2>
                        </div>
                        <div className="h-10 w-[1px] bg-white/10" />
                        <div className="bg-indigo-500/20 px-4 py-1.5 rounded-xl border border-indigo-500/30">
                            <span className="text-indigo-300 font-bold text-xs uppercase">Stage 1</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 pointer-events-auto">
                        <button
                            onClick={() => tutorResponse && speakMessage(tutorResponse.content, messages.length - 1)}
                            className={`p-4 ${isSpeaking ? 'bg-indigo-500' : 'bg-white/10'} hover:bg-indigo-600 backdrop-blur-xl rounded-full text-white border border-white/5 transition-all shadow-xl`}
                        >
                            {isPaused && readingIdx === (messages.length - 1) ? <FiPlay size={24} /> : (isSpeaking && readingIdx === (messages.length - 1)) ? <FiPause size={24} /> : <FiVolume2 size={24} />}
                        </button>
                        <button
                            onClick={stopAudio}
                            disabled={!isSpeaking && !isPaused}
                            className="p-4 bg-white/10 hover:bg-white/20 disabled:opacity-30 backdrop-blur-xl rounded-full text-white border border-white/5 transition-all"
                        >
                            <FiRotateCcw size={24} />
                        </button>
                        <button onClick={() => { stopAudio(); setStep(2); }} className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-red-500/20 transition-all active:scale-95">
                            <FiX size={32} />
                        </button>
                    </div>
                </header>

                {/* THE GAME STAGE */}
                <div className="relative flex-1 z-10 p-12 flex items-center justify-between gap-12">

                    {/* TUTOR SIDE */}
                    <div className="relative w-1/3 h-full flex flex-col items-start justify-end">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedEnv.id}
                                initial={{ x: -100, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="relative"
                            >
                                <motion.img
                                    animate={isSpeaking ? {
                                        y: [0, -15, 0],
                                        scale: [1, 1.02, 1],
                                        rotate: [0, 1, -1, 0]
                                    } : {
                                        y: [0, -10, 0]
                                    }}
                                    transition={{
                                        duration: isSpeaking ? 0.3 : 3,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                    src={selectedEnv.avatar || '/p2.png'}
                                    className="w-80 h-auto drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                                />

                                {/* SPEECH BUBBLE */}
                                <AnimatePresence>
                                    {tutorResponse && (
                                        <motion.div
                                            initial={{ scale: 0, opacity: 0, y: 50 }}
                                            animate={{ scale: 1, opacity: 1, y: 0 }}
                                            className="absolute -top-10 -right-48 z-30 min-w-[350px] max-w-[500px]"
                                        >
                                            <div className="relative bg-white text-gray-900 p-8 rounded-[3rem] rounded-bl-none shadow-[0_25px_60px_rgba(0,0,0,0.3)] border-4 border-white">
                                                <div className="prose prose-sm font-bold text-gray-700 leading-relaxed">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {tutorResponse.content.replace(/\[\[.*?\]\]/g, '')}
                                                    </ReactMarkdown>
                                                </div>
                                                <div className="absolute -bottom-1 -left-1 w-10 h-10 bg-white rotate-45 transform skew-x-12" />

                                                {/* IN-BUBBLE TTS CONTROL */}
                                                <button
                                                    onClick={() => speakMessage(tutorResponse.content, messages.length - 1)}
                                                    className={`absolute -bottom-6 right-8 ${isSpeaking && readingIdx === (messages.length - 1) ? 'bg-indigo-500' : 'bg-[#1a0b2e]'} text-white p-4 rounded-full shadow-xl hover:scale-110 transition-all border-2 border-white flex items-center justify-center`}
                                                >
                                                    {isPaused && readingIdx === (messages.length - 1) ? <FiPlay size={24} /> : isSpeaking && readingIdx === (messages.length - 1) ? <FiPause size={24} /> : <FiVolume2 size={24} />}
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* INTERACTION SIDE */}
                    <div className="flex-1 h-full flex flex-col justify-center items-center">
                        <AnimatePresence>
                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col items-center gap-4 bg-black/40 backdrop-blur-xl p-8 rounded-[3rem] border border-white/10"
                                >
                                    <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-white font-black uppercase tracking-widest text-sm">Thinking...</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* QUICK OPTIONS */}
                        {!loading && tutorResponse && (
                            <div className="mb-12 flex flex-wrap justify-center gap-4">
                                {getOptions(tutorResponse.content).map((text, i) => (
                                    <motion.button
                                        key={i}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => { setInput(text); sendMessage(); }}
                                        className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl border-2 border-white/20 rounded-[2rem] text-white font-black text-sm uppercase tracking-wider shadow-lg transition-all"
                                    >
                                        {text}
                                    </motion.button>
                                ))}
                            </div>
                        )}

                        {/* INPUT AREA (SCENARIO CARD) */}
                        <div className="w-full max-w-xl">
                            <motion.div
                                initial={{ y: 50, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="bg-[#1a0b2e]/60 backdrop-blur-2xl p-8 rounded-[3rem] border-4 border-white/5 shadow-inner"
                            >
                                <div className="text-center mb-6">
                                    <h4 className="text-white font-black text-xl mb-1">Your Turn!</h4>
                                    <p className="text-indigo-300/70 text-sm font-bold">Type or pick an answer above</p>
                                </div>
                                <div className="relative">
                                    <textarea
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                                        placeholder="Type your answer here..."
                                        className="w-full bg-white/10 border-2 border-white/10 rounded-[2.5rem] p-6 text-white placeholder-white/20 text-lg font-bold focus:border-indigo-500/50 transition-all resize-none outline-none"
                                        rows={2}
                                    />
                                    <button
                                        onClick={sendMessage}
                                        disabled={!input.trim() || loading}
                                        className="absolute right-3 bottom-3 p-5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-[1.5rem] shadow-xl transition-all active:scale-95"
                                    >
                                        <FiSend size={24} />
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>

                {/* THEMED FOOTER (Progress Stepper) */}
                <footer className="relative z-20 h-24 bg-[#1a0b2e]/80 backdrop-blur-2xl flex items-center justify-between px-12 border-t border-white/10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl border border-white/5 transition-all">
                            <FaLayerGroup className="text-indigo-400" />
                            <span className="font-black text-xs uppercase tracking-widest">Level Menu</span>
                        </button>
                    </div>

                    {/* PROGRESS STEPS */}
                    <div className="flex items-center gap-6">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <div key={s} className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black transition-all transform ${s === 1 ? 'bg-white text-[#1a0b2e] scale-110 shadow-[0_0_20px_rgba(255,255,255,0.4)]' : 'bg-white/10 text-white/40 border border-white/5'}`}>
                                    {s}
                                </div>
                                {s < 5 && <div className="w-10 h-1 bg-white/5 rounded-full" />}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Chapter Progress</span>
                            <div className="w-32 h-2 bg-white/5 rounded-full mt-1 overflow-hidden">
                                <div className="w-1/5 h-full bg-indigo-500" />
                            </div>
                        </div>
                    </div>
                </footer>
            </div>

            {/* SIDEBAR FOR SESSIONS */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex justify-start"
                    >
                        <motion.div
                            initial={{ x: -400 }}
                            animate={{ x: 0 }}
                            exit={{ x: -400 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-md h-full bg-[#1a0b2e] border-r border-white/10 p-10 flex flex-col gap-8 shadow-[50px_0_100px_rgba(0,0,0,0.5)]"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-4xl font-black tracking-tight">Your Journey</h2>
                                <button onClick={() => setSidebarOpen(false)} className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all text-white"><FiX size={28} /></button>
                            </div>

                            <button className="w-full p-6 bg-indigo-500 rounded-[2rem] text-white flex items-center justify-between font-black shadow-xl shadow-indigo-500/20 active:scale-95" onClick={() => { setStep(1); setSidebarOpen(false); }}>
                                <span>START NEW LESSON</span>
                                <FiPlay size={24} />
                            </button>

                            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                                {chats.map(chat => (
                                    <button
                                        key={chat._id}
                                        onClick={() => { /* load chat logic if needed */ setSidebarOpen(false); }}
                                        className="w-full p-6 bg-white/5 hover:bg-white/10 rounded-[2rem] border border-white/5 flex flex-col items-start gap-2 transition-all group"
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{chat.environment || 'classroom'}</span>
                                            <FaCaretRight className="text-white/20 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                        <h4 className="text-white font-bold truncate w-full text-left">{chat.title}</h4>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                @keyframes slow-drift {
                    0% { transform: scale(1.1) translate(0, 0); }
                    50% { transform: scale(1.15) translate(-10px, -10px); }
                    100% { transform: scale(1.1) translate(0, 0); }
                }
                .animate-slow-drift { animation: slow-drift 20s infinite ease-in-out; }
            `}</style>
        </div>
    );
}
