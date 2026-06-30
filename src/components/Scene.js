/* eslint-disable react-hooks/purity */
'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial, Environment, Lightformer, Grid, Trail } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

function DataParticles({ count = 3000 }) {
  const points = useRef();
  const { mouse, viewport } = useThree();

  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    const arms = 4;
    for (let i = 0; i < count; i++) {
      // Create a majestic spiral galaxy
      const radius = Math.random() * 25;
      const spinAngle = radius * 0.35; // Curve of the spiral arm
      const branchAngle = (i % arms) * ((Math.PI * 2) / arms);
      
      // Gaussian-like scatter: tight in the core, diffuse at edges
      const scatterBase = Math.max(0.1, 1 - (radius / 25)); // tighter core
      const randomX = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 2.5 * scatterBase;
      const randomY = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 2.5 * scatterBase;
      const randomZ = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 1.5 * scatterBase;

       
      p[i * 3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
       
      p[i * 3 + 1] = Math.sin(branchAngle + spinAngle) * radius + randomY;
       
      p[i * 3 + 2] = (Math.random() - 0.5) * 1.5 + randomZ;
    }
    return p;
  }, [count]);

  useFrame((state, delta) => {
    if (points.current) {
      // Majestic rotation of the galaxy
      points.current.rotation.z -= delta * 0.08;
      
      // Cinematic tilt to view the galaxy disc at an angle, dynamically breathing
      points.current.rotation.x = 1.1 + Math.sin(state.clock.elapsedTime * 0.15) * 0.15;
      
      // Advanced parallax based on mouse
      const targetX = mouse.x * viewport.width * 0.05;
      const targetY = mouse.y * viewport.height * 0.05;
      points.current.position.x += (targetX - points.current.position.x) * 0.03;
      points.current.position.y += (targetY - points.current.position.y) * 0.03;
    }
  });

  return (
    <Points ref={points} positions={positions} stride={3} frustumCulled={false} position={[0, -2, -5]}>
      <PointMaterial transparent color="#c084fc" size={0.06} sizeAttenuation={true} depthWrite={false} opacity={0.7} />
    </Points>
  );
}

function ConcentricRings() {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Smooth, professional rotation
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.3;
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -5]}>
      {/* Outer Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6, 0.015, 16, 100]} />
        <meshBasicMaterial color="#db2777" transparent opacity={0.3} />
      </mesh>

      {/* Middle Ring - Wireframe */}
      <mesh rotation={[Math.PI / 2.2, 0.1, 0]}>
        <torusGeometry args={[4.5, 0.4, 8, 50]} />
        <meshStandardMaterial color="#ec4899" wireframe transparent opacity={0.15} />
      </mesh>

      {/* Inner Data Ring */}
      <mesh rotation={[Math.PI / 1.8, -0.1, 0]}>
        <torusGeometry args={[3, 0.03, 16, 100]} />
        <meshBasicMaterial color="#f472b6" transparent opacity={0.6} />
      </mesh>

      {/* Core Glowing Sphere */}
      <mesh>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshPhysicalMaterial
          color="#ec4899"
          emissive="#be185d"
          emissiveIntensity={2}
          transmission={0.9}
          opacity={1}
          metalness={0.5}
          roughness={0.1}
          ior={1.5}
          thickness={1}
        />
      </mesh>
    </group>
  );
}

function TechGrid() {
  return (
    <group position={[0, -4, 0]}>
      <Grid
        args={[40, 40]}
        cellSize={1}
        cellThickness={1}
        cellColor="#86198f"
        sectionSize={4}
        sectionThickness={1.5}
        sectionColor="#ec4899"
        fadeDistance={25}
        fadeStrength={1}
      />
    </group>
  );
}

import React, { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.warn("WebGL Context lost or Scene crashed. Disabling 3D background.", error);
  }

  render() {
    if (this.state.hasError) {
      return <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: -1, background: '#09010e' }} />;
    }
    return this.props.children;
  }
}

function Post() {
  const gl = useThree((state) => state.gl);
  // Guard against HMR WebGL context loss crashing postprocessing
  // getContextAttributes() returns null when the WebGL context is lost
  if (!gl || !gl.getContext() || !gl.getContext().getContextAttributes()) return null;
  
  return (
    <EffectComposer disableNormalPass multisampling={4}>
      <Bloom luminanceThreshold={0.2} mipmapBlur luminanceSmoothing={0.9} intensity={2} />
      <Noise opacity={0.03} blendFunction={BlendFunction.OVERLAY} />
      <ChromaticAberration offset={[0.001, 0.001]} blendFunction={BlendFunction.NORMAL} />
    </EffectComposer>
  );
}

export default function Scene() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: -1, pointerEvents: 'none' }}>
      <ErrorBoundary>
        <Canvas camera={{ position: [0, 2, 8], fov: 50 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
          <color attach="background" args={['#09010e']} />

          <ambientLight intensity={0.5} />
          <pointLight position={[0, 0, 0]} intensity={5} color="#ec4899" distance={10} />
          <spotLight position={[10, 10, 10]} angle={0.3} penumbra={1} intensity={2} color="#f472b6" />

          <DataParticles count={2000} />

          {/* The Professional Grid and Rotating Circles */}
          <TechGrid />
          <ConcentricRings />

          <Environment resolution={256}>
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} color="#ff69b4" />
            </group>
          </Environment>

          <Post />

        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
