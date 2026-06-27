"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

export const GlobalNeuralLink = () => {
  const containerRef = useRef(null);
  
  // Track scroll position of the entire window
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();

  // Create a dashed array offset that animates based on scroll
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  
  // Parallax subtle shifts
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  if (prefersReducedMotion) return null;

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0, // Behind main content but above background
        overflow: 'hidden',
        opacity: 0.8
      }}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id="global-neural-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
            <stop offset="20%" stopColor="#ec4899" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#06b6d4" stopOpacity="1" />
            <stop offset="80%" stopColor="#10b981" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Base Track (dimmed) */}
        <path
          d="M 5 0 C 15 20, 15 40, 5 50 C -5 60, 20 80, 5 100"
          fill="none"
          stroke="rgba(255,255,255,0.02)"
          strokeWidth="0.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 95 0 C 85 25, 85 45, 95 60 C 105 75, 80 90, 95 100"
          fill="none"
          stroke="rgba(255,255,255,0.02)"
          strokeWidth="0.5"
          vectorEffect="non-scaling-stroke"
        />

        {/* Main Neural Pathways */}
        <motion.g style={{ y: y1, filter: 'drop-shadow(0 0 4px rgba(168,85,247,0.5))' }}>
          {/* Left Branch */}
          <motion.path
            d="M 5 -10 C 25 20, 15 40, 5 50 C -5 60, 25 80, 5 110"
            fill="none"
            stroke="url(#global-neural-grad)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            style={{
              pathLength: pathLength,
              strokeDasharray: '2 4',
            }}
          />
        </motion.g>

        <motion.g style={{ y: y2, filter: 'drop-shadow(0 0 4px rgba(6,182,212,0.5))' }}>
          {/* Right Branch */}
          <motion.path
            d="M 95 -10 C 75 25, 85 45, 95 60 C 105 75, 75 90, 95 110"
            fill="none"
            stroke="url(#global-neural-grad)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            style={{
              pathLength: pathLength,
              strokeDasharray: '2 4',
            }}
          />
        </motion.g>

        {/* Horizontal Connector Synapses (Responsive to scroll) */}
        <motion.path
          d="M 12 30 Q 50 20 88 40"
          fill="none"
          stroke="url(#global-neural-grad)"
          strokeWidth="0.4"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength, opacity: 0.6, filter: 'drop-shadow(0 0 3px rgba(16,185,129,0.5))' }}
        />
        <motion.path
          d="M 8 70 Q 50 80 92 65"
          fill="none"
          stroke="url(#global-neural-grad)"
          strokeWidth="0.4"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength, opacity: 0.6, filter: 'drop-shadow(0 0 3px rgba(16,185,129,0.5))' }}
        />
      </svg>
    </div>
  );
};
