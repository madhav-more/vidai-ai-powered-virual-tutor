import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

/**
 * Landing.jsx
 * Single-file component that:
 * - Creates a full-universe animated background with a starfield (canvas)
 * - Left: impactful animated headline + subtext and CTA buttons (Links unchanged)
 * - Right (desktop): polished image reveal from /home.png
 * - Mobile: image moves to background behind the text
 * - Buttons include an animated SVG ring that completes one rotation on hover
 * - Injects required CSS at runtime (so it's a single file)
 *
 * Notes: keep /public/home.png in place.
 */

export default function Landing() {
  const headline = "Empowering Every Student with AI";
  const container = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.035 },
    },
  };

  const charVariant = {
    hidden: { opacity: 0, y: 12, rotate: -6, scale: 0.96 },
    show: {
      opacity: 1,
      y: 0,
      rotate: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 600, damping: 28 },
    },
  };

  const paragraphVariant = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.8 } },
  };

  const imgVariant = {
    hidden: { opacity: 0, scale: 0.92, y: 18, rotate: -2 },
    show: { opacity: 1, scale: 1, y: 0, rotate: 0, transition: { duration: 1 } },
    hover: { y: -10, scale: 1.04, rotate: 0.6, transition: { duration: 0.45 } },
  };

  const glowPulse = {
    animate: {
      boxShadow: [
        "0 6px 30px rgba(99,102,241,0.08)",
        "0 18px 60px rgba(99,102,241,0.16)",
        "0 6px 30px rgba(99,102,241,0.08)",
      ],
      transition: { duration: 6, repeat: Infinity, repeatType: "mirror" },
    },
  };

  // Inject CSS once
  useEffect(() => {
    const styleId = "landing-single-file-styles";
    if (document.getElementById(styleId)) return;
    const css = `
    :root{
      --accent-a: #7dd3fc; /* cyan */
      --accent-b: #7c3aed; /* purple */
      --accent-c: #fde68a; /* saffron-ish */
      --text-strong: rgba(255,255,255,0.98);
      --text-muted: rgba(255,255,255,0.8);
    }

    /* basic reset for this component */
    .krish-landing * { box-sizing: border-box; }

    /* full-screen container */
    .krish-landing {
      position: relative;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      color: var(--text-strong);
      overflow-x: hidden;
      overflow-y: auto;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
      background: #020617;
    }

    /* canvas covers whole background */
    .krish-starfield {
      position: fixed;
      inset: 0;
      z-index: 0;
      display:block;
      width:100%;
      height:100%;
      pointer-events: none;
    }

    /* deep-universe gradient overlay for color */
    .krish-universe-overlay {
      position: fixed;
      inset: 0;
      z-index: 1;
      background:
        radial-gradient(1200px 600px at 10% 20%, rgba(124,58,237,0.10), transparent 8%),
        radial-gradient(1000px 500px at 85% 80%, rgba(125,211,252,0.06), transparent 10%),
        linear-gradient(180deg, rgba(0,6,23,0.6), rgba(6,8,23,0.45));
      mix-blend-mode: screen;
      pointer-events: none;
    }

    /* glass panel */
    .krish-panel {
      position: relative;
      z-index: 5;
      width: min(1120px, 94%);
      margin: 120px auto 40px auto;
      border-radius: 24px;
      padding: 36px;
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(12px) saturate(120%);
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
      overflow: visible;
    }

    @media (min-width: 768px) {
      .krish-panel { grid-template-columns: 1fr 420px; padding: 48px; gap: 36px; }
    }

    .krish-left { z-index: 6; display:flex; flex-direction:column; gap:18px; align-items:flex-start; text-align:left; }
    .krish-right { z-index: 6; display:flex; align-items:center; justify-content:center; position:relative; }

    /* headline styling */
    .krish-headline {
      font-weight: 800;
      line-height: 1.02;
      letter-spacing: -0.01em;
      font-size: 2.2rem;
      color: transparent;
      -webkit-text-stroke: 0.4px rgba(255,255,255,0.06);
    }
    @media (min-width:768px){
      .krish-headline { font-size: 3.6rem; }
    }

    /* gradient fill for headline via bg-clip */
    .krish-gradient-text {
      background-image: linear-gradient(90deg, var(--accent-a), #60a5fa 35%, var(--accent-b) 75%, var(--accent-c) 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      text-shadow: 0 6px 30px rgba(99,102,241,0.08);
    }

    /* subtext */
    .krish-sub {
      color: var(--text-muted);
      font-size: 1.05rem;
      max-width: 56ch;
    }

    /* CTA group */
    .krish-ctas { display:flex; gap:12px; margin-top:8px; flex-wrap:wrap; align-items:center; }

    /* primary button with rotating SVG ring animation */
    .cta-btn {
      position: relative;
      display: inline-flex;
      align-items:center;
      justify-content:center;
      gap:10px;
      padding: 12px 20px;
      border-radius: 999px;
      font-weight:700;
      cursor:pointer;
      user-select:none;
      -webkit-tap-highlight-color: transparent;
      overflow: visible;
      transform-origin:center;
      background: linear-gradient(90deg, rgba(124,58,237,0.18), rgba(125,211,252,0.08));
      border: 1px solid rgba(255,255,255,0.08);
      color: var(--text-strong);
      backdrop-filter: blur(6px);
      transition: transform 240ms cubic-bezier(.2,.9,.3,1), box-shadow 240ms;
      box-shadow: 0 8px 30px rgba(124,58,237,0.08);
    }

    .cta-btn:active { transform: translateY(1px) scale(0.995); }

    /* small subtle shine line inside */
    .cta-label { position: relative; z-index: 4; }

    /* SVG ring positioned absolutely */
    .cta-ring {
      position:absolute;
      right:-8px;
      height: 56px;
      width: 56px;
      z-index:3;
      pointer-events:none;
      opacity:0.98;
      transform-origin:center;
      transition: transform 400ms cubic-bezier(.2,.9,.3,1);
    }

    /* hide ring on small screens to keep UI compact */
    @media (max-width:480px){ .cta-ring { display:none; } }

    /* the ring stroke is animated by adding the 'animate-rotate' class */
    .animate-rotate svg { transform: rotate(-90deg); }
    .animate-rotate .ring-path {
      stroke-dasharray: 440;
      stroke-dashoffset: 440;
      animation: ring-rotate 1.0s cubic-bezier(.2,.9,.3,1) forwards;
    }
    @keyframes ring-rotate {
      from { stroke-dashoffset: 440; transform: rotate(0deg); }
      to { stroke-dashoffset: 0; transform: rotate(360deg); }
    }

    /* secondary button */
    .cta-ghost {
      padding: 12px 18px;
      border-radius: 12px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.08);
      color: var(--text-strong);
      font-weight:600;
      transition: background 220ms, transform 220ms;
    }
    .cta-ghost:hover { background: rgba(255,255,255,0.035); transform: translateY(-3px); }

    /* image styling - desktop card */
    .krish-image {
      width:100%;
      max-width:420px;
      border-radius: 18px;
      overflow:hidden;
      border: 1px solid rgba(255,255,255,0.06);
      box-shadow: 0 30px 80px rgba(2,6,23,0.6);
      transform-origin:center;
      background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.06));
    }

    .krish-image img { width:100%; height:100%; object-fit:cover; display:block; }

    /* on mobile, the image should be moved to the background */
    @media (max-width:767px) {
      .krish-right { display:none; } /* hide right panel on small screens */
      .krish-panel { padding: 24px; border-radius: 16px; }
      .krish-headline { font-size: 1.8rem; }
    }

    /* mobile background image used behind the whole component when small */
    .mobile-bg-img {
      position: absolute;
      inset: 0;
      z-index: 0;
      background-size: cover;
      background-position: center;
      filter: saturate(1.05) contrast(0.95) brightness(0.6);
      opacity: 0.95;
      transform: scale(1.02);
      pointer-events:none;
    }

    /* Section spacing */
    .krish-section {
      position: relative;
      z-index: 5;
      width: min(1200px, 94%);
      margin: 0 auto;
      padding: 80px 0;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .section-title {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 50px;
      text-align: center;
    }

    /* Features Grid */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      width: 100%;
    }

    .feature-card {
      padding: 32px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-10px);
      background: rgba(255, 255, 255, 0.05);
      border-color: var(--accent-a);
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    }

    .feature-icon {
      font-size: 2.5rem;
      margin-bottom: 20px;
      display: block;
    }

    .feature-name {
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 12px;
      color: var(--text-strong);
    }

    .feature-desc {
      color: var(--text-muted);
      font-size: 0.95rem;
      line-height: 1.6;
    }

    /* Steps Section */
    .steps-container {
      display: flex;
      flex-direction: column;
      gap: 40px;
      width: 100%;
      max-width: 800px;
    }

    .step-item {
      display: flex;
      gap: 24px;
      align-items: flex-start;
    }

    .step-number {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent-a), var(--accent-b));
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .step-content h4 {
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    /* Footer */
    .krish-footer {
      position: relative;
      z-index: 5;
      width: 100%;
      background: rgba(0, 5, 15, 0.8);
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      padding: 60px 0 30px;
      margin-top: 100px;
      backdrop-filter: blur(20px);
    }

    .footer-content {
      width: min(1120px, 94%);
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 40px;
    }

    .footer-brand h2 {
      font-size: 1.8rem;
      font-weight: 800;
      margin-bottom: 15px;
      background: linear-gradient(90deg, var(--accent-a), var(--accent-b));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .footer-links h5 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 20px;
      color: var(--text-strong);
    }

    .footer-links ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .footer-links li {
      margin-bottom: 12px;
    }

    .footer-links a {
      color: var(--text-muted);
      text-decoration: none;
      transition: color 0.2s;
    }

    .footer-links a:hover {
      color: var(--accent-a);
    }

    .footer-bottom {
      width: min(1120px, 94%);
      margin: 40px auto 0;
      padding-top: 30px;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    `;
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = css;
    document.head.appendChild(style);
    return () => { };
  }, []);

  // starfield canvas
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = canvas.offsetWidth * devicePixelRatio);
    let h = (canvas.height = canvas.offsetHeight * devicePixelRatio);
    ctx.scale(devicePixelRatio, devicePixelRatio);

    // create stars
    const STAR_COUNT = Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 6000) + 80;
    const stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        z: Math.random() * 0.9 + 0.1,
        r: Math.random() * 1.8 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.06,
        hue: 190 + Math.random() * 120, // range across blue->violet->pink
      });
    }

    let last = performance.now();
    let raf = null;
    function resize() {
      w = (canvas.width = canvas.offsetWidth * devicePixelRatio);
      h = (canvas.height = canvas.offsetHeight * devicePixelRatio);
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }
    window.addEventListener("resize", resize);

    function draw(now) {
      const dt = (now - last) / 1000;
      last = now;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      // subtle nebula swirls background (noise-ish radial)
      // we draw a soft radial gradient to add depth
      const g = ctx.createRadialGradient(
        canvas.offsetWidth * 0.15,
        canvas.offsetHeight * 0.2,
        10,
        canvas.offsetWidth * 0.15,
        canvas.offsetHeight * 0.2,
        Math.max(canvas.offsetWidth, canvas.offsetHeight) * 0.9
      );
      g.addColorStop(0, "rgba(77, 88, 255, 0.08)");
      g.addColorStop(0.35, "rgba(120, 40, 180, 0.03)");
      g.addColorStop(1, "rgba(0,0,0,0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.twinkle += s.speed * (0.5 + Math.sin(now / 15000 + s.x) * 0.5);
        // small slow drift to feel alive
        s.x += Math.sin((now / 8000) * (s.z + 0.3)) * 0.02 * s.z;
        s.y += Math.cos((now / 12000) * (s.z + 0.7)) * 0.02 * s.z;

        const alpha = 0.4 + Math.sin(s.twinkle) * 0.6 * s.z;
        ctx.beginPath();
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3);
        // bluish to pinkish stars
        grad.addColorStop(0, `hsla(${s.hue}, 90%, 85%, ${alpha})`);
        grad.addColorStop(0.35, `hsla(${(s.hue + 30) % 360}, 80%, 60%, ${alpha * 0.7})`);
        grad.addColorStop(1, `rgba(255,255,255,0)`);
        ctx.fillStyle = grad;
        ctx.arc(s.x, s.y, s.r * (1 + 0.6 * Math.sin(s.twinkle * 2)), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // For mobile background, we need to set the image URL on a div - use inline style
  // but compute via CSS in render

  // Button ring animation handler (add 'animate-rotate' class on hover - we will use framer events)
  const onBtnHoverStart = (e) => {
    const ring = e.currentTarget.querySelector(".cta-ring");
    if (ring) ring.classList.add("animate-rotate");
  };
  const onBtnHoverEnd = (e) => {
    const ring = e.currentTarget.querySelector(".cta-ring");
    if (ring) ring.classList.remove("animate-rotate");
  };

  return (
    <div className="krish-landing">
      {/* starfield canvas */}
      <canvas ref={canvasRef} className="krish-starfield" />

      {/* universe overlay for color depth */}
      <div className="krish-universe-overlay" />

      {/* mobile-only background image (behind the glass panel) */}
      <div
        className="mobile-bg-img"
        style={{
          backgroundImage: `url('/home.png')`,
          display: window.innerWidth <= 767 ? "block" : "none",
        }}
        aria-hidden
      />

      {/* Main glass panel */}
      <div className="krish-panel" role="region" aria-label="KrishGuru landing">
        {/* LEFT (text) */}
        <div className="krish-left">
          <motion.h1
            variants={container}
            initial="hidden"
            animate="show"
            className="krish-headline krish-gradient-text"
          >
            {headline.split(" ").map((word, wIdx) => (
              <span key={wIdx} style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: "0.25em" }}>
                {word.split("").map((c, i) => (
                  <motion.span
                    key={i}
                    variants={charVariant}
                    style={{ display: "inline-block" }}
                  >
                    {c}
                  </motion.span>
                ))}
              </span>
            ))}
          </motion.h1>

          <motion.p
            variants={paragraphVariant}
            initial="hidden"
            animate="show"
            className="krish-sub"
          >
            VidAI brings NEP/NCERT-aligned classroom teaching and personal tutoring to any device — with voice,
            visuals, and empathy. Learn with a calm, musical flow inspired by Krishna's melody and powered by intelligent
            tutoring.
          </motion.p>

          <div className="krish-ctas" aria-hidden={false}>
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
            >
              <Link
                to="/signup"
                className="cta-btn"
                onMouseEnter={onBtnHoverStart}
                onMouseLeave={onBtnHoverEnd}
              >
                <span className="cta-label">Get Started</span>

                {/* SVG ring - animates strokeDashoffset on hover by toggling class */}
                <span className="cta-ring" aria-hidden>
                  <svg viewBox="0 0 120 120" width="56" height="56" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7dd3fc" />
                        <stop offset="55%" stopColor="#60a5fa" />
                        <stop offset="100%" stopColor="#7c3aed" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="8"
                    />
                    <path
                      className="ring-path"
                      d="M60 12 a48 48 0 1 1 0 96 a48 48 0 1 1 0 -96"
                      fill="none"
                      stroke="url(#g1)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -3 }}>
              <Link to="/dashboard" className="cta-ghost">
                Live Demo
              </Link>
            </motion.div>
          </div>
        </div>

        {/* RIGHT (image card) - hidden on mobile, becomes background instead */}
        <motion.div
          className="krish-right"
          initial="hidden"
          animate="show"
          whileHover="hover"
          variants={imgVariant}
        >
          <motion.div
            className="krish-image"
            initial={{ scale: 0.98, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.2, 0.9, 0.2, 1] }}
          >
            <img src="/home3.png" alt="KrishGuru preview" draggable={false} />
          </motion.div>
        </motion.div>
      </div>

      {/* Features Section */}
      <section className="krish-section">
        <h2 className="section-title krish-gradient-text">Core Features</h2>
        <div className="features-grid">
          <motion.div whileHover={{ y: -5 }} className="feature-card">
            <span className="feature-icon">🎓</span>
            <h3 className="feature-name">NEP/NCERT Aligned</h3>
            <p className="feature-desc">Curriculum-aware AI that understands your syllabus and grade level perfectly.</p>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="feature-card">
            <span className="feature-icon">🤖</span>
            <h3 className="feature-name">AI Course Creator</h3>
            <p className="feature-desc">Instantly turn any topic into a professional, structured learning course.</p>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="feature-card">
            <span className="feature-icon">🎙️</span>
            <h3 className="feature-name">Interactive Tutoring</h3>
            <p className="feature-desc">Empathy-driven AI tutor that explains complex concepts with real-world examples.</p>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="feature-card">
            <span className="feature-icon">👁️</span>
            <h3 className="feature-name">Visual Insights</h3>
            <p className="feature-desc">AI-generated diagrams and visuals to help you understand better and faster.</p>
          </motion.div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="krish-section">
        <h2 className="section-title krish-gradient-text">How it Works</h2>
        <div className="steps-container">
          <div className="step-item">
            <div className="step-number">1</div>
            <div className="step-content">
              <h4>Create Your Account</h4>
              <p className="feature-desc">Sign up and select your grade level to personalize your learning journey.</p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">2</div>
            <div className="step-content">
              <h4>Ask or Create</h4>
              <p className="feature-desc">Ask the AI any question or use the "Course Creator" to design a full syllabus.</p>
            </div>
          </div>
          <div className="step-item">
            <div className="step-number">3</div>
            <div className="step-content">
              <h4>Learn with Harmony</h4>
              <p className="feature-desc">Experience slide-by-slide learning with AI voiceovers and interactive checks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="krish-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h2>KrishGuru</h2>
            <p className="feature-desc">Empowering every student with AI-driven, musical, and empathetic learning experiences.</p>
          </div>
          <div className="footer-links">
            <h5>Platform</h5>
            <ul>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/lesson">Lesson Player</Link></li>
              <li><Link to="/tutor">AI Tutor</Link></li>
            </ul>
          </div>
          <div className="footer-links">
            <h5>Company</h5>
            <ul>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Terms of Use</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>
          <div className="footer-links">
            <h5>Support</h5>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Contact Support</a></li>
              <li><a href="#">Community</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 KrishGuru. All rights reserved. • Guided by Krishna’s Bansuri</p>
        </div>
      </footer>

      {/* floating small text */}
      <motion.div
        className="krish-bansuri"
        animate={{ y: [0, -6, 0], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{ position: 'fixed', bottom: '20px', left: '20px' }}
      >
        🎶 Guided by Krishna’s Bansuri — Learn with Harmony
      </motion.div>
    </div>
  );
}
