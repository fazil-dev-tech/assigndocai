"use client";
import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ── Ultra Max Neural Data Wave (Particle Flow) ──
const NeuralWave = ({ isMobile }) => {
  const pointsRef = useRef();
  
  // 5000 points on desktop, 2000 on mobile to guarantee 60FPS
  const count = isMobile ? 2000 : 5000;
  
  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    // Brand gradients
    const color1 = new THREE.Color('#ec4899'); // Pink
    const color2 = new THREE.Color('#00ffff'); // Cyan
    const mixed = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Widespread galaxy/ocean grid
      positions[i * 3] = (Math.random() - 0.5) * 35; // x
      positions[i * 3 + 1] = 0;                      // y (will be animated)
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20; // z
      
      // Interpolate color based on X position to create a beautiful gradient
      const mixRatio = (positions[i * 3] + 17.5) / 35; 
      mixed.lerpColors(color1, color2, mixRatio + (Math.random() * 0.2 - 0.1));
      
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }
    return [positions, colors];
  }, [count]);

  // High performance animation loop
  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime * 0.4;
    const pos = pointsRef.current.geometry.attributes.position.array;
    
    // Wave math (Sine/Cosine based on X/Z coordinates)
    for (let i = 0; i < count; i++) {
      const x = pos[i * 3];
      const z = pos[i * 3 + 2];
      // Elevate the Y axis based on a flowing sine wave
      pos[i * 3 + 1] = Math.sin(x * 0.3 + time) * 1.5 + Math.cos(z * 0.2 + time) * 1.5;
    }
    
    // Notify WebGL that the positions buffer changed
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Slowly rotate the entire ocean
    pointsRef.current.rotation.y = time * 0.05;
  });

  return (
    <points ref={pointsRef} position={[0, -4, -10]} rotation={[0.2, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.05 : 0.08}
        vertexColors
        transparent
        opacity={0.7}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// ── Floating Light Orbs (Depth Layer) ──
const DepthOrbs = () => {
  const groupRef = useRef();
  
  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 1;
  });

  return (
    <group ref={groupRef}>
      <mesh position={[-8, 2, -15]}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial color="#ec4899" transparent opacity={0.15} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[8, -2, -12]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.1} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
};

// ── Main Scene Export ──
export default function Scene3D() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: -1,
      pointerEvents: 'none',
      background: 'radial-gradient(circle at center, rgba(15,23,42,1) 0%, rgba(2,6,23,1) 100%)'
    }}>
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 60 }} 
        dpr={isMobile ? [1, 1] : [1, 1.5]}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        <fog attach="fog" args={['#020617', 5, 25]} />
        <NeuralWave isMobile={isMobile} />
        <DepthOrbs />
      </Canvas>
    </div>
  );
}
