import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiPlay, FiPause, FiVolume2, FiRefreshCw, FiCheck, FiX, FiInfo, FiBookOpen, FiAward, FiStar, FiChevronDown, FiChevronUp, FiCheckCircle, FiCpu, FiArrowRight } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import api from '../lib/api';

// Initialize Mermaid outside
mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });

// Mermaid Component with Error Boundary
const Mermaid = ({ chart }) => {
    const ref = useRef(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const renderChart = async () => {
            if (ref.current && chart && !error) {
                const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
                ref.current.innerHTML = '';
                try {
                    // Attempt 0: Parse first to avoid ugly error injection
                    await mermaid.parse(chart);

                    // Attempt 1: Render raw
                    const { svg } = await mermaid.render(id, chart);
                    if (ref.current) ref.current.innerHTML = svg;
                } catch (e) {
                    console.warn('Mermaid parse/render failed, attempting repair:', e);
                    try {
                        // Attempt 2: Auto-repair (common fixes)
                        let fixedChart = chart
                            .replace(/<br\s*\/?>/gi, '<br/>')
                            .replace(/\(([^)]*)\)/g, (match) => match.replace(/["']/g, ''))
                            .replace(/\[([^\]]*)\]/g, (match) => match.replace(/["']/g, ''));

                        // Validate fixed chart
                        await mermaid.parse(fixedChart);

                        const { svg } = await mermaid.render(id, fixedChart);
                        if (ref.current) ref.current.innerHTML = svg;
                    } catch (retryErr) {
                        console.error('Mermaid repair failed:', retryErr);
                        setError(true);
                    }
                }
            }
        };
        renderChart();
    }, [chart]);

    if (error) return (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-center">
            <p className="text-red-400 text-xs font-bold uppercase tracking-widest">Diagram unavailable</p>
            <p className="text-[10px] text-red-400/60 mt-1">Concept visualization could not be generated.</p>
        </div>
    );

    return <div ref={ref} className="mermaid-container bg-white/5 p-6 rounded-3xl overflow-x-auto flex justify-center mb-8 border border-white/5 shadow-inner" />;
};

export default function CourseViewer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentModule, setCurrentModule] = useState(0);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isReading, setIsReading] = useState(false);
    const [showQuestion, setShowQuestion] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [expandedVocab, setExpandedVocab] = useState(false);

    const synthRef = useRef(window.speechSynthesis);
    const utteranceRef = useRef(null);

    // Stop audio when unmounting or changing course
    useEffect(() => {
        return () => {
            if (synthRef.current) synthRef.current.cancel();
        };
    }, []);

    // Stop audio explicitly when slide changes
    useEffect(() => {
        stopReading();
    }, [currentModule, currentSlide]);

    useEffect(() => {
        fetchCourse();
        const interval = setInterval(() => {
            if (course?.status === 'generating') {
                fetchCourse();
            }
        }, 2000); // Poll every 2 seconds
        return () => clearInterval(interval);
    }, [id, course?.status]);

    async function fetchCourse() {
        try {
            const { data } = await api.get(`/api/courses/${id}`);
            setCourse(data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    }

    const slide = course?.modules?.[currentModule]?.slides?.[currentSlide];

    function startReading() {
        if (!slide?.aiExplanation) return;

        // Ensure we cancel any previous speech
        synthRef.current.cancel();
        setIsReading(false);

        // Small timeout to ensure clean state
        setTimeout(() => {
            const utter = new SpeechSynthesisUtterance(slide.aiExplanation);
            utter.rate = 1.0;
            utter.pitch = 1.0;
            utter.onstart = () => setIsReading(true);
            utter.onend = () => setIsReading(false);
            utter.onerror = (e) => {
                console.error('Speech error:', e);
                setIsReading(false);
            };
            utteranceRef.current = utter;
            synthRef.current.speak(utter);
        }, 50);
    }

    function stopReading() {
        if (synthRef.current) synthRef.current.cancel();
        setIsReading(false);
    }

    function handleNext() {
        if (!course) return;
        const totalModules = course.modules.length;
        const totalSlides = course.modules[currentModule].slides.length;

        if (currentSlide < totalSlides - 1) {
            setCurrentSlide(prev => prev + 1);
            resetSlide();
        } else if (currentModule < totalModules - 1) {
            setCurrentModule(prev => prev + 1);
            setCurrentSlide(0);
            resetSlide();
        }
    }

    function handlePrev() {
        if (currentSlide > 0) {
            setCurrentSlide(prev => prev - 1);
            resetSlide();
        } else if (currentModule > 0) {
            setCurrentModule(prev => prev - 1);
            setCurrentSlide(course.modules[currentModule - 1].slides.length - 1);
            resetSlide();
        }
    }

    function resetSlide() {
        stopReading();
        setShowQuestion(false);
        setSelectedOption(null);
        setIsAnswered(false);
    }

    if (loading) return (
        <div className="min-h-screen bg-[#07020b] flex flex-col items-center justify-center">
            <FiRefreshCw className="animate-spin text-indigo-500 mb-4" size={48} />
            <p className="text-gray-500 font-bold tracking-widest uppercase text-xs">Accessing Neural Database...</p>
        </div>
    );

    if (course?.status === 'generating') return (
        <div className="min-h-screen bg-[#07020b] flex flex-col items-center justify-center p-6 text-center">
            <div className="w-40 h-40 relative mb-12">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 border-[6px] border-indigo-500/10 border-t-indigo-500 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <FiCpu className="animate-pulse text-indigo-500" size={48} />
                </div>
            </div>
            <h2 className="text-4xl font-black text-white mb-6">Course Synthesis...</h2>
            <p className="text-gray-400 max-w-md mx-auto text-lg leading-relaxed">Our AI is meticulously architecting your {course.topic} curriculum. Stay tuned for a masterpiece.</p>
            <button onClick={() => navigate('/dashboard')} className="mt-12 px-10 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-black uppercase tracking-widest text-xs">Wait in Dashboard</button>
        </div>
    );

    if (course?.status === 'failed') return (
        <div className="min-h-screen bg-[#07020b] flex flex-col items-center justify-center p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center mb-8 border border-red-500/20">
                <FiX className="text-red-500" size={48} />
            </div>
            <h2 className="text-3xl font-black text-white mb-4">Synthesis Failed</h2>
            <p className="text-gray-400 max-w-md mx-auto mb-8">Something went wrong during the course generation. Please try again with a different topic or subject.</p>
            <button onClick={() => navigate('/create-course')} className="px-10 py-4 rounded-2xl bg-indigo-500 hover:bg-indigo-600 transition-all font-black uppercase tracking-widest text-xs">New Course</button>
        </div>
    );

    if (!course || !course.modules || course.modules.length === 0) return (
        <div className="min-h-screen bg-[#07020b] flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-2xl font-black text-white mb-4">No content found</h2>
            <p className="text-gray-400 mb-8">This course seems to be empty. Try refreshing or creating a new one.</p>
            <button onClick={() => navigate('/dashboard')} className="px-10 py-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-black uppercase tracking-widest text-xs">Back to Dashboard</button>
        </div>
    );

    if (!slide) return (
        <div className="min-h-screen bg-[#07020b] flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-2xl font-black text-white mb-4">Slide not available</h2>
            <button onClick={() => { setCurrentModule(0); setCurrentSlide(0); }} className="px-10 py-4 rounded-2xl bg-indigo-500 transition-all font-black uppercase tracking-widest text-xs">Reset View</button>
        </div>
    );

    const totalModules = course.modules.length;
    const progress = totalModules > 0 ? ((currentModule * 3 + currentSlide + 1) / (totalModules * 3)) * 100 : 0;

    return (
        <main className="min-h-screen bg-[#07020b] text-white">
            {/* Immersive Top Bar */}
            <div className="fixed top-0 left-0 w-full z-50">
                <div className="h-1.5 bg-white/5 w-full">
                    <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                    />
                </div>
                <div className="bg-[#07020b]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/5 rounded-full transition-all"><FiChevronLeft size={24} /></button>
                        <div>
                            <h4 className="text-sm font-black truncate max-w-[200px] md:max-w-md">{course.title}</h4>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Module {currentModule + 1} • {slide.title}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex flex-col items-end">
                            <span className="text-[10px] font-black text-indigo-400">MASTERY SCORE</span>
                            <span className="text-xs font-bold">86% Efficiency</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <FiAward size={20} className="text-indigo-400" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-28 pb-12 px-4 max-w-7xl mx-auto grid lg:grid-cols-12 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-8 space-y-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${currentModule}-${currentSlide}`}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            className="glass p-10 md:p-14 rounded-[3.5rem] border-white/5 shadow-2xl relative"
                        >
                            {/* Visual Layer */}
                            {slide.visuals?.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="mb-12 group relative rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl"
                                >
                                    <img
                                        src={slide.visuals[0]}
                                        alt="Visual Reference"
                                        className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                </motion.div>
                            )}

                            {/* Mermaid Diagram */}
                            {slide.mermaidDiagram && (
                                <div className="mb-12">
                                    <div className="flex items-center gap-2 mb-4">
                                        <FiCpu className="text-indigo-400" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Interactive Mind Map</span>
                                    </div>
                                    <Mermaid chart={slide.mermaidDiagram} />
                                </div>
                            )}

                            {/* Markdown Content */}
                            <div className="prose prose-invert max-w-none mb-12">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        p: ({ children }) => <p className="text-xl leading-relaxed text-gray-200 mb-6">{children}</p>,
                                        h1: ({ children }) => <h1 className="text-4xl font-black mb-8 text-white">{children}</h1>,
                                        h2: ({ children }) => <h2 className="text-2xl font-black mt-12 mb-6 text-indigo-400">{children}</h2>,
                                        li: ({ children }) => <li className="text-lg text-gray-300 mb-2 list-disc ml-6">{children}</li>,
                                        strong: ({ children }) => <strong className="text-white font-black">{children}</strong>
                                    }}
                                >
                                    {slide.content}
                                </ReactMarkdown>
                            </div>

                            {/* Analogy & Fun Fact Row */}
                            <div className="grid md:grid-cols-2 gap-6 mt-12">
                                {slide.realWorldAnalogy && (
                                    <div className="p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 flex gap-4">
                                        <div className="shrink-0 w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                                            <FiStar className="text-indigo-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1">Analogy</h4>
                                            <p className="text-sm text-gray-300 leading-relaxed italic">"{slide.realWorldAnalogy}"</p>
                                        </div>
                                    </div>
                                )}
                                {slide.funFact && (
                                    <div className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex gap-4">
                                        <div className="shrink-0 w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center">
                                            <span className="text-xl">💡</span>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1">Did you know?</h4>
                                            <p className="text-sm text-gray-300 leading-relaxed">{slide.funFact}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Assessment Popper */}
                            {slide.interactiveQuestion && (
                                <div className="mt-12 pt-12 border-t border-white/5">
                                    {!showQuestion ? (
                                        <button
                                            onClick={() => setShowQuestion(true)}
                                            className="w-full group flex items-center justify-center gap-3 py-6 rounded-3xl bg-white/5 border border-white/10 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all"
                                        >
                                            <FiCheckCircle className="text-green-500" size={24} />
                                            <span className="font-black uppercase tracking-widest text-sm">Self-Assessment Ready</span>
                                            <FiArrowRight className="group-hover:translate-x-2 transition-transform" />
                                        </button>
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="bg-indigo-500/5 border border-indigo-500/20 p-8 rounded-3xl space-y-6"
                                        >
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-2xl font-black">{slide.interactiveQuestion.question}</h3>
                                                <button onClick={() => setShowQuestion(false)} className="text-gray-500 hover:text-white"><FiX size={20} /></button>
                                            </div>
                                            <div className="grid gap-4">
                                                {slide.interactiveQuestion.options.map((opt, i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => {
                                                            if (!isAnswered) {
                                                                setSelectedOption(opt);
                                                                setIsAnswered(true);
                                                            }
                                                        }}
                                                        className={`w-full p-5 rounded-2xl text-left transition-all border-2 flex items-center justify-between ${isAnswered
                                                            ? opt === slide.interactiveQuestion.answer
                                                                ? 'bg-green-500/10 border-green-500/50 text-green-400'
                                                                : opt === selectedOption
                                                                    ? 'bg-red-500/10 border-red-500/50 text-red-400'
                                                                    : 'bg-white/5 border-transparent opacity-30 shadow-none'
                                                            : 'bg-white/5 border-white/5 hover:border-indigo-500/30 hover:bg-white/10'
                                                            }`}
                                                    >
                                                        <span className="font-bold">{opt}</span>
                                                        {isAnswered && opt === slide.interactiveQuestion.answer && <FiCheckCircle size={24} />}
                                                    </button>
                                                ))}
                                            </div>
                                            {isAnswered && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="mt-8 p-6 rounded-2xl bg-white/5 border border-white/10 flex gap-4"
                                                >
                                                    <FiInfo className="text-indigo-400 shrink-0 mt-1" size={20} />
                                                    <p className="text-sm text-gray-400 leading-relaxed font-medium">{slide.interactiveQuestion.explanation}</p>
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Controls */}
                    <div className="flex items-center justify-between px-6">
                        <motion.button
                            whileHover={{ scale: 1.1, x: -5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handlePrev}
                            disabled={currentModule === 0 && currentSlide === 0}
                            className="p-6 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 transition-all disabled:opacity-20"
                        >
                            <FiChevronLeft size={32} />
                        </motion.button>

                        <div className="flex gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={isReading ? stopReading : startReading}
                                className={`flex items-center gap-4 px-12 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs transition-all shadow-xl ${isReading ? 'bg-indigo-500 shadow-indigo-500/40 text-white' : 'bg-white/10 border border-white/10 hover:bg-white/20'}`}
                            >
                                {isReading ? <FiPause size={24} className="animate-pulse" /> : <FiVolume2 size={24} />}
                                <span>{isReading ? 'Reading' : 'Audible'}</span>
                            </motion.button>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.1, x: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleNext}
                            disabled={currentModule === course.modules.length - 1 && currentSlide === course.modules[currentModule].slides.length - 1}
                            className="p-6 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white transition-all shadow-xl shadow-indigo-500/30 disabled:opacity-20"
                        >
                            <FiChevronRight size={32} />
                        </motion.button>
                    </div>
                </div>

                {/* Intelligent Sidebar */}
                <aside className="lg:col-span-4 space-y-6">
                    {/* Course Hierarchy */}
                    <div className="glass p-8 rounded-[3rem] border-white/5 shadow-2xl">
                        <h3 className="text-xl font-black mb-8 flex items-center gap-3">
                            <span className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                            Syllabus Flow
                        </h3>
                        <div className="space-y-6">
                            {course.modules.map((m, mIdx) => (
                                <div key={mIdx} className="space-y-3">
                                    <div className={`p-4 rounded-2xl transition-all flex items-center justify-between ${mIdx === currentModule ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-white/2 opacity-60'}`}>
                                        <div>
                                            <h4 className="font-black text-xs uppercase tracking-widest text-indigo-400 mb-1">Module 0{mIdx + 1}</h4>
                                            <h5 className="font-bold text-sm">{m.title}</h5>
                                        </div>
                                        {mIdx < currentModule && <FiCheckCircle className="text-green-500" size={18} />}
                                    </div>
                                    {mIdx === currentModule && (
                                        <div className="pl-4 space-y-2">
                                            {m.slides.map((s, sIdx) => (
                                                <button
                                                    key={sIdx}
                                                    onClick={() => { setCurrentSlide(sIdx); resetSlide(); }}
                                                    className={`w-full text-left p-3 rounded-xl text-xs font-bold transition-all border ${sIdx === currentSlide ? 'bg-white/10 border-white/10' : 'bg-transparent border-transparent hover:bg-white/5 text-gray-500 hover:text-white'}`}
                                                >
                                                    {sIdx + 1}. {s.title}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Vocabulary Browser */}
                    {slide.vocabulary?.length > 0 && (
                        <div className="glass p-8 rounded-[3rem] border-white/5 shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-black flex items-center gap-3">
                                    <span className="w-1.5 h-6 bg-purple-500 rounded-full" />
                                    Vocabulary
                                </h3>
                                <button onClick={() => setExpandedVocab(!expandedVocab)} className="text-gray-500">
                                    {expandedVocab ? <FiChevronUp /> : <FiChevronDown />}
                                </button>
                            </div>
                            <div className={`space-y-4 overflow-hidden transition-all duration-500 ${expandedVocab ? 'max-h-[500px]' : 'max-h-[120px]'}`}>
                                {slide.vocabulary.map((v, i) => (
                                    <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5">
                                        <h5 className="font-black text-xs text-purple-400 uppercase mb-1">{v.term}</h5>
                                        <p className="text-[11px] text-gray-400 leading-relaxed font-medium">{v.definition}</p>
                                    </div>
                                ))}
                            </div>
                            {!expandedVocab && slide.vocabulary.length > 2 && (
                                <div className="mt-4 text-center">
                                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.2em]">+{slide.vocabulary.length - 2} more terms</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Learning Path Summary */}
                    <div className="glass p-8 rounded-[3rem] border-white/5 shadow-2xl bg-gradient-to-br from-indigo-500/5 to-transparent">
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                <FiStar className="text-indigo-400" size={28} />
                            </div>
                            <div>
                                <h4 className="font-black text-sm uppercase tracking-widest">Mastery Status</h4>
                                <p className="text-xs text-gray-500 mt-2 leading-relaxed">You are on the path to becoming an expert in {course.topic}. Keep it up!</p>
                            </div>
                            <div className="w-full pt-4 space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-indigo-400">
                                    <span>Progress</span>
                                    <span>{Math.round(progress)}%</span>
                                </div>
                                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-indigo-500" />
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    );
}
