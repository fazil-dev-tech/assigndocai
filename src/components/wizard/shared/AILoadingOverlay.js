/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AILoadingOverlay({ isVisible, message = "AI Architect Analyzing..." }) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [metrics, setMetrics] = useState({
    cpuLoad: 45,
    memoryAllocation: 1.8,
    networkOps: 3,
    activeAgents: 4
  });

  useEffect(() => {
    let timer;
    if (isVisible) {
      setSecondsElapsed(0);
      timer = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
        setMetrics({
          cpuLoad: Math.min(100, Math.max(10, 45 + (Math.random() * 40 - 20))),
          memoryAllocation: Math.min(6.4, Math.max(1.8, 1.8 + (Math.random() * 2))),
          networkOps: Math.floor(Math.random() * 10) + 2,
          activeAgents: Math.floor(Math.random() * 5) + 3
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
          }}
        >
          {/* Glowing Orb Animation */}
          <div style={{ position: 'relative', width: '150px', height: '150px', marginBottom: '2rem' }}>
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360], opacity: [0.5, 0.8, 0.5] }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '50%', border: '4px dashed rgba(236, 72, 153, 0.5)' }}
            />
            <motion.div 
              animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0], opacity: [0.5, 0.8, 0.5] }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              style={{ position: 'absolute', top: '10%', left: '10%', width: '80%', height: '80%', borderRadius: '50%', border: '4px dashed rgba(139, 92, 246, 0.5)' }}
            />
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
              🧠
            </div>
          </div>

          <motion.h3 
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ color: '#f8fafc', fontSize: '1.5rem', marginBottom: '0.5rem', textAlign: 'center' }}
          >
            {message}
          </motion.h3>

          <div style={{ color: '#38bdf8', fontFamily: '"JetBrains Mono", monospace', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
            00:{(secondsElapsed % 60).toString().padStart(2, '0')}s
          </div>

          {/* Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem', width: '100%', maxWidth: '600px' }}>
            {/* CPU */}
            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                <span>Engine Load</span>
                <span style={{ color: '#ec4899' }}>{Math.round(metrics.cpuLoad)}%</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px' }}>
                <motion.div animate={{ width: `${metrics.cpuLoad}%` }} transition={{ duration: 1 }} style={{ height: '100%', background: '#ec4899', borderRadius: '100px' }} />
              </div>
            </div>

            {/* Memory */}
            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#9ca3af', marginBottom: '5px' }}>
                <span>Memory</span>
                <span style={{ color: '#8b5cf6' }}>{Math.round(metrics.memoryAllocation * 10) / 10}GB</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
                <motion.div animate={{ width: `${(metrics.memoryAllocation / 6.4) * 100}%` }} transition={{ duration: 1 }} style={{ height: '100%', background: '#8b5cf6', borderRadius: '100px' }} />
              </div>
            </div>

            {/* Network/Agents */}
            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                <span>Active Agents</span>
                <span style={{ color: '#10b981' }}>{metrics.activeAgents}</span>
              </div>
              <div style={{ display: 'flex', gap: '3px', height: '4px' }}>
                {[...Array(8)].map((_, i) => (
                  <motion.div key={i} animate={{ opacity: i < (metrics.activeAgents * 8 / 12) ? 1 : 0.2 }} style={{ flex: 1, height: '100%', background: '#10b981', borderRadius: '2px' }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
