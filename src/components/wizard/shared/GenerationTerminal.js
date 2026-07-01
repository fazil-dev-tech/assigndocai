 
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GenerationTerminal({ progress, logs, streamPreview, isComplete, onFinish, onPreview, onEdit }) {
  const terminalRef = useRef(null);
  const previewRef = useRef(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [startTime] = useState(() => Date.now());
  const [metrics, setMetrics] = useState({
    cpuLoad: 45,
    memoryAllocation: 1.8,
    networkOps: 3
  });
  const [stampedLogs, setStampedLogs] = useState([]);
  const [displayProgress, setDisplayProgress] = useState(0);

  // Smooth linear progression so the meter perfectly tracks the server
  useEffect(() => {
    let animationFrame;
    let lastTime = performance.now();

    const animate = (time) => {
      const delta = time - lastTime;
      lastTime = time;

      setDisplayProgress(current => {
        if (isComplete) return 100;
        let next = current;
        if (progress > current) {
          next += (progress - current) * 0.05 * (delta / 16);
        } else {
          next += 0.001 * (delta / 16);
        }
        return next > 100 ? 100 : next;
      });
      
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [progress, isComplete]);

  // Preserve unique timestamps for logs
  useEffect(() => {
    Promise.resolve().then(() => {
      setStampedLogs(prev => {
      return logs.map((log, i) => {
        if (prev[i]) return prev[i]; // Keep existing stamped log
        
        // Calculate relative time elapsed instead of arbitrary UTC time
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const s = (elapsed % 60).toString().padStart(2, '0');
        const timestamp = `${m}:${s}`;
        
        return { original: log, timestamp };
      });
    });
    });
  }, [logs, startTime]);

  // Auto-scroll terminal and preview
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.scrollTop = previewRef.current.scrollHeight;
    }
  }, [streamPreview]);

  // High-frequency realistic metric simulation
  useEffect(() => {
    if (isComplete) return;

    let ticks = 0;
    const timer = setInterval(() => {
      ticks++;
      setSecondsElapsed(Math.floor((Date.now() - startTime) / 1000));
      
      // Organic drifting logic for realistic metrics
      setMetrics(prev => {
        // CPU drifts towards ~65 baseline, never gets stuck at 100
        let newCpu = prev.cpuLoad + ((Math.random() * 20) - 10);
        newCpu += (65 - newCpu) * 0.15; // Pull towards 65
        newCpu = Math.min(99.2, Math.max(15, newCpu));
        
        // Memory climbs, but gravitates towards 3.8GB, occasional GC
        const isGC = Math.random() > 0.95;
        let newMem = prev.memoryAllocation + (Math.random() * 0.4 - 0.2);
        newMem += (3.8 - newMem) * 0.05; // Pull towards 3.8
        if (isGC) newMem -= (Math.random() * 0.8 + 0.4);
        newMem = Math.min(6.3, Math.max(1.8, newMem)); 

        // Network ops drifts around 6
        let newNet = prev.networkOps + (Math.random() * 4 - 2);
        newNet += (6 - newNet) * 0.2;
        newNet = Math.floor(Math.max(3, Math.min(12, newNet)));
        
        return { cpuLoad: newCpu, memoryAllocation: newMem, networkOps: newNet };
      });
    }, 333); // 333ms for smooth real-time tick rate

    return () => clearInterval(timer);
  }, [isComplete, startTime]);

  // Format time as MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Determine stage based on progress
  let currentStage = 'Preparing Input';
  if (displayProgress > 10) currentStage = 'Applying Template Constraints';
  if (displayProgress > 25) currentStage = 'Researching Architecture';
  if (displayProgress > 45) currentStage = 'Drafting Module Outlines';
  if (displayProgress > 60) currentStage = 'Generating Content & Code (Uncapped)';
  if (displayProgress > 85) currentStage = 'Performing Quality Audit';
  if (displayProgress >= 100) currentStage = 'Generation Complete';

  // Calculate SVG Circle Dash array for progress ring
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayProgress / 100) * circumference;

  return (
    <motion.div 
      className="liquid-glass-card" 
      animate={{
        boxShadow: isComplete ? '0 25px 50px -12px rgba(16, 185, 129, 0.4), inset 0 1px 1px rgba(255,255,255,0.1)' : ['0 25px 50px -12px rgba(236, 72, 153, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)', '0 25px 50px -12px rgba(139, 92, 246, 0.3), inset 0 1px 1px rgba(255,255,255,0.1)', '0 25px 50px -12px rgba(236, 72, 153, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)']
      }}
      transition={{ duration: 4, repeat: isComplete ? 0 : Infinity, ease: "easeInOut" }}
      style={{ 
        maxWidth: '700px', 
        margin: '0 auto', 
        padding: 'clamp(1rem, 1.5vw, 1.5rem)', 
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '24px', 
        background: 'linear-gradient(145deg, rgba(8,12,24,0.95) 0%, rgba(15,23,35,0.98) 100%)', 
        backdropFilter: 'blur(40px)', 
        border: '1px solid rgba(255, 255, 255, 0.12)',
        overflow: 'hidden',
        maxHeight: '91vh',
        position: 'relative',
        transform: 'scale(0.85)',
        transformOrigin: 'center center'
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
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Header Area */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
        <div style={{ flex: '1 1 300px' }}>
          <h2 style={{ fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem', letterSpacing: '-0.5px' }}>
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
          </div>
        </div>
      {/* 3D Neural Core Meter & Live Process Monitor */}
      <div style={{ display: 'flex', gap: '2rem', margin: '1.25rem 0', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(1.25)', flexShrink: 0 }}>
          
          {/* Outer Ring - Slow Spin */}
          <motion.svg 
            width="150" height="150" 
            viewBox="0 0 150 150" 
            style={{ position: 'absolute', top: 0, left: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <circle cx="75" cy="75" r="70" fill="none" stroke="rgba(168, 85, 247, 0.3)" strokeWidth="3" strokeDasharray="8 12" />
            <circle cx="75" cy="75" r="70" fill="none" stroke="#a855f7" strokeWidth="4" strokeDasharray="30 90" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px #a855f7)' }} />
            <circle cx="75" cy="75" r="62" fill="none" stroke="rgba(168, 85, 247, 0.4)" strokeWidth="1" strokeDasharray="2 6" />
          </motion.svg>

          {/* Middle Ring - Fast Reverse Spin */}
          <motion.svg 
            width="110" height="110" 
            viewBox="0 0 110 110" 
            style={{ position: 'absolute' }}
            animate={{ rotate: -360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          >
            <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(236, 72, 153, 0.3)" strokeWidth="4" strokeDasharray="4 15" />
            <circle cx="55" cy="55" r="48" fill="none" stroke="#ec4899" strokeWidth="5" strokeDasharray="20 60" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 12px #ec4899)' }} />
            <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="2" strokeDasharray="5 100" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px #ffffff)' }} />
          </motion.svg>
          
          {/* Inner Particles */}
          <motion.svg 
            width="85" height="85" 
            viewBox="0 0 85 85" 
            style={{ position: 'absolute' }}
            animate={{ rotate: 360, scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <circle cx="42.5" cy="42.5" r="38" fill="none" stroke="rgba(16, 185, 129, 0.6)" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 5px #10b981)' }} />
            <circle cx="42.5" cy="42.5" r="32" fill="none" stroke="rgba(16, 185, 129, 0.8)" strokeWidth="4" strokeDasharray="1 20" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px #10b981)' }} />
          </motion.svg>

          {/* Inner Core - Pulsing */}
          <motion.div 
            style={{ 
              width: '75px', height: '75px', borderRadius: '50%', 
              background: 'radial-gradient(circle, rgba(16, 185, 129, 0.35) 0%, rgba(16, 185, 129, 0.05) 70%)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', 
              border: '2px solid rgba(16, 185, 129, 0.6)' 
            }}
            animate={isComplete ? {} : { 
              scale: [1, 1.08, 1], 
              boxShadow: ['0 0 15px rgba(16, 185, 129, 0.4), inset 0 0 10px rgba(16, 185, 129, 0.3)', '0 0 35px rgba(16, 185, 129, 0.8), inset 0 0 20px rgba(16, 185, 129, 0.6)', '0 0 15px rgba(16, 185, 129, 0.4), inset 0 0 10px rgba(16, 185, 129, 0.3)'] 
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
             <span style={{ color: '#10b981', fontSize: '1.25rem', fontWeight: '900', fontFamily: '"JetBrains Mono", monospace', textShadow: '0 0 15px rgba(16,185,129,0.8)', lineHeight: '1.2' }}>
                {Math.floor(displayProgress)}%
             </span>
             <span style={{ color: '#10b981', fontSize: '0.5rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9, marginTop: '2px' }}>
                {isComplete ? 'Done' : 'Processing'}
             </span>
          </motion.div>

        </div>

        {/* Live Content Stream Preview (Process Monitoring) */}
        {Object.values(streamPreview || {}).length > 0 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ 
              flex: '1 1 300px',
              maxWidth: '500px',
              background: 'rgba(0, 0, 0, 0.4)', 
              borderRadius: '16px', 
              border: '1px solid rgba(56, 189, 248, 0.15)',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)',
              padding: '1.25rem',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
             <div style={{ color: '#38bdf8', fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontFamily: '"JetBrains Mono", monospace' }}>
               <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
               Process Monitor: Live Sync
             </div>
             
             <div 
                ref={previewRef}
                className="live-stream-preview"
                style={{ 
                  color: 'rgba(255,255,255,0.85)', 
                  fontSize: '0.85rem', 
                  fontFamily: '"Inter", "Helvetica Neue", sans-serif',
                  lineHeight: '1.6',
                  height: '110px',
                  overflowY: 'auto',
                  maskImage: 'linear-gradient(to top, black 80%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to top, black 80%, transparent 100%)'
                }}
             >
                <div dangerouslySetInnerHTML={{ __html: Object.values(streamPreview || {}).join('<br/><br/>') }} />
             </div>
          </motion.div>
        )}
      </div>

      {/* Terminal Log Panel — Full Width */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        
        {/* Terminal Window */}
        <div style={{ 
          position: 'relative',
          background: 'rgba(0, 0, 0, 0.6)', 
          borderRadius: '16px', 
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: 'inset 0 2px 25px rgba(0, 0, 0, 0.8), 0 10px 30px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          flex: 1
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
              minHeight: '120px', 
              overflowY: 'auto', 
              padding: '20px 12px 12px 12px', 
              fontFamily: '"JetBrains Mono", "Courier New", monospace',
              fontSize: '0.68rem',
              lineHeight: '1.4'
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
                    key={timestamp + '-' + i} 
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
