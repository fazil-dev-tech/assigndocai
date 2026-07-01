'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence, useInView } from 'framer-motion';
import { FileText, Code, GraduationCap, Sparkles } from 'lucide-react';

export const BentoUseCases = ({ isMobile }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <motion.div 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
      }}
      style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
        gap: '1.5rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        position: 'relative',
        zIndex: 1
      }}
    >
      {/* CARD 1 */}
      <BentoCard
        span={1}
        isMobile={isMobile}
        color="#a855f7"
        icon={<FileText size={24} color="#a855f7" />}
        title="Academic Reports & Dissertations"
        desc="Generate comprehensive 50+ page reports instantly. The engine handles citations, literature reviews, and precise university formatting."
        visual={<ReportVisual isMobile={isMobile} />}
        forceHover={activeIndex === 0}
        onClick={() => setActiveIndex(0)}
      />

      {/* CARD 2 */}
        <BentoCard
          span={1}
          isMobile={isMobile}
          color="#3b82f6"
          icon={<Code size={24} color="#3b82f6" />}
          title="Assignments & Code"
          desc="Paste your prompt or requirements. The system writes the code, comments it thoroughly, and outputs a documented assignment file."
          visual={<AssignmentVisual />}
          forceHover={activeIndex === 1}
          onClick={() => setActiveIndex(1)}
        />
        <BentoCard
          span={1}
          isMobile={isMobile}
          color="#10b981"
          icon={<GraduationCap size={24} color="#10b981" />}
          title="Research & Analysis"
          desc="Feed the engine a topic and it will scrape academic databases, cross-reference facts, and build a verified research summary."
          visual={<ResearchVisual />}
          forceHover={activeIndex === 2}
          onClick={() => setActiveIndex(2)}
        />
    </motion.div>
  );
};

// ── BENTO CARD ──

const BentoCard = ({ span, isMobile, color, icon, title, desc, visual, forceHover, onClick }) => {
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { margin: "-20%" });
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);

  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(smoothY, [0, typeof window !== 'undefined' ? window.innerHeight : 800], [5, -5]);
  const rotateY = useTransform(smoothX, [0, typeof window !== 'undefined' ? window.innerWidth : 1200], [-5, 5]);

  const isHeroRow = span === 2 && !isMobile;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const glowBg = useTransform(
    [smoothX, smoothY],
    ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, ${color}15, transparent 50%)`
  );

  const effectiveHover = isHovered || forceHover;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 40, scale: 0.97 },
        visible: { 
          opacity: 1, y: 0, scale: 1,
          transition: { type: 'spring', stiffness: 200, damping: 22 } 
        }
      }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        gridColumn: isMobile ? 'span 12' : `span ${span}`,
        gridRow: `span ${span}`,
        rotateX: isHovered && !isMobile ? rotateX : 0,
        rotateY: isHovered && !isMobile ? rotateY : 0,
        transformStyle: "preserve-3d",
        position: 'relative',
        borderRadius: '24px',
        overflow: 'visible',
        background: 'rgba(10, 5, 20, 0.7)',
        border: `1px solid ${effectiveHover ? `${color}40` : 'rgba(255,255,255,0.06)'}`,
        boxShadow: effectiveHover 
          ? `0 30px 60px -15px rgba(0,0,0,0.8), 0 0 30px ${color}15` 
          : '0 20px 40px -15px rgba(0,0,0,0.6)',
        display: 'flex',
        flexDirection: isHeroRow ? 'row' : 'column',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
        cursor: 'pointer'
      }}
    >
      {/* Mouse-tracking ambient glow */}
      <motion.div
        style={{
          position: 'absolute', inset: 0,
          background: glowBg,
          pointerEvents: 'none', zIndex: 0
        }}
      />
      {/* Static ambient glow */}
      <div style={{ 
        position: 'absolute', inset: 0, 
        background: `radial-gradient(circle at top right, ${color}08, transparent 60%)`, 
        pointerEvents: 'none', zIndex: 0 
      }} />

      {/* ─── Text Content ─── */}
      <div style={{ 
        flex: isHeroRow ? '0 0 48%' : '1',
        padding: '1.5rem', 
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-start'
      }}>
        {/* Icon */}
        <div style={{ 
          width: '40px', height: '40px', borderRadius: '12px', 
          background: `linear-gradient(135deg, ${color}20, rgba(0,0,0,0.4))`, 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          border: `1px solid ${color}30`, marginBottom: '1rem', 
          boxShadow: `0 8px 16px ${color}15`
        }}>
          {icon}
        </div>
        
        <h3 style={{ 
          fontSize: isMobile ? '1.25rem' : (isHeroRow ? '1.5rem' : '1.35rem'), 
          fontWeight: 600, color: '#fff', marginBottom: '0.5rem', 
          fontFamily: "'Inter', sans-serif", lineHeight: 1.25 
        }}>
          {title}
        </h3>
        <p style={{ 
          color: '#d1d5db', 
          fontSize: isMobile ? '0.9rem' : '0.95rem', 
          lineHeight: 1.65, maxWidth: '420px' 
        }}>
          {desc}
        </p>
      </div>

      {/* ─── Visual Demo Area ─── */}
      <div style={{ 
        flex: isHeroRow ? '1' : '0 0 auto',
        height: isHeroRow ? 'auto' : (isMobile ? '220px' : '260px'),
        position: 'relative', zIndex: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'transparent',
        borderLeft: isHeroRow ? '1px solid rgba(255,255,255,0.05)' : 'none',
        borderTop: !isHeroRow ? '1px solid rgba(255,255,255,0.05)' : 'none',
        borderBottomRightRadius: '24px',
        borderTopRightRadius: isHeroRow ? '24px' : '0',
        borderBottomLeftRadius: isHeroRow ? '0' : '24px',
        overflow: 'hidden'
      }}>
        {React.cloneElement(visual, { isHovered: effectiveHover })}
      </div>
    </motion.div>
  );
};

// ── REPORT VISUAL ──

const ReportVisual = ({ isHovered }) => {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', perspective: '1200px' }}>
      
      {/* Background ambient pulse */}
      <motion.div
        animate={{ opacity: isHovered ? 0.4 : 0.1, scale: isHovered ? 1.2 : 1 }}
        transition={{ duration: 0.8 }}
        style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.3), transparent 70%)', pointerEvents: 'none' }}
      />

      {/* Isometric Document Stack */}
      <div style={{ transform: 'scale(0.75)', transformStyle: 'preserve-3d', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {[3, 2, 1, 0].map((i) => (
          <motion.div
          key={i}
          animate={{
            rotateX: isHovered ? 35 : 55,
            rotateZ: isHovered ? -20 : -40,
            y: isHovered ? ((i - 1.5) * -40 - 20) : ((i - 1.5) * -8 - 50),
            x: isHovered ? ((i - 1.5) * 30) : ((i - 1.5) * 6),
            opacity: 1 - (i * 0.1),
            scale: isHovered && i === 0 ? 1.25 : 1
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 18, delay: i * 0.05 }}
          style={{
            position: 'absolute',
            width: '150px', height: '250px',
            background: i === 0 ? 'linear-gradient(135deg, rgba(20,10,35,0.95), rgba(30,15,50,0.9))' : `rgba(255,255,255,${0.015 + i * 0.008})`,
            border: `1px solid ${i === 0 ? 'rgba(168,85,247,0.6)' : `rgba(168,85,247,${0.15 + i * 0.05})`}`,
            borderRadius: '10px',
            boxShadow: i === 0 
              ? '0 25px 50px rgba(0,0,0,0.6), 0 0 30px rgba(168,85,247,0.15)' 
              : '0 15px 30px rgba(0,0,0,0.4)',
            padding: '14px',
            transformOrigin: 'bottom left'
          }}
        >
          {i === 0 && (
            <>
              {/* Scanning Laser Container */}
              <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '10px', pointerEvents: 'none' }}>
                {isHovered && (
                  <motion.div
                    initial={{ top: '-10%', opacity: 0 }}
                    animate={{ top: '110%', opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    style={{ position: 'absolute', left: 0, right: 0, height: '2px', background: '#ec4899', boxShadow: '0 0 15px 2px #ec4899', zIndex: 10 }}
                  />
                )}
              </div>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '4px', background: 'linear-gradient(135deg, #a855f7, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '7px', fontWeight: 900, color: '#fff' }}>A</span>
                </div>
                <div>
                  <div style={{ fontSize: '6px', fontWeight: 700, color: '#a855f7', letterSpacing: '1px', fontFamily: "'JetBrains Mono', monospace" }}>ASSIGNAI REPORT</div>
                  <div style={{ fontSize: '5px', color: '#6b7280', fontFamily: "'JetBrains Mono', monospace" }}>SIT VTU FORMAT v2.1</div>
                </div>
              </div>
              
              {/* Title */}
              <div style={{ width: '75%', height: '6px', background: 'linear-gradient(90deg, #a855f7, #ec4899)', borderRadius: '3px', marginBottom: '10px' }} />
              
              {/* Body lines */}
              {[100, 88, 95, 72, 90, 80, 95].map((w, idx) => (
                <div key={idx} style={{ width: `${w}%`, height: '3px', background: 'rgba(255,255,255,0.15)', borderRadius: '2px', marginBottom: '4px' }} />
              ))}

              {/* Chart + text */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <div style={{ width: '40px', height: '30px', background: 'rgba(168,85,247,0.15)', borderRadius: '4px', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="18" height="14" viewBox="0 0 18 14"><rect x="0" y="10" width="3" height="4" fill="#a855f7" opacity="0.6" rx="1"/><rect x="5" y="6" width="3" height="8" fill="#a855f7" opacity="0.8" rx="1"/><rect x="10" y="2" width="3" height="12" fill="#a855f7" rx="1"/><rect x="15" y="0" width="3" height="14" fill="#c084fc" rx="1"/></svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ width: '100%', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginBottom: '4px' }} />
                  <div style={{ width: '70%', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }} />
                </div>
              </div>

              {/* Citations */}
              <div style={{ position: 'absolute', bottom: '10px', left: '14px', right: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '5px' }}>
                <div style={{ fontSize: '4px', color: '#6b7280', fontFamily: "'JetBrains Mono', monospace" }}>[1] Smith et al. (2024) — Semantic Scholar</div>
                <div style={{ fontSize: '4px', color: '#6b7280', fontFamily: "'JetBrains Mono', monospace" }}>[2] Johnson, R. (2023) — IEEE Transactions</div>
              </div>

              {/* VERIFIED stamp */}
              <motion.div 
                animate={{ scale: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 400, damping: 15 }}
                style={{ position: 'absolute', bottom: '32px', right: '10px', border: '2px solid #10b981', color: '#10b981', padding: '2px 6px', fontSize: '6px', fontWeight: 'bold', transform: 'rotate(-12deg)', borderRadius: '3px', background: 'rgba(16,185,129,0.1)', boxShadow: '0 0 12px rgba(16,185,129,0.3)', letterSpacing: '0.5px' }}
              >
                ✓ VERIFIED
              </motion.div>
            </>
          )}
          {i === 1 && (
            <div style={{ opacity: 0.4 }}>
              <div style={{ width: '50%', height: '4px', background: 'rgba(168,85,247,0.3)', borderRadius: '2px', marginBottom: '12px' }} />
              {[90, 100, 70, 85].map((w, idx) => (
                <div key={idx} style={{ width: `${w}%`, height: '2px', background: 'rgba(255,255,255,0.08)', borderRadius: '1px', marginBottom: '4px' }} />
              ))}
            </div>
          )}
        </motion.div>
      ))}
      </div>
      
      {/* Page count badge */}
      <motion.div
        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 8 }}
        transition={{ delay: 0.4, duration: 0.3 }}
        style={{ position: 'absolute', bottom: '16px', right: '16px', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: '100px', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '5px', zIndex: 10 }}
      >
        <FileText size={11} color="#a855f7" />
        <span style={{ fontSize: '10px', fontWeight: 600, color: '#c084fc', fontFamily: "'JetBrains Mono', monospace" }}>52 pages</span>
      </motion.div>

      {/* Sparkles */}
      <AnimatePresence>
        {isHovered && (
          <motion.div key="sparkles" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <motion.div animate={{ opacity: [0, 1, 0], y: [-10, -45] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ position: 'absolute', top: '15%', left: '20%' }}><Sparkles size={13} color="#a855f7" /></motion.div>
            <motion.div animate={{ opacity: [0, 1, 0], y: [-10, -35] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} style={{ position: 'absolute', top: '35%', right: '15%' }}><Sparkles size={11} color="#ec4899" /></motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── ASSIGNMENT / CODE VISUAL ──

const AssignmentVisual = ({ isHovered }) => {
  const codeTokens = [
    [{ text: 'import', c: '#ff7b72' }, { text: ' React ', c: '#c9d1d9' }, { text: 'from ', c: '#ff7b72' }, { text: "'react'", c: '#a5d6ff' }, { text: ';', c: '#c9d1d9' }],
    [{ text: 'import', c: '#ff7b72' }, { text: ' { ', c: '#c9d1d9' }, { text: 'Engine', c: '#ffa657' }, { text: ' } ', c: '#c9d1d9' }, { text: 'from ', c: '#ff7b72' }, { text: "'@assignai/core'", c: '#a5d6ff' }, { text: ';', c: '#c9d1d9' }],
    [],
    [{ text: 'export', c: '#ff7b72' }, { text: ' const ', c: '#ff7b72' }, { text: 'AIBuilder', c: '#d2a8ff' }, { text: ' = ', c: '#c9d1d9' }, { text: 'async', c: '#ff7b72' }, { text: ' () => {', c: '#c9d1d9' }],
    [{ text: '  const ', c: '#ff7b72' }, { text: 'code', c: '#79c0ff' }, { text: ' = ', c: '#c9d1d9' }, { text: 'await', c: '#ff7b72' }, { text: ' Engine', c: '#ffa657' }, { text: '.', c: '#c9d1d9' }, { text: 'generate', c: '#d2a8ff' }, { text: '({', c: '#c9d1d9' }],
    [{ text: '    type', c: '#79c0ff' }, { text: ': ', c: '#c9d1d9' }, { text: "'assignment'", c: '#a5d6ff' }, { text: ',', c: '#c9d1d9' }],
    [{ text: '    lang', c: '#79c0ff' }, { text: ': ', c: '#c9d1d9' }, { text: "'python'", c: '#a5d6ff' }, { text: ',', c: '#c9d1d9' }],
    [{ text: '    format', c: '#79c0ff' }, { text: ': ', c: '#c9d1d9' }, { text: "'SIT_VTU'", c: '#a5d6ff' }],
    [{ text: '  });', c: '#c9d1d9' }],
    [{ text: '  return', c: '#ff7b72' }, { text: ' code;', c: '#c9d1d9' }],
    [{ text: '};', c: '#c9d1d9' }]
  ];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <motion.div 
        animate={{ 
          scale: isHovered ? 0.75 : 0.55,
          y: isHovered ? 0 : -10,
          rotateX: isHovered ? 5 : 0,
          rotateY: isHovered ? -8 : 0,
          boxShadow: isHovered ? '0 30px 60px rgba(59,130,246,0.4), 0 0 40px rgba(59,130,246,0.1)' : '0 15px 30px rgba(0,0,0,0.5)'
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        style={{ width: '100%', maxWidth: '260px', background: '#0d1117', border: '1px solid #30363d', borderRadius: '24px', overflow: 'hidden', transformStyle: 'preserve-3d' }}
      >
        {/* Title Bar */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid #21262d', background: '#161b22' }}>
          <div style={{ display: 'flex', gap: '6px', marginRight: '12px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ff5f56' }} />
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ffbd2e' }} />
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27c93f' }} />
          </div>
          <div style={{ background: '#0d1117', border: '1px solid #30363d', borderBottom: '1px solid #0d1117', borderRadius: '6px 6px 0 0', padding: '3px 10px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '-1px' }}>
            <Code size={9} color="#3b82f6" />
            <span style={{ fontSize: '9px', color: '#8b949e', fontFamily: "'JetBrains Mono', monospace" }}>builder.ts</span>
          </div>
        </div>
        
        {/* Code Lines */}
        <div style={{ padding: '10px 0', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', lineHeight: '1.65' }}>
          {codeTokens.map((tokens, lineIdx) => (
            <motion.div
              key={lineIdx}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: isHovered ? lineIdx * 0.05 : 0, duration: 0.2 }}
              style={{ 
                display: 'flex', alignItems: 'center', padding: '0 12px', 
                background: isHovered && lineIdx === 4 ? 'rgba(59,130,246,0.08)' : 'transparent', 
                borderLeft: isHovered && lineIdx === 4 ? '2px solid #3b82f6' : '2px solid transparent' 
              }}
            >
              <span style={{ width: '20px', textAlign: 'right', color: '#484f58', fontSize: '9px', marginRight: '14px', userSelect: 'none' }}>{lineIdx + 1}</span>
              <span>{tokens.length === 0 ? '\u00A0' : tokens.map((tok, tIdx) => (
                <span key={tIdx} style={{ color: tok.c }}>{tok.text}</span>
              ))}</span>
            </motion.div>
          ))}
          {/* Cursor */}
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px' }}>
            <span style={{ width: '20px', textAlign: 'right', color: '#484f58', fontSize: '9px', marginRight: '14px' }}>12</span>
            <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ width: '1.5px', height: '13px', background: '#58a6ff' }} />
          </div>
        </div>

        {/* Status Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 12px', background: '#161b22', borderTop: '1px solid #21262d' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: isHovered ? '#3fb950' : '#8b949e', transition: 'background 0.3s' }} />
            <span style={{ fontSize: '8px', color: '#8b949e', fontFamily: "'JetBrains Mono', monospace" }}>TypeScript</span>
          </div>
          <span style={{ fontSize: '8px', color: '#484f58', fontFamily: "'JetBrains Mono', monospace" }}>UTF-8</span>
        </div>
      </motion.div>
    </div>
  );
};

// ── RESEARCH / KNOWLEDGE GRAPH VISUAL ──

const ResearchVisual = ({ isHovered }) => {
  const nodes = [
    { id: 1, x: 50, y: 15, size: 14, label: 'ML', color: '#10b981' },
    { id: 2, x: 80, y: 32.5, size: 14, label: 'NLP', color: '#06b6d4' },
    { id: 3, x: 80, y: 67.5, size: 14, label: 'CV', color: '#3b82f6' },
    { id: 4, x: 50, y: 85, size: 14, label: 'DL', color: '#8b5cf6' },
    { id: 5, x: 50, y: 50, size: 24, label: 'AI', color: '#10b981' }, // Center
    { id: 6, x: 20, y: 67.5, size: 14, label: 'GPT', color: '#f59e0b' },
    { id: 7, x: 20, y: 32.5, size: 14, label: 'CNN', color: '#ec4899' },
  ];

  const connections = [
    [1, 5], [2, 5], [3, 5], [4, 5], [6, 5], [7, 5], // Center spokes
    [1, 2], [2, 3], [3, 4], [4, 6], [6, 7], [7, 1]  // Hexagon perimeter
  ];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      
      {/* Background pulse */}
      <motion.div
        animate={{ opacity: isHovered ? 0.4 : 0.08, scale: isHovered ? 1.5 : 1 }}
        transition={{ duration: 0.8 }}
        style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '180px', height: '180px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.4), transparent 70%)', pointerEvents: 'none' }}
      />

      <motion.div 
        animate={{ 
          scale: isHovered ? 1.15 : 0.95,
          y: isHovered ? -9 : -24
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        style={{ position: 'relative', width: '220px', height: '220px' }}
      >
        
        {/* Connections */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
          <style>{`
            @keyframes dashFlow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 24; } }
            @keyframes dashFlowR { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -24; } }
          `}</style>
          {connections.map(([from, to], idx) => {
            const n1 = nodes.find(n => n.id === from);
            const n2 = nodes.find(n => n.id === to);
            const isCenter = from === 5 || to === 5;
            return (
              <line
                key={idx}
                x1={`${n1.x}%`} y1={`${n1.y}%`}
                x2={`${n2.x}%`} y2={`${n2.y}%`}
                stroke={isCenter ? 'rgba(16,185,129,0.6)' : 'rgba(16,185,129,0.2)'}
                strokeWidth={isCenter ? (isHovered ? 1.5 : 0.8) : 0.5}
                strokeDasharray={isHovered ? '4,6' : '3,8'}
                style={{
                  transition: 'all 0.4s ease',
                  animation: isHovered 
                    ? `${idx % 2 === 0 ? 'dashFlow' : 'dashFlowR'} 0.6s linear infinite` 
                    : `pulseLine ${2 + (idx % 3)}s ease-in-out infinite ${idx * 0.2}s`
                }}
              />
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map((node) => (
          <div
            key={`wrap-${node.id}`}
            style={{
              position: 'absolute',
              top: `${node.y}%`, left: `${node.x}%`,
              width: 0, height: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: node.id === 5 ? 10 : 1
            }}
          >
            <motion.div
              animate={{
                scale: isHovered && node.id === 5 ? 1.3 : (isHovered ? 1.2 : 1),
                // Removing individual x/y translations to keep nodes anchored to the static SVG lines
                // The container scale already handles the expansion effect cleanly
              }}
              transition={{ 
                type: isHovered ? 'spring' : 'tween', 
                stiffness: 250, damping: 15,
                duration: isHovered ? 0.3 : 2 + (node.id % 2),
                repeat: isHovered ? 0 : 0, // removed infinite floating that disconnects from SVG lines
                ease: "easeInOut"
              }}
              style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <motion.div
              animate={{ 
                boxShadow: isHovered ? `0 0 ${node.id === 5 ? 35 : 15}px 2px ${node.color}` : `0 0 ${node.id === 5 ? 15 : 8}px ${node.color}90`,
                scale: !isHovered && node.id === 5 ? [1, 1.1, 1] : 1,
                rotate: node.id !== 5 ? 360 : 0
              }}
              transition={{ 
                duration: node.id === 5 ? 2 : 10 + (node.id % 3), 
                repeat: !isHovered && node.id === 5 ? Infinity : (node.id !== 5 ? Infinity : 0), 
                ease: node.id === 5 ? "easeInOut" : "linear" 
              }}
              style={{
                width: `${node.size}px`, height: `${node.size}px`,
                background: node.id === 5 ? `radial-gradient(circle, ${node.color}, #064e3b)` : 'transparent', 
                borderRadius: node.id === 5 ? '50%' : '3px',
                border: node.id === 5 ? '1px solid #34d399' : `1px dashed ${node.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
              }}
            >
              {node.id === 5 && (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '-4px', border: '1px dashed rgba(52, 211, 153, 0.7)', borderRadius: '50%' }} />
                  <motion.div animate={{ rotate: -360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '-8px', border: '1px dotted rgba(52, 211, 153, 0.4)', borderRadius: '50%' }} />
                </>
              )}
              {node.id !== 5 && (
                <div style={{ width: '3px', height: '3px', background: node.color, borderRadius: '50%', boxShadow: `0 0 5px ${node.color}` }} />
              )}
            </motion.div>
              <motion.span
                animate={{ opacity: isHovered ? 1 : 0.6 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: 'absolute',
                  top: `${(node.size / 2) + 6}px`,
                  whiteSpace: 'nowrap',
                  fontSize: '9px',
                  fontWeight: 700,
                  color: node.color,
                  fontFamily: "'JetBrains Mono', monospace",
                  letterSpacing: '0.5px', textShadow: `0 0 6px ${node.color}60`,
                }}
              >
                {node.label}
              </motion.span>
            </motion.div>
          </div>
        ))}

        {/* Radar pulses */}
        {isHovered && [0, 1, 2].map(i => (
          <motion.div
            key={`pulse-${i}`}
            initial={{ scale: 0, opacity: 0.4 }}
            animate={{ scale: 3.5, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: i * 0.6 }}
            style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '18px', height: '18px', borderRadius: '50%',
              border: '1px solid rgba(16,185,129,0.4)',
              pointerEvents: 'none'
            }}
          />
        ))}

      </motion.div>
    </div>
  );
};
