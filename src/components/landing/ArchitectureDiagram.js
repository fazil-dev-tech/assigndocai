import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Cpu, Database, Brain, FileText, Globe, Shield } from 'lucide-react';


const meshGeometries = {
  orbital: [ // Client Layer - Classic atom
    { rx: 0, ry: 0, rz: 0, o: 0.8, b: 1, s: 1.05, style: 'double' },
    { rx: 60, ry: 0, rz: 0, o: 0.5, b: 1.5, s: 1 },
    { rx: 120, ry: 0, rz: 0, o: 0.5, b: 1.5, s: 1 },
    { rx: 0, ry: 60, rz: 90, o: 0.4, b: 1, s: 0.9, style: 'dashed' },
    { rx: 0, ry: 120, rz: 90, o: 0.4, b: 1, s: 0.9, style: 'dashed' },
  ],
  shield: [ // API Gateway - Double crossed shield
    { rx: 0, ry: 0, rz: 0, o: 0.8, b: 1.5, s: 1.1, style: 'double' },
    { rx: 90, ry: 0, rz: 0, o: 0.8, b: 1.5, s: 1.1, style: 'double' },
    { rx: 0, ry: 90, rz: 90, o: 0.7, b: 2, s: 1 },
    { rx: 45, ry: 45, rz: 0, o: 0.4, b: 1, s: 0.85, style: 'dashed' },
    { rx: -45, ry: -45, rz: 0, o: 0.4, b: 1, s: 0.85, style: 'dashed' },
  ],
  neural: [ // AI Core - Chaotic high-density rings
    { rx: 15, ry: 30, rz: 45, o: 0.6, b: 1.5, s: 1 },
    { rx: 75, ry: 80, rz: 15, o: 0.5, b: 1, s: 0.9, style: 'dashed' },
    { rx: 135, ry: 10, rz: 85, o: 0.6, b: 1.5, s: 0.95 },
    { rx: 45, ry: 120, rz: 5, o: 0.5, b: 1, s: 0.85, style: 'dashed' },
    { rx: 90, ry: 45, rz: 135, o: 0.7, b: 1, s: 1.1, style: 'double' },
    { rx: 10, ry: 160, rz: 60, o: 0.5, b: 1.5, s: 0.8 },
  ],
  cylinder: [ // Database - Horizontal stacked tiers
    { rx: 90, ry: 0, rz: 0, o: 0.8, b: 1.5, s: 1, z: 22, style: 'double' },
    { rx: 90, ry: 0, rz: 0, o: 0.6, b: 1.5, s: 1, z: 0 },
    { rx: 90, ry: 0, rz: 0, o: 0.8, b: 1.5, s: 1, z: -22, style: 'double' },
    { rx: 0, ry: 0, rz: 0, o: 0.4, b: 1, s: 1, z: 0, style: 'dashed' },
    { rx: 0, ry: 90, rz: 0, o: 0.4, b: 1, s: 1, z: 0, style: 'dashed' },
  ],
  prism: [ // Rendering - Sharp geometric edges
    { rx: 45, ry: 45, rz: 0, o: 0.7, b: 1, s: 1.05, rad: '15%', style: 'double' },
    { rx: -45, ry: -45, rz: 0, o: 0.6, b: 1.5, s: 1, rad: '15%' },
    { rx: 45, ry: -45, rz: 0, o: 0.6, b: 1.5, s: 1, rad: '15%' },
    { rx: -45, ry: 45, rz: 0, o: 0.7, b: 1, s: 1.05, rad: '15%', style: 'double' },
  ],
  global: [ // Edge CDN - Lat/Long grid
    { rx: 0, ry: 0, rz: 0, o: 0.8, b: 1.5, s: 1.05, style: 'double' },
    { rx: 90, ry: 0, rz: 0, o: 0.5, b: 1.5, s: 1 },
    { rx: 90, ry: 45, rz: 0, o: 0.4, b: 1, s: 1, style: 'dashed' },
    { rx: 90, ry: 90, rz: 0, o: 0.5, b: 1.5, s: 1 },
    { rx: 90, ry: 135, rz: 0, o: 0.4, b: 1, s: 1, style: 'dashed' },
    { rx: 0, ry: 0, rz: 0, o: 0.5, b: 1.5, s: 0.7 },
  ]
};

const getBorderStyle = (ring, color) => {
  if (ring.style === 'double') return `${ring.b * 3}px double ${color}`;
  if (ring.style === 'dashed') return `${ring.b}px dashed ${color}`;
  return `${ring.b}px solid ${color}`;
};

const getHudDotStyle = (align) => {
  switch(align) {
    case 'top': return { bottom: '-2px', left: '50%', transform: 'translate(-50%, 50%)' };
    case 'bottom': return { top: '-2px', left: '50%', transform: 'translate(-50%, -50%)' };
    case 'left': return { right: '-2px', top: '50%', transform: 'translate(50%, -50%)' };
    case 'right': return { left: '-2px', top: '50%', transform: 'translate(-50%, -50%)' };
    default: return { bottom: '-2px', left: '50%', transform: 'translate(-50%, 50%)' };
  }
};

const ArchitectureDiagram = ({ isMobile }) => {
  const nodes = isMobile ? [
    { id: 'client', label: 'Client Layer', color: '#06b6d4', x: 20, y: 15, icon: Monitor, align: 'right', mesh: 'orbital' }, 
    { id: 'gateway', label: 'API Gateway', color: '#a855f7', x: 80, y: 28, icon: Shield, align: 'left', mesh: 'shield' }, 
    { id: 'ai', label: 'AI Core', color: '#ec4899', x: 20, y: 45, icon: Brain, align: 'right', mesh: 'neural' }, 
    { id: 'db', label: 'Database', color: '#10b981', x: 80, y: 62, icon: Database, align: 'left', mesh: 'cylinder' }, 
    { id: 'render', label: 'Rendering', color: '#f97316', x: 20, y: 79, icon: Cpu, align: 'right', mesh: 'prism' }, 
    { id: 'cdn', label: 'Edge CDN', color: '#ef4444', x: 80, y: 92, icon: Globe, align: 'left', mesh: 'global' }, 
  ] : [
    { id: 'client', label: 'Client Layer', color: '#06b6d4', x: 10, y: 35, icon: Monitor, align: 'bottom', mesh: 'orbital' }, 
    { id: 'gateway', label: 'API Gateway', color: '#a855f7', x: 26, y: 65, icon: Shield, align: 'top', mesh: 'shield' }, 
    { id: 'ai', label: 'AI Core', color: '#ec4899', x: 42, y: 25, icon: Brain, align: 'bottom', mesh: 'neural' }, 
    { id: 'db', label: 'Database', color: '#10b981', x: 58, y: 75, icon: Database, align: 'top', mesh: 'cylinder' }, 
    { id: 'render', label: 'Rendering', color: '#f97316', x: 74, y: 35, icon: Cpu, align: 'bottom', mesh: 'prism' }, 
    { id: 'cdn', label: 'Edge CDN', color: '#ef4444', x: 90, y: 65, icon: Globe, align: 'left', mesh: 'global' }, 
  ];

  const pathD = nodes.map((n, i) => {
    if (i === 0) return `M ${n.x} ${n.y}`;
    const prev = nodes[i - 1];
    
    if (isMobile) {
      const cp1x = prev.x;
      const cp1y = prev.y + (n.y - prev.y) / 2;
      const cp2x = n.x;
      const cp2y = prev.y + (n.y - prev.y) / 2;
      return `C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${n.x} ${n.y}`;
    } else {
      const cp1x = prev.x + (n.x - prev.x) / 2;
      const cp1y = prev.y;
      const cp2x = prev.x + (n.x - prev.x) / 2;
      const cp2y = n.y;
      return `C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${n.x} ${n.y}`;
    }
  }).join(' ');

  const getLabelStyle = (align) => {
    const mobileOffset = isMobile ? '8px' : '18px';
    switch(align) {
      case 'top': return { bottom: '100%', left: '50%', transform: `translate(-50%, -${mobileOffset})` };
      case 'bottom': return { top: '100%', left: '50%', transform: `translate(-50%, ${mobileOffset})` };
      case 'left': return { right: '100%', top: '50%', transform: `translate(-${mobileOffset}, -50%)` };
      case 'right': return { left: '100%', top: '50%', transform: `translate(${mobileOffset}, -50%)` };
      default: return { bottom: '100%', left: '50%', transform: `translate(-50%, -${mobileOffset})` };
    }
  };

  const nodeSize = isMobile ? '50px' : '80px';
  const labelPad = isMobile ? '4px 10px' : '6px 14px';

  return (
    <div style={{ width: '100%', overflow: 'hidden', padding: isMobile ? '1rem 0' : '2rem 0 3rem' }}>
      <style>{`
        @keyframes diagFlow {
          from { stroke-dashoffset: 50; }
          to { stroke-dashoffset: 0; }
        }
      `}</style>
      <div style={{ position: 'relative', width: '100%', maxWidth: '1200px', height: isMobile ? '650px' : '400px', margin: '0 auto' }}>
        
        {/* SVG Background Layer */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2={isMobile ? "0" : "1"} y2={isMobile ? "1" : "0"}>
              {nodes.map((node, i) => (
                <stop key={i} offset={`${(i / (nodes.length - 1)) * 100}%`} stopColor={node.color} />
              ))}
            </linearGradient>
            
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={isMobile ? "1" : "1.5"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Orbits */}
          <ellipse cx="50" cy="50" rx="45" ry="35" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <ellipse cx="50" cy="50" rx="35" ry="25" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <ellipse cx="50" cy="50" rx="25" ry="15" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          
          {/* Main Connecting Path */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={isMobile ? "2" : "3"}
            strokeDasharray={isMobile ? "6 6" : "8 8"}
            vectorEffect="non-scaling-stroke"
            filter="url(#glow)"
            style={{ animation: 'diagFlow 2s linear infinite reverse' }}
          />
        </svg>

        {/* DOM Nodes Layer */}
        {nodes.map((node, i) => (
          <div
            key={`wrapper-${node.id}`}
            style={{
              position: 'absolute',
              left: `${node.x}%`,
              top: `${node.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 1,
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
              viewport={{ once: true, margin: '-50px' }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {/* Label Pill */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.15 + 0.4 }}
                viewport={{ once: true }}
                style={{
                  position: 'absolute',
                  ...getLabelStyle(node.align),
                  background: 'rgba(3,1,6,0.9)',
                  border: `1px solid ${node.color}50`,
                  padding: labelPad,
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: isMobile ? '6px' : '8px',
                  whiteSpace: 'nowrap',
                  boxShadow: `0 4px 20px ${node.color}30, inset 0 0 10px ${node.color}15`,
                  backdropFilter: 'blur(10px)',
                  zIndex: 2,
                }}
              >
                {/* HUD Connector Dot */}
                <div style={{
                  position: 'absolute',
                  ...getHudDotStyle(node.align),
                  width: '4px', height: '4px', borderRadius: '50%',
                  background: node.color, boxShadow: `0 0 8px ${node.color}`
                }} />
                
                <node.icon size={isMobile ? 12 : 14} color={node.color} />
                <span style={{ color: '#fff', fontSize: isMobile ? '0.75rem' : '0.85rem', fontWeight: '500', letterSpacing: '0.5px' }}>{node.label}</span>
              </motion.div>

              {/* Glowing 3D Node Representation */}
              <div style={{ 
                position: 'relative', 
                width: nodeSize, height: nodeSize,
                perspective: '800px',
              }}>
                
                {/* Outer Glow */}
                <div style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                  width: '60%', height: '60%', borderRadius: '50%', filter: 'blur(16px)',
                }}>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 0.4, scale: 0.9 }}
                    transition={{ duration: 0.8, delay: i * 0.15 + 0.2 }}
                    viewport={{ once: true }}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <motion.div
                      animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.1, 0.9] }}
                      transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ width: '100%', height: '100%', borderRadius: '50%', background: node.color }}
                    />
                  </motion.div>
                </div>
                
                {/* Glassmorphic Inner Core Disc */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: i * 0.15 + 0.3 }}
                  viewport={{ once: true }}
                  style={{
                    position: 'absolute', inset: '20%', borderRadius: '50%',
                    background: `radial-gradient(circle, ${node.color}50 0%, transparent 70%)`,
                    backdropFilter: 'blur(4px)', border: `1px solid ${node.color}40`,
                    boxShadow: `inset 0 0 10px ${node.color}50`
                  }} 
                />

                {/* Pulsing Bright Core (Absolute wrapper protects from scale offset distortion) */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '15%', height: '15%' }}>
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.15 + 0.5, type: 'spring', bounce: 0.5 }}
                    viewport={{ once: true }}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <motion.div
                      animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        width: '100%', height: '100%', borderRadius: '50%',
                        background: '#fff', boxShadow: `0 0 15px 4px ${node.color}`
                      }}
                    />
                  </motion.div>
                </div>

                {/* Wireframe Geodesic Rings */}
                <motion.div
                  animate={{ rotateY: 360, rotateX: 360 }}
                  transition={{ duration: 20 + i * 2, repeat: Infinity, ease: 'linear' }}
                  style={{
                    position: 'absolute', inset: 0,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {(meshGeometries[node.mesh] || meshGeometries.orbital).map((ring, rIdx) => (
                    <motion.div
                      key={rIdx}
                      initial={{ scale: 0, opacity: 0, rotateX: ring.rx, rotateY: ring.ry, rotateZ: ring.rz, z: ring.z || 0 }}
                      whileInView={{ scale: ring.s, opacity: ring.o, rotateX: ring.rx, rotateY: ring.ry, rotateZ: ring.rz, z: ring.z || 0 }}
                      transition={{ duration: 0.8, delay: i * 0.15 + rIdx * 0.1 + 0.2, type: 'spring', bounce: 0.4 }}
                      viewport={{ once: true }}
                      style={{
                        position: 'absolute', inset: '10%',
                        borderRadius: ring.rad || '50%', 
                        border: getBorderStyle(ring, node.color),
                        boxShadow: rIdx === 0 ? `0 0 10px ${node.color}50, inset 0 0 10px ${node.color}50` : 'none'
                      }}
                    />
                  ))}
                </motion.div>
              </div>
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════
//  🔮 MAIN LANDING PAGE
// ═══════════════════════════════════════════════════════════


export default ArchitectureDiagram;
