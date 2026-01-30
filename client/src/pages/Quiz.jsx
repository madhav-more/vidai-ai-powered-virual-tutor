import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiLoader, FiChevronRight, FiRefreshCcw, FiStar,
  FiCheckCircle, FiXCircle, FiAward, FiCpu,
  FiBookOpen, FiZap, FiArrowLeft, FiCheck, FiInfo
} from "react-icons/fi";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from "../lib/api";

export default function Quiz() {
  const [subject, setSubject] = useState("Science");
  const [classLevel, setClassLevel] = useState(10);
  const [chapter, setChapter] = useState("Chemical Reactions and Equations");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function load() {
    setLoading(true);
    setStatusMsg("Crafting your custom quiz...");
    setQuiz(null);
    setResult(null);
    setAnswers([]);
    setShowReview(false);

    try {
      const { data } = await api.post('/api/quizzes/generate', {
        subject,
        classLevel,
        chapter
      });

      setQuiz(data);
      setAnswers(Array(data.questions.length).fill(null));
      setStatusMsg("");
    } catch (err) {
      console.error("Quiz generation failed:", err);
      setStatusMsg("Failed to generate quiz. Try again!");
    } finally {
      setLoading(false);
    }
  }

  async function submit() {
    if (!quiz || answers.includes(null)) {
      alert("Please answer all questions before submitting!");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/quizzes/submit', {
        quizId: quiz._id,
        answers
      });

      const corrected = quiz.questions.map((q, i) => {
        const selected = answers[i];
        const correct = q.answer;
        return {
          q: q.q,
          options: q.options,
          selected,
          correct,
          explanation: q.explanation,
        };
      });

      setResult({ score: data.score, total: data.total, corrected });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Submission failed", err);
      alert("Failed to submit answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setQuiz(null);
    setAnswers([]);
    setResult(null);
    setShowReview(false);
    setStatusMsg("");
  }

  const btnBase = "px-6 py-3 rounded-2xl font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg";

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-4 md:p-8 font-sans selection:bg-indigo-500/30">
      {/* Background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: 5, scale: 1.05 }}
              className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/20 shadow-inner"
            >
              <FiStar size={32} className="text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white italic">VidAI Quiz Maker</h1>
              <p className="text-indigo-300/60 font-black uppercase tracking-[0.2em] text-[10px]">Challenge Your Intelligence 🚀</p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            <button
              onClick={resetAll}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-gray-400 font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2"
              title="Reset"
            >
              <FiRefreshCcw size={14} /> Reset
            </button>
          </div>
        </header>

        {/* Setup Phase */}
        {!quiz && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-8 md:p-12 rounded-[2.5rem] border-white/10 shadow-3xl text-center space-y-8"
          >
            <div className="max-w-2xl mx-auto space-y-8">
              <h2 className="text-3xl font-black text-white">Generate Your Masterpiece Quiz</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-2">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none cursor-pointer text-lg font-bold"
                  >
                    {["Science", "Mathematics", "English", "Social Studies", "EVS"].map((s) => (
                      <option key={s} value={s} className="bg-[#1a1d24]">{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-2">Class Level</label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none cursor-pointer text-lg font-bold"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                      <option key={c} value={c} className="bg-[#1a1d24]">Grade {c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/30 pl-2">Specific Chapter or Topic</label>
                <div className="relative group">
                  <input
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-lg font-bold group-hover:bg-white/10"
                    placeholder="Enter chapter name..."
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-indigo-500 transition-colors">
                    <FiBookOpen size={20} />
                  </div>
                </div>
              </div>

              <button
                onClick={load}
                disabled={loading}
                className={`${btnBase} w-full py-5 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:from-indigo-600 hover:via-purple-700 hover:to-pink-600 shadow-indigo-500/25 text-lg`}
              >
                {loading ? <FiLoader className="animate-spin" size={24} /> : (
                  <>
                    <FiZap size={20} fill="currentColor" />
                    <span>Generate AI Quiz</span>
                  </>
                )}
              </button>

              <AnimatePresence>
                {statusMsg && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-sm font-bold text-indigo-400 animate-pulse tracking-widest uppercase"
                  >
                    {statusMsg}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Quiz & Results Phase */}
        {quiz && (
          <div className="space-y-8 pb-20">
            {/* Progress Header */}
            {!result && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass p-6 rounded-[2rem] border-white/10 flex items-center justify-between sticky top-4 z-20 backdrop-blur-3xl shadow-2xl"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-indigo-400 border border-white/5 font-black">
                    {answers.filter(a => a !== null).length}
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white/40">Questions Progress</h3>
                    <div className="flex gap-1 mt-1">
                      {quiz.questions.map((_, i) => (
                        <div key={i} className={`h-1 rounded-full transition-all duration-500 ${answers[i] !== null ? 'w-4 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'w-2 bg-white/10'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={submit}
                  disabled={answers.includes(null) || submitting}
                  className={`px-6 py-2 rounded-[1rem] font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${answers.includes(null) || submitting
                      ? 'bg-white/5 text-white/20'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 active:scale-95'
                    }`}
                >
                  {submitting ? <FiLoader className="animate-spin" /> : <FiCheckCircle />}
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </motion.div>
            )}

            {/* Score Summary View (Shown immediately after submit) */}
            {result && !showReview && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Score Card */}
                  <div className="p-10 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 border border-white/10 text-center relative overflow-hidden flex flex-col items-center justify-center shadow-3xl">
                    <div className="absolute top-0 right-0 p-8">
                      <FiAward className="text-white/10" size={120} />
                    </div>
                    <div className="relative z-10 w-full space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-200/60 mb-2">Examination Success</h3>
                      <div className="flex items-baseline justify-center gap-1">
                        <motion.span
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-9xl font-black text-white tracking-tighter"
                        >
                          {result.score}
                        </motion.span>
                        <span className="text-2xl font-black text-indigo-400">/ {result.total}</span>
                      </div>
                      <div className="pt-6">
                        <div className="w-full bg-black/20 h-4 rounded-full overflow-hidden border border-white/5 relative shadow-inner">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(result.score / result.total) * 100}%` }}
                            transition={{ duration: 1.5, type: 'spring' }}
                            className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
                          />
                        </div>
                        <div className="flex justify-between mt-3 px-2">
                          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Accuracy Level</span>
                          <span className="text-sm font-black text-cyan-400">{Math.round((result.score / result.total) * 100)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Feedback Card */}
                  <div className="p-10 rounded-[2.5rem] bg-[#1a1d24] border border-white/5 shadow-2xl flex flex-col justify-center space-y-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl ${result.score === result.total ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' :
                          result.score >= result.total / 2 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' :
                            'bg-rose-500/20 text-rose-400 border border-rose-500/20'
                        }`}>
                        <FiAward size={32} />
                      </div>
                      <div>
                        <h4 className="text-xl font-black text-white">VidAI Performance Analysis</h4>
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Real-time Evaluation</span>
                      </div>
                    </div>
                    <p className="text-xl text-gray-300 font-medium leading-relaxed italic">
                      {result.score === result.total
                        ? "Absolute perfection! You've mastered every detail of this topic. Ready for a harder challenge? 🚀"
                        : result.score >= result.total / 2
                          ? "Splendid effort! You've captured the core concepts perfectly. Just a few refinements away from mastery! ✨"
                          : "A commendable start! Learning is about persistence. Review your mistakes and you will rise to the top! 📚"}
                    </p>
                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => setShowReview(true)}
                        className="flex-1 px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-[10px] transition-all border border-white/5 flex items-center justify-center gap-2"
                      >
                        <FiBookOpen size={16} />
                        Detailed Review
                      </button>
                      <button
                        onClick={resetAll}
                        className="flex-1 px-6 py-4 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase tracking-widest text-[10px] transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                      >
                        <FiRefreshCcw size={16} />
                        New Test
                      </button>
                    </div>
                  </div>
                </div>

                <div className="glass p-8 rounded-[2rem] border-white/10 text-center bg-indigo-500/5">
                  <h4 className="text-sm font-black text-white/50 uppercase tracking-[0.2em] mb-4">Mastery Breakdown</h4>
                  <div className="flex flex-wrap justify-center gap-8">
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-emerald-400">{result.score}</span>
                      <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Correct</span>
                    </div>
                    <div className="w-px h-12 bg-white/5" />
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-rose-400">{result.total - result.score}</span>
                      <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Incorrect</span>
                    </div>
                    <div className="w-px h-12 bg-white/5" />
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black text-cyan-400">{result.total}</span>
                      <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Total</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Questions List (Hidden if result is shown and showReview is false) */}
            {(!result || showReview) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {showReview && (
                  <div className="flex items-center justify-between px-4">
                    <button
                      onClick={() => setShowReview(false)}
                      className="flex items-center gap-2 text-indigo-400 font-bold text-sm hover:text-indigo-300 transition-colors"
                    >
                      <FiArrowLeft /> Back to Summary
                    </button>
                    <span className="text-xs font-black uppercase tracking-widest text-white/30">Question-by-Question Review</span>
                  </div>
                )}

                {quiz.questions.map((q, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`glass p-8 md:p-10 rounded-[2.5rem] border-white/10 shadow-xl overflow-hidden relative ${result && result.corrected[i].selected === result.corrected[i].correct ? 'border-emerald-500/20' :
                        result ? 'border-rose-500/20' : ''
                      }`}
                  >
                    <div className="flex flex-col md:flex-row items-start gap-6 md:gap-8">
                      <div className={`w-14 h-14 md:w-16 md:h-16 shrink-0 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg border border-white/10 ${result && result.corrected[i].selected === result.corrected[i].correct ? 'bg-emerald-500/20 text-emerald-400' :
                          result ? 'bg-rose-500/20 text-rose-400' :
                            'bg-white/5 text-indigo-400'
                        }`}>
                        {result ? (
                          result.corrected[i].selected === result.corrected[i].correct ? <FiCheck size={28} /> : <FiXCircle size={28} />
                        ) : i + 1}
                      </div>

                      <div className="flex-1 space-y-6">
                        <h3 className="text-xl md:text-2xl font-black text-white leading-tight">{q.q}</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {q.options.map((opt, idx) => {
                            const isSelected = answers[i] === idx;
                            const isCorrect = result && result.corrected[i].correct === idx;
                            const isWrong = result && result.corrected[i].selected === idx && !isCorrect;

                            return (
                              <button
                                key={idx}
                                onClick={() => {
                                  if (!result) {
                                    setAnswers(prev => {
                                      const next = [...prev];
                                      next[i] = idx;
                                      return next;
                                    });
                                  }
                                }}
                                disabled={!!result}
                                className={`text-left px-6 py-4 rounded-2xl border-2 transition-all font-bold group relative overflow-hidden ${isSelected && !result ? 'bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-500/20' :
                                    isCorrect ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/20' :
                                      isWrong ? 'bg-rose-500 border-rose-400 shadow-lg shadow-rose-500/20' :
                                        'bg-white/5 border-transparent hover:border-white/10 hover:bg-white/10 text-white/70'
                                  }`}
                              >
                                {isSelected && !result && (
                                  <motion.div layoutId={`selector-${i}`} className="absolute inset-0 bg-indigo-500/10 pointer-events-none" />
                                )}
                                <div className="flex justify-between items-center relative z-10">
                                  <span>{opt}</span>
                                  {(isCorrect || (isSelected && !result)) && <FiCheck className="shrink-0" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* AI Explanation Reveal */}
                        {result && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="pt-6 border-t border-white/5 mt-6"
                          >
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                <FiInfo size={16} />
                              </div>
                              <span className="font-black text-[10px] uppercase tracking-widest text-indigo-400">Concept Explanation</span>
                            </div>
                            <div className="text-gray-300 leading-relaxed font-medium bg-white/5 p-6 rounded-3xl border border-white/5 shadow-inner prose prose-invert max-w-none">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {result.corrected[i].explanation}
                              </ReactMarkdown>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {!result && (
                  <div className="flex justify-center pt-8">
                    <button
                      onClick={submit}
                      disabled={answers.includes(null) || submitting}
                      className={`${btnBase} px-12 py-5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/25 text-lg disabled:opacity-30`}
                    >
                      {submitting ? <FiLoader className="animate-spin" /> : <FiCheckCircle />}
                      <span>{submitting ? 'Authenticating Answers...' : 'Submit Final Quiz'}</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
