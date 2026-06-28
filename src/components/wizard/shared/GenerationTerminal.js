/* eslint-disable react-hooks/purity */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GenerationTerminal({ progress, logs, streamPreview, isComplete, onFinish, onPreview, onEdit }) {
  const terminalRef = useRef(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [metrics, setMetrics] = useState({
    cpuLoad: 45,
    memoryAllocation: 12,
    networkOps: 3
  });
  const [stampedLogs, setStampedLogs] = useState([]);

  // Preserve unique timestamps for logs
  useEffect(() => {
    Promise.resolve().then(() => {
      setStampedLogs(prev => {
      return logs.map((log, i) => {
        if (prev[i]) return prev[i]; // Keep existing stamped log
        const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
        return { original: log, timestamp };
      });
    });
    });
  }, [logs]);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  // High-frequency realistic metric simulation
  useEffect(() => {
    if (isComplete) return;

    let ticks = 0;
    const timer = setInterval(() => {
      ticks++;
      if (ticks % 3 === 0) { // Increment seconds every ~900ms to loosely match 1s
        setSecondsElapsed(prev => prev + 1);
      }
      
      // Organic drifting logic for realistic metrics
      setMetrics(prev => {
        // CPU drifts wildly but smoothly
        const cpuDrift = (Math.random() * 16) - 7.5; 
        const newCpu = Math.min(100, Math.max(20, prev.cpuLoad + cpuDrift));
        
        // Memory climbs slowly, drops occasionally (Garbage Collection)
        const isGC = Math.random() > 0.95;
        let newMem = prev.memoryAllocation + (Math.random() * 1.5 - 0.2);
        if (isGC) newMem -= (Math.random() * 8 + 4);
        newMem = Math.min(64, Math.max(8, newMem)); // Assuming 64GB max for realism

        // Network ops flashes dynamically
        const newNet = Math.floor(Math.random() * 12);
        
        return { cpuLoad: newCpu, memoryAllocation: newMem, networkOps: newNet };
      });
    }, 333); // 333ms for smooth real-time tick rate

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
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <motion.div 
      className="liquid-glass-card" 
      animate={{
        boxShadow: isComplete ? '0 25px 50px -12px rgba(16, 185, 129, 0.4), inset 0 1px 1px rgba(255,255,255,0.1)' : ['0 25px 50px -12px rgba(236, 72, 153, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)', '0 25px 50px -12px rgba(139, 92, 246, 0.3), inset 0 1px 1px rgba(255,255,255,0.1)', '0 25px 50px -12px rgba(236, 72, 153, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)']
      }}
      transition={{ duration: 4, repeat: isComplete ? 0 : Infinity, ease: "easeInOut" }}
      style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: 'clamp(1rem, 3vw, 2.5rem)', 
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '24px', 
        background: 'linear-gradient(145deg, rgba(15,23,42,0.85) 0%, rgba(30,41,59,0.95) 100%)', 
        backdropFilter: 'blur(40px)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        position: 'relative'
      }}
    >
      {/* HUD Animated Grid Overlay */}
      <motion.div 
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ 
          position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
          backgroundSize: '30px 30px', 
          backgroundImage: 'linear-gradient(to right, rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.02) 1px, transparent 1px)' 
        }} 
      />

      {/* Main Content Container */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header Area */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem' }}>
        <div style={{ flex: '1 1 300px' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem', letterSpacing: '-0.5px' }}>
            <motion.span 
              animate={isComplete ? {} : { scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: isComplete ? '#10b981' : '#f59e0b', boxShadow: `0 0 20px ${isComplete ? '#10b981' : '#f59e0b'}` }} 
            />
            {isComplete ? 'Document Ready' : 'AI Architect Working...'}
          </h2>
          <div style={{ color: '#94a3b8', margin: '0.5rem 0 0 0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Stage: 
            <motion.strong 
              key={currentStage}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ color: '#a78bfa', background: 'rgba(139, 92, 246, 0.15)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.9rem', border: '1px solid rgba(139, 92, 246, 0.3)' }}
            >
              {currentStage}
            </motion.strong>
            <motion.div 
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ marginLeft: '1rem', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', color: '#10b981', fontFamily: '"JetBrains Mono", monospace' }}
            >
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              256-BIT SECURE
            </motion.div>
          </div>
        </div>
        
        {/* Progress Ring and Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.8rem 1.5rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.05)', flexWrap: 'wrap' }}>
          {/* Timer Display */}
          <div style={{ textAlign: 'right', fontFamily: '"JetBrains Mono", monospace' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Time Elapsed</div>
            <motion.div 
              animate={{ opacity: isComplete ? 1 : [0.7, 1, 0.7] }}
              transition={{ repeat: isComplete ? 0 : Infinity, duration: 2 }}
              style={{ fontSize: '1.5rem', color: isComplete ? '#10b981' : '#38bdf8', fontWeight: 'bold' }}
            >
              {formatTime(secondsElapsed)}
            </motion.div>
          </div>

          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)', filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.4))' }}>
              <circle cx="40" cy="40" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
              <motion.circle 
                cx="40" cy="40" r={radius} 
                stroke="url(#gradient)" strokeWidth="6" fill="none" 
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
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: '900', color: '#f8fafc' }}>
              {Math.round(progress)}%
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Tracking Meters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
        {/* Metric 1: Neural Engine Load */}
        <div style={{ background: 'linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.7))', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 15px rgba(0,0,0,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>
            <span>Neural Engine Load</span>
            <span style={{ color: '#ec4899', fontWeight: 'bold', fontFamily: '"JetBrains Mono", monospace' }}>{metrics.cpuLoad.toFixed(1)}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.5)', borderRadius: '100px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.02)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)', position: 'relative' }}>
            <motion.div 
              animate={{ width: `${metrics.cpuLoad}%` }}
              transition={{ ease: "linear", duration: 0.33 }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #ec4899, #f43f5e)', borderRadius: '100px', boxShadow: '0 0 10px rgba(236, 72, 153, 0.5)' }}
            />
          </div>
        </div>

        {/* Metric 2: Memory Allocation */}
        <div style={{ background: 'linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.7))', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 15px rgba(0,0,0,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>
            <span>Memory Allocation</span>
            <span style={{ color: '#a855f7', fontWeight: 'bold', fontFamily: '"JetBrains Mono", monospace' }}>{metrics.memoryAllocation.toFixed(2)} GB</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.5)', borderRadius: '100px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.02)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)', position: 'relative' }}>
            <motion.div 
              animate={{ width: `${(metrics.memoryAllocation / 64) * 100}%` }}
              transition={{ ease: "linear", duration: 0.33 }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #a855f7, #c084fc)', borderRadius: '100px', boxShadow: '0 0 10px rgba(168, 85, 247, 0.5)' }}
            />
          </div>
        </div>

        {/* Metric 3: Active Agents */}
        <div style={{ background: 'linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.7))', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 15px rgba(0,0,0,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>
            <span>Active Agents</span>
            <span style={{ color: '#10b981', fontWeight: 'bold', fontFamily: '"JetBrains Mono", monospace' }}>
              {isComplete ? '0' : Math.max(3, Math.floor(metrics.networkOps))}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', height: '8px', alignItems: 'center' }}>
            {[...Array(12)].map((_, i) => (
              <motion.div 
                key={i}
                animate={{ 
                  opacity: isComplete ? 0.2 : (i < Math.max(3, metrics.networkOps) ? [0.6, 1, 0.6] : 0.2),
                  scale: isComplete ? 1 : (i < Math.max(3, metrics.networkOps) ? [1, 1.1, 1] : 1)
                }}
                transition={{ repeat: Infinity, duration: Math.random() * 0.5 + 0.2 }}
                style={{ flex: 1, height: '100%', background: '#10b981', borderRadius: '3px', boxShadow: (i < Math.max(3, metrics.networkOps) && !isComplete) ? '0 0 8px rgba(16, 185, 129, 0.6)' : 'none' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Split View: Terminal & Live Stream */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1.5rem', flex: 1 }}>
        
        {/* Terminal Window (Left) */}
        <div style={{ 
          position: 'relative',
          background: 'rgba(0, 0, 0, 0.6)', 
          borderRadius: '16px', 
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: 'inset 0 2px 25px rgba(0, 0, 0, 0.8), 0 10px 30px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* CRT Scanline */}
          <motion.div
            animate={{ top: ['-10%', '110%'] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
            style={{ position: 'absolute', left: 0, width: '100%', height: '15%', background: 'linear-gradient(to bottom, transparent, rgba(56, 189, 248, 0.08), transparent)', pointerEvents: 'none', zIndex: 10 }}
          />

          {/* macOS Style Header */}
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '12px 20px', display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(10px)' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />
            <span style={{ marginLeft: 'auto', color: '#64748b', fontSize: '0.8rem', fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.5px' }}>assign.ai.core.log</span>
          </div>

          {/* Log Output */}
          <div 
            ref={terminalRef}
            role="log"
            aria-live="polite"
            aria-atomic="false"
            style={{ 
              flex: 1,
              minHeight: '200px', 
              maxHeight: '400px',
              overflowY: 'auto', 
              padding: '20px', 
              fontFamily: '"JetBrains Mono", "Courier New", monospace',
              fontSize: '0.85rem',
              lineHeight: '1.7'
            }}
          >
            <AnimatePresence>
              {stampedLogs.map((item, i) => {
                const { original, timestamp } = item;
                const text = typeof original === 'string' ? original : original.text;
                const status = typeof original === 'string' ? 'active' : original.status;
                const isError = (text || '').includes('ERROR') || status === 'error';
                const isWarn = (text || '').includes('WARN') || (text || '').includes('⚠️');
                const isSuccess = status === 'done' || (text || '').includes('✅') || (text || '').includes('✨') || (text || '').includes('🎉') || (text || '').includes('💾');
                
                let color = '#94a3b8';
                if (isError) color = '#ef4444';
                else if (isWarn) color = '#f59e0b';
                else if (isSuccess) color = '#34d399';
                else if (status === 'active') color = '#e2e8f0';

                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    key={i} 
                    style={{ marginBottom: '12px', color, display: 'flex', gap: '12px' }}
                  >
                    <span style={{ color: '#475569', userSelect: 'none' }}>[{timestamp}]</span>
                    <span style={{ textShadow: isSuccess ? '0 0 10px rgba(52, 211, 153, 0.3)' : (isError ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none') }}>{text}</span>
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

        {/* Live Stream Preview Window (Right) */}
        <div style={{ 
          position: 'relative',
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.8) 0%, rgba(0, 0, 0, 0.6) 100%)', 
          borderRadius: '16px', 
          border: '1px solid rgba(139, 92, 246, 0.4)',
          boxShadow: 'inset 0 2px 25px rgba(0, 0, 0, 0.5), 0 10px 40px -10px rgba(139, 92, 246, 0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* CRT Scanline */}
          <motion.div
            animate={{ top: ['-10%', '110%'] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
            style={{ position: 'absolute', left: 0, width: '100%', height: '15%', background: 'linear-gradient(to bottom, transparent, rgba(168, 85, 247, 0.08), transparent)', pointerEvents: 'none', zIndex: 10 }}
          />

          {/* Header */}
          <div style={{ background: 'rgba(139, 92, 246, 0.15)', padding: '12px 20px', display: 'flex', gap: '12px', borderBottom: '1px solid rgba(139, 92, 246, 0.3)', alignItems: 'center', backdropFilter: 'blur(10px)' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <motion.div 
                animate={isComplete ? {} : { opacity: [0.4, 1, 0.4] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ width: '10px', height: '10px', borderRadius: '50%', background: isComplete ? '#10b981' : '#c084fc', boxShadow: `0 0 15px ${isComplete ? '#10b981' : '#c084fc'}` }} 
              />
              <span style={{ color: '#f8fafc', fontSize: '0.85rem', fontWeight: '800', letterSpacing: '1px' }}>LIVE DOCUMENT STREAM</span>
            </div>
            <span style={{ marginLeft: 'auto', color: '#a78bfa', fontSize: '0.8rem', fontFamily: '"JetBrains Mono", monospace', fontStyle: 'italic' }}>
              {isComplete ? '100% Rendered' : 'Receiving Chunks...'}
            </span>
          </div>

          {/* Stream Output */}
          <div
            style={{ 
              flex: 1,
              minHeight: '200px', 
              maxHeight: '400px',
              overflowY: 'auto', 
              padding: '24px', 
              fontFamily: '"Inter", -apple-system, sans-serif',
              fontSize: '1rem',
              lineHeight: '1.8',
              color: '#f1f5f9',
              whiteSpace: 'pre-wrap',
              display: 'flex',
              flexDirection: 'column'
            }}
            ref={el => { if(el) el.scrollTop = el.scrollHeight; }}
          >
            {streamPreview ? streamPreview : (
              <div style={{ color: '#475569', fontStyle: 'italic', display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }}>
                  Waiting for NVIDIA NIM initialization...
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons on Complete */}
      {isComplete && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ marginTop: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', position: 'relative', zIndex: 10 }}
        >
          <button 
            className="btn btn-secondary" 
            onClick={onPreview || onFinish} 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 2rem', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '600' }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            👀 View Preview
          </button>
          <button 
            className="btn btn-primary" 
            onClick={onEdit || onFinish} 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem 2rem', borderRadius: '12px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', color: '#fff', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 8px 25px rgba(236, 72, 153, 0.4)', transition: 'all 0.2s', letterSpacing: '0.5px' }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0) scale(1)'}
          >
            ✏️ Live Edit Output
          </button>
        </motion.div>
      )}
      </div>
    </motion.div>
  );
}
