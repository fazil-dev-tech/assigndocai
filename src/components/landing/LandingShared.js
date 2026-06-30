"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, AnimatePresence, useTransform, useMotionValue, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Plus, Minus } from 'lucide-react';

// ── FLOATING SPARKLE PARTICLES (Pure CSS — zero JS re-renders) ──
export const SPARKLE_DATA = [
  { left: '15%', top: '20%', size: 3, delay: '0s', dur: '3s', color: '#a855f7' },
  { left: '45%', top: '35%', size: 2, delay: '0.5s', dur: '3.5s', color: '#ec4899' },
  { left: '75%', top: '15%', size: 4, delay: '1s', dur: '2.8s', color: '#06b6d4' },
  { left: '25%', top: '70%', size: 2, delay: '1.5s', dur: '3.2s', color: '#00ffff' },
  { left: '60%', top: '55%', size: 3, delay: '2s', dur: '2.6s', color: '#a855f7' },
  { left: '85%', top: '45%', size: 2, delay: '0.8s', dur: '3.8s', color: '#ec4899' },
  { left: '35%', top: '85%', size: 3, delay: '1.2s', dur: '3s', color: '#06b6d4' },
  { left: '55%', top: '25%', size: 2, delay: '2.2s', dur: '2.5s', color: '#00ffff' },
];
export const FloatingSparkles = ({ count = 6 }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }} aria-hidden="true">
    {SPARKLE_DATA.slice(0, count).map((s, i) => (
      <div
        key={i}
        style={{
          position: 'absolute', left: s.left, top: s.top,
          width: s.size, height: s.size, borderRadius: '50%',
          background: s.color, boxShadow: `0 0 8px ${s.color}`,
          animation: `sparkle-float ${s.dur} ${s.delay} ease-in-out infinite`,
          willChange: 'transform, opacity',
        }}
      />
    ))}
  </div>
);

// ── MAGNETIC BUTTON (Ultra Mac Standard) ──
export const MagneticButton = ({ children, onClick, primary = true, style: extraStyle, ariaLabel }) => {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const handleMouse = useCallback((e) => {
    if (!ref.current || prefersReducedMotion) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.12;
    const y = (clientY - (top + height / 2)) * 0.12;
    ref.current.style.transform = `translate(${x}px, ${y}px) scale(1.02)`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const handleLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = 'translate(0, 0) scale(1)';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <button
      ref={ref}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={primary ? 'magnetic-btn-primary' : 'magnetic-btn-secondary'}
      style={{
        position: 'relative', overflow: 'hidden', padding: '1.2rem 3.2rem',
        fontSize: '0.85rem', fontWeight: 800, letterSpacing: '1.5px', textTransform: 'uppercase',
        borderRadius: '100px', cursor: 'pointer', color: primary ? '#fff' : '#e5e7eb',
        border: primary ? '1px solid rgba(255,255,255,0.3)' : '1px solid rgba(255,255,255,0.15)',
        background: primary
          ? 'linear-gradient(135deg, rgba(168,85,247,1) 0%, rgba(236,72,153,1) 50%, rgba(217,70,239,1) 100%)'
          : 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(30px) saturate(200%)',
        WebkitBackdropFilter: 'blur(30px) saturate(200%)',
        boxShadow: primary
          ? '0 0 40px rgba(236,72,153,0.5), inset 0 2px 4px rgba(255,255,255,0.5), 0 8px 30px rgba(0,0,0,0.6)'
          : 'inset 0 1px 1px rgba(255,255,255,0.1), 0 8px 30px rgba(0,0,0,0.4)',
        fontFamily: "'Inter', sans-serif",
        transition: 'transform 0.3s cubic-bezier(0.25,1,0.5,1), background 0.4s, border-color 0.4s, color 0.4s, box-shadow 0.4s',
        willChange: 'transform',
        ...extraStyle,
      }}
    >
      {primary && (
        <div style={{
          position: 'absolute', top: 0, left: '-100%', width: '50%', height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
          transform: 'skewX(-20deg)', animation: 'sweep 3s infinite', pointerEvents: 'none'
        }} />
      )}
      <span style={{ position: 'relative', zIndex: 1, textShadow: primary ? '0 2px 8px rgba(0,0,0,0.4)' : 'none' }}>{children}</span>
    </button>
  );
};

// ── ANIMATED COUNTER (Enhanced with glow) ──
export const AnimatedCounter = ({ value, suffix = '', prefix = '', label, color = '#fff' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = value;
    const duration = 2200;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.05 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="stat-counter-wrapper"
      style={{ textAlign: 'center', padding: '1.5rem 1rem', position: 'relative', cursor: 'default' }}
    >
      {/* Glow background */}
      <div className="stat-glow-bg" style={{ background: color }} />
      <div style={{
        fontFamily: "'Inter', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
        fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1,
        background: `linear-gradient(135deg, ${color}, #fff)`,
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        position: 'relative', zIndex: 1,
      }}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div style={{
        marginTop: '0.75rem', color: '#d1d5db', fontSize: '0.8rem', fontWeight: 600,
        letterSpacing: '2px', textTransform: 'uppercase',
        fontFamily: "'JetBrains Mono', monospace", position: 'relative', zIndex: 1,
      }}>
        {label}
      </div>
    </motion.div>
  );
};

// ── FLOATING HERO TERMINAL ──
export const HeroTerminal = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      transition={{ delay: 1.3, duration: 1.2, type: 'spring', bounce: 0.4 }}
      style={{
        marginTop: '4.5rem', width: '100%', maxWidth: '760px',
        perspective: '1200px', transformStyle: 'preserve-3d', zIndex: 10
      }}
    >
      <motion.div
        animate={{ y: [-5, 5, -5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="ultra-glass crystal-card"
        style={{
          width: '100%', borderRadius: '16px', overflow: 'hidden',
          background: 'rgba(10, 5, 20, 0.4)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.8), 0 0 50px rgba(168,85,247,0.15), inset 0 1px 1px rgba(255,255,255,0.2)',
          backdropFilter: 'blur(20px)',
          position: 'relative',
          textAlign: 'left'
        }}
      >
        {/* Terminal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px rgba(239,68,68,0.5)' }} />
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#eab308', boxShadow: '0 0 10px rgba(234,179,8,0.5)' }} />
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 10px rgba(34,197,94,0.5)' }} />
          <div style={{ marginLeft: 'auto', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace", color: '#6b7280', letterSpacing: '1px' }}>multi_agent_engine.exe</div>
        </div>
        
        {/* Terminal Body */}
        <div style={{ padding: '24px 28px', fontFamily: "'JetBrains Mono', monospace", fontSize: 'clamp(0.8rem, 2vw, 0.95rem)', color: '#d1d5db', lineHeight: 1.8 }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
            <span style={{ color: '#a855f7', fontWeight: 700 }}>~</span> <span style={{ color: '#ec4899' }}>agent</span> initialize --topic &quot;Quantum Computing&quot; --depth &quot;Advanced&quot; --format &quot;IEEE&quot;<br/>
          </motion.div>
          
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }} style={{ marginTop: '12px' }}>
            <span style={{ color: '#10b981' }}>✔</span> <span style={{ color: '#d1d5db' }}>[Researcher]</span> Analyzed 14 peer-reviewed sources<br/>
            <span style={{ color: '#10b981' }}>✔</span> <span style={{ color: '#d1d5db' }}>[Writer]</span> Drafted 4,500 words of technical content<br/>
            <span style={{ color: '#10b981' }}>✔</span> <span style={{ color: '#d1d5db' }}>[Editor]</span> Applied IEEE citations & verified facts<br/>
          </motion.div>
          
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.2 }} style={{ marginTop: '12px', color: '#3b82f6' }}>
            <span style={{ color: '#3b82f6', fontWeight: 700 }}>▶</span> Generating PDF export...
            <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ display: 'inline-block', width: '8px', height: '16px', background: '#3b82f6', marginLeft: '8px', verticalAlign: 'middle', boxShadow: '0 0 10px #3b82f6' }} />
          </motion.div>
        </div>
        
        {/* Shimmer sweep */}
        <div style={{
          position: 'absolute', top: 0, left: '-100%', width: '30%', height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)',
          transform: 'skewX(-20deg)', animation: 'sweep 8s infinite 2s', pointerEvents: 'none'
        }} />
      </motion.div>
    </motion.div>
  );
};

export const NeuralPattern = ({ color = '#a855f7', opacity = 0.15 }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
    <svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity }}>
      <defs>
        <linearGradient id={`grad-${color.replace('#','')}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color} stopOpacity="0.1" />
        </linearGradient>
        <filter id={`glow-${color.replace('#','')}`}>
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g stroke={`url(#grad-${color.replace('#','')})`} strokeWidth="1.5" fill="none" filter={`url(#glow-${color.replace('#','')})`}>
        {/* Beautiful curved neural pathways */}
        <path d="M 0 50 Q 100 50, 150 100 T 400 150" className="neural-line" />
        <path d="M 0 250 Q 150 250, 200 150 T 400 50" className="neural-line-reverse" />
        <path d="M 50 0 L 50 80 L 150 150" className="neural-line" />
        <path d="M 350 300 L 350 200 L 250 150" className="neural-line-reverse" />
        
        {/* Glowing Data Nodes */}
        <circle cx="150" cy="100" r="4" fill={color} className="neural-node" style={{ transformOrigin: '150px 100px', animationDelay: '0s' }} />
        <circle cx="200" cy="150" r="5" fill={color} className="neural-node" style={{ transformOrigin: '200px 150px', animationDelay: '0.5s' }} />
        <circle cx="250" cy="150" r="4" fill={color} className="neural-node" style={{ transformOrigin: '250px 150px', animationDelay: '1s' }} />
        <circle cx="50" cy="80" r="3" fill={color} className="neural-node" style={{ transformOrigin: '50px 80px', animationDelay: '1.5s' }} />
        <circle cx="350" cy="200" r="3" fill={color} className="neural-node" style={{ transformOrigin: '350px 200px', animationDelay: '0.2s' }} />
        
        {/* Structural Grid dots */}
        {[...Array(5)].map((_, x) => 
          [...Array(4)].map((_, y) => (
            <circle key={`grid-${x}-${y}`} cx={x * 80 + 40} cy={y * 75 + 37.5} r="1" fill={color} opacity="0.3" />
          ))
        )}
      </g>
    </svg>
  </div>
);

// ── CRYSTAL FEATURE CARD (Ref-based mouse tracking + 3D Tilt) ──
export const FeatureCard = ({ title, desc, Icon, index, accent }) => {
  const ref = useRef(null);
  const glowRef = useRef(null);
  const accentColor = accent || '#a855f7';
  
  // Physics-based tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const prefersReducedMotion = useReducedMotion();
  const rotateX = useTransform(y, [-200, 200], prefersReducedMotion ? [0, 0] : [8, -8]);
  const rotateY = useTransform(x, [-200, 200], prefersReducedMotion ? [0, 0] : [-8, 8]);

  const handleMouseMove = useCallback((e) => {
    if (!ref.current || prefersReducedMotion) return;
    const rect = ref.current.getBoundingClientRect();
    const { left, top, width, height } = rect;
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);

    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(400px circle at ${e.clientX - left}px ${e.clientY - top}px, ${accentColor}25, transparent 55%)`;
      glowRef.current.style.opacity = '1';
    }
  }, [accentColor, x, y, prefersReducedMotion]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
    if (glowRef.current) glowRef.current.style.opacity = '0';
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      className="crystal-card ultra-glass"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 40, rotateX: 0, rotateY: 0 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ 
        opacity: { duration: 0.7, delay: index * 0.1 }, 
        y: { duration: 0.7, delay: index * 0.1 } 
      }}
      style={{ 
        padding: '2.5rem 2rem', cursor: 'default', 
        perspective: '1000px', transformStyle: 'preserve-3d',
        rotateX, rotateY,
        border: '1px solid rgba(255,255,255,0.12)',
        background: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
        backdropFilter: 'blur(40px) saturate(250%)',
        WebkitBackdropFilter: 'blur(40px) saturate(250%)',
        boxShadow: `0 40px 80px -20px rgba(0,0,0,1), inset 0 1px 3px rgba(255,255,255,0.25), inset 0 -1px 2px rgba(255,255,255,0.05)`,
      }}
      whileHover={{ 
        scale: 1.02, 
        border: '1px solid rgba(255,255,255,0.15)',
        boxShadow: `0 40px 80px -10px rgba(0,0,0,0.8), 0 0 40px -10px ${accentColor}40, inset 0 1px 2px rgba(255,255,255,0.25)` 
      }}
    >
      {/* Mouse-tracking refraction light (ref-driven, no re-render) */}
      <div ref={glowRef} style={{
        position: 'absolute', inset: 0, zIndex: 0,
        opacity: 0, transition: 'opacity 0.3s',
        willChange: 'opacity',
      }} />
      <NeuralPattern color={accentColor} opacity={0.35} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '1.5rem' }}>
        <div className="glow-icon-container" style={{
          flexShrink: 0,
          position: 'relative',
          width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '16px', background: `linear-gradient(135deg, ${accentColor}15, ${accentColor}05)`,
          border: `1px solid ${accentColor}30`,
          boxShadow: `inset 0 1px 1px ${accentColor}40`,
        }}>
          <Icon size={26} color={accentColor} strokeWidth={1.8} style={{ filter: `drop-shadow(0 2px 4px ${accentColor}40)` }} />
        </div>
        <div>
          <h3 style={{
            fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: '#fff',
            letterSpacing: '-0.02em', fontFamily: "'Inter', sans-serif",
          }}>{title}</h3>
          <p style={{ color: '#d1d5db', lineHeight: 1.6, fontSize: '0.92rem' }}>{desc}</p>
        </div>
      </div>
    </motion.div>
  );
};

// ── REVEAL HEADING (opacity + translateY only — no filter:blur repaint) ──
export const RevealHeading = ({ children, style, tag: Tag = 'h2' }) => (
  <motion.div
    initial={{ opacity: 0, y: 25 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.8, ease: 'easeOut' }}
  >
    <Tag style={{
      fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', fontWeight: 800,
      letterSpacing: '-0.04em', marginBottom: '1rem', color: '#fff',
      fontFamily: "'Inter', sans-serif", lineHeight: 1.15, ...style,
    }}>
      {children}
    </Tag>
  </motion.div>
);

// ── SECTION LABEL PILL ──
export const SectionLabel = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.4rem 1.2rem', marginBottom: '1.5rem',
      border: '1px solid rgba(168,85,247,0.3)', borderRadius: '100px',
      background: 'linear-gradient(135deg, rgba(168,85,247,0.08), rgba(236,72,153,0.04))',
      backdropFilter: 'blur(8px)',
      fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem',
      fontWeight: 600, letterSpacing: '2.5px', textTransform: 'uppercase', color: '#c084fc',
      boxShadow: '0 2px 12px rgba(168,85,247,0.1)',
    }}
  >
    <motion.span
      animate={{ opacity: [1, 0.4, 1], scale: [1, 1.3, 1] }}
      transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
      style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#c084fc', boxShadow: '0 0 6px #a855f7' }}
    />
    {children}
  </motion.div>
);

// ── ENERGY PIPELINE STEP ──
export const PipelineStep = ({ step, title, desc, Icon, color, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay: index * 0.15 }}
    whileHover={{ y: -10, scale: 1.03 }}
    className="ultra-glass"
    style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
      flex: '1 1 300px', minWidth: '280px', position: 'relative',
      padding: '3rem 2rem', zIndex: 1,
      borderTop: `1px solid ${color}80`,
      borderRadius: '24px',
      boxShadow: `0 30px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15), 0 -10px 40px ${color}15`,
      transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
    }}
  >
    {/* Inner Glow */}
    <div style={{
      position: 'absolute', top: 0, left: '20%', right: '20%', height: '100px',
      background: `radial-gradient(ellipse at top, ${color}20, transparent 70%)`,
      pointerEvents: 'none', borderRadius: '24px 24px 0 0',
    }} />

    <div style={{ position: 'relative', marginBottom: '2.5rem' }}>
      {/* Orbital Ring */}
      <div style={{
        position: 'absolute', inset: '-12px', border: `1px dashed ${color}40`,
        borderRadius: '50%', animation: 'orbital-spin 20s linear infinite',
      }} />
      <div style={{
        position: 'absolute', inset: '-20px', border: `1px solid ${color}15`,
        borderRadius: '50%', animation: 'orbital-spin 15s linear infinite reverse',
      }} />
      <NeuralPattern color={color} opacity={0.35} />

      <div className="glow-icon-container" style={{
        width: '64px', height: '64px', borderRadius: '18px',
        background: `linear-gradient(135deg, ${color}20, ${color}05)`,
        border: `1px solid ${color}40`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `inset 0 1px 1px ${color}50, 0 8px 16px rgba(0,0,0,0.4)`,
        position: 'relative', zIndex: 1,
      }}>
        <Icon size={28} color={color} style={{ filter: `drop-shadow(0 2px 4px ${color}60)` }} />
      </div>
      <div style={{
        position: 'absolute', top: '-10px', right: '-10px',
        width: '24px', height: '24px', borderRadius: '50%',
        background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.75rem', fontWeight: 800, color: '#fff',
        boxShadow: `0 0 15px ${color}`, border: '2px solid #030106',
      }}>{step}</div>
    </div>
    <div style={{ position: 'relative', zIndex: 1 }}>
      <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.75rem', color: '#fff', fontFamily: "'Inter', sans-serif" }}>{title}</h3>
      <p style={{ color: '#d1d5db', fontSize: '0.92rem', lineHeight: 1.7 }}>{desc}</p>
    </div>
  </motion.div>
);

// ── CRYSTAL TESTIMONIAL CARD ──
export const TestimonialCard = ({ quote, name, role, index }) => (
  <motion.div
    className="crystal-card crystal-shimmer"
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay: index * 0.12 }}
    style={{ 
      padding: '2rem',
      background: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
      backdropFilter: 'blur(40px) saturate(250%)',
      WebkitBackdropFilter: 'blur(40px) saturate(250%)',
      border: '1px solid rgba(255,255,255,0.12)',
      boxShadow: `0 40px 80px -20px rgba(0,0,0,1), inset 0 1px 3px rgba(255,255,255,0.25)`,
    }}
  >
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Decorative crystal quote mark */}
      <div style={{
        position: 'absolute', top: '-0.5rem', left: '-0.25rem', fontSize: '3rem',
        fontFamily: 'Georgia, serif', lineHeight: 1,
        background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(236,72,153,0.2))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        pointerEvents: 'none', userSelect: 'none',
      }}>&quot;</div>
      {/* Star rating with shimmer */}
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '2px', paddingLeft: '0.5rem' }}>
        {[...Array(5)].map((_, i) => (
          <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
      <div style={{ color: '#fff', fontSize: '1rem', fontStyle: 'italic', marginBottom: '1rem', position: 'relative', zIndex: 1, letterSpacing: '0.3px', lineHeight: '1.6' }}>
        &quot;{quote}&quot;
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '38px', height: '38px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #a855f7, #ec4899)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: '0.85rem',
          boxShadow: '0 0 15px rgba(168,85,247,0.3)',
        }}>
          {name[0]}
        </div>
        <div>
          <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{name}</div>
          <div style={{ color: '#d1d5db', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>{role}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <CheckCircle2 size={16} color="#10b981" />
        </div>
      </div>
    </div>
  </motion.div>
);

// ── LIQUID GLASS FAQ ITEM ──
export const FaqItem = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        marginBottom: '1rem',
        borderRadius: '12px',
        border: `1px solid ${isOpen ? 'rgba(168,85,247,0.4)' : isHovered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)'}`,
        background: isOpen ? 'rgba(168,85,247,0.03)' : isHovered ? 'rgba(255,255,255,0.02)' : 'rgba(20, 10, 35, 0.4)',
        backdropFilter: 'blur(12px)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isOpen ? '0 10px 30px rgba(168,85,247,0.1)' : 'none',
        overflow: 'hidden'
      }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem', background: 'none', border: 'none', cursor: 'pointer',
          color: isOpen ? '#e0d0ff' : '#fff', fontFamily: "'Inter', sans-serif", fontSize: '1.1rem', fontWeight: 600,
          textAlign: 'left', letterSpacing: '-0.01em', transition: 'color 0.3s',
        }}
      >
        {question}
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 15 }}
          style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: isOpen ? 'rgba(168,85,247,0.15)' : isHovered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, transition: 'background 0.3s',
            border: `1px solid ${isOpen ? 'rgba(168,85,247,0.3)' : 'rgba(255,255,255,0.08)'}`,
          }}
        >
          {isOpen ? <Minus size={16} color="#c084fc" /> : <Plus size={16} color="#d1d5db" />}
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
            onAnimationComplete={() => {
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('resize'));
              }
            }}
          >
            <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: 1.8, padding: '0 1.5rem 1.5rem 1.5rem' }}>
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ── HOLOGRAPHIC USE CASE CARD ──
export const UseCaseCard = ({ title, desc, Icon, accent, index }) => {
  const ref = useRef(null);
  const glowRef = useRef(null);
  const accentColor = accent || '#a855f7';
  
  // Physics-based tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const prefersReducedMotion = useReducedMotion();
  const rotateX = useTransform(y, [-200, 200], prefersReducedMotion ? [0, 0] : [8, -8]);
  const rotateY = useTransform(x, [-200, 200], prefersReducedMotion ? [0, 0] : [-8, 8]);

  const handleMouseMove = useCallback((e) => {
    if (!ref.current || prefersReducedMotion) return;
    const rect = ref.current.getBoundingClientRect();
    const { left, top, width, height } = rect;
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);

    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(300px circle at ${e.clientX - left}px ${e.clientY - top}px, ${accentColor}25, transparent 55%)`;
      glowRef.current.style.opacity = '1';
    }
  }, [accentColor, x, y, prefersReducedMotion]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
    if (glowRef.current) glowRef.current.style.opacity = '0';
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      className="crystal-shimmer ultra-glass"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 30, rotateX: 0, rotateY: 0 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ opacity: { duration: 0.6, delay: index * 0.12 }, y: { duration: 0.6, delay: index * 0.12 } }}
      style={{
        flex: '1 1 300px', minWidth: '280px', padding: '2.5rem 2rem',
        borderRadius: '20px', cursor: 'default',
        position: 'relative', overflow: 'hidden', zIndex: 1,
        perspective: '1000px', transformStyle: 'preserve-3d',
        rotateX, rotateY,
        transition: 'box-shadow 0.4s',
        backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
        backdropFilter: 'blur(40px) saturate(250%)',
        WebkitBackdropFilter: 'blur(40px) saturate(250%)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: `0 40px 80px -20px rgba(0,0,0,1), inset 0 1px 3px rgba(255,255,255,0.25)`,
      }}
      whileHover={{ y: -5, boxShadow: `0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2), 0 0 30px ${accent}20` }}
    >
      {/* Dynamic Cursor Glow */}
      <div ref={glowRef} style={{
        position: 'absolute', inset: 0, zIndex: 0,
        opacity: 0, transition: 'opacity 0.3s',
        willChange: 'opacity', pointerEvents: 'none'
      }} />

      {/* Energy Trace Border on Hover */}
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: 'absolute', inset: 0, borderRadius: '20px', padding: '1px',
          backgroundImage: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          backgroundSize: '200% 100%',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          animation: 'energy-trace 2s linear infinite',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="glow-icon-container" style={{
          width: '56px', height: '56px', borderRadius: '16px',
          backgroundImage: `linear-gradient(135deg, ${accent}15, ${accent}05)`, border: `1px solid ${accent}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '1.5rem', position: 'relative',
          boxShadow: `inset 0 1px 1px ${accent}40`,
        }}>
          <Icon size={26} color={accent} strokeWidth={1.8} style={{ filter: `drop-shadow(0 2px 5px ${accent}60)` }} />
        </div>
        <h4 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem', fontFamily: "'Inter', sans-serif" }}>{title}</h4>
        <p style={{ color: '#d1d5db', fontSize: '0.92rem', lineHeight: 1.7 }}>{desc}</p>
      </div>
    </motion.div>
  );
};
