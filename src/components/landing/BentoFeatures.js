import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';

// --- Visual Components ---

const CompileVisual = ({ isHovered, accent }) => (
  <div style={{ width: '80%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#d1d5db', fontSize: '0.8rem', fontFamily: 'monospace' }}>
      <span>compiling_report.pdf</span>
      <motion.span animate={{ opacity: isHovered ? [0, 1, 0] : 0 }} transition={{ repeat: Infinity, duration: 0.5 }}>0.8s</motion.span>
    </div>
    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden', position: 'relative' }}>
      <motion.div 
        animate={{ x: isHovered ? '0%' : '-100%' }}
        transition={{ duration: 0.8, ease: "circOut", repeat: isHovered ? Infinity : 0, repeatDelay: 0.5 }}
        style={{ width: '100%', height: '100%', background: accent, boxShadow: `0 0 15px ${accent}` }} 
      />
    </div>
  </div>
);

const VisionVisual = ({ isHovered, accent }) => (
  <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <motion.div 
      animate={{ rotate: isHovered ? 90 : 0, scale: isHovered ? 1.1 : 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 10 }}
      style={{ position: 'relative', width: '40px', height: '40px' }}
    >
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '8px', height: '8px', borderRadius: '50%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
      <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '8px', height: '8px', borderRadius: '50%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
      <div style={{ position: 'absolute', top: '50%', left: 0, transform: 'translateY(-50%)', width: '8px', height: '8px', borderRadius: '50%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
      <div style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', width: '8px', height: '8px', borderRadius: '50%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1="20" y1="4" x2="20" y2="36" stroke={`${accent}40`} strokeWidth="2" />
        <line x1="4" y1="20" x2="36" y2="20" stroke={`${accent}40`} strokeWidth="2" />
        <motion.circle initial={{ scale: 1, opacity: 0.2 }} cx="20" cy="20" r="10" stroke={accent} strokeWidth="2" fill="none" animate={{ scale: isHovered ? [1, 1.4, 1] : 1, opacity: isHovered ? [1, 0, 1] : 0.2 }} transition={{ repeat: Infinity, duration: 2 }} />
      </svg>
    </motion.div>
  </div>
);

const BatchVisual = ({ isHovered, accent }) => (
  <div style={{ position: 'relative', width: '80px', height: '80px', perspective: '800px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateZ(-45deg)' }}>
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          initial={{ z: i * 5, opacity: 1 - (i * 0.2), borderColor: 'rgba(255,255,255,0.2)' }}
          animate={{ 
            z: isHovered ? (i * 15) : (i * 5), 
            opacity: 1 - (i * 0.2),
            borderColor: isHovered ? accent : 'rgba(255,255,255,0.2)'
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.05 }}
          style={{ 
            position: 'absolute', top: '-25px', left: '-25px', width: '50px', height: '50px', 
            border: `2px solid rgba(255,255,255,0.2)`, 
            background: `${accent}10`, 
            borderRadius: '6px',
            backdropFilter: 'blur(4px)'
          }}
        />
      ))}
    </div>
  </div>
);

const FormatVisual = ({ isHovered, accent }) => (
  <motion.div 
    animate={{ y: isHovered ? -8 : 0 }}
    transition={{ type: 'spring' }}
    style={{ 
      width: '46px', height: '60px', background: 'rgba(255,255,255,0.03)', 
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', 
      padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px',
      boxShadow: isHovered ? `0 10px 20px rgba(0,0,0,0.5), 0 0 15px ${accent}30` : 'none'
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div style={{ width: '12px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
      <div style={{ width: '8px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
    </div>
    <motion.div animate={{ width: isHovered ? '100%' : '60%' }} style={{ height: '4px', background: accent, borderRadius: '2px' }} />
    <div style={{ height: '2px', background: 'rgba(255,255,255,0.15)', borderRadius: '1px', width: '100%' }} />
    <div style={{ height: '2px', background: 'rgba(255,255,255,0.15)', borderRadius: '1px', width: '100%' }} />
    <div style={{ height: '2px', background: 'rgba(255,255,255,0.15)', borderRadius: '1px', width: '80%' }} />
    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '6px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
    </div>
  </motion.div>
);

const ExportVisual = ({ isHovered, accent }) => (
  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', width: '100%', justifyContent: 'center' }}>
    <motion.div 
      animate={{ x: isHovered ? -20 : 0, rotateY: isHovered ? 15 : 0 }} 
      style={{ width: '50px', height: '64px', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', fontWeight: 'bold', fontSize: '0.8rem', boxShadow: isHovered ? '0 0 15px rgba(16,185,129,0.2)' : 'none' }}
    >
      PDF
    </motion.div>
    
    <div style={{ position: 'relative', width: '40px', height: '2px', background: 'rgba(255,255,255,0.1)' }}>
      <motion.div 
        animate={{ width: isHovered ? '100%' : '0%', opacity: isHovered ? 1 : 0 }} 
        transition={{ duration: 0.5 }}
        style={{ position: 'absolute', top: 0, left: 0, height: '100%', background: accent, boxShadow: `0 0 10px ${accent}` }} 
      />
    </div>

    <motion.div 
      animate={{ x: isHovered ? 20 : 0, rotateY: isHovered ? -15 : 0 }} 
      style={{ width: '50px', height: '64px', background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', fontWeight: 'bold', fontSize: '0.8rem', boxShadow: isHovered ? '0 0 15px rgba(59,130,246,0.2)' : 'none' }}
    >
      DOCX
    </motion.div>
  </div>
);

const EmailVisual = ({ isHovered, accent }) => (
  <div style={{ position: 'relative', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <motion.svg 
      animate={{ scale: isHovered ? 1.1 : 1, y: isHovered ? 5 : 0 }}
      width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ position: 'relative', zIndex: 2 }}
    >
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </motion.svg>
    <motion.div
      animate={{ y: isHovered ? -25 : 0, scale: isHovered ? 0.5 : 1, opacity: isHovered ? 0 : 1 }}
      transition={{ duration: 0.8, repeat: isHovered ? Infinity : 0 }}
      style={{ position: 'absolute', top: '50%', left: '50%', marginLeft: '-10px', marginTop: '-15px', width: '20px', height: '30px', background: 'rgba(255,255,255,0.1)', border: `1px solid ${accent}`, borderRadius: '3px', zIndex: 1, boxShadow: `0 0 10px ${accent}40` }}
    />
  </div>
);

const FeatureVisual = ({ index, isHovered, accent }) => {
  switch (index) {
    case 0: return <CompileVisual isHovered={isHovered} accent={accent} />;
    case 1: return <VisionVisual isHovered={isHovered} accent={accent} />;
    case 2: return <BatchVisual isHovered={isHovered} accent={accent} />;
    case 3: return <FormatVisual isHovered={isHovered} accent={accent} />;
    case 4: return <ExportVisual isHovered={isHovered} accent={accent} />;
    case 5: return <EmailVisual isHovered={isHovered} accent={accent} />;
    default: return null;
  }
};

// --- Main Components ---

const BentoFeatureCard = ({ feat, index, isMobile }) => {
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { margin: "-20%" });
  const [isHovered, setIsHovered] = useState(false);

  // 12-column grid mapping: Symmetrical 3x3 layout
  const getGridSpan = (i) => {
    return isMobile ? 'span 12' : 'span 4';
  };

  const getBorderRadius = (i) => {
    // Indices 1, 3, 5 are highly rounded
    const isCircle = [1, 3, 5].includes(i);
    return isCircle ? (isMobile ? '40px' : '60px') : '24px';
  };

  // Indices 1, 3, 5 are centered to contrast with the left-aligned rectangles
  const isCompact = [1, 3, 5].includes(index); 

  const { Icon, title, desc, accent } = feat;

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        gridColumn: getGridSpan(index),
        background: isHovered ? `linear-gradient(180deg, rgba(20, 10, 35, 0.6) 0%, ${accent}10 100%)` : 'rgba(20, 10, 35, 0.4)',
        border: `1px solid ${isHovered ? accent + '50' : 'rgba(255,255,255,0.03)'}`,
        backdropFilter: 'blur(12px)',
        borderRadius: getBorderRadius(index),
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '310px',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isHovered ? `0 20px 40px rgba(0,0,0,0.4), 0 0 30px ${accent}20` : '0 10px 30px rgba(0,0,0,0.2)',
      }}
    >
      {/* Background Glow */}
      <motion.div
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${isCompact ? 'center' : 'top right'}, ${accent}15, transparent 70%)`,
          pointerEvents: 'none'
        }}
      />

      {/* ─── Text Content ─── */}
      <div style={{
        flex: '0 0 auto',
        padding: '1.5rem',
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column',
        alignItems: isCompact ? 'center' : 'flex-start',
        textAlign: isCompact ? 'center' : 'left',
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '12px',
          background: `linear-gradient(135deg, ${accent}20, rgba(0,0,0,0.4))`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `1px solid ${accent}30`,
          marginBottom: '1rem',
          boxShadow: `0 8px 16px ${accent}15`
        }}>
          <Icon size={20} color={accent} />
        </div>

        <h3 style={{
          fontSize: isCompact ? '1.1rem' : '1.35rem',
          fontWeight: 600, color: '#fff', marginBottom: '0.5rem',
          fontFamily: "'Inter', sans-serif", lineHeight: 1.25,
          letterSpacing: '-0.02em',
          textShadow: isHovered ? `0 0 20px ${accent}40` : 'none',
          transition: 'text-shadow 0.4s ease'
        }}>
          {title}
        </h3>

        <p style={{
          color: '#d1d5db',
          fontSize: '0.9rem',
          lineHeight: 1.6,
        }}>
          {desc}
        </p>
      </div>

      {/* ─── Visual Area ─── */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative', zIndex: 1,
        overflow: 'hidden'
      }}>
        {/* Subtle Architectural Grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundSize: '20px 20px',
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          maskImage: 'linear-gradient(to bottom, transparent, black 60%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 60%, transparent)',
          opacity: isHovered ? 1 : 0.3,
          transition: 'opacity 0.4s ease'
        }} />
        
        {/* Magnetic Idle Float */}
        <motion.div
          animate={{ y: isHovered ? 0 : [0, -4, 0] }}
          transition={{ repeat: isHovered ? 0 : Infinity, duration: 4, ease: 'easeInOut' }}
          style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <FeatureVisual index={index} isHovered={isHovered} accent={accent} />
        </motion.div>
      </div>

    </motion.div>
  );
};

export const BentoFeatures = ({ features, isMobile }) => {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(12, 1fr)',
      gap: isMobile ? '1rem' : '1.5rem',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%'
    }}>
      {features.slice(0, 6).map((feat, i) => (
        <BentoFeatureCard key={i} feat={feat} index={i} isMobile={isMobile} />
      ))}
    </div>
  );
};

export default BentoFeatures;
