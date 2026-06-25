import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GenerationTerminal({ progress, logs, isComplete }) {
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  // Determine stage based on progress
  let currentStage = 'Preparing Input';
  if (progress > 10) currentStage = 'Applying Template Constraints';
  if (progress > 25) currentStage = 'Researching Architecture';
  if (progress > 45) currentStage = 'Drafting Module Outlines';
  if (progress > 60) currentStage = 'Generating Content & Code (Uncapped)';
  if (progress > 85) currentStage = 'Performing Quality Audit';
  if (progress >= 100) currentStage = 'Generation Complete';

  // Calculate SVG Circle Dash array for progress ring
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="liquid-glass-card" style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem', width: '100%', borderRadius: '24px', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: isComplete ? '#10b981' : '#f59e0b', boxShadow: `0 0 10px ${isComplete ? '#10b981' : '#f59e0b'}` }} />
            {isComplete ? 'Document Ready' : 'AI Architect Working...'}
          </h2>
          <p style={{ color: '#94a3b8', margin: '0.5rem 0 0 0', fontSize: '1.1rem' }}>
            Stage: <strong style={{ color: '#8b5cf6' }}>{currentStage}</strong>
          </p>
        </div>
        
        {/* Progress Ring */}
        <div style={{ position: 'relative', width: '100px', height: '100px' }}>
          <svg width="100" height="100" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="none" />
            <motion.circle 
              cx="50" cy="50" r={radius} 
              stroke="url(#gradient)" strokeWidth="8" fill="none" 
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{ strokeDasharray: circumference }}
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#f8fafc' }}>
            {Math.round(progress)}%
          </div>
        </div>
      </div>

      {/* Terminal Window */}
      <div style={{ 
        background: 'rgba(0, 0, 0, 0.4)', 
        borderRadius: '16px', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: 'inset 0 2px 15px rgba(0, 0, 0, 0.5)',
        overflow: 'hidden'
      }}>
        {/* macOS Style Header */}
        <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px 20px', display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
          <span style={{ marginLeft: 'auto', color: '#64748b', fontSize: '0.8rem', fontFamily: 'monospace' }}>assign.ai.core.log</span>
        </div>

        {/* Log Output */}
        <div 
          ref={terminalRef}
          role="log"
          aria-live="polite"
          aria-atomic="false"
          style={{ 
            height: '400px', 
            overflowY: 'auto', 
            padding: '20px', 
            fontFamily: '"JetBrains Mono", "Courier New", monospace',
            fontSize: '0.95rem',
            lineHeight: '1.6'
          }}
        >
          <AnimatePresence>
            {logs.map((logItem, i) => {
              const text = typeof logItem === 'string' ? logItem : logItem.text;
              const status = typeof logItem === 'string' ? 'active' : logItem.status;
              const isError = text.includes('ERROR') || status === 'error';
              const isWarn = text.includes('WARN') || text.includes('⚠️');
              const isSuccess = status === 'done' || text.includes('✅') || text.includes('✨');
              
              let color = '#94a3b8';
              if (isError) color = '#ef4444';
              else if (isWarn) color = '#f59e0b';
              else if (isSuccess) color = '#34d399';
              else if (status === 'active') color = '#cbd5e1';

              return (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  key={i} 
                  style={{ marginBottom: '10px', color, display: 'flex', gap: '12px' }}
                >
                  <span style={{ color: '#475569', userSelect: 'none' }}>[{new Date().toISOString().split('T')[1].split('.')[0]}]</span>
                  <span>{text}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {!isComplete && (
            <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ color: '#ec4899', marginTop: '10px', fontWeight: 'bold' }}>
              █
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
