'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { FileText, Cpu, CheckCircle2, ChevronRight, Terminal } from 'lucide-react';

const steps = [
  {
    id: 1,
    title: 'Input & Processing',
    desc: 'Upload a document, paste a prompt, or give a topic. The Neural Engine instantly begins parsing your requirements.',
    icon: FileText,
    color: '#3b82f6'
  },
  {
    id: 2,
    title: 'Multi-Agent Assembly',
    desc: 'Specialized AI agents divide the work: researchers gather facts, writers draft content, and editors ensure pixel-perfect university formatting.',
    icon: Cpu,
    color: '#a855f7'
  },
  {
    id: 3,
    title: 'Final Export',
    desc: 'Your document is seamlessly compiled into an exact match of your university guidelines, ready to download in PDF or DOCX.',
    icon: CheckCircle2,
    color: '#10b981'
  }
];

export const NeuralPipeline = ({ isMobile }) => {
  const containerRef = useRef(null);
  
  // Track scroll progress through the 300vh container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Removed global progressHeight to use local segment logic

  return (
    <div ref={containerRef} style={{ position: 'relative', height: isMobile ? 'auto' : '300vh', width: '100%' }}>
      {/* Sticky Container */}
      <div style={{ 
        position: isMobile ? 'relative' : 'sticky', 
        top: 0, 
        height: isMobile ? 'auto' : '100vh', 
        minHeight: isMobile ? 'auto' : '100vh',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: isMobile ? '4rem 1.5rem' : '0 2rem'
      }}>
        
        {/* Background glow tied to active step color (clipped to viewport) */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <motion.div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.1), transparent 70%)', filter: 'blur(50px)', opacity: useTransform(scrollYProgress, [0, 0.28, 0.33], [1, 1, 0]) }} />
          <motion.div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.1), transparent 70%)', filter: 'blur(50px)', opacity: useTransform(scrollYProgress, [0.28, 0.33, 0.61, 0.66], [0, 1, 1, 0]) }} />
          <motion.div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.1), transparent 70%)', filter: 'blur(50px)', opacity: useTransform(scrollYProgress, [0.61, 0.66, 1], [0, 1, 1]) }} />
        </div>

        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          maxWidth: '1200px',
          width: '100%',
          gap: isMobile ? '2rem' : '2rem',
          position: 'relative',
          zIndex: 1
        }}>
          
          {/* LEFT COLUMN: Steps */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%' }}>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '100px', marginBottom: '1rem' }}>
                <Cpu size={14} color="#a855f7" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#a855f7' }}>How it works</span>
              </div>
              <h2 style={{ fontSize: isMobile ? '2rem' : '3rem', fontWeight: 700, lineHeight: 1.1, fontFamily: "'Inter', sans-serif" }}>
                Three steps to a<br/>
                <span style={{ color: '#6b7280' }}>perfect report.</span>
              </h2>
            </div>

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {steps.map((step, i) => (
                <StepItem key={step.id} step={step} index={i} totalSteps={steps.length} scrollYProgress={scrollYProgress} isMobile={isMobile} />
              ))}
            </div>
          </div>

          <div style={{ flex: 1.2, width: '100%' }}>
            <div style={{
              width: '100%',
              aspectRatio: isMobile ? '1/1' : '16/9',
              borderRadius: '24px',
              background: 'rgba(10, 5, 16, 0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {/* UI Header */}
              <div style={{ height: '40px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '8px', background: 'rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#eab308' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e' }} />
                </div>
                <div style={{ flex: 1, textAlign: 'center', fontSize: '0.7rem', color: '#6b7280', fontFamily: "'JetBrains Mono', monospace" }}>
                  assign_ai_neural_engine.exe
                </div>
              </div>

              {/* UI Content Area */}
              <div style={{ flex: 1, position: 'relative', overflow: 'hidden', borderBottomLeftRadius: '24px', borderBottomRightRadius: '24px' }}>
                <UIState1 scrollYProgress={scrollYProgress} />
                <UIState2 scrollYProgress={scrollYProgress} />
                <UIState3 scrollYProgress={scrollYProgress} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// ── SUBCOMPONENTS FOR NEURAL PIPELINE ──

const StepItem = ({ step, index, totalSteps, scrollYProgress, isMobile }) => {
  // Logic to determine if this step is active
  const isActive = useTransform(scrollYProgress, (v) => {
    if (index === 0) return v < 0.33;
    if (index === 1) return v >= 0.33 && v < 0.66;
    if (index === 2) return v >= 0.66;
    return false;
  });

  // Pre-calculate hooks
  const desktopOpacity = useTransform(isActive, (active) => active ? 1 : 0.55);
  const desktopBoxShadow = useTransform(isActive, (active) => active ? `0 0 20px ${step.color}80, inset 0 0 10px ${step.color}40` : 'none');
  const desktopBgOpacity = useTransform(isActive, (active) => active ? 0.3 : 0);

  // Active Line Segment Height
  const segmentHeight = useTransform(
    scrollYProgress,
    index === 0 ? [0.1, 0.33] : [0.4, 0.66],
    ['0%', '100%']
  );

  const nextColor = index === 0 ? '#a855f7' : '#10b981';

  return (
    <motion.div
      style={{
        display: 'flex',
        gap: '1.5rem',
        position: 'relative',
        zIndex: 2,
        opacity: isMobile ? 1 : desktopOpacity
      }}
    >
      {/* Segment lines connecting to next step */}
      {index < totalSteps - 1 && !isMobile && (
        <div style={{
          position: 'absolute',
          left: '23px',
          top: '24px',
          width: '2px',
          height: 'calc(100% + 2rem)',
          background: 'rgba(255,255,255,0.05)',
          zIndex: 0
        }}>
          <motion.div
            style={{
              width: '100%',
              height: segmentHeight,
              background: `linear-gradient(180deg, ${step.color}, ${nextColor})`,
              transformOrigin: 'top'
            }}
          />
        </div>
      )}

      <div style={{
        width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
        background: '#030106', border: `2px solid ${step.color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: isMobile ? `0 0 15px ${step.color}40` : desktopBoxShadow,
        position: 'relative', overflow: 'hidden',
        transition: 'all 0.3s',
        zIndex: 2 // Keep icon above the lines
      }}>
        <motion.div style={{
          position: 'absolute', inset: 0,
          background: step.color,
          opacity: isMobile ? 0.2 : desktopBgOpacity
        }} />
        {(() => {
          const Icon = step.icon;
          return <Icon size={20} color={step.color} />;
        })()}
      </div>

      <div style={{ paddingTop: '0.2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', marginBottom: '0.5rem', fontFamily: "'Inter', sans-serif" }}>
          {step.title}
        </h3>
        <p style={{ color: '#d1d5db', fontSize: '0.9rem', lineHeight: 1.6 }}>
          {step.desc}
        </p>
      </div>
    </motion.div>
  );
};

// State 1: Input Document Simulation
const UIState1 = ({ scrollYProgress }) => {
  const opacity = useTransform(scrollYProgress, [0, 0.31, 0.32, 1], [1, 1, 0, 0]);
  const y = useTransform(scrollYProgress, [0, 0.31, 0.32, 1], [0, 0, -20, -20]);
  const pointerEvents = useTransform(scrollYProgress, (v) => v < 0.32 ? 'auto' : 'none');

  return (
    <motion.div aria-hidden="true" style={{ position: 'absolute', inset: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', opacity, y, pointerEvents, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <FileText color="#3b82f6" size={24} />
        <span style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 500 }}>Upload Prompt / Assignment</span>
      </div>
      
      {/* Mock Document */}
      <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ width: '40%', height: '14px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
        <div style={{ width: '90%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
        <div style={{ width: '95%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
        <div style={{ width: '80%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
        
        {/* Scanning laser effect */}
        <motion.div
          animate={{ y: [-50, 300, -50] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ position: 'absolute', left: 0, right: 0, height: '2px', background: '#3b82f6', boxShadow: '0 0 15px #3b82f6', top: 0, zIndex: 10 }}
        />
      </div>
    </motion.div>
  );
};

// State 2: Neural Processing Simulation
const UIState2 = ({ scrollYProgress }) => {
  const opacity = useTransform(scrollYProgress, [0, 0.33, 0.34, 0.64, 0.65, 1], [0, 0, 1, 1, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.33, 0.34, 0.64, 0.65, 1], [0.95, 0.95, 1, 1, 1.05, 1.05]);
  const y = useTransform(scrollYProgress, [0, 0.33, 0.34, 0.64, 0.65, 1], [20, 20, 0, 0, -20, -20]);
  const pointerEvents = useTransform(scrollYProgress, (v) => (v >= 0.33 && v < 0.65) ? 'auto' : 'none');

  return (
    <motion.div aria-hidden="true" style={{ position: 'absolute', inset: 0, padding: '2rem', display: 'flex', flexDirection: 'column', opacity, scale, y, pointerEvents, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <Cpu color="#a855f7" size={24} />
        <span style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 500 }}>Multi-Agent Routing</span>
      </div>
      
      <div style={{ flex: 1, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#a855f7', display: 'flex', flexDirection: 'column', gap: '0.5rem', overflow: 'hidden' }}>
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 5 }}>&gt;&gt; INITIALIZING NEURAL ENGINE...</motion.div>
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.8, repeat: Infinity, repeatDelay: 5 }}>&gt;&gt; AGENT [RESEARCHER] SPUN UP.</motion.div>
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 1.6, repeat: Infinity, repeatDelay: 5 }}>&gt;&gt; AGENT [WRITER] COMPILING CONTEXT...</motion.div>
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 2.4, repeat: Infinity, repeatDelay: 5 }}>&gt;&gt; APPLYING SIT VTU CONSTRAINTS...</motion.div>
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 3.2, repeat: Infinity, repeatDelay: 5 }}>&gt;&gt; GENERATING REFERENCES...</motion.div>
        
        {/* Node connections visual */}
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid rgba(168,85,247,0.2)' }}>
          {[1,2,3,4].map(i => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1 + i*0.2, repeat: Infinity }} style={{ width: '8px', height: '8px', background: '#a855f7', borderRadius: '50%', boxShadow: '0 0 10px #a855f7' }} />
              </div>
              <div style={{ width: '2px', height: '30px', position: 'relative', overflow: 'hidden', background: 'rgba(168,85,247,0.1)' }}>
                <motion.div animate={{ y: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3, ease: "linear" }} style={{ width: '100%', height: '100%', background: 'linear-gradient(to bottom, transparent, #a855f7, transparent)', boxShadow: '0 0 10px #a855f7' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// State 3: Final Output
const UIState3 = ({ scrollYProgress }) => {
  const opacity = useTransform(scrollYProgress, [0, 0.66, 0.67, 1], [0, 0, 1, 1]);
  const y = useTransform(scrollYProgress, [0, 0.66, 0.67, 1], [20, 20, 0, 0]);
  const pointerEvents = useTransform(scrollYProgress, (v) => v >= 0.68 ? 'auto' : 'none');

  return (
    <motion.div style={{ position: 'absolute', inset: 0, padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, y, pointerEvents, overflow: 'hidden' }}>
      <motion.div 
        animate={{ scale: [0.9, 1.1, 1], rotate: [0, 5, 0] }} 
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(16,185,129,0.1)', border: '2px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}
      >
        <CheckCircle2 color="#10b981" size={40} />
      </motion.div>
      <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Report Generated</h3>
      <p style={{ color: '#d1d5db', fontSize: '0.9rem', textAlign: 'center', maxWidth: '250px', marginBottom: '2rem' }}>100% formatted to SIT VTU guidelines. Zero plagiarism detected.</p>
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        <motion.button whileHover={{ scale: 1.05 }} style={{ cursor: 'none', background: '#10b981', color: '#000', padding: '0.6rem 1.5rem', borderRadius: '100px', fontSize: '0.9rem', fontWeight: 600, boxShadow: '0 0 20px rgba(16,185,129,0.4)', border: 'none' }}>Download PDF</motion.button>
        <motion.button whileHover={{ scale: 1.05 }} style={{ cursor: 'none', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '0.6rem 1.5rem', borderRadius: '100px', fontSize: '0.9rem', fontWeight: 500 }}>Download DOCX</motion.button>
      </div>
    </motion.div>
  );
};
