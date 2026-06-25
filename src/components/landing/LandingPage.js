"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Cpu, FileText, Zap, BarChart3, Mail, Download, BookOpen, Code2, GraduationCap, ChevronDown, ArrowRight, Sparkles, Shield, Clock, Layers, Brain, CheckCircle2, Plus, Minus } from 'lucide-react';

const Scene3D = dynamic(() => import('./Scene3D'), {
  ssr: false,
  loading: () => (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 65% 35%, rgba(168,85,247,0.1) 0%, #030106 80%)'
    }}>
      <div style={{
        width: '50px', height: '50px', borderRadius: '50%',
        border: '3px solid rgba(168,85,247,0.1)', borderTopColor: '#a855f7',
        animation: 'spin 1s linear infinite'
      }} />
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
});


import Link from 'next/link';
import SmoothScroll from '../ui/SmoothScroll';

// ── ASSIGNAI INTRICATE LOGO ──
const AssignAILogo = ({ size = 32, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} style={{ overflow: 'visible' }}>
    <defs>
      <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ec4899" />
        <stop offset="50%" stopColor="#d946ef" />
        <stop offset="100%" stopColor="#00ffff" />
      </linearGradient>
      <filter id="logo-glow">
        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    {/* Overlapping A and V geometry */}
    <path d="M50 10 L20 85 H32 L50 40 L68 85 H80 Z" stroke="url(#logo-grad)" strokeWidth="6" strokeLinejoin="miter" filter="url(#logo-glow)" />
    <path d="M20 35 L50 90 L80 35 H68 L50 68 L32 35 Z" stroke="url(#logo-grad)" strokeWidth="6" strokeLinejoin="miter" filter="url(#logo-glow)" />
    <path d="M26 55 H74" stroke="url(#logo-grad)" strokeWidth="6" strokeLinecap="square" filter="url(#logo-glow)" />
  </svg>
);

// ── WEBGL SUPPORT DETECTION ──
const checkWebGLSupport = () => {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
};

// ═══════════════════════════════════════════════════════════
//  🔮 LIQUID CRYSTAL PREMIUM COMPONENTS
// ═══════════════════════════════════════════════════════════

// ── FLOATING SPARKLE PARTICLES (Pure CSS — zero JS re-renders) ──
const SPARKLE_DATA = [
  { left: '15%', top: '20%', size: 3, delay: '0s', dur: '3s', color: '#a855f7' },
  { left: '45%', top: '35%', size: 2, delay: '0.5s', dur: '3.5s', color: '#ec4899' },
  { left: '75%', top: '15%', size: 4, delay: '1s', dur: '2.8s', color: '#06b6d4' },
  { left: '25%', top: '70%', size: 2, delay: '1.5s', dur: '3.2s', color: '#00ffff' },
  { left: '60%', top: '55%', size: 3, delay: '2s', dur: '2.6s', color: '#a855f7' },
  { left: '85%', top: '45%', size: 2, delay: '0.8s', dur: '3.8s', color: '#ec4899' },
  { left: '35%', top: '85%', size: 3, delay: '1.2s', dur: '3s', color: '#06b6d4' },
  { left: '55%', top: '25%', size: 2, delay: '2.2s', dur: '2.5s', color: '#00ffff' },
];
const FloatingSparkles = ({ count = 6 }) => (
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

// ── MAGNETIC BUTTON (Ref-based — no re-renders on mouse move) ──
const MagneticButton = ({ children, onClick, primary = true, style: extraStyle, ariaLabel }) => {
  const ref = useRef(null);
  const handleMouse = useCallback((e) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.12;
    const y = (clientY - (top + height / 2)) * 0.12;
    ref.current.style.transform = `translate(${x}px, ${y}px) scale(1.03)`;
  }, []);
  const handleLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = 'translate(0, 0) scale(1)';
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
        position: 'relative', overflow: 'hidden', padding: '1.1rem 2.8rem',
        fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase',
        borderRadius: '100px', cursor: 'pointer', color: primary ? '#fff' : '#aaa',
        border: primary ? 'none' : '1px solid rgba(255,255,255,0.12)',
        background: primary
          ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #d946ef 100%)'
          : 'rgba(255,255,255,0.03)',
        boxShadow: primary
          ? '0 0 30px rgba(168,85,247,0.25), 0 8px 24px rgba(0,0,0,0.3)'
          : 'none',
        fontFamily: "'Inter', sans-serif",
        transition: 'transform 0.3s cubic-bezier(0.25,1,0.5,1), background 0.4s, border-color 0.4s, color 0.4s, box-shadow 0.4s',
        willChange: 'transform',
        ...extraStyle,
      }}
    >
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </button>
  );
};

// ── ANIMATED COUNTER (Enhanced with glow) ──
const AnimatedCounter = ({ value, suffix = '', prefix = '', label, color = '#fff' }) => {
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
        marginTop: '0.75rem', color: '#9ca3af', fontSize: '0.8rem', fontWeight: 600,
        letterSpacing: '2px', textTransform: 'uppercase',
        fontFamily: "'JetBrains Mono', monospace", position: 'relative', zIndex: 1,
      }}>
        {label}
      </div>
    </motion.div>
  );
};

const NeuralPattern = ({ color = '#a855f7', opacity = 0.15 }) => (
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

// ── CRYSTAL FEATURE CARD (Ref-based mouse tracking — zero re-renders) ──
const FeatureCard = ({ title, desc, Icon, index, accent }) => {
  const ref = useRef(null);
  const glowRef = useRef(null);
  const accentColor = accent || '#a855f7';
  const handleMouseMove = useCallback((e) => {
    if (!ref.current || !glowRef.current) return;
    const { left, top } = ref.current.getBoundingClientRect();
    glowRef.current.style.background = `radial-gradient(400px circle at ${e.clientX - left}px ${e.clientY - top}px, ${accentColor}15, transparent 45%)`;
    glowRef.current.style.opacity = '1';
  }, [accentColor]);
  const handleMouseLeave = useCallback(() => {
    if (glowRef.current) glowRef.current.style.opacity = '0';
  }, []);

  return (
    <motion.div
      ref={ref}
      className="crystal-card crystal-shimmer ultra-glass"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
      style={{ padding: '2.5rem 2rem', cursor: 'default', transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      whileHover={{ y: -5, boxShadow: `0 20px 40px -10px ${accentColor}20, inset 0 1px 0 rgba(255,255,255,0.15)` }}
    >
      {/* Mouse-tracking refraction light (ref-driven, no re-render) */}
      <div ref={glowRef} style={{
        position: 'absolute', inset: 0, zIndex: 0,
        opacity: 0, transition: 'opacity 0.3s',
        willChange: 'opacity',
      }} />
      <NeuralPattern color={accentColor} opacity={0.35} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="glow-icon-container" style={{
          marginBottom: '1.5rem', position: 'relative',
          width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '16px', background: `linear-gradient(135deg, ${accentColor}15, ${accentColor}05)`,
          border: `1px solid ${accentColor}30`,
          boxShadow: `inset 0 1px 1px ${accentColor}40`,
        }}>
          <Icon size={26} color={accentColor} strokeWidth={1.8} style={{ filter: `drop-shadow(0 2px 4px ${accentColor}40)` }} />
        </div>
        <h3 style={{
          fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: '#fff',
          letterSpacing: '-0.02em', fontFamily: "'Inter', sans-serif",
        }}>{title}</h3>
        <p style={{ color: '#9ca3af', lineHeight: 1.7, fontSize: '0.92rem' }}>{desc}</p>
      </div>
    </motion.div>
  );
};

// ── REVEAL HEADING (opacity + translateY only — no filter:blur repaint) ──
const RevealHeading = ({ children, style, tag: Tag = 'h2' }) => (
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
const SectionLabel = ({ children }) => (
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
const PipelineStep = ({ step, title, desc, Icon, color, index }) => (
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
      <p style={{ color: '#9ca3af', fontSize: '0.92rem', lineHeight: 1.7 }}>{desc}</p>
    </div>
  </motion.div>
);

// ── CRYSTAL TESTIMONIAL CARD ──
const TestimonialCard = ({ quote, name, role, index }) => (
  <motion.div
    className="crystal-card crystal-shimmer"
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay: index * 0.12 }}
    style={{ padding: '2rem' }}
  >
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Decorative crystal quote mark */}
      <div style={{
        position: 'absolute', top: '-0.5rem', left: '-0.25rem', fontSize: '3rem',
        fontFamily: 'Georgia, serif', lineHeight: 1,
        background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(236,72,153,0.2))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        pointerEvents: 'none', userSelect: 'none',
      }}>"</div>
      {/* Star rating with shimmer */}
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '2px', paddingLeft: '0.5rem' }}>
        {[...Array(5)].map((_, i) => (
          <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
      <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.5rem', fontStyle: 'italic', paddingLeft: '0.5rem' }}>
        &quot;{quote}&quot;
      </p>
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
          <div style={{ color: '#9ca3af', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>{role}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <CheckCircle2 size={16} color="#10b981" />
        </div>
      </div>
    </div>
  </motion.div>
);

// ── LIQUID GLASS FAQ ITEM ──
const FaqItem = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        borderLeft: isOpen ? '2px solid rgba(168,85,247,0.4)' : '2px solid transparent',
        paddingLeft: isOpen ? '1rem' : '0',
        transition: 'border-color 0.3s, padding-left 0.3s, background 0.3s',
        background: isOpen ? 'rgba(168,85,247,0.03)' : 'transparent',
        borderRadius: isOpen ? '8px 0 0 8px' : '0',
      }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem 0', paddingRight: '0.5rem', background: 'none', border: 'none', cursor: 'pointer',
          color: isOpen ? '#e0d0ff' : '#fff', fontFamily: "'Inter', sans-serif", fontSize: '1.05rem', fontWeight: 600,
          textAlign: 'left', letterSpacing: '-0.01em', transition: 'color 0.3s',
        }}
      >
        {question}
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: isOpen ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.05)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, transition: 'background 0.3s',
            border: `1px solid ${isOpen ? 'rgba(168,85,247,0.3)' : 'rgba(255,255,255,0.08)'}`,
          }}
        >
          <Plus size={16} color={isOpen ? '#c084fc' : '#9ca3af'} />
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
          >
            <p style={{ color: '#9ca3af', fontSize: '0.95rem', lineHeight: 1.8, paddingBottom: '1.5rem', maxWidth: '700px' }}>
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ── HOLOGRAPHIC USE CASE CARD ──
const UseCaseCard = ({ title, desc, Icon, accent, index }) => {
  return (
    <motion.div
      className="crystal-shimmer ultra-glass"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.12 }}
      style={{
        flex: '1 1 300px', minWidth: '280px', padding: '2.5rem 2rem',
        borderRadius: '20px', cursor: 'default',
        position: 'relative', overflow: 'hidden', zIndex: 1,
        transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s',
      }}
      whileHover={{ y: -5, boxShadow: `0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2), 0 0 30px ${accent}20` }}
    >
      {/* Energy Trace Border on Hover */}
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: 'absolute', inset: 0, borderRadius: '20px', padding: '1px',
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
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
          background: `linear-gradient(135deg, ${accent}15, ${accent}05)`, border: `1px solid ${accent}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '1.5rem', position: 'relative',
          boxShadow: `inset 0 1px 1px ${accent}40`,
        }}>
          <Icon size={26} color={accent} strokeWidth={1.8} style={{ filter: `drop-shadow(0 2px 5px ${accent}60)` }} />
        </div>
        <h4 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem', fontFamily: "'Inter', sans-serif" }}>{title}</h4>
        <p style={{ color: '#9ca3af', fontSize: '0.92rem', lineHeight: 1.7 }}>{desc}</p>
      </div>
    </motion.div>
  );
};

// ═══════════════════════════════════════════════════════════
//  DATA
// ═══════════════════════════════════════════════════════════

const features = [
  { Icon: Zap, title: 'Sub-Second Compile', desc: 'Edge-powered infrastructure delivers 50+ page academic reports in under 3 seconds. No browser freezing, no waiting.', accent: '#f59e0b' },
  { Icon: Sparkles, title: 'AI Vision Diagrams', desc: 'Automatic high-fidelity flowcharts, system diagrams, and technical illustrations generated by AI vision models.', accent: '#a855f7' },
  { Icon: Layers, title: 'Batch Automation', desc: 'Upload a CSV of 100 students. AssignAI compiles 100 unique, personalized reports simultaneously.', accent: '#ec4899' },
  { Icon: GraduationCap, title: 'University Formatting', desc: 'Pixel-perfect compliance with academic standards — cover pages, headers, footers, and citation formatting.', accent: '#3b82f6' },
  { Icon: Download, title: 'Multi-Format Export', desc: 'One-click export to DOCX or PDF. Both formats maintain perfect A4 formatting with embedded images and tables.', accent: '#10b981' },
  { Icon: Mail, title: 'Smart Email Delivery', desc: 'Compiled reports delivered directly to student inboxes via automated integration. Zero manual steps.', accent: '#06b6d4' },
];

const stats = [
  { value: 5000, suffix: '+', label: 'Reports Generated', color: '#a855f7' },
  { value: 99, suffix: '.7%', label: 'Format Accuracy', color: '#10b981' },
  { value: 2, suffix: '.5s', label: 'Avg Compile Time', color: '#3b82f6' },
  { value: 500, suffix: '+', label: 'Students Served', color: '#ec4899' },
];

const pipeline = [
  { step: '1', title: 'Upload & Configure', desc: 'Upload your question paper, select a template, or describe your report topic. Our NLP engine extracts structural intent automatically.', Icon: FileText, color: '#3b82f6' },
  { step: '2', title: 'Neural Generation', desc: 'Multi-agent AI researches, fact-checks, structures, and typeset content — all autonomously following academic standards.', Icon: Brain, color: '#a855f7' },
  { step: '3', title: 'Export & Deliver', desc: 'Download pixel-perfect PDF or DOCX instantly, or distribute 100+ personalized copies via automated email pipelines.', Icon: Download, color: '#10b981' },
];

const testimonials = [
  { name: 'Arjun Mehta', role: '6th Sem CSE · SIT Tumkur', quote: 'What used to take 4 hours of formatting now takes 30 seconds. AssignAI literally saved my semester. The VTU formatting is pixel-perfect.' },
  { name: 'Priya Sharma', role: '8th Sem ISE · CIT Tumkur', quote: 'The batch feature is insane. I uploaded my entire group\'s data and got 8 personalized reports back in under a minute.' },
  { name: 'Rahul Kumar', role: '4th Sem ECE · RV Bangalore', quote: 'The AI-generated diagrams are better than anything I could draw in Visio. Cover pages, TOC, everything is automated.' },
  { name: 'Sneha Reddy', role: '6th Sem CSE · NIT Surathkal', quote: 'I was skeptical at first, but the formatting quality is indistinguishable from manual work. The email delivery feature saved our entire batch.' },
  { name: 'Vikram Patel', role: '8th Sem ME · IIT Delhi', quote: 'The 3-tier AI fallback is genius — my reports never fail to generate. Quality is consistently high regardless of the subject.' },
  { name: 'Ananya Iyer', role: '4th Sem IT · SSIT Tumkur', quote: 'Submitted 12 lab reports in one night. Each one perfectly formatted with diagrams. My professors couldn\'t believe the output quality.' },
];

const useCases = [
  { title: 'Exam Question Solver', desc: 'Upload any PDF question paper. AI extracts questions, infers difficulty, and generates step-by-step solutions with diagrams and formula sheets.', Icon: BookOpen, accent: '#3b82f6' },
  { title: 'Project Architecture', desc: 'Describe your final year project and get a complete technical blueprint — DB schemas, API scaffolding, deployment plans, and architecture diagrams.', Icon: Code2, accent: '#10b981' },
  { title: 'Professional Reports', desc: 'Generate publication-ready academic reports with Semantic Scholar citations, fact-checked content, and university-standard formatting.', Icon: FileText, accent: '#a855f7' },
];

const faqs = [
  { q: 'How does AssignAI generate reports so fast?', a: 'AssignAI uses a multi-agent AI pipeline: one agent researches and drafts, another fact-checks, and a third typesets the content. This parallel architecture delivers 50+ page reports in under 3 seconds via edge-optimized serverless infrastructure.' },
  { q: 'Is the generated content original?', a: 'Yes. Each report is generated uniquely based on your specific inputs. Our AI uses variation seeds and contextual grounding from academic databases to ensure every document is distinct. No two reports are identical.' },
  { q: 'What file formats are supported?', a: 'AssignAI exports to both PDF and DOCX formats. PDFs are rendered via a headless Chromium engine for pixel-perfect fidelity, while DOCX files are constructed natively for full Microsoft Word compatibility.' },
  { q: 'Can I edit the generated content?', a: 'Absolutely. After generation, the built-in document editor lets you modify any text, reorder sections, and make inline edits before exporting. You have full control over the final output.' },
  { q: 'How does the batch feature work?', a: 'Upload a CSV file containing student names, topics, or variations. AssignAI generates a unique, personalized report for each row and packages them into a ZIP archive or sends them individually via email.' },
  { q: 'Is my data secure?', a: 'Yes. AssignAI uses HMAC-SHA256 signed session tokens, timing-safe comparison to prevent attacks, and DOMPurify sanitization on all content. Your documents are never stored on our servers after generation.' },
];

const universities = [
  'IIT Delhi', 'IIT Madras', 'NIT Surathkal', 'SIT Tumkur', 'CIT Tumkur',
  'SSIT Tumkur', 'VTU Belagavi', 'RV Bangalore', 'RNSIT Bangalore',
  'BIT Bangalore', 'MSRIT Bangalore', 'DSCE Bangalore',
  'NIE Mysuru', 'SJCE Mysuru', 'IIT Bombay', 'NIT Trichy',
];

// ═══════════════════════════════════════════════════════════
//  🔮 MAIN LANDING PAGE
// ═══════════════════════════════════════════════════════════

const Section = ({ children, style, transparent, isMobile, id }) => (
  <section id={id} style={{
    position: 'relative', padding: isMobile ? '5rem 1.5rem' : '8rem 2rem',
    background: transparent ? 'transparent' : 'rgba(3, 1, 6, 0.15)',
    borderTop: transparent ? 'none' : '1px solid rgba(255,255,255,0.03)',
    ...style,
  }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>{children}</div>
  </section>
);

export default function LandingPage({ onStart, isLoggedIn }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [hoveredComparison, setHoveredComparison] = useState(null);

  useEffect(() => {
    let active = true;
    const check = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    check();
    window.addEventListener('resize', check);
    requestAnimationFrame(() => {
      if (active) {
        setWebglSupported(checkWebGLSupport());
        setMounted(true);
      }
    });

    // Scroll-aware header (only setState when threshold crossed)
    let lastScrolled = false;
    const handleScroll = () => {
      const scrolled = window.scrollY > 60;
      if (scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        setHeaderScrolled(scrolled);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      active = false;
      window.removeEventListener('resize', check);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Lock body scroll when mobile nav is open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileNavOpen]);

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
  const navItems = [
    { label: 'Features', href: '#features' },
    { label: 'Use Cases', href: '#use-cases' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <div style={{ position: 'relative', width: '100%', backgroundColor: '#030106', color: '#fff' }}>
      <SmoothScroll />

      {/* ═══ SKIP TO CONTENT (Accessibility) ═══ */}
      <a href="#main-content" style={{
        position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)',
        padding: '0.75rem 1.5rem', background: '#a855f7', color: '#fff', borderRadius: '8px',
        zIndex: 9999, fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none',
        transition: 'top 0.3s',
      }} onFocus={(e) => { e.target.style.top = '10px'; }} onBlur={(e) => { e.target.style.top = '-100px'; }}>
        Skip to content
      </a>

      {/* ═══ AURORA GRADIENT MESH BACKGROUND ═══ */}
      <div className="landing-aurora-mesh" aria-hidden="true" />



      {/* ═══ SCROLL-AWARE CRYSTAL HEADER ═══ */}
      <header className={`landing-header ${headerScrolled ? 'scrolled' : ''}`}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}
          onClick={onStart}
        >
          <AssignAILogo size={28} />
          <span style={{
            fontFamily: "'Inter', sans-serif", fontSize: '1.3rem', fontWeight: 800,
            background: 'linear-gradient(135deg, #ec4899 0%, #d946ef 50%, #00ffff 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}>AssignAI</span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} aria-label="Main navigation">
          {/* Desktop nav links */}
          <div className="desktop-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {navItems.map((item, i) => (
              <a key={i} href={item.href} className="landing-nav-link">{item.label}</a>
            ))}
            <Link href="/architecture" target="_blank" rel="noopener noreferrer" className="landing-nav-link">
              Architecture
            </Link>
          </div>
          <button onClick={onStart} className="landing-header-cta">
            {isLoggedIn ? 'Dashboard →' : 'Get Started →'}
          </button>
          {/* Mobile hamburger */}
          <button
            className={`hamburger-btn ${mobileNavOpen ? 'open' : ''}`}
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </nav>
      </header>

      {/* ═══ MOBILE NAV OVERLAY ═══ */}
      <div className={`mobile-nav-overlay ${mobileNavOpen ? 'open' : ''}`} aria-hidden={!mobileNavOpen}>
        {navItems.map((item, i) => (
          <a key={i} href={item.href} className="mobile-nav-link" onClick={closeMobileNav}>{item.label}</a>
        ))}
        <Link href="/architecture" target="_blank" rel="noopener noreferrer" className="mobile-nav-link" onClick={closeMobileNav}>
          Architecture
        </Link>
        <button
          className="mobile-nav-link"
          onClick={() => { closeMobileNav(); onStart(); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c084fc' }}
        >
          {isLoggedIn ? 'Dashboard →' : 'Get Started →'}
        </button>
      </div>

      {/* ═══ FOREGROUND CONTENT ═══ */}
      <main id="main-content" style={{ position: 'relative', zIndex: 10 }}>

        {/* ── SECTION 1: HERO ── */}
        <div style={{
          minHeight: '100vh', display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: isMobile ? '4rem' : '5rem',
          paddingBottom: '3.5rem',
          paddingLeft: isMobile ? '1.5rem' : '10%',
          paddingRight: isMobile ? '1.5rem' : '10%',
          boxSizing: 'border-box',
          textAlign: 'center',
          position: 'relative',
        }}>
          {/* Background 3D AI Core */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
            <Scene3D />
          </div>

          {/* Hero sparkle particles */}
          <FloatingSparkles count={8} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            style={{
              width: '100%',
              maxWidth: '850px',
              position: 'relative', zIndex: 1,
              display: 'flex', flexDirection: 'column', alignItems: 'center'
            }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
                padding: '0.45rem 1.3rem', marginBottom: '2.5rem',
                border: '1px solid rgba(16,185,129,0.25)', borderRadius: '100px',
                backdropFilter: 'blur(10px)',
                background: 'linear-gradient(135deg, rgba(16,185,129,0.06), rgba(0,229,255,0.04))',
                boxShadow: '0 2px 12px rgba(16,185,129,0.1)',
              }}
            >
              <motion.span
                animate={{ opacity: [1, 0.3, 1], scale: [1, 1.4, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px rgba(16,185,129,0.6)' }}
              />
              <span style={{ color: '#5ee5b0', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '2.5px', textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace" }}>
                Multi-Agent Engine — Live
              </span>
            </motion.div>

            {/* Headline with crystal shimmer */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1 }}
              style={{
                fontFamily: "'Inter', system-ui, sans-serif",
                fontSize: 'clamp(2.8rem, 6.5vw, 6.5rem)', lineHeight: 1.05,
                fontWeight: 800, letterSpacing: '-0.05em', marginBottom: '1.5rem',
                textShadow: '0 4px 30px rgba(0,0,0,0.9)',
              }}
            >
              Your assignments,{!isMobile && <br />}
              <span style={{
                background: 'linear-gradient(135deg, #a855f7, #ec4899, #06b6d4, #00e5ff, #a855f7)',
                backgroundSize: '300% 100%',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                animation: 'hero-text-shimmer 6s ease-in-out infinite',
              }}> generated by AI.</span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              style={{
                fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', color: '#9ca3af', lineHeight: 1.7,
                maxWidth: '600px', marginBottom: '3.5rem',
                marginInline: 'auto', fontWeight: 400,
              }}
            >
              Upload a question paper, describe a project, or outline a report topic. AssignAI&apos;s multi-agent neural engine researches, writes, fact-checks, and exports pixel-perfect documents in seconds.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.8 }}
              style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '1rem', justifyContent: 'center' }}
            >
              <MagneticButton primary onClick={onStart} ariaLabel="Start building your report">
                Start Building →
              </MagneticButton>
              <MagneticButton primary={false} onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} ariaLabel="See how it works">
                See How It Works ↓
              </MagneticButton>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
              style={{ marginTop: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}
            >
              <div style={{ display: 'flex' }}>
                {['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'].map((c, i) => (
                  <div key={i} style={{
                    width: '30px', height: '30px', borderRadius: '50%',
                    background: `linear-gradient(135deg, ${c}, ${c}88)`,
                    border: '2.5px solid #030106', marginLeft: i > 0 ? '-9px' : 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: '0.6rem', fontWeight: 700,
                    boxShadow: `0 0 10px ${c}40`,
                  }}>
                    {['A', 'P', 'R', 'S', 'V'][i]}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                Trusted by <strong style={{ color: '#c084fc' }}>500+</strong> students from <strong style={{ color: '#c084fc' }}>IITs</strong>, <strong style={{ color: '#c084fc' }}>NITs</strong> & engineering colleges
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ── SECTION 2: UNIVERSITY MARQUEE (Dual-row with edge masks) ── */}
        <div style={{
          padding: '2rem 0 1rem', overflow: 'hidden',
          background: 'linear-gradient(180deg, transparent 0%, rgba(3,1,6,0.65) 25%, rgba(3,1,6,0.65) 75%, transparent 100%)',
          borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)',
        }}>
          <div style={{
            textAlign: 'center', marginBottom: '1rem',
            color: '#6b7280', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '3px',
            textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace",
          }}>
            Trusted by students from leading institutions
          </div>
          {/* Row 1: Forward */}
          <div className="marquee-container">
            <div className="marquee-track">
              {[...universities, ...universities].map((u, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0' }}>
                  <span style={{ color: '#6b7280', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace", padding: '0 1rem' }}>
                    {u}
                  </span>
                  <span style={{ color: '#374151', fontSize: '0.5rem' }}>◆</span>
                </span>
              ))}
            </div>
          </div>
          {/* Row 2: Reverse */}
          <div className="marquee-container" style={{ marginTop: '0.5rem', opacity: 0.5 }}>
            <div className="marquee-track-reverse">
              {[...universities.slice().reverse(), ...universities.slice().reverse()].map((u, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0' }}>
                  <span style={{ color: '#4b5563', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace", padding: '0 1rem' }}>
                    {u}
                  </span>
                  <span style={{ color: '#374151', fontSize: '0.4rem' }}>◆</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 3: STATS (Crystal Glass Enclosure) ── */}
        <Section isMobile={isMobile} style={{ background: 'rgba(3,1,6,0.15)', backdropFilter: 'blur(4px)' }}>
          <motion.div
            className="crystal-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{ padding: isMobile ? '1rem' : '1.5rem 2rem', position: 'relative' }}
          >
            {/* Bold Stats Neural Pattern */}
            <NeuralPattern color="#ec4899" opacity={0.3} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
                gap: '0', padding: '0.5rem 0',
              }}>
                {stats.map((s, i) => (
                  <div key={i} style={{
                    borderRight: (!isMobile && i < 3) ? '1px solid rgba(255,255,255,0.06)' : 'none',
                    borderBottom: (isMobile && i < 2) ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  }}>
                    <AnimatedCounter {...s} />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </Section>

        {/* ── SECTION 4: PROBLEM → SOLUTION (Crystal Enclosures) ── */}
        <Section isMobile={isMobile} id="problem-solution">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <SectionLabel>The Problem</SectionLabel>
            <RevealHeading>
              Manual formatting is{' '}<br />
              <span style={{ color: '#6b7280' }}>killing your productivity.</span>
            </RevealHeading>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              style={{ color: '#9ca3af', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '600px', margin: '0 auto' }}
            >
              Students spend 4-6 hours per report on formatting alone — margins, headers, cover pages, citations. That&apos;s time stolen from actual learning.
            </motion.p>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '0.85fr 140px 0.85fr',
            gap: isMobile ? '2rem' : '2rem', alignItems: 'center', justifyContent: 'center',
            maxWidth: '1200px', margin: '0 auto'
          }}>
            {/* Before — Glitch Red */}
            <motion.div
              className="glitch-card"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              style={{
                padding: '1.5rem 2rem', borderRadius: '16px',
                border: '1px solid rgba(239,68,68,0.15)',
                background: 'linear-gradient(135deg, rgba(239,68,68,0.03), rgba(8,4,18,0.8))',
                boxShadow: 'inset 0 0 20px rgba(239,68,68,0.02)',
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, filter: 'saturate(0.7)' }}>
                <div style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.5rem', fontFamily: "'JetBrains Mono', monospace", display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '8px', height: '8px', background: '#ef4444', display: 'inline-block', opacity: 0.5 }} />
                  Without AssignAI
                </div>
                {['4-6 hours of manual formatting', 'Inconsistent headers & margins', 'No automated citations', 'Copy-paste from random sources', 'No diagrams or visuals', 'One report at a time'].map((item, i) => (
                  <motion.div
                    key={i}
                    onMouseEnter={() => setHoveredComparison(i)}
                    onMouseLeave={() => setHoveredComparison(null)}
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem',
                      color: hoveredComparison === i ? '#fff' : '#9ca3af',
                      fontSize: '1rem', fontWeight: 500, position: 'relative', cursor: 'pointer',
                      transition: 'color 0.3s'
                    }}
                  >
                    {/* The Continuous Quantum Data Bus removed from here, moved to central SVG graph */}
                    <span style={{
                      color: '#ef4444', fontSize: '1rem',
                      opacity: hoveredComparison === i ? 1 : 0.6,
                      textShadow: hoveredComparison === i ? '0 0 10px #ef4444' : 'none',
                      transition: 'all 0.3s'
                    }}>✕</span> {item}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Center Neural Network Container */}
            {!isMobile && (
              <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <style>{`
                  @keyframes flowAnim {
                    from { stroke-dashoffset: 20; }
                    to { stroke-dashoffset: 0; }
                  }
                `}</style>

                {/* SVG Bipartite Graph Neural Network */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{
                    position: 'absolute', width: 'calc(100% + 6rem)', height: '100%',
                    left: '-3rem', zIndex: 0, pointerEvents: 'none', overflow: 'visible'
                  }}
                >
                  <defs>
                    <linearGradient id="activeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
                      <stop offset="20%" stopColor="#ef4444" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="#a855f7" stopOpacity="1" />
                      <stop offset="80%" stopColor="#10b981" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="idleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
                      <stop offset="30%" stopColor="rgba(239,68,68,0.5)" />
                      <stop offset="70%" stopColor="rgba(16,185,129,0.5)" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Neural Network Connections */}
                  {[0, 1, 2, 3, 4, 5].map(i =>
                    [0, 1, 2, 3, 4, 5].map(j => {
                      const isHovered = hoveredComparison === i || hoveredComparison === null;
                      const y1 = 10 + (i * 16);
                      const y2 = 10 + (j * 16);

                      return (
                        <path
                          key={`${i}-${j}`}
                          d={`M 0 ${y1} L 100 ${y2}`}
                          fill="none"
                          stroke={isHovered ? 'url(#activeGradient)' : 'url(#idleGradient)'}
                          strokeWidth={isHovered ? 2.0 : 1.0}
                          vectorEffect="non-scaling-stroke"
                          style={{
                            transition: 'all 0.4s',
                            opacity: isHovered ? 0.8 : 0.2,
                            strokeDasharray: '6 6',
                            animation: isHovered ? 'flowAnim 0.5s linear infinite' : 'flowAnim 1s linear infinite'
                          }}
                        />
                      );
                    })
                  )}
                </svg>
              </div>
            )}

            {/* After — Luminous Green Crystal */}
            <motion.div
              className="ultra-glass crystal-shimmer"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              whileHover={{ y: -5, boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2), 0 0 40px rgba(16,185,129,0.15)' }}
              style={{
                padding: '1.5rem 2rem', borderRadius: '16px',
                borderTop: '1px solid rgba(16,185,129,0.5)',
                transition: 'transform 0.4s, box-shadow 0.4s',
                position: 'relative', overflow: 'hidden',
              }}
            >
              {/* Internal green glow */}
              <div style={{
                position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px',
                background: 'radial-gradient(circle, rgba(16,185,129,0.15), transparent 70%)',
                pointerEvents: 'none',
              }} />

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ color: '#10b981', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.5rem', fontFamily: "'JetBrains Mono', monospace", display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <motion.span
                    animate={{ opacity: [1, 0.4, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}
                  />
                  With AssignAI
                </div>
                {['30-second generation', 'Pixel-perfect university formatting', 'Semantic Scholar citations', 'AI-researched, fact-checked content', 'Auto-generated diagrams & visuals', 'Batch 100+ reports at once'].map((item, i) => (
                  <motion.div
                    key={i}
                    onMouseEnter={() => setHoveredComparison(i)}
                    onMouseLeave={() => setHoveredComparison(null)}
                    initial={{ opacity: 0, x: 15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem',
                      color: '#ffffff',
                      fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
                      transform: hoveredComparison === i ? 'translateX(8px)' : 'none',
                      transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    }}
                  >
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '20px', height: '20px', borderRadius: '50%',
                      background: hoveredComparison === i ? 'rgba(16,185,129,0.5)' : 'rgba(16,185,129,0.15)',
                      boxShadow: hoveredComparison === i ? '0 0 20px #10b981' : 'none',
                      transform: hoveredComparison === i ? 'scale(1.2)' : 'none',
                      transition: 'all 0.3s'
                    }}>
                      <CheckCircle2 size={12} color="#10b981" strokeWidth={3} />
                    </div>
                    <span style={{ textShadow: hoveredComparison === i ? '0 0 15px rgba(16,185,129,0.8)' : 'none' }}>
                      {item}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </Section>

        {/* ── SECTION 5: HOW IT WORKS (Crystal Pipeline) ── */}
        <Section isMobile={isMobile} id="how-it-works" style={{ position: 'relative', overflow: 'hidden' }}>
          {/* Section-wide Bold Neural Pipeline Pattern */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
             <NeuralPattern color="#06b6d4" opacity={0.45} />
             {/* Fade edges */}
             <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,1,6,1) 0%, transparent 15%, transparent 85%, rgba(3,1,6,1) 100%)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '4rem', position: 'relative', zIndex: 1 }}>
            <SectionLabel>How it works</SectionLabel>
            <RevealHeading style={{ maxWidth: '700px', margin: '0 auto' }}>
              Three steps to a<br />
              <span style={{ color: '#6b7280' }}>perfect report.</span>
            </RevealHeading>
          </div>
          <div style={{
            display: isMobile ? 'flex' : 'grid',
            flexDirection: 'column',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr',
            gap: isMobile ? '3rem' : '2rem',
            alignItems: 'stretch', justifyContent: 'center',
            position: 'relative', maxWidth: '1200px', margin: '0 auto'
          }}>
            <PipelineStep {...pipeline[0]} index={0} isLast={false} />
            
            <PipelineStep {...pipeline[1]} index={1} isLast={false} />

            <PipelineStep {...pipeline[2]} index={2} isLast={true} />
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            style={{ textAlign: 'center', marginTop: '3rem' }}
          >
            <Link href="/architecture" target="_blank" rel="noopener noreferrer" className="landing-nav-link" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              fontSize: '0.82rem',
              fontFamily: "'JetBrains Mono', monospace",
              padding: '0.55rem 1.5rem', borderRadius: '100px',
              border: '1px solid rgba(168,85,247,0.2)', background: 'rgba(168,85,247,0.04)',
            }}>
              <Cpu size={14} /> Explore full architecture <span style={{ fontSize: '0.7rem' }}>↗</span>
            </Link>
          </motion.div>
        </Section>

        {/* ── SECTION 6: FEATURES (Crystal Grid) ── */}
        <Section isMobile={isMobile} id="features" style={{ background: 'rgba(3,1,6,0.15)', position: 'relative', overflow: 'hidden' }}>
          {/* Section-wide Bold Neural Pipeline Pattern */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
             <NeuralPattern color="#a855f7" opacity={0.6} />
             {/* Fade edges */}
             <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,1,6,1) 0%, transparent 15%, transparent 85%, rgba(3,1,6,1) 100%)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '4rem', position: 'relative', zIndex: 1 }}>
            <SectionLabel>Features</SectionLabel>
            <RevealHeading>
              Uncompromising<br />
              <span style={{ color: '#6b7280' }}>capabilities.</span>
            </RevealHeading>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              style={{ color: '#9ca3af', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '500px', margin: '0 auto' }}
            >
              Every feature designed to eliminate hours of manual formatting work.
            </motion.p>
          </div>
          <div style={{
            display: isMobile ? 'flex' : 'grid',
            flexDirection: 'column',
            gridTemplateColumns: isMobile ? '1fr' : (isTablet ? '1fr 1fr' : '1fr 1fr 1fr'),
            gap: isMobile ? '1.5rem' : '2rem',
            position: 'relative',
            zIndex: 1,
            maxWidth: '1200px', margin: '0 auto', alignItems: 'stretch'
          }}>
            {features.map((feat, i) => (
              <FeatureCard key={i} {...feat} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 7: APP PREVIEW / DASHBOARD SHOWCASE ── */}
        <Section isMobile={isMobile} transparent style={{ padding: isMobile ? '4rem 1.5rem' : '6rem 2rem', position: 'relative', overflow: 'hidden' }}>
          {/* Section-wide Bold Neural Pipeline Pattern */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
             <NeuralPattern color="#a855f7" opacity={0.5} />
             {/* Fade edges */}
             <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,1,6,1) 0%, transparent 20%, transparent 80%, rgba(3,1,6,1) 100%)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative', zIndex: 1 }}>
            <SectionLabel>Product Preview</SectionLabel>
            <RevealHeading>
              See it in<br />
              <span style={{ color: '#6b7280' }}>action.</span>
            </RevealHeading>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="crystal-card"
            style={{
              position: 'relative', maxWidth: '1000px', margin: '0 auto',
              padding: 0,
              boxShadow: '0 40px 100px rgba(168,85,247,0.15), 0 0 60px rgba(168,85,247,0.08)',
              animation: 'border-refraction 10s ease infinite',
            }}
          >
            {/* Glow effects */}
            <div style={{
              position: 'absolute', top: '-50%', left: '-20%', width: '140%', height: '200%',
              background: 'radial-gradient(ellipse at 50% 0%, rgba(168,85,247,0.12), transparent 60%)',
              zIndex: 0, animation: 'glow-breathe 4s ease-in-out infinite',
            }} />
            {/* Dashboard image */}
            <img
              src="/dashboard-preview.png"
              alt="AssignAI dashboard showing report generation interface with three wizard modes: Professional Report, Project Assignment, and Question Paper Solver"
              style={{
                width: '100%', height: 'auto', display: 'block',
                position: 'relative', zIndex: 1, borderRadius: '24px',
              }}
              loading="lazy"
            />
            {/* Bottom gradient fade */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: '120px',
              background: 'linear-gradient(to top, #030106, transparent)',
              zIndex: 2, borderRadius: '0 0 24px 24px',
            }} />
          </motion.div>
        </Section>

        {/* ── SECTION 8: USE CASES (Crystal Cards) ── */}
        <Section isMobile={isMobile} id="use-cases">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <SectionLabel>Use Cases</SectionLabel>
            <RevealHeading>
              Three engines,<br />
              <span style={{ color: '#6b7280' }}>infinite possibilities.</span>
            </RevealHeading>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              style={{ color: '#9ca3af', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '550px', margin: '0 auto' }}
            >
              Whether you&apos;re solving exam questions, building project documentation, or writing academic reports — AssignAI has a specialized engine for each.
            </motion.p>
          </div>
          <div style={{
            display: isMobile ? 'flex' : 'grid',
            flexDirection: 'column',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 80px 1fr 80px 1fr',
            gap: isMobile ? '1.5rem' : '0',
            alignItems: 'stretch', justifyContent: 'center',
            maxWidth: '1200px', margin: '0 auto',
            position: 'relative',
          }}>
            <UseCaseCard {...useCases[0]} index={0} />

            {/* Flow 1 -> 2 */}
            {!isMobile && (
              <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <style>{`
                  @keyframes flowAnimLinear {
                    from { stroke-dashoffset: 20; }
                    to { stroke-dashoffset: 0; }
                  }
                `}</style>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', width: '100%', height: '70%', zIndex: 0, pointerEvents: 'none', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="flow1_2" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  {[0, 1, 2, 3].map(i =>
                    [0, 1, 2, 3].map(j => {
                      const y1 = 10 + (i * 26.6);
                      const y2 = 10 + (j * 26.6);
                      return (
                        <path
                          key={`flow1-${i}-${j}`}
                          d={`M 0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`}
                          fill="none"
                          stroke="url(#flow1_2)"
                          strokeWidth="1.5"
                          vectorEffect="non-scaling-stroke"
                          style={{
                            opacity: 0.5,
                            strokeDasharray: '6 6',
                            animation: 'flowAnimLinear 1s linear infinite'
                          }}
                        />
                      );
                    })
                  )}
                </svg>
              </div>
            )}

            <UseCaseCard {...useCases[1]} index={1} />

            {/* Flow 2 -> 3 */}
            {!isMobile && (
              <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', width: '100%', height: '70%', zIndex: 0, pointerEvents: 'none', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="flow2_3" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  {[0, 1, 2, 3].map(i =>
                    [0, 1, 2, 3].map(j => {
                      const y1 = 10 + (i * 26.6);
                      const y2 = 10 + (j * 26.6);
                      return (
                        <path
                          key={`flow2-${i}-${j}`}
                          d={`M 0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`}
                          fill="none"
                          stroke="url(#flow2_3)"
                          strokeWidth="1.5"
                          vectorEffect="non-scaling-stroke"
                          style={{
                            opacity: 0.5,
                            strokeDasharray: '6 6',
                            animation: 'flowAnimLinear 1s linear infinite'
                          }}
                        />
                      );
                    })
                  )}
                </svg>
              </div>
            )}

            <UseCaseCard {...useCases[2]} index={2} />
          </div>
        </Section>

        {/* ── SECTION 9: TESTIMONIALS (Crystal Cards) ── */}
        <Section isMobile={isMobile} style={{ background: 'rgba(3,1,6,0.94)', position: 'relative', overflow: 'hidden' }}>
          {/* Section-wide Bold Neural Pipeline Pattern */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
             <NeuralPattern color="#3b82f6" opacity={0.4} />
             {/* Fade edges */}
             <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,1,6,1) 0%, transparent 15%, transparent 85%, rgba(3,1,6,1) 100%)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '4rem', position: 'relative', zIndex: 1 }}>
            <SectionLabel>Testimonials</SectionLabel>
            <RevealHeading>
              Loved by students<br />
              <span style={{ color: '#6b7280' }}>across India.</span>
            </RevealHeading>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              style={{ color: '#6b7280', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '450px', margin: '0.5rem auto 0' }}
            >
              From IITs and NITs to VTU colleges — students everywhere trust AssignAI.
            </motion.p>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : (isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'),
            gap: '1.5rem',
            position: 'relative', zIndex: 1
          }}>
            {testimonials.slice(0, isMobile ? 3 : 6).map((t, i) => (
              <TestimonialCard key={i} {...t} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 10: FAQ (Liquid Glass Accordion) ── */}
        <Section isMobile={isMobile} id="faq" style={{ position: 'relative', overflow: 'hidden' }}>
          {/* Section-wide Bold Neural Pipeline Pattern */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
             <NeuralPattern color="#10b981" opacity={0.4} />
             {/* Fade edges */}
             <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,1,6,1) 0%, transparent 15%, transparent 85%, rgba(3,1,6,1) 100%)' }} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: '4rem', position: 'relative', zIndex: 1 }}>
            <SectionLabel>FAQ</SectionLabel>
            <RevealHeading>
              Common<br />
              <span style={{ color: '#6b7280' }}>questions.</span>
            </RevealHeading>
          </div>
          <div style={{ maxWidth: '700px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
            {faqs.map((faq, i) => (
              <FaqItem key={i} question={faq.q} answer={faq.a} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 11: GALAXY CTA ── */}
        <Section isMobile={isMobile} transparent style={{ padding: isMobile ? '6rem 1.5rem' : '10rem 2rem' }}>
          <div style={{ textAlign: 'center', position: 'relative' }}>
            {/* Nebula background glow */}
            <div style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              width: '800px', height: '800px', borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, rgba(236,72,153,0.04) 30%, transparent 70%)',
              pointerEvents: 'none',
            }} />
            <motion.div
              className="crystal-card"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              style={{
                maxWidth: '780px', margin: '0 auto', padding: isMobile ? '3.5rem 2rem' : '5.5rem 4.5rem',
                position: 'relative', overflow: 'hidden',
                borderTop: '1px solid rgba(168,85,247,0.25)',
                background: 'linear-gradient(180deg, rgba(168,85,247,0.06) 0%, rgba(15,10,30,0.8) 100%)',
              }}
            >
              {/* Constellation dots */}
              {[
                { x: '10%', y: '15%', s: 2 }, { x: '85%', y: '20%', s: 3 },
                { x: '20%', y: '80%', s: 2 }, { x: '75%', y: '75%', s: 2 },
                { x: '50%', y: '10%', s: 3 }, { x: '90%', y: '50%', s: 2 },
              ].map((dot, i) => (
                <div key={i} style={{
                  position: 'absolute', left: dot.x, top: dot.y,
                  width: dot.s, height: dot.s, borderRadius: '50%',
                  background: '#fff', opacity: 0.15,
                  animation: `sparkle-float ${2.5 + i * 0.3}s ${i * 0.4}s ease-in-out infinite`,
                }} />
              ))}
              {/* Orbital rings */}
              <div style={{
                position: 'absolute', top: '-60%', right: '-25%', width: '500px', height: '500px',
                borderRadius: '50%', border: '1px solid rgba(168,85,247,0.08)',
                pointerEvents: 'none',
              }} />
              <div style={{
                position: 'absolute', bottom: '-50%', left: '-20%', width: '400px', height: '400px',
                borderRadius: '50%', border: '1px solid rgba(236,72,153,0.06)',
                pointerEvents: 'none',
              }} />
              <FloatingSparkles count={4} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.35rem 1rem', marginBottom: '1.5rem',
                  borderRadius: '100px', background: 'rgba(168,85,247,0.08)',
                  border: '1px solid rgba(168,85,247,0.2)',
                }}>
                  <Sparkles size={12} color="#a855f7" />
                  <span style={{ color: '#c084fc', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace" }}>
                    Free to Start
                  </span>
                </div>
                <h2 style={{
                  fontFamily: "'Inter', sans-serif", fontSize: 'clamp(1.8rem, 4vw, 3rem)',
                  fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '1rem', lineHeight: 1.15,
                }}>
                  Ready to automate your<br />
                  <span style={{
                    background: 'linear-gradient(135deg, #a855f7, #ec4899, #06b6d4)',
                    backgroundSize: '200% 100%',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    animation: 'hero-text-shimmer 4s ease-in-out infinite',
                  }}>academic workflow?</span>
                </h2>
                <p style={{ color: '#9ca3af', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: '450px', margin: '0 auto 2.5rem' }}>
                  Join 500+ students who eliminated formatting pain. Start for free — no credit card required.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <MagneticButton primary onClick={onStart} ariaLabel="Initialize your workspace">
                    Initialize Workspace →
                  </MagneticButton>
                  <MagneticButton primary={false} onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} ariaLabel="Explore features">
                    Explore Features
                  </MagneticButton>
                </div>
                {/* Social proof row */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
                  marginTop: '2.5rem', flexWrap: 'wrap',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <div style={{ display: 'flex' }}>
                      {['#ec4899', '#a855f7', '#3b82f6', '#10b981'].map((c, i) => (
                        <div key={i} style={{
                          width: '24px', height: '24px', borderRadius: '50%',
                          background: `linear-gradient(135deg, ${c}, ${c}99)`,
                          border: '2px solid rgba(3,1,6,0.8)', marginLeft: i > 0 ? '-8px' : 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.55rem', color: '#fff', fontWeight: 700,
                        }}>
                          {['A', 'P', 'R', 'S'][i]}
                        </div>
                      ))}
                    </div>
                    <span style={{ color: '#6b7280', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>500+ students</span>
                  </div>
                  <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.08)' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    ))}
                    <span style={{ color: '#6b7280', fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>4.9/5 rating</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* ── PREMIUM GALAXY FOOTER ── */}
        <footer style={{
          position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(180deg, rgba(3,1,6,0.3) 0%, rgba(5,2,15,0.95) 30%, rgba(2,1,8,1) 100%)',
          paddingTop: '4rem'
        }}>
          {/* Neural Network Footer Background */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.2 }}>
            <svg width="100%" height="100%" preserveAspectRatio="none">
              <defs>
                <linearGradient id="footerNet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#a855f7" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4" />
                </linearGradient>
              </defs>
              <path d="M 10% 100% C 20% 50%, 40% 50%, 50% 0%" fill="none" stroke="url(#footerNet)" strokeWidth="1.5" strokeDasharray="5 5" style={{ animation: 'flowAnimLinear 8s linear infinite reverse' }} />
              <path d="M 30% 100% C 50% 60%, 70% 60%, 80% 0%" fill="none" stroke="url(#footerNet)" strokeWidth="1" style={{ opacity: 0.5 }} />
              <path d="M 80% 100% C 70% 50%, 50% 50%, 40% 0%" fill="none" stroke="url(#footerNet)" strokeWidth="1.5" strokeDasharray="4 6" style={{ animation: 'flowAnimLinear 10s linear infinite' }} />
              <circle cx="50%" cy="0%" r="3" fill="#a855f7" style={{ filter: 'blur(1px)' }} />
              <circle cx="40%" cy="0%" r="2" fill="#3b82f6" />
              <circle cx="80%" cy="0%" r="4" fill="#ec4899" style={{ filter: 'blur(2px)' }} />
            </svg>
          </div>

          {/* Galaxy nebula divider */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '2px', zIndex: 1,
            background: 'linear-gradient(90deg, transparent 5%, rgba(168,85,247,0.6) 20%, rgba(236,72,153,0.7) 40%, rgba(6,182,212,0.5) 65%, rgba(168,85,247,0.3) 80%, transparent 95%)',
            boxShadow: '0 0 20px rgba(168,85,247,0.4)',
          }} />
          <div style={{
            position: 'absolute', top: '-1px', left: 0, right: 0, height: '120px', zIndex: 0,
            background: 'linear-gradient(to bottom, rgba(168,85,247,0.06), transparent)',
            pointerEvents: 'none',
          }} />

          <div style={{
            position: 'relative', zIndex: 1,
            maxWidth: '1200px', margin: '0 auto',
            padding: isMobile ? '4rem 1.5rem 2rem' : '5rem 2rem 2rem',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            justifyContent: 'space-between',
            gap: isMobile ? '3rem' : '4rem',
          }}>
            {/* Column 1: Brand + Metrics */}
            <div style={{ flex: '1 1 500px', maxWidth: '600px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
                <AssignAILogo size={36} />
                <span style={{
                  fontFamily: "'Inter', sans-serif", fontSize: '1.8rem', fontWeight: 900, letterSpacing: '-0.02em',
                  background: 'linear-gradient(135deg, #ec4899 0%, #d946ef 50%, #00ffff 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>AssignAI</span>
              </div>
              <p style={{ color: '#9ca3af', fontSize: '1rem', lineHeight: 1.8, marginBottom: '2rem' }}>
                The world&apos;s most advanced academic report engine. From raw questions to pixel-perfect, university-standard documents in seconds. Built for the modern student.
              </p>
              
              {/* Premium Floating Stats Bar */}
              <div style={{ 
                display: 'inline-flex', gap: '2rem', padding: '1rem 2rem', 
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '16px', backdropFilter: 'blur(10px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)'
              }}>
                {[
                  { val: '5K+', label: 'Reports', color: '#a855f7' },
                  { val: '99.7%', label: 'Accuracy', color: '#10b981' },
                  { val: '<3s', label: 'Compile', color: '#3b82f6' },
                ].map((m, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', fontFamily: "'Inter', sans-serif" }}>{m.val}</div>
                    <div style={{ fontSize: '0.65rem', color: m.color, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace", marginTop: '0.2rem' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Navigate */}
            <div style={{ flex: '0 1 300px' }}>
              <h4 style={{ 
                color: '#fff', fontSize: '0.85rem', fontWeight: 800, letterSpacing: '2px', 
                textTransform: 'uppercase', marginBottom: '2rem', fontFamily: "'Inter', sans-serif",
                display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#a855f7', boxShadow: '0 0 10px #a855f7' }} />
                Platform Navigation
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {[
                  { label: 'Features & Capabilities', action: () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'Academic Use Cases', action: () => document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'Security & Privacy FAQ', action: () => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'Neural Architecture Model', href: '/architecture', external: true },
                  { label: isLoggedIn ? 'Enter Dashboard' : 'Sign In to Workspace', action: onStart, highlight: true },
                ].map((link, i) => (
                  <span key={i} onClick={link.href ? () => window.open(link.href, '_blank') : link.action} role="button" tabIndex={0}
                    style={{
                      display: 'inline-flex', alignItems: 'center', cursor: 'pointer', transition: 'all 0.3s',
                      color: link.highlight ? '#c084fc' : '#9ca3af', fontSize: '0.95rem', fontWeight: link.highlight ? 600 : 500,
                      padding: '0.5rem', margin: '-0.5rem', borderRadius: '8px',
                    }}
                    onMouseEnter={(e) => { 
                      e.currentTarget.style.color = '#fff'; 
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.transform = 'translateX(6px)'; 
                      e.currentTarget.children[0].style.color = '#c084fc'; 
                      e.currentTarget.children[0].style.transform = 'translateX(3px) scale(1.2)'; 
                    }}
                    onMouseLeave={(e) => { 
                      e.currentTarget.style.color = link.highlight ? '#c084fc' : '#9ca3af'; 
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.transform = 'translateX(0)'; 
                      e.currentTarget.children[0].style.color = '#4b5563'; 
                      e.currentTarget.children[0].style.transform = 'translateX(0) scale(1)'; 
                    }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') (link.href ? window.open(link.href, '_blank') : link.action?.()); }}
                  >
                    <span style={{ fontSize: '0.7rem', color: '#4b5563', marginRight: '0.8rem', transition: 'all 0.3s' }}>{link.highlight ? '⚡' : '→'}</span> 
                    {link.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar with galaxy separator */}
          <div style={{ maxWidth: '1200px', margin: '0 auto', borderTop: '1px solid rgba(255,255,255,0.06)', position: 'relative', zIndex: 1 }}>
            <div style={{
              padding: '1.5rem 2rem',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              flexWrap: 'wrap', gap: '1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <p style={{ 
                  color: '#e5e7eb', fontSize: '0.85rem', fontFamily: "'Inter', sans-serif", letterSpacing: '0.5px', margin: 0,
                  display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap',
                  background: 'rgba(255,255,255,0.03)', padding: '0.6rem 1.2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                }}>
                  <span style={{ fontWeight: 600, color: '#9ca3af' }}>Engineered by <span style={{ color: '#fff', fontWeight: 800 }}>Mohamed Fazil Pasha</span></span>
                  <span style={{ color: '#4b5563' }}>•</span>
                  <span style={{ color: '#9ca3af' }}>© {new Date().getFullYear()} AssignAI</span>
                  <span style={{ 
                    background: 'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    fontWeight: 900, fontSize: '0.75rem', padding: '0.2rem 0.6rem', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '6px',
                    marginLeft: '0.5rem'
                  }}>v3.0</span>
                </p>
                <span style={{
                  padding: '0.2rem 0.6rem', borderRadius: '4px',
                  background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)',
                  color: '#c084fc', fontSize: '0.65rem', fontWeight: 600,
                  fontFamily: "'JetBrains Mono', monospace",
                }}>v3.0</span>
              </div>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  color: '#9ca3af', fontSize: '0.75rem', padding: '0.5rem 1.2rem', borderRadius: '8px',
                  fontFamily: "'JetBrains Mono', monospace", cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  transition: 'all 0.3s', fontWeight: 500,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(168,85,247,0.1)'; e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)'; e.currentTarget.style.color = '#c084fc'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#9ca3af'; }}
              >
                ↑ Back to top
              </button>
            </div>
          </div>
        </footer>

      </main>

      {/* ── KEYFRAME ANIMATIONS ── */}
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
