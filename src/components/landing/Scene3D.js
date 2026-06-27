/* eslint-disable react-hooks/purity */
"use client";
import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ── Mouse Parallax Controller (ref-only, zero re-renders) ──
const MouseParallax = ({ children }) => {
  const groupRef = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });
  const smoothRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    smoothRef.current.x += (mouseRef.current.x - smoothRef.current.x) * 0.04;
    smoothRef.current.y += (mouseRef.current.y - smoothRef.current.y) * 0.04;
    groupRef.current.rotation.y = smoothRef.current.x * 0.08;
    groupRef.current.rotation.x = smoothRef.current.y * 0.04;
    groupRef.current.position.x = smoothRef.current.x * 0.5;
    groupRef.current.position.y = -smoothRef.current.y * 0.3;
  });

  return <group ref={groupRef}>{children}</group>;
};

// ── Static Galaxy Starfield (no per-frame updates = free performance) ──
const GalaxyStars = ({ count = 800 }) => {
  const [positions, colors, sizes] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const starColors = [
      new THREE.Color('#ffffff'),  // White
      new THREE.Color('#e0e7ff'),  // Cool white
      new THREE.Color('#c4b5fd'),  // Light purple
      new THREE.Color('#fbbf24'),  // Warm gold
      new THREE.Color('#7dd3fc'),  // Light blue
    ];

    for (let i = 0; i < count; i++) {
      // Distribute stars in a wide sphere around the camera
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 15 + Math.random() * 40;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Random star color with weighted white
      const color = starColors[Math.random() < 0.6 ? 0 : Math.floor(Math.random() * starColors.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Vary star sizes — most small, a few bright ones
      sizes[i] = Math.random() < 0.92 ? 0.03 + Math.random() * 0.06 : 0.1 + Math.random() * 0.15;
    }
    return [positions, colors, sizes];
  }, [count]);

  // Very gentle rotation — stars drift slowly
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.008;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.015) * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// ── Twinkling Stars Layer (opacity-pulsing cluster for depth) ──
const TwinklingStars = ({ count = 200 }) => {
  const ref = useRef();

  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 8 + Math.random() * 25;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Warm tinted stars
      const warmth = Math.random();
      colors[i * 3] = 0.8 + warmth * 0.2;
      colors[i * 3 + 1] = 0.7 + warmth * 0.3;
      colors[i * 3 + 2] = 0.9;
    }
    return [positions, colors];
  }, [count]);

  // Gentle opacity pulse for twinkle effect
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 0.8) * 0.25;
    ref.current.rotation.y = -state.clock.elapsedTime * 0.005;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        vertexColors
        transparent
        opacity={0.4}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// ── Shooting Stars (3 persistent trails that loop) ──
const ShootingStars = () => {
  const count = 3;
  const refs = useRef([]);
  const trailData = useMemo(() => {
    return Array.from({ length: count }, () => ({
      startX: -20 + Math.random() * 10,
      startY: 5 + Math.random() * 10,
      startZ: -15 - Math.random() * 10,
      speed: 8 + Math.random() * 6,
      delay: Math.random() * 12,
      angleX: 0.5 + Math.random() * 0.3,
      angleY: -0.3 - Math.random() * 0.4,
    }));
  }, []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const d = trailData[i];
      const cycle = ((time + d.delay) % 14) / 14; // 14s cycle
      if (cycle < 0.08) {
        // Active phase — streak across the sky
        const t = cycle / 0.08;
        mesh.position.x = d.startX + t * 25 * d.angleX;
        mesh.position.y = d.startY + t * 25 * d.angleY;
        mesh.position.z = d.startZ + t * 5;
        mesh.material.opacity = Math.sin(t * Math.PI) * 0.7;
        mesh.scale.x = 1 + t * 4;
      } else {
        mesh.material.opacity = 0;
      }
    });
  });

  return (
    <group>
      {trailData.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          position={[0, 10, -20]}
        >
          <sphereGeometry args={[0.03, 4, 4]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

// ── Neural Data Wave (Performance-optimized) ──
const NeuralWave = ({ count }) => {
  const pointsRef = useRef();

  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color1 = new THREE.Color('#38bdf8'); // Sky blue
    const color2 = new THREE.Color('#818cf8'); // Indigo
    const color3 = new THREE.Color('#c084fc'); // Purple
    const mixed = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 45;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 25;

      const mixRatio = (positions[i * 3] + 22.5) / 45;
      const jitter = Math.random() * 0.15 - 0.075;
      if (mixRatio < 0.5) {
        mixed.lerpColors(color1, color2, mixRatio * 2 + jitter);
      } else {
        mixed.lerpColors(color2, color3, (mixRatio - 0.5) * 2 + jitter);
      }
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }
    return [positions, colors];
  }, [count]);

  const xCache = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) arr[i] = positions[i * 3] * 0.3;
    return arr;
  }, [positions, count]);

  const zCache = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) arr[i] = positions[i * 3 + 2] * 0.2;
    return arr;
  }, [positions, count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime * 0.4;
    const pos = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      // Create a neural flow wave structure using multiple sines
      pos[i * 3 + 1] = Math.sin(xCache[i] + time) * 1.5 + Math.cos(zCache[i] + time) * 1.0;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.05;
  });

  return (
    <points ref={pointsRef} position={[0, -5, -10]} rotation={[0.25, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={count > 2000 ? 0.06 : 0.04}
        vertexColors
        transparent
        opacity={0.55}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// ── Nebula Glow Orbs (subtle colored fog spheres) ──
const NebulaOrbs = () => {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.02;
    groupRef.current.position.y = Math.sin(t * 0.3) * 0.5;
  });

  return (
    <group ref={groupRef}>
      <mesh position={[-10, 3, -20]}>
        <sphereGeometry args={[3, 12, 12]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.04} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[12, -3, -18]}>
        <sphereGeometry args={[4, 12, 12]} />
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.03} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[-5, 6, -25]}>
        <sphereGeometry args={[5, 12, 12]} />
        <meshBasicMaterial color="#ec4899" transparent opacity={0.025} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[6, -1, -30]}>
        <sphereGeometry args={[6, 12, 12]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.02} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

// ── Main Scene Export ──
export default function Scene3D() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const waveCount = isMobile ? 1200 : 3500;
  const starCount = isMobile ? 500 : 1200;
  const twinkleCount = isMobile ? 100 : 300;

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
      zIndex: -1, pointerEvents: 'none',
      background: 'radial-gradient(ellipse at 50% 30%, rgba(15,10,40,1) 0%, rgba(4,4,12,1) 50%, rgba(0,0,0,1) 100%)',
      willChange: 'transform',
    }}>
      <Canvas
        camera={{ position: [0, 1, 8], fov: 65 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: false,
        }}
        performance={{ min: 0.5 }}
      >
        <fog attach="fog" args={['#020208', 8, 45]} />
        <MouseParallax>
          {/* Layer 1: Distant background stars */}
          <GalaxyStars key={`galaxy-${starCount}`} count={starCount} />
          {/* Layer 2: Twinkling close stars */}
          <TwinklingStars key={`twinkle-${twinkleCount}`} count={twinkleCount} />
          {/* Layer 3: Shooting stars */}
          <ShootingStars />
          {/* Layer 4: Nebula glow clouds */}
          <NebulaOrbs />
          {/* Layer 5: Neural wave mesh */}
          <NeuralWave key={`wave-${waveCount}`} count={waveCount} />
        </MouseParallax>
      </Canvas>
    </div>
  );
}
