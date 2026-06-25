"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Cpu, FileText, Zap, BarChart3, Mail, Download, BookOpen, Code2, GraduationCap, ChevronDown, ArrowRight, Sparkles, Shield, Clock, Layers, Brain, CheckCircle2 } from 'lucide-react';

const Scene3D = dynamic(() => import('./Scene3D'), {
  ssr: false,
  loading: () => (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse at 65% 35%, rgba(168,85,247,0.15) 0%, #030106 80%)'
    }} />
  )
});
import Link from 'next/link';
import SmoothScroll from '../ui/SmoothScroll';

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
//  PREMIUM REUSABLE COMPONENTS
// ═══════════════════════════════════════════════════════════

// ── MAGNETIC BUTTON ──
const MagneticButton = ({ children, onClick, primary = true, style: extraStyle, ariaLabel }) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const handleMouse = (e) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    setPos({ x: (clientX - (left + width / 2)) * 0.15, y: (clientY - (top + height / 2)) * 0.15 });
  };
  return (
    <motion.button
      ref={ref}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      onMouseMove={handleMouse}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setPos({ x: 0, y: 0 }); setHovered(false); }}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      style={{
        position: 'relative', overflow: 'hidden', padding: '1.1rem 2.8rem',
        fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase',
        borderRadius: '100px', cursor: 'pointer', color: primary ? '#fff' : (hovered ? '#e0d0ff' : '#aaa'),
        border: primary ? 'none' : `1px solid ${hovered ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.12)'}`,
        background: primary
          ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #d946ef 100%)'
          : (hovered ? 'rgba(168,85,247,0.08)' : 'rgba(255,255,255,0.03)'),
        boxShadow: primary
          ? (hovered ? '0 0 50px rgba(168,85,247,0.5), 0 8px 32px rgba(168,85,247,0.3)' : '0 0 30px rgba(168,85,247,0.25), 0 8px 24px rgba(0,0,0,0.3)')
          : (hovered ? '0 0 20px rgba(168,85,247,0.15)' : 'none'),
        backdropFilter: 'blur(12px)', fontFamily: "'Inter', sans-serif",
        transition: 'background 0.4s, border-color 0.4s, color 0.4s, box-shadow 0.4s',
        ...extraStyle,
      }}
    >
      {primary && (
        <motion.div
          animate={{ x: hovered ? '200%' : '-100%' }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: 0, left: 0, width: '50%', height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
            }}
        />
      )}
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </motion.button>
  );
};

// ── ANIMATED COUNTER ──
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
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      style={{ textAlign: 'center', padding: '1.5rem 1rem' }}
    >
      <div style={{
        fontFamily: "'Inter', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
        fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1,
        background: `linear-gradient(135deg, ${color}, #fff)`,
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div style={{
        marginTop: '0.75rem', color: '#9ca3af', fontSize: '0.8rem', fontWeight: 600,
        letterSpacing: '2px', textTransform: 'uppercase',
        fontFamily: "'JetBrains Mono', monospace",
      }}>
        {label}
      </div>
    </motion.div>
  );
};

// ── HOLOGRAPHIC FEATURE CARD (with Lucide icons) ──
const FeatureCard = ({ title, desc, Icon, index, accent }) => {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const { left, top } = ref.current.getBoundingClientRect();
    setMousePos({ x: e.clientX - left, y: e.clientY - top });
  };

  const accentColor = accent || '#a855f7';

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      style={{
        position: 'relative',
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.005))',
        border: `1px solid ${hovered ? accentColor + '50' : 'rgba(255, 255, 255, 0.08)'}`,
        borderRadius: '24px', padding: '2.5rem 2rem',
        backdropFilter: 'blur(30px)', overflow: 'hidden',
        cursor: 'default', transition: 'border-color 0.4s ease',
        boxShadow: hovered ? `0 12px 40px ${accentColor}15, inset 0 1px 0 rgba(255,255,255,0.15)` : 'inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      {hovered && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0, background: `radial-gradient(350px circle at ${mousePos.x}px ${mousePos.y}px, ${accentColor}18, transparent 40%)`,
        }} />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          marginBottom: '1.25rem',
          width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '16px', background: `${accentColor}10`,
          border: `1px solid ${accentColor}22`,
        }}>
          <Icon size={26} color={accentColor} strokeWidth={1.8} />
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

// ── REVEAL HEADING ──
const RevealHeading = ({ children, style, tag: Tag = 'h2' }) => (
  <motion.div
    initial={{ opacity: 0, filter: 'blur(10px)', y: 30 }}
    whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 1, ease: 'easeOut' }}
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

// ── PIPELINE STEP ──
const PipelineStep = ({ step, title, desc, Icon, color, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay: index * 0.15 }}
    whileHover={{ y: -8, scale: 1.02 }}
    style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', flex: '1 1 300px', minWidth: '300px', position: 'relative',
      background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.005) 100%)',
      padding: '3rem 2rem', borderRadius: '28px',
      border: '1px solid rgba(255,255,255,0.1)', borderTop: `1px solid ${color}80`,
      backdropFilter: 'blur(36px)',
      boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 40px ${color}20, inset 0 1px 0 rgba(255,255,255,0.2)`,
      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', zIndex: 1
    }}
  >
    <div style={{
      position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', height: '120px', background: `radial-gradient(ellipse at top, ${color}35, transparent 70%)`,
      filter: 'blur(20px)', zIndex: 0, borderRadius: '24px 24px 0 0'
    }} />
    <motion.div
      whileHover={{ scale: 1.1, rotate: 5 }}
      style={{
        width: '80px', height: '80px', borderRadius: '24px',
        background: `linear-gradient(135deg, ${color}20, rgba(0,0,0,0.5))`,
        border: `1px solid ${color}50`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1.8rem', position: 'relative', zIndex: 2,
        boxShadow: `0 0 30px ${color}40, inset 0 0 15px ${color}30`
      }}
    >
      <Icon size={32} color={color} strokeWidth={1.5} />
      <motion.div
        animate={{ scale: [1, 1.15, 1], boxShadow: [`0 0 12px ${color}80`, `0 0 25px ${color}ff`, `0 0 12px ${color}80`] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '-10px', right: '-10px',
          width: '28px', height: '28px', borderRadius: '50%',
          background: `linear-gradient(135deg, ${color}, ${color}aa)`, color: '#fff', fontSize: '0.8rem', fontWeight: 800,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'JetBrains Mono', monospace", border: '2px solid rgba(20,20,30,1)'
        }}
      >
        {step}
      </motion.div>
    </motion.div>
    <h4 style={{
      fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', marginBottom: '1rem', position: 'relative', zIndex: 2,
      fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em', textShadow: `0 2px 15px ${color}50`
    }}>{title}</h4>
    <p style={{ color: '#a1a1aa', fontSize: '1rem', lineHeight: 1.7, maxWidth: '260px', position: 'relative', zIndex: 2, margin: 0 }}>{desc}</p>
  </motion.div>
);

// ── TESTIMONIAL CARD ──
const TestimonialCard = ({ quote, name, role, index }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay: index * 0.12 }}
    style={{
      background: 'rgba(8, 4, 18, 0.5)', border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '20px', padding: '2rem', backdropFilter: 'blur(16px)', }}
  >
    <div style={{ marginBottom: '1rem', display: 'flex', gap: '2px' }}>
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
    <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.5rem', fontStyle: 'italic' }}>
      &quot;{quote}&quot;
    </p>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div style={{
        width: '38px', height: '38px', borderRadius: '50%',
        background: 'linear-gradient(135deg, #a855f7, #ec4899)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', fontWeight: 700, fontSize: '0.85rem',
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
  </motion.div>
);

// ── FAQ ITEM ──
const FaqItem = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)', }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem 0', background: 'none', border: 'none', cursor: 'pointer',
          color: '#fff', fontFamily: "'Inter', sans-serif", fontSize: '1.05rem', fontWeight: 600,
          textAlign: 'left', letterSpacing: '-0.01em',
        }}
      >
        {question}
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown size={20} color="#9ca3af" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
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

// ── USE CASE CARD ──
const UseCaseCard = ({ title, desc, Icon, accent, index }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.12 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: '1 1 300px', minWidth: '300px', padding: '2.5rem 2rem', borderRadius: '24px',
        background: hovered ? `linear-gradient(135deg, ${accent}08, ${accent}04)` : 'rgba(255,255,255,0.02)',
        border: `1px solid ${hovered ? accent + '40' : 'rgba(255,255,255,0.06)'}`,
        backdropFilter: 'blur(20px)', cursor: 'default', transition: 'all 0.4s ease',
        boxShadow: hovered ? `0 16px 48px ${accent}15` : 'none',
      }}
    >
      <div style={{
        width: '52px', height: '52px', borderRadius: '14px',
        background: `${accent}12`, border: `1px solid ${accent}25`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1.25rem',
      }}>
        <Icon size={24} color={accent} strokeWidth={1.8} />
      </div>
      <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem', fontFamily: "'Inter', sans-serif" }}>{title}</h4>
      <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: 1.7 }}>{desc}</p>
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
  { value: 50000, suffix: '+', label: 'Reports Generated', color: '#a855f7' },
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
//  MAIN LANDING PAGE
// ═══════════════════════════════════════════════════════════

const Section = ({ children, style, transparent, isMobile, id }) => (
  <section id={id} style={{
    position: 'relative', padding: isMobile ? '5rem 1.5rem' : '8rem 2rem',
    background: transparent ? 'transparent' : 'rgba(3, 1, 6, 0.15)',
    backdropFilter: transparent ? 'none' : 'blur(2px)',
    borderTop: transparent ? 'none' : '1px solid rgba(255,255,255,0.03)',
    ...style,
  }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>{children}</div>
  </section>
);

export default function LandingPage({ onStart, isLoggedIn }) {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    let active = true;
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    requestAnimationFrame(() => {
      if (active) {
        setWebglSupported(checkWebGLSupport());
        setMounted(true);
      }
    });
    return () => { active = false; window.removeEventListener('resize', check); };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', backgroundColor: '#030106', color: '#fff', overflowX: 'hidden' }}>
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

      {/* ═══ FIXED 3D GALAXY BACKGROUND ═══ */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} aria-hidden="true">
        {mounted && webglSupported && <Scene3D />}
      </div>

      {/* ═══ HEADER ═══ */}
      <header style={{
        position: 'fixed', top: 0, left: 0, width: '100%', padding: isMobile ? '0.8rem 1.5rem' : '1rem 3rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 50,
        background: 'rgba(3, 1, 6, 0.5)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        transition: 'all 0.3s ease',
      }}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
          onClick={onStart}
        >
          <span style={{ fontSize: '1.5rem' }} role="img" aria-label="AssignAI logo">🎓</span>
          <span style={{
            fontFamily: "'Inter', sans-serif", fontSize: '1.3rem', fontWeight: 800,
            background: 'linear-gradient(135deg, #ec4899 0%, #d946ef 50%, #00ffff 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}>AssignAI</span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} aria-label="Main navigation">
          {!isMobile && (
            <>
              <a href="#features" style={{ color: '#9ca3af', fontSize: '0.82rem', fontWeight: 500, textDecoration: 'none', fontFamily: "'Inter', sans-serif", transition: 'color 0.3s' }}
                onMouseOver={(e) => { e.target.style.color = '#c084fc'; }} onMouseOut={(e) => { e.target.style.color = '#9ca3af'; }}>
                Features
              </a>
              <a href="#use-cases" style={{ color: '#9ca3af', fontSize: '0.82rem', fontWeight: 500, textDecoration: 'none', fontFamily: "'Inter', sans-serif", transition: 'color 0.3s' }}
                onMouseOver={(e) => { e.target.style.color = '#c084fc'; }} onMouseOut={(e) => { e.target.style.color = '#9ca3af'; }}>
                Use Cases
              </a>
              <a href="#faq" style={{ color: '#9ca3af', fontSize: '0.82rem', fontWeight: 500, textDecoration: 'none', fontFamily: "'Inter', sans-serif", transition: 'color 0.3s' }}
                onMouseOver={(e) => { e.target.style.color = '#c084fc'; }} onMouseOut={(e) => { e.target.style.color = '#9ca3af'; }}>
                FAQ
              </a>
            </>
          )}
          <Link href="/architecture" target="_blank" rel="noopener noreferrer" style={{
            color: '#9ca3af', fontSize: '0.82rem', fontWeight: 500, textDecoration: 'none',
            fontFamily: "'Inter', sans-serif", transition: 'color 0.3s',
          }} onMouseOver={(e) => { e.target.style.color = '#c084fc'; }} onMouseOut={(e) => { e.target.style.color = '#9ca3af'; }}>
            Architecture
          </Link>
          <button onClick={onStart} style={{
            background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.15))',
            border: '1px solid rgba(168,85,247,0.3)',
            color: '#e0d0ff', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
            padding: '0.55rem 1.3rem', borderRadius: '100px',
            fontFamily: "'Inter', sans-serif", transition: 'all 0.35s',
            backdropFilter: 'blur(12px)', letterSpacing: '0.3px',
            boxShadow: '0 2px 12px rgba(168,85,247,0.15)',
          }} onMouseOver={(e) => { e.target.style.background = 'linear-gradient(135deg, rgba(168,85,247,0.35), rgba(236,72,153,0.25))'; e.target.style.borderColor = 'rgba(168,85,247,0.5)'; }}
            onMouseOut={(e) => { e.target.style.background = 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.15))'; e.target.style.borderColor = 'rgba(168,85,247,0.3)'; }}>
            {isLoggedIn ? 'Dashboard →' : 'Get Started →'}
          </button>
        </nav>
      </header>

      {/* ═══ FOREGROUND CONTENT ═══ */}
      <main id="main-content" style={{ position: 'relative', zIndex: 10, }}>

        {/* ── SECTION 1: HERO ── */}
        <div style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: isMobile ? 'center' : 'flex-start',
          justifyContent: 'center',
          paddingTop: isMobile ? '6.5rem' : '8.5rem',
          paddingBottom: '3.5rem',
          paddingLeft: isMobile ? '1.5rem' : '10%',
          paddingRight: isMobile ? '1.5rem' : '10%',
          boxSizing: 'border-box',
          textAlign: isMobile ? 'center' : 'left',
        }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            style={{ maxWidth: isMobile ? '100%' : '60%' }}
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

            {/* Headline */}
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
                background: 'linear-gradient(135deg, #a855f7, #ec4899, #00e5ff)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}> generated by AI.</span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              style={{
                fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', color: '#9ca3af', lineHeight: 1.7,
                maxWidth: '580px', marginBottom: '3.5rem',
                marginInline: isMobile ? 'auto' : '0', fontWeight: 400,
              }}
            >
              Upload a question paper, describe a project, or outline a report topic. AssignAI&apos;s multi-agent neural engine researches, writes, fact-checks, and exports pixel-perfect documents in seconds.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.8 }}
              style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '1rem', justifyContent: isMobile ? 'center' : 'flex-start' }}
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
              style={{ marginTop: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', justifyContent: isMobile ? 'center' : 'flex-start' }}
            >
              <div style={{ display: 'flex' }}>
                {['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'].map((c, i) => (
                  <div key={i} style={{
                    width: '30px', height: '30px', borderRadius: '50%',
                    background: `linear-gradient(135deg, ${c}, ${c}88)`,
                    border: '2.5px solid #030106', marginLeft: i > 0 ? '-9px' : 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: '0.6rem', fontWeight: 700,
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

        {/* ── SECTION 2: UNIVERSITY MARQUEE ── */}
        <div style={{
          padding: '1.5rem 0 0.5rem', overflow: 'hidden', background: 'linear-gradient(180deg, transparent 0%, rgba(3,1,6,0.65) 25%, rgba(3,1,6,0.65) 75%, transparent 100%)',
          borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)',
        }}>
          <div style={{
            textAlign: 'center', marginBottom: '1rem',
            color: '#6b7280', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '3px',
            textTransform: 'uppercase', fontFamily: "'JetBrains Mono', monospace",
          }}>
            Trusted by students from leading institutions
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0', whiteSpace: 'nowrap', animation: 'marquee 40s linear infinite' }}>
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

        {/* ── SECTION 3: STATS ── */}
        <Section isMobile={isMobile} style={{ background: 'rgba(3,1,6,0.15)', backdropFilter: 'blur(4px)' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
            gap: '0', padding: '1rem 0',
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
        </Section>

        {/* ── SECTION 4: PROBLEM → SOLUTION (NEW) ── */}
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
            display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 60px 1fr',
            gap: isMobile ? '2rem' : '3rem', alignItems: 'center', }}>
            {/* Before */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              style={{
                padding: '2.5rem', borderRadius: '24px',
                background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.5rem', fontFamily: "'JetBrains Mono', monospace" }}>
                Without AssignAI
              </div>
              {['4-6 hours of manual formatting', 'Inconsistent headers & margins', 'No automated citations', 'Copy-paste from random sources', 'No diagrams or visuals', 'One report at a time'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem', color: '#9ca3af', fontSize: '0.92rem' }}>
                  <span style={{ color: '#ef4444', fontSize: '1rem' }}>✕</span> {item}
                </div>
              ))}
            </motion.div>
            {/* Arrow */}
            {!isMobile && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{
                  width: '64px', height: '64px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 40px rgba(168,85,247,0.4)',
                }}
              >
                <ArrowRight size={28} color="#fff" />
              </motion.div>
            )}
            {/* After */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              style={{
                padding: '2.5rem', borderRadius: '24px',
                background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div style={{ color: '#10b981', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.5rem', fontFamily: "'JetBrains Mono', monospace" }}>
                With AssignAI
              </div>
              {['30-second generation', 'Pixel-perfect university formatting', 'Semantic Scholar citations', 'AI-researched, fact-checked content', 'Auto-generated diagrams & visuals', 'Batch 100+ reports at once'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.8rem', color: '#d1d5db', fontSize: '0.92rem' }}>
                  <CheckCircle2 size={16} color="#10b981" /> {item}
                </div>
              ))}
            </motion.div>
          </div>
        </Section>

        {/* ── SECTION 5: HOW IT WORKS (Pipeline) ── */}
        <Section isMobile={isMobile} id="how-it-works">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <SectionLabel>How it works</SectionLabel>
            <RevealHeading style={{ maxWidth: '700px', margin: '0 auto' }}>
              Three steps to a<br />
              <span style={{ color: '#6b7280' }}>perfect report.</span>
            </RevealHeading>
          </div>
          <div style={{
            display: 'flex', flexDirection: isMobile ? 'column' : 'row',
            flexWrap: 'wrap', justifyContent: 'center',
            gap: isMobile ? '3rem' : '2rem', alignItems: 'flex-start',
            position: 'relative', }}>
            {!isMobile && (
              <div style={{
                position: 'absolute', top: '88px', left: '16%', right: '16%',
                height: '2px', background: 'rgba(255,255,255,0.06)',
                zIndex: 0, borderRadius: '2px', overflow: 'hidden'
              }}>
                <motion.div
                  animate={{ left: ['-100%', '200%'] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                  style={{
                    position: 'absolute', top: 0, width: '250px', height: '100%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)',
                    boxShadow: '0 0 20px rgba(255,255,255,0.6)'
                  }}
                />
              </div>
            )}
            {pipeline.map((p, i) => (
              <PipelineStep key={i} {...p} index={i} isLast={i === pipeline.length - 1} />
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            style={{ textAlign: 'center', marginTop: '3rem', }}
          >
            <Link href="/architecture" target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              color: '#9ca3af', fontSize: '0.82rem', textDecoration: 'none',
              fontFamily: "'JetBrains Mono', monospace",
              padding: '0.55rem 1.5rem', borderRadius: '100px',
              border: '1px solid rgba(168,85,247,0.2)', background: 'rgba(168,85,247,0.04)',
              transition: 'all 0.35s',
            }} onMouseOver={(e) => { e.currentTarget.style.color = '#c084fc'; e.currentTarget.style.borderColor = 'rgba(168,85,247,0.45)'; }}
              onMouseOut={(e) => { e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.borderColor = 'rgba(168,85,247,0.2)'; }}>
              <Cpu size={14} /> Explore full architecture <span style={{ fontSize: '0.7rem' }}>↗</span>
            </Link>
          </motion.div>
        </Section>

        {/* ── SECTION 6: FEATURES ── */}
        <Section isMobile={isMobile} id="features" style={{ background: 'rgba(3,1,6,0.15)' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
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
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: '1.5rem',
          }}>
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 7: APP PREVIEW / DASHBOARD SHOWCASE (NEW) ── */}
        <Section isMobile={isMobile} transparent style={{ padding: isMobile ? '4rem 1.5rem' : '6rem 2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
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
            style={{
              position: 'relative', maxWidth: '1000px', margin: '0 auto',
              borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(168,85,247,0.2)',
              boxShadow: '0 40px 100px rgba(168,85,247,0.15), 0 0 60px rgba(168,85,247,0.08)',
            }}
          >
            {/* Glow effects */}
            <div style={{
              position: 'absolute', top: '-50%', left: '-20%', width: '140%', height: '200%',
              background: 'radial-gradient(ellipse at 50% 0%, rgba(168,85,247,0.12), transparent 60%)',
              zIndex: 0,
            }} />
            {/* Dashboard image */}
            <img
              src="/dashboard-preview.png"
              alt="AssignAI dashboard showing report generation interface with three wizard modes: Professional Report, Project Assignment, and Question Paper Solver"
              style={{
                width: '100%', height: 'auto', display: 'block',
                position: 'relative', zIndex: 1,
              }}
              loading="lazy"
            />
            {/* Bottom gradient fade */}
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: '120px',
              background: 'linear-gradient(to top, #030106, transparent)',
              zIndex: 2, }} />
          </motion.div>
        </Section>

        {/* ── SECTION 8: USE CASES (NEW) ── */}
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
            display: 'flex', flexDirection: isMobile ? 'column' : 'row',
            flexWrap: 'wrap', justifyContent: 'center',
            gap: '1.5rem', }}>
            {useCases.map((uc, i) => (
              <UseCaseCard key={i} {...uc} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 9: TESTIMONIALS ── */}
        <Section isMobile={isMobile} style={{ background: 'rgba(3,1,6,0.94)' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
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
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: '1.5rem',
          }}>
            {testimonials.slice(0, isMobile ? 3 : 6).map((t, i) => (
              <TestimonialCard key={i} {...t} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 10: FAQ (NEW) ── */}
        <Section isMobile={isMobile} id="faq">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <SectionLabel>FAQ</SectionLabel>
            <RevealHeading>
              Common<br />
              <span style={{ color: '#6b7280' }}>questions.</span>
            </RevealHeading>
          </div>
          <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            {faqs.map((faq, i) => (
              <FaqItem key={i} question={faq.q} answer={faq.a} index={i} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 11: FINAL CTA ── */}
        <Section isMobile={isMobile} transparent style={{ padding: isMobile ? '6rem 1.5rem' : '10rem 2rem' }}>
          <div style={{ textAlign: 'center', }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              style={{
                maxWidth: '700px', margin: '0 auto', padding: isMobile ? '3rem 2rem' : '5rem 4rem',
                borderRadius: '28px', position: 'relative', overflow: 'hidden',
                background: 'rgba(8,4,18,0.6)', border: '1px solid rgba(168,85,247,0.15)',
                backdropFilter: 'blur(24px)',
              }}
            >
              <div style={{
                position: 'absolute', top: '-40%', right: '-20%', width: '400px', height: '400px',
                borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.15), transparent 70%)',
                }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h2 style={{
                  fontFamily: "'Inter', sans-serif", fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                  fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '1rem', lineHeight: 1.15,
                }}>
                  Ready to automate your<br />
                  <span style={{
                    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>academic workflow?</span>
                </h2>
                <p style={{ color: '#9ca3af', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: '450px', margin: '0 auto 2.5rem' }}>
                  Join 500+ students who eliminated formatting pain. Start for free — no credit card required.
                </p>
                <MagneticButton primary onClick={onStart} ariaLabel="Initialize your workspace">
                  Initialize Workspace →
                </MagneticButton>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* ── PREMIUM FOOTER ── */}
        <footer style={{
          position: 'relative', overflow: 'hidden',
          borderTop: '1px solid rgba(255,255,255,0.04)',
          background: 'linear-gradient(180deg, rgba(3,1,6,0.2) 0%, rgba(8,4,18,0.4) 100%)',
          backdropFilter: 'blur(6px)',
        }}>
          <div style={{
            position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.3), rgba(236,72,153,0.2), rgba(0,229,255,0.15), transparent)',
          }} />
          <div style={{
            maxWidth: '1100px', margin: '0 auto',
            padding: isMobile ? '3.5rem 1.5rem 2rem' : '4.5rem 2rem 2rem',
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr 1fr',
            gap: isMobile ? '2.5rem' : '3rem',
          }}>
            {/* Column 1: Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '1.4rem' }} role="img" aria-label="AssignAI">🎓</span>
                <span style={{
                  fontFamily: "'Inter', sans-serif", fontSize: '1.4rem', fontWeight: 800,
                  background: 'linear-gradient(135deg, #ec4899 0%, #d946ef 50%, #00ffff 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>AssignAI</span>
              </div>
              <p style={{ color: '#6b7280', fontSize: '0.85rem', lineHeight: 1.7, maxWidth: '320px', marginBottom: '1.5rem' }}>
                The world&apos;s most advanced academic report engine. From raw questions to pixel-perfect, university-standard documents in seconds.
              </p>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.35rem 0.9rem', borderRadius: '100px',
                background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)',
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px rgba(16,185,129,0.6)' }} />
                <span style={{ color: '#10b981', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '1px', fontFamily: "'JetBrains Mono', monospace" }}>
                  ALL SYSTEMS OPERATIONAL
                </span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 style={{ color: '#6b7280', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: '1.25rem', fontFamily: "'JetBrains Mono', monospace" }}>
                Navigate
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { label: 'Features', action: () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'Use Cases', action: () => document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'FAQ', action: () => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }) },
                  { label: 'Architecture', href: '/architecture', external: true },
                  { label: isLoggedIn ? 'Dashboard' : 'Sign In', action: onStart },
                ].map((link, i) => (
                  link.href ? (
                    <a key={i} href={link.href} target="_blank" rel="noopener noreferrer" style={{
                      color: '#6b7280', fontSize: '0.82rem', textDecoration: 'none',
                      fontFamily: "'Inter', sans-serif", transition: 'all 0.3s',
                      display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    }} onMouseOver={(e) => { e.target.style.color = '#c084fc'; e.target.style.transform = 'translateX(4px)'; }}
                      onMouseOut={(e) => { e.target.style.color = '#6b7280'; e.target.style.transform = 'translateX(0)'; }}>
                      <span style={{ fontSize: '0.6rem', color: '#4b5563' }}>→</span> {link.label}
                    </a>
                  ) : (
                    <span key={i} onClick={link.action} style={{
                      color: '#6b7280', fontSize: '0.82rem', cursor: 'pointer',
                      fontFamily: "'Inter', sans-serif", transition: 'all 0.3s',
                      display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    }} onMouseOver={(e) => { e.target.style.color = '#c084fc'; e.target.style.transform = 'translateX(4px)'; }}
                      onMouseOut={(e) => { e.target.style.color = '#6b7280'; e.target.style.transform = 'translateX(0)'; }}>
                      <span style={{ fontSize: '0.6rem', color: '#4b5563' }}>→</span> {link.label}
                    </span>
                  )
                ))}
              </div>
            </div>

            {/* Column 3: Tech & Contact */}
            <div>
              <h4 style={{ color: '#6b7280', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: '1.25rem', fontFamily: "'JetBrains Mono', monospace" }}>
                Powered By
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}>
                {['NVIDIA', 'OpenRouter', 'Next.js', 'Three.js', 'Supabase'].map((t, i) => (
                  <span key={i} style={{
                    padding: '0.25rem 0.6rem', borderRadius: '6px',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                    color: '#6b7280', fontSize: '0.68rem', fontWeight: 600,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                    {t}
                  </span>
                ))}
              </div>
              <h4 style={{ color: '#6b7280', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }}>
                Built For
              </h4>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                Engineering students, academic researchers, and universities worldwide.
              </p>
            </div>
          </div>

          {/* Bottom bar */}
          <div style={{
            maxWidth: '1100px', margin: '0 auto', padding: '1.5rem 2rem',
            borderTop: '1px solid rgba(255,255,255,0.04)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            flexWrap: 'wrap', gap: '0.75rem',
          }}>
            <p style={{ color: '#374151', fontSize: '0.7rem', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.5px' }}>
              Engineered by Mohamed Fazil Pasha · © {new Date().getFullYear()} AssignAI
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                color: '#6b7280', fontSize: '0.72rem', padding: '0.4rem 0.9rem', borderRadius: '8px',
                cursor: 'pointer', fontFamily: "'JetBrains Mono', monospace", transition: 'all 0.3s',
                display: 'flex', alignItems: 'center', gap: '0.3rem',
              }}
              onMouseOver={(e) => { e.currentTarget.style.color = '#c084fc'; e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)'; }}
              onMouseOut={(e) => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
            >
              ↑ Back to top
            </button>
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
