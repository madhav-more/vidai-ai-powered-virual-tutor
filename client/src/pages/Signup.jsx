import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';

export default function Signup() {
  const { signup, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [classLevel, setClassLevel] = useState(6);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const starsRef = useRef(null);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await signup({ name, email, password, classLevel: Number(classLevel) });
    if (res.ok) navigate('/dashboard');
    else setError(res.error);
  }

  // 🌠 GSAP background stars animation
  useEffect(() => {
    const canvas = starsRef.current;
    const ctx = canvas.getContext('2d');
    let stars = [];
    const numStars = 160;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
      });
    }

    function drawStars() {
      ctx.clearRect(0, 0, w, h);
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, "#0a0014");
      gradient.addColorStop(1, "#1a0033");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#fff";
      stars.forEach((s) => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        s.x += s.dx;
        s.y += s.dy;
        if (s.x < 0 || s.x > w) s.dx *= -1;
        if (s.y < 0 || s.y > h) s.dy *= -1;
      });
      requestAnimationFrame(drawStars);
    }
    drawStars();
  }, []);

  return (
    <main className="relative flex flex-col lg:flex-row items-center justify-center min-h-screen overflow-hidden text-white">
      {/* ✨ Starry Background */}
      <canvas
        ref={starsRef}
        className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#050011] via-[#0a0a1a] to-[#1a0033] -z-10"
      />

      {/* 🔮 Animated Aura Glow */}
      <div className="absolute w-[750px] h-[750px] bg-yellow-500/10 blur-[200px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse -z-10" />

      {/* 🕉️ Left Side Form */}
      <motion.div
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="w-full lg:w-1/2 max-w-md px-8 py-10 backdrop-blur-2xl bg-white/10 rounded-3xl border border-white/20 shadow-[0_0_60px_rgba(255,215,0,0.2)] mx-6 my-10 lg:my-0 relative z-10"
      >
        {/* 🌟 KrishGuru Header */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="text-center text-3xl font-extrabold mb-8 bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-600 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(255,200,0,0.5)]"
        >
          VidAI – AI Powered Virtual Tutor
        </motion.h1>

        <h2 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-[#ffd700] to-[#ffae00] bg-clip-text text-transparent">
          Create Your Account
        </h2>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 mb-2 text-center">
            {error}
          </motion.p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <motion.input
            whileFocus={{ scale: 1.03, borderColor: '#ffd700' }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <motion.input
            whileFocus={{ scale: 1.03, borderColor: '#ffd700' }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <motion.input
            whileFocus={{ scale: 1.03, borderColor: '#ffd700' }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <motion.select
            whileFocus={{ scale: 1.03 }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((cls) => (
              <option key={cls} value={cls} className="text-black">
                Class {cls}
              </option>
            ))}
          </motion.select>

          {/* 🪄 Golden Animated Button */}
          <motion.button
            disabled={loading}
            whileHover={{
              scale: 1.08,
              boxShadow: '0 0 25px rgba(255,215,0,0.6)',
            }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-full relative px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-[#ffd700] via-[#ffae00] to-[#ff8800] text-black overflow-hidden"
          >
            <span className="relative z-10">{loading ? 'Signing up...' : 'Sign Up'}</span>
            <motion.span
              className="absolute inset-0 border-2 border-yellow-400 rounded-xl"
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </motion.button>
        </form>

        <p className="text-sm mt-5 text-center text-white/70">
          Already have an account?{' '}
          <Link className="text-yellow-400 font-semibold hover:underline" to="/login">
            Login
          </Link>
        </p>
      </motion.div>

      {/* 🪶 Right Side Image */}
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
        className="hidden lg:flex w-1/2 items-center justify-center"
      >
        <motion.img
          src="/home3.png"
          
          alt="Learning illustration"
          className="max-w-lg w-[60%] drop-shadow-[0_0_50px_rgba(255,215,0,0.4)] rounded-3xl"
          whileHover={{ scale: 1.06, rotate: 1 }}
          transition={{ type: 'spring', stiffness: 120 }}
        />
      </motion.div>
    </main>
  );
}
