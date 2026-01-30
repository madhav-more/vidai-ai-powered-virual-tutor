import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';

export default function Login() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const starsRef = useRef(null);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.ok) navigate('/dashboard');
    else setError(res.error);
  }

  // Animated starry background
  useEffect(() => {
    const canvas = starsRef.current;
    const ctx = canvas.getContext('2d');
    let stars = [];
    const numStars = 150;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
      });
    }

    function drawStars() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'white';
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
      {/* Starry Background */}
      <canvas
        ref={starsRef}
        className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black via-[#0a0a1a] to-[#1a0033] -z-10"
      />

      {/* Glowing Aura */}
      <div className="absolute w-[700px] h-[700px] bg-amber-500/20 blur-[180px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse -z-10" />

      {/* Left Side Form */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="w-full lg:w-1/2 max-w-md px-8 py-10 backdrop-blur-2xl bg-white/10 rounded-3xl border border-white/20 shadow-2xl mx-6 my-10 lg:my-0"
      >
        {/* Title */}
        <h1 className="text-4xl font-extrabold text-center mb-2 bg-gradient-to-r from-yellow-400 to-amber-600 bg-clip-text text-transparent tracking-wide">
          VidAi
        </h1>
        <p className="text-center text-sm text-yellow-300/80 mb-8 font-semibold">
          AI Powered Virtual Tutor
        </p>

        <h2 className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Welcome Back 👋
        </h2>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-400 mb-2 text-center"
          >
            {error}
          </motion.p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <motion.input
            whileFocus={{ scale: 1.02, borderColor: '#facc15' }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-300"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <motion.input
            whileFocus={{ scale: 1.02, borderColor: '#facc15' }}
            transition={{ duration: 0.3 }}
            className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-300"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <motion.button
            disabled={loading}
            whileHover={{
              scale: 1.05,
              boxShadow: '0 0 30px rgba(255, 215, 0, 0.5)',
              background:
                'linear-gradient(90deg, #facc15 0%, #d97706 50%, #facc15 100%)',
            }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 font-semibold text-black shadow-lg hover:shadow-yellow-400/50 transition-all"
          >
            {loading ? 'Logging in...' : 'Login'}
          </motion.button>
        </form>

        <p className="text-sm mt-5 text-center text-white/70">
          Don’t have an account?{' '}
          <Link className="text-yellow-400 font-semibold hover:underline" to="/signup">
            Sign up
          </Link>
        </p>
      </motion.div>

      {/* Right Side Image */}
      <motion.div
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
        className="hidden lg:flex w-1/2 items-center justify-center"
      >
        <motion.img
          src="/home3.png"
          alt="KrishGuru Illustration"
          className="max-w-lg w-[50%] drop-shadow-[0_0_50px_rgba(255,215,0,0.5)] rounded-3xl"
          whileHover={{ scale: 1.05, rotate: 1 }}
          transition={{ type: 'spring', stiffness: 120 }}
        />
      </motion.div>
    </main>
  );
}
