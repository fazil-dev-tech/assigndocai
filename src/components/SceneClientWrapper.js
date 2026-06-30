'use client';

import dynamic from 'next/dynamic';

if (typeof console !== 'undefined') {
  // Suppress known THREE.js / WebGL development noise
  const SUPPRESSED_PATTERNS = [
    'THREE.Clock: This module has been deprecated',
    'THREE.WebGLProgram: Program Info Log',
    'THREE.WebGLRenderer: Context Lost',
    'THREE.THREE.Clock',
    'The width(',
  ];

  const patchConsole = (methodName) => {
    const original = console[methodName];
    console[methodName] = (...args) => {
      if (args[0] && typeof args[0] === 'string' &&
          SUPPRESSED_PATTERNS.some((pattern) => args[0].includes(pattern))) {
        return;
      }
      original.apply(console, args);
    };
  };

  ['warn', 'error', 'log', 'info'].forEach(patchConsole);
}

const Scene = dynamic(() => import('@/components/Scene'), { 
  ssr: false,
});

export default function SceneClientWrapper() {
  return <Scene />;
}
