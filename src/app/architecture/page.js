"use client";
/* eslint-disable react-hooks/exhaustive-deps, react-hooks/purity, react-hooks/immutability, react-hooks/set-state-in-effect */
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Html, Stars, Sparkles, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import Link from 'next/link';

// ── WEBGL SUPPORT DETECTION ──
const checkWebGLSupport = () => {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch { return false; }
};

// ═══════════════════════════════════════════
//  3D SCENE — Working Flow Diagram
// ═══════════════════════════════════════════

const BackgroundDust = () => {
  const ref = useRef();
  const count = 1500;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return pos;
  }, [count]);

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#64748b" transparent opacity={0.3} sizeAttenuation depthWrite={false} />
    </points>
  );
};

// Massive background orbital rings
const OrbitalRings = () => {
  const rings = [
    { rx: 18, ry: 8, color: '#38bdf8', rot: [0.2, 0, -0.1] },
    { rx: 22, ry: 10, color: '#a855f7', rot: [-0.1, 0, 0.05] },
  ];

  return (
    <group>
      {rings.map((ring, i) => {
        const curve = new THREE.EllipseCurve(0, 0, ring.rx, ring.ry, 0, 2 * Math.PI, false, 0);
        const points = curve.getPoints(100).map(p => new THREE.Vector3(p.x, p.y, 0));
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        return (
          <line key={i} geometry={geometry} rotation={ring.rot}>
            <lineBasicMaterial color={ring.color} transparent opacity={0.15} />
          </line>
        );
      })}
    </group>
  );
};

// Dotted animated line connecting nodes
const ConnectionLine = ({ start, end, color }) => {
  const curve = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
    // Add a slight dip/arch
    mid.y -= 1.5;
    return new THREE.QuadraticBezierCurve3(s, mid, e);
  }, [start, end]);

  const points = useMemo(() => curve.getPoints(50), [curve]);
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  
  const materialRef = useRef();
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.dashOffset -= 0.02;
    }
  });

  return (
    <line geometry={geometry}>
      <lineDashedMaterial 
        ref={materialRef}
        color={color} 
        transparent 
        opacity={0.5} 
        dashSize={0.3} 
        gapSize={0.3} 
      />
    </line>
  );
};

// Flowing particles along the line
const ConnectionParticles = ({ start, end, color }) => {
  const ref = useRef();
  const count = 15;
  const curve = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
    mid.y -= 1.5;
    return new THREE.QuadraticBezierCurve3(s, mid, e);
  }, [start, end]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * 0.2;
    const children = ref.current.children;
    for (let i = 0; i < count; i++) {
      const frac = (t + i / count) % 1;
      const pos = curve.getPoint(frac);
      children[i].position.copy(pos);
    }
  });

  return (
    <group ref={ref}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
};

// Interactive Individual Node
const NodeItem = ({ n, wireframeRef }) => {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  
  // Smooth scale animation
  const scale = hovered ? 1.15 : 1;
  const currentScale = clicked ? 0.9 : scale;

  return (
    <group 
      position={n.pos}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={(e) => { setHovered(false); document.body.style.cursor = 'auto'; }}
      onClick={(e) => { e.stopPropagation(); setClicked(true); setTimeout(() => setClicked(false), 150); }}
      scale={currentScale}
    >
      <Float speed={2} floatIntensity={0.5} rotationIntensity={0}>
        
        {/* Outer Wireframe - Brighter on hover */}
        <mesh ref={wireframeRef}>
          <n.Geometry />
          <meshBasicMaterial color={n.color} wireframe={true} transparent opacity={hovered ? 1 : 0.6} />
        </mesh>

        {/* Inner Liquid Crystal Glass Core */}
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshPhysicalMaterial 
            color={hovered ? '#ffffff' : n.color} 
            emissive={n.color}
            emissiveIntensity={hovered ? 2 : 0.8}
            transmission={0.9}
            ior={1.5}
            thickness={2}
            roughness={0.1}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={1}
          />
        </mesh>
        
        {/* Interactive Label */}
        <Html position={n.labelPos || [0, 2.5, 0]} center zIndexRange={[100, 0]}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: hovered ? 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))' : 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
            border: `1px solid ${hovered ? n.color + 'aa' : 'rgba(255,255,255,0.1)'}`,
            boxShadow: `0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2), 0 0 20px ${n.color}${hovered ? '60' : '20'}`,
            backdropFilter: 'blur(24px)',
            padding: hovered ? '10px 20px' : '8px 16px',
            borderRadius: '100px',
            color: '#fff',
            fontFamily: "'Inter', sans-serif",
            fontSize: hovered ? '0.85rem' : '0.8rem',
            fontWeight: 700,
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}>
            <span>{n.icon}</span>
            {n.label}
          </div>
        </Html>
        
      </Float>
    </group>
  );
};

// Architecture Nodes (Floating UI blocks in 3D)
const DiagramNodes = ({ isMobile }) => {
  // Mobile layout: Vertical curve. Desktop: Sweeping 3D "S" Curve (Pipeline Flow)
  const nodes = [
    { id: 1, pos: isMobile ? [-2, 15, -2] : [-15, 4, -3], labelPos: isMobile ? [4, 0, 0] : [0, 2.8, 0], color: '#38bdf8', label: 'Client Layer', icon: '💻', Geometry: ({ args }) => <boxGeometry args={[2.5, 2.5, 2.5, 2, 2, 2]} /> },
    { id: 2, pos: isMobile ? [2, 9, -1] : [-9, 3, -1], labelPos: isMobile ? [-4, 0, 0] : [0, -2.8, 0], color: '#8b5cf6', label: 'API Gateway', icon: '🛡️', Geometry: ({ args }) => <octahedronGeometry args={[2.2, 2]} /> },
    { id: 3, pos: isMobile ? [-2, 3, 0] : [-3, 1, 1], labelPos: isMobile ? [4, 0, 0] : [0, 2.8, 0], color: '#d946ef', label: 'AI Core', icon: '🧠', Geometry: ({ args }) => <icosahedronGeometry args={[2.0, 1]} /> },
    { id: 4, pos: isMobile ? [2, -3, 0] : [3, -1, 1], labelPos: isMobile ? [-4, 0, 0] : [0, -2.8, 0], color: '#10b981', label: 'Database', icon: '🗄️', Geometry: ({ args }) => <cylinderGeometry args={[1.8, 1.8, 2.5, 24, 4]} /> },
    { id: 5, pos: isMobile ? [-2, -9, -1] : [9, -3, -1], labelPos: isMobile ? [4, 0, 0] : [0, 2.8, 0], color: '#f59e0b', label: 'Rendering', icon: '⚙️', Geometry: ({ args }) => <torusGeometry args={[1.6, 0.5, 32, 64]} /> },
    { id: 6, pos: isMobile ? [2, -15, -2] : [15, -4, -3], labelPos: isMobile ? [-4, 0, 0] : [0, -2.8, 0], color: '#ef4444', label: 'Edge CDN', icon: '🌐', Geometry: ({ args }) => <dodecahedronGeometry args={[2.2, 1]} /> },
  ];

  // We need 6 refs for wireframes
  const wireframeRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    wireframeRefs.forEach((ref, i) => {
      if (ref.current) {
        ref.current.rotation.x = t * (0.2 + i * 0.1);
        ref.current.rotation.y = t * (0.3 + i * 0.05);
      }
    });
  });

  return (
    <group>
      <OrbitalRings />
      
      {/* Dynamic Connections between all 6 nodes */}
      {nodes.map((node, i) => {
        if (i === nodes.length - 1) return null;
        return (
          <React.Fragment key={`conn-${i}`}>
            <ConnectionLine start={node.pos} end={nodes[i+1].pos} color={nodes[i+1].color} />
            <ConnectionParticles start={node.pos} end={nodes[i+1].pos} color={node.color} />
          </React.Fragment>
        );
      })}

      {/* Interactive Nodes */}
      {nodes.map((n, i) => (
        <NodeItem key={i} n={n} wireframeRef={wireframeRefs[i]} />
      ))}
    </group>
  );
};

const CameraRig = ({ isMobile }) => {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const scrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      scrollY.current = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isMobile]);

  useFrame(() => {
    // Elegant parallax: Mouse tracking + Scroll depth
    const targetX = isMobile ? 0 : mouse.current.x * 1.5;
    // Scroll moves the camera up slightly to shift perspective
    const targetY = isMobile ? (scrollY.current * 0.005) : mouse.current.y * 1.0 + (scrollY.current * 0.004);
    
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return null;
};

const FlowDiagramCanvas = ({ isMobile }) => {
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    setWebgl(checkWebGLSupport());
  }, []);

  if (!webgl) return <div className="fallback-bg" />;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', background: '#020106' }}>
      <Canvas
        camera={{ position: [0, 0, isMobile ? 65 : 55], fov: 45 }}
        dpr={isMobile ? 1 : [1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
        
        {/* Adaptive Space Background Elements - Less intensive on mobile */}
        <Stars radius={100} depth={50} count={isMobile ? 2000 : 6000} factor={4} saturation={0.5} fade speed={1.5} />
        <Sparkles count={isMobile ? 100 : 300} scale={50} size={2} speed={0.5} opacity={0.4} color="#ffffff" />

        <DiagramNodes isMobile={isMobile} />
        <BackgroundDust />
        
        {/* Product Demo Interactivity */}
        <OrbitControls 
          enableZoom={true} 
          minDistance={15} 
          maxDistance={100} 
          enablePan={false} 
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 3}
          maxAzimuthAngle={Math.PI / 4}
          minAzimuthAngle={-Math.PI / 4}
          enableDamping={true}
          dampingFactor={0.05}
        />
        {!isMobile && <CameraRig isMobile={isMobile} />}

        {/* Cinematic Postprocessing */}
        <EffectComposer disableNormalPass multisampling={8}>
          <Bloom luminanceThreshold={0.1} luminanceSmoothing={0.9} mipmapBlur intensity={2.0} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

// ═══════════════════════════════════════════
//  PAGE CONTENT — Professional Enterprise UI
// ═══════════════════════════════════════════

const architecturePhases = [
  {
    id: '01',
    title: 'Client Layer & Next.js Core',
    desc: 'The frontend operates on React 19 and Next.js App Router, featuring liquid glassmorphic UI elements and GPU-accelerated micro-interactions via Framer Motion and Three.js.',
    color: '#38bdf8',
    icon: 'Terminal',
    details: ['Next.js 16 App Router', 'Framer Motion', 'WebGL Data Flows'],
  },
  {
    id: '02',
    title: 'API Gateway & Security',
    desc: 'Incoming requests pass through edge-optimized Serverless endpoints protected by Upstash Redis for intelligent rate limiting, with Supabase handling strict JWT cryptographic validation.',
    color: '#8b5cf6',
    icon: 'Shield',
    details: ['Edge Rate Limiting', 'JWT Cryptography', 'Serverless API'],
  },
  {
    id: '03',
    title: 'Multi-Agent AI Orchestration',
    desc: 'A dynamic inference pipeline distributes cognitive workloads across NVIDIA NIM arrays and high-availability fallbacks to synthesize academic content with zero latency.',
    color: '#d946ef',
    icon: 'Cpu',
    details: ['NVIDIA NIM Arrays', 'LLM Redundancy', 'Agentic Delegation'],
  },
  {
    id: '04',
    title: 'State & Persistence',
    desc: 'All structured schemas and session states are synchronized to a Supabase PostgreSQL instance secured with Row-Level Security to ensure strict tenant isolation.',
    color: '#10b981',
    icon: 'Database',
    details: ['PostgreSQL', 'Row-Level Security', 'Real-time Sync'],
  },
  {
    id: '05',
    title: 'Document Rendering Engine',
    desc: 'Finalized JSON payloads are processed by a headless A4 rendering engine (Puppeteer), crafting pixel-perfect PDF/DOCX files mapped to rigorous university standards.',
    color: '#f59e0b',
    icon: 'FileText',
    details: ['Puppeteer Engine', 'SIT/VTU Standards', 'SMTP Dispatch'],
  },
  {
    id: '06',
    title: 'Global Edge Delivery',
    desc: 'Compiled artifacts and static assets are distributed globally via an Edge CDN, with real-time telemetry monitoring routing latency and compute metrics.',
    color: '#ef4444',
    icon: 'Globe',
    details: ['Edge Network', 'Telemetry', 'Zero-Downtime'],
  },
];

const Icons = {
  Terminal: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>,
  Shield: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>,
  Cpu: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>,
  Database: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>,
  FileText: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>,
  Globe: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>,
  ShieldCheck: ({ color }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>,
  Lock: ({ color }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>,
  Server: ({ color }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
};

export default function ArchitecturePage() {
  const [isMobile, setIsMobile] = useState(false);
  
  // Dynamic Scroll Values for Parallax
  const { scrollY } = useScroll();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="arch-container">
      {/* The 3D Scene as a fixed global background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <FlowDiagramCanvas isMobile={isMobile} />
        {/* Dark Vignette Overlay for Perfect Text Contrast */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
          background: 'radial-gradient(circle at 50% 40%, transparent 20%, rgba(2, 1, 6, 0.8) 70%, rgba(2, 1, 6, 1) 100%)'
        }} />
      </div>

      {/* ── Header ── */}
      <header className="arch-header">
        <Link href="/" className="arch-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">AssignAI</span>
        </Link>
        <Link href="/" className="arch-return">
          <span>←</span> Back to Home
        </Link>
      </header>

      {/* ── Main Content Overlay ── */}
      <main className="arch-main">
        
        {/* Full-screen initial 3D View Spacer */}
        <div style={{ height: '85vh', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '3rem' }}>
          {/* Empty spacer to keep the hero text hidden until scrolled, without the disturbing animated text */}
        </div>

        {/* Hero Section (Revealed after scroll) */}
        <motion.section 
          className="arch-hero"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="hero-badge"
          >
            <span className="badge-dot" /> SYSTEM ARCHITECTURE
          </motion.div>
          
          <h1 className="arch-hero-title font-bold mb-6 tracking-tight leading-tight">
            How AssignAI
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500" style={{ textShadow: '0 0 30px rgba(99, 102, 241, 0.3)' }}>
              Builds Your Reports.
            </span>
          </h1>
          <p className="arch-hero-desc text-gray-300 max-w-2xl mx-auto leading-relaxed font-light">
            A three-stage neural pipeline that transforms raw academic requirements into university-standard formatted documents.
          </p>
        </motion.section>

        {/* Pipeline Steps Bento Grid */}
        <section className="arch-grid">
          {architecturePhases.map((phase, i) => {
            const Icon = Icons[phase.icon];
            return (
              <motion.div
                key={phase.id}
                className={`bento-wrapper card-${i}`}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 0.8, delay: (i % 3) * 0.15, ease: "easeOut" }}
                style={{ display: 'flex', height: '100%' }}
              >
                <motion.div
                  className={`arch-card ${i === 2 ? 'hero-card' : ''}`}
                  whileHover={{ 
                    scale: 1.02, 
                    boxShadow: `0 20px 40px -10px ${phase.color}40`,
                    borderColor: `${phase.color}80`,
                    y: -5
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="card-header">
                  <div className="card-icon" style={{ color: phase.color, boxShadow: `0 0 15px ${phase.color}30`, borderColor: `${phase.color}50` }}>
                    <Icon />
                  </div>
                  <div className="card-phase" style={{ color: phase.color }}>STEP {phase.id}</div>
                </div>
                
                <h3 className="card-title">{phase.title}</h3>
                <p className="card-desc">{phase.desc}</p>
                
                <div className="card-tags">
                  {phase.details.map((detail, j) => (
                    <span key={j} className="card-tag">
                      <span className="tag-dot" style={{ backgroundColor: phase.color }} />
                      {detail}
                    </span>
                  ))}
                </div>
                
                <div className="card-highlight" style={{ background: `linear-gradient(90deg, ${phase.color}, transparent)` }} />
                </motion.div>
              </motion.div>
            );
          })}
        </section>

        {/* Enterprise Trust Signals */}
        <section className="trust-signals" style={{ marginTop: '5rem', padding: '2rem 0', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'center', gap: '4rem', flexWrap: 'wrap', opacity: 0.7 }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#cbd5e1', fontFamily: 'Inter', fontSize: '0.9rem', fontWeight: 500 }}>
             <Icons.ShieldCheck size={24} color="#10b981" /> Enterprise SOC2 Compliant
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#cbd5e1', fontFamily: 'Inter', fontSize: '0.9rem', fontWeight: 500 }}>
             <Icons.Lock size={24} color="#38bdf8" /> AES-256 Encryption
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#cbd5e1', fontFamily: 'Inter', fontSize: '0.9rem', fontWeight: 500 }}>
             <Icons.Server size={24} color="#8b5cf6" /> 99.99% Global Uptime
           </div>
        </section>

      </main>

      {/* ── Footer ── */}
      <footer className="arch-footer">
        <div className="footer-content">
          <p>AssignAI Architecture Platform</p>
          <span>Designed & Engineered by Mohamed Fazil Pasha</span>
        </div>
      </footer>

      {/* ── Responsive CSS ── */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');

        .arch-container {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background-color: #020106;
          background-image: radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px);
          background-size: 32px 32px;
          color: #ffffff;
          overflow-x: hidden;
          font-family: 'Inter', sans-serif;
        }

        .fallback-bg {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at top right, #1e1b4b, #020106);
        }

        /* Header */
        .arch-header {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          padding: 1.5rem 3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 50;
        }

        .arch-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }

        .logo-icon {
          font-size: 1.2rem;
        }

        .logo-text {
          font-family: 'Playfair Display', serif;
          font-weight: 800;
          font-size: 1.2rem;
          background: linear-gradient(135deg, #a855f7 0%, #38bdf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .arch-return {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #94a3b8;
          text-decoration: none;
          font-size: 0.85rem;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .arch-return:hover {
          color: #fff;
        }

        /* Main Content */
        .arch-main {
          position: relative;
          z-index: 10;
          padding: 0 5vw 8rem;
          max-width: 1400px;
          margin: 0 auto;
          pointer-events: none; /* Let clicks pass through to 3D */
        }
        
        .arch-main > * {
          pointer-events: auto; /* Re-enable clicks for content */
        }

        /* Hero */
        .arch-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          min-height: 80vh;
          margin-bottom: 5rem;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 1.25rem;
          border-radius: 100px;
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid rgba(168, 85, 247, 0.3);
          color: #d8b4fe;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          margin-bottom: 2rem;
        }

        .badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 10px #38bdf8;
        }

        .arch-hero-title {
          font-size: 4.5rem;
        }

        .arch-hero-desc {
          font-size: 1.25rem;
        }

        /* Uniform Grid */
        .arch-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-top: 5vh;
          align-items: stretch;
        }

        .card-0, .card-1, .card-2, .card-3, .card-4, .card-5 { grid-column: span 1; grid-row: span 1; } 

        /* Professional Glass Card */
        .arch-card {
          position: relative;
          background: rgba(15, 15, 22, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 16px;
          padding: 2.5rem 2rem;
          backdrop-filter: blur(32px);
          -webkit-backdrop-filter: blur(32px);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.02);
        }

        .card-highlight {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          opacity: 0.9;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .card-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(0, 0, 0, 0.6);
          border: 1px solid;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
        }

        .card-phase {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
        }

        .card-title {
          font-size: 1.35rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          margin: 0 0 1rem 0;
          color: #ffffff;
          text-shadow: 0 0 20px rgba(255,255,255,0.1);
        }

        .card-desc {
          color: #cbd5e1;
          line-height: 1.6;
          font-size: 0.95rem;
          margin-bottom: 2rem;
          font-weight: 300;
          flex-grow: 1;
        }

        .card-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .card-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.8rem;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 100px;
          font-family: 'Inter', sans-serif;
          font-size: 0.75rem;
          font-weight: 500;
          color: #e2e8f0;
          transition: background 0.3s ease, border-color 0.3s ease;
        }

        .arch-card:hover .card-tag {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .tag-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
        }

        /* Footer */
        .arch-footer {
          position: relative;
          z-index: 10;
          padding: 4rem 2rem;
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          background: linear-gradient(to top, rgba(2,1,6,1), transparent);
        }

        .footer-content p {
          margin: 0;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          color: #64748b;
        }

        .footer-content span {
          display: block;
          margin-top: 0.5rem;
          font-size: 0.875rem;
          color: #475569;
        }

        /* Mobile Responsiveness */
        @media (max-width: 1024px) {
          .arch-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .arch-hero-title { font-size: 3.5rem; }
        }

        @media (max-width: 768px) {
          .arch-grid {
            grid-template-columns: 1fr;
          }
          .arch-header {
            padding: 1rem;
          }
          .arch-hero-title {
            font-size: 2.5rem;
          }
          .arch-hero-desc {
            font-size: 1rem;
            padding: 0 1rem;
          }
          .arch-card {
            padding: 1.5rem;
          }
          .trust-signals {
            gap: 1.5rem !important;
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
}
