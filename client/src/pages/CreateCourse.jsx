import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiCpu, FiBookOpen, FiArrowRight, FiCheckCircle, FiLoader } from 'react-icons/fi';
import api from '../lib/api';

export default function CreateCourse() {
    const [topic, setTopic] = useState('');
    const [subject, setSubject] = useState('Science');
    const [classLevel, setClassLevel] = useState(6);
    const [tone, setTone] = useState('Standard');
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [courseId, setCourseId] = useState(null);
    const navigate = useNavigate();

    const handleGenerate = async (e) => {
        if (e) e.preventDefault();

        if (!topic || topic.trim().length < 3) {
            alert('Please enter a valid topic (at least 3 characters)');
            return;
        }
        if (loading) return;

        setLoading(true);
        try {
            const { data } = await api.post('/api/courses/generate', {
                topic,
                subject,
                classLevel,
                tone
            });
            setCourseId(data.courseId);
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.error?.[0]?.message || err.response?.data?.error || 'Failed to start generation';
            alert(`Error: ${msg}`);
            setLoading(false);
        }
    };

    const subjects = ['Science', 'Mathematics', 'History', 'Geography', 'Civics', 'English', 'EVS'];
    const tones = [
        { id: 'Standard', label: 'Balanced', desc: 'Clear & professional', icon: '🎓' },
        { id: 'Storyteller', label: 'Storyteller', desc: 'Narrative & engaging', icon: '🎭' },
        { id: 'Socratic', label: 'Socratic', desc: 'Question-driven', icon: '🤔' }
    ];

    return (
        <main className="min-h-screen bg-[#07020b] text-white pt-24 pb-12 px-4 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="fixed inset-0 pointer-events-none opacity-30 z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-500 mb-8 shadow-[0_0_50px_rgba(99,102,241,0.3)]">
                        <FiCpu size={48} className="text-white" />
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">AI Course Architect</h1>
                    <p className="text-gray-400 text-xl max-w-2xl mx-auto leading-relaxed">Design a world-class educational journey tailored for your unique learning style.</p>
                </motion.div>

                {!courseId ? (
                    <div className="space-y-8">
                        {/* Step Indicator */}
                        <div className="flex items-center justify-center gap-4 mb-12">
                            {[1, 2].map(s => (
                                <div key={s} className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all ${step >= s ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 text-gray-600 border border-white/5'}`}>
                                        {s}
                                    </div>
                                    {s === 1 && <div className={`w-20 h-0.5 rounded-full transition-all ${step > 1 ? 'bg-indigo-500' : 'bg-white/5'}`} />}
                                </div>
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            {step === 1 ? (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="glass p-10 rounded-[3rem] border-white/5 shadow-2xl space-y-10"
                                >
                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 pl-1">What do you want to master?</label>
                                            <input
                                                type="text"
                                                value={topic}
                                                onChange={(e) => setTopic(e.target.value)}
                                                placeholder="e.g. Quantum Mechanics for Beginners"
                                                className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-5 text-white text-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none placeholder:text-gray-700"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 pl-1">Primary Subject</label>
                                                <select
                                                    value={subject}
                                                    onChange={(e) => setSubject(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none cursor-pointer"
                                                >
                                                    {subjects.map(s => <option key={s} value={s} className="bg-[#0f172a]">{s}</option>)}
                                                </select>
                                            </div>

                                            <div className="space-y-3">
                                                <label className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 pl-1">Complexity Level</label>
                                                <select
                                                    value={classLevel}
                                                    onChange={(e) => setClassLevel(Number(e.target.value))}
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none cursor-pointer"
                                                >
                                                    {Array.from({ length: 12 }, (_, i) => i + 1).map(c => (
                                                        <option key={c} value={c} className="bg-[#0f172a]">Class {c} Standards</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => topic && setStep(2)}
                                        className="w-full flex items-center justify-center gap-3 px-10 py-5 rounded-3xl bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/20 active:scale-95 disabled:opacity-30"
                                        disabled={!topic}
                                    >
                                        <span>Designing Personality</span>
                                        <FiArrowRight size={24} />
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="glass p-10 rounded-[3rem] border-white/5 shadow-2xl space-y-10"
                                >
                                    <div className="space-y-8">
                                        <label className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 pl-1 block text-center">Choose your Tutor's Persona</label>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {tones.map(t => (
                                                <button
                                                    key={t.id}
                                                    onClick={() => setTone(t.id)}
                                                    className={`p-6 rounded-[2rem] border-2 transition-all text-left space-y-3 ${tone === t.id ? 'bg-indigo-500/10 border-indigo-500 shadow-lg shadow-indigo-500/10' : 'bg-white/3 border-white/5 hover:bg-white/5'}`}
                                                >
                                                    <span className="text-4xl block">{t.icon}</span>
                                                    <div>
                                                        <h4 className="font-black text-lg">{t.label}</h4>
                                                        <p className="text-xs text-gray-500">{t.desc}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => setStep(1)}
                                            className="px-10 py-5 rounded-3xl bg-white/5 hover:bg-white/10 font-black uppercase tracking-widest transition-all"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleGenerate}
                                            disabled={loading}
                                            className="flex-1 flex items-center justify-center gap-3 px-10 py-5 rounded-3xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/30 active:scale-95 disabled:opacity-50"
                                        >
                                            {loading ? (
                                                <>
                                                    <FiLoader className="animate-spin" size={24} />
                                                    <span>Initializing AI Researcher...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Construct Course</span>
                                                    <FiArrowRight size={24} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass p-12 rounded-[3.5rem] text-center space-y-8 border-green-500/20 shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent animate-shimmer" />

                        <div className="w-24 h-24 rounded-[2rem] bg-green-500/10 flex items-center justify-center mx-auto mb-4 border border-green-500/20">
                            <FiCheckCircle size={48} className="text-green-500" />
                        </div>
                        <div className="space-y-4">
                            <h2 className="text-4xl font-black">Synthesis in Progress!</h2>
                            <p className="text-gray-400 text-lg max-w-md mx-auto leading-relaxed">Our Groq-powered brain is orchestrating your curriculum. This will be ready in approximately 45 seconds.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-10 py-5 rounded-2xl bg-white/5 hover:bg-white/10 font-black uppercase tracking-widest transition-all border border-white/5 shadow-xl"
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => navigate(`/course/${courseId}`)}
                                className="px-10 py-5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest transition-all shadow-2xl shadow-indigo-500/20"
                            >
                                Track Intel
                            </button>
                        </div>
                    </motion.div>
                )}

                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 opacity-40">
                    <div className="flex flex-col items-center text-center p-6 glass border-white/5 rounded-3xl">
                        <FiBookOpen size={32} className="mb-4 text-indigo-400" />
                        <h4 className="font-black text-sm uppercase mb-2">Structured</h4>
                        <p className="text-[10px]">Academic integrity maintained across modules.</p>
                    </div>
                    <div className="flex flex-col items-center text-center p-6 glass border-white/5 rounded-3xl">
                        <FiCpu size={32} className="mb-4 text-purple-400" />
                        <h4 className="font-black text-sm uppercase mb-2">Omniscient</h4>
                        <p className="text-[10px]">Groq Llama 3.3 orchestration engine.</p>
                    </div>
                    <div className="flex flex-col items-center text-center p-6 glass border-white/5 rounded-3xl">
                        <FiCheckCircle size={32} className="mb-4 text-pink-400" />
                        <h4 className="font-black text-sm uppercase mb-2">Aligned</h4>
                        <p className="text-[10px]">Strict adherence to NEP/NCERT standards.</p>
                    </div>
                </div>
            </div>
        </main>
    );
}
