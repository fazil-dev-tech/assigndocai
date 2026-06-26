/* eslint-disable react-hooks/purity */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GenerationTerminal({ progress, logs, isComplete, onFinish, onPreview, onEdit }) {
  const terminalRef = useRef(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [metrics, setMetrics] = useState({
    cpuLoad: 45,
    memoryAllocation: 12,
    networkOps: 3
  });

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  // Timer and metrics fluctuation
  useEffect(() => {
    if (isComplete) return;

    const timer = setInterval(() => {
      setSecondsElapsed(prev => prev + 1);
      
      // Simulate fluctuating metrics
      setMetrics({
        cpuLoad: Math.min(100, Math.max(20, 45 + (Math.random() * 40 - 10))),
        memoryAllocation: Math.min(100, Math.max(10, 12 + (Math.random() * 20))),
        networkOps: Math.floor(Math.random() * 15)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isComplete]);

  // Format time as MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}s`;
  };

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
    <motion.div 
      className="liquid-glass-card" 
      animate={{
        boxShadow: isComplete ? '0 25px 50px -12px rgba(16, 185, 129, 0.5)' : ['0 25px 50px -12px rgba(236, 72, 153, 0.3)', '0 25px 50px -12px rgba(139, 92, 246, 0.5)', '0 25px 50px -12px rgba(236, 72, 153, 0.3)']
      }}
      transition={{ duration: 3, repeat: isComplete ? 0 : Infinity, ease: "easeInOut" }}
      style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem', width: '100%', borderRadius: '24px', background: 'linear-gradient(145deg, rgba(15,23,42,0.8) 0%, rgba(30,41,59,0.9) 100%)', backdropFilter: 'blur(30px)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <motion.span 
              animate={isComplete ? {} : { scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: isComplete ? '#10b981' : '#f59e0b', boxShadow: `0 0 15px ${isComplete ? '#10b981' : '#f59e0b'}` }} 
            />
            {isComplete ? 'Document Ready' : 'AI Architect Working...'}
          </h2>
          <p style={{ color: '#94a3b8', margin: '0.5rem 0 0 0', fontSize: '1.1rem' }}>
            Stage: <strong style={{ color: '#8b5cf6' }}>{currentStage}</strong>
          </p>
        </div>
        
        {/* Progress Ring and Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          {/* Timer Display */}
          <div style={{ textAlign: 'right', fontFamily: '"JetBrains Mono", monospace' }}>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Time Elapsed</div>
            <motion.div 
              animate={{ opacity: isComplete ? 1 : [0.7, 1, 0.7] }}
              transition={{ repeat: isComplete ? 0 : Infinity, duration: 2 }}
              style={{ fontSize: '1.8rem', color: isComplete ? '#10b981' : '#38bdf8', fontWeight: 'bold' }}
            >
              {formatTime(secondsElapsed)}
            </motion.div>
          </div>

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
                  <stop offset="0%" stopColor={isComplete ? "#10b981" : "#ec4899"} />
                  <stop offset="100%" stopColor={isComplete ? "#059669" : "#8b5cf6"} />
                </linearGradient>
              </defs>
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#f8fafc' }}>
              {Math.round(progress)}%
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Tracking Meters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {/* Metric 1: Neural Engine Load */}
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>Neural Engine Load</span>
            <span style={{ color: '#ec4899', fontWeight: 'bold', fontFamily: 'monospace' }}>{Math.round(metrics.cpuLoad)}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
            <motion.div 
              animate={{ width: `${metrics.cpuLoad}%` }}
              transition={{ ease: "linear", duration: 1 }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #ec4899, #f43f5e)', borderRadius: '100px' }}
            />
          </div>
        </div>

        {/* Metric 2: Memory Allocation */}
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>Memory Allocation</span>
            <span style={{ color: '#8b5cf6', fontWeight: 'bold', fontFamily: 'monospace' }}>{Math.round(metrics.memoryAllocation)} GB</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
            <motion.div 
              animate={{ width: `${(metrics.cpuLoad / 64) * 100}%` }}
              transition={{ ease: "linear", duration: 1 }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #8b5cf6, #c084fc)', borderRadius: '100px' }}
            />
          </div>
        </div>

        {/* Metric 3: Active Agents */}
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>Active Agents</span>
            <span style={{ color: '#10b981', fontWeight: 'bold', fontFamily: 'monospace' }}>
              {isComplete ? '0' : Math.max(3, metrics.networkOps)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '4px', height: '6px', alignItems: 'center' }}>
            {[...Array(12)].map((_, i) => (
              <motion.div 
                key={i}
                animate={{ 
                  opacity: isComplete ? 0.2 : (i < Math.max(3, metrics.networkOps) ? [0.5, 1, 0.5] : 0.2),
                  scale: isComplete ? 1 : (i < Math.max(3, metrics.networkOps) ? [1, 1.2, 1] : 1)
                }}
                transition={{ repeat: Infinity, duration: 0.5 + Math.random() }}
                style={{ flex: 1, height: '100%', background: '#10b981', borderRadius: '2px' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Terminal Window */}
      <div style={{ 
        background: 'rgba(0, 0, 0, 0.5)', 
        borderRadius: '16px', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: 'inset 0 2px 25px rgba(0, 0, 0, 0.8)',
        overflow: 'hidden'
      }}>
        {/* macOS Style Header */}
        <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '12px 20px', display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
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
            height: '350px', 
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
              const isSuccess = status === 'done' || text.includes('✅') || text.includes('✨') || text.includes('🎉') || text.includes('💾');
              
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

      {/* Action Buttons on Complete */}
      {isComplete && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}
        >
          <button 
            className="btn btn-secondary" 
            onClick={onPreview || onFinish} 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', borderTop: '1px solid rgba(255,255,255,0.1)', borderLeft: '1px solid rgba(255,255,255,0.1)', borderRight: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            👀 View Preview
          </button>
          <button 
            className="btn btn-primary" 
            onClick={onEdit || onFinish} 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.5rem', borderRadius: '12px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', color: '#fff', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)', transition: 'all 0.2s' }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            ✏️ Live Edit Output
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
