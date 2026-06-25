"use client";

import React from 'react';
import { Zap, BookOpen, Microscope } from 'lucide-react';

const modes = [
  {
    id: 'fast',
    title: 'Fast Draft',
    icon: <Zap size={24} />,
    color: '#3b82f6',
    desc: 'Rapidly generates an academic outline and draft. Skips deep Wikipedia grounding and citation verification.',
    speed: '⚡⚡⚡',
    quality: '⭐',
    research: 'Minimal',
  },
  {
    id: 'professional',
    title: 'Professional Balanced',
    icon: <BookOpen size={24} />,
    color: '#8b5cf6',
    desc: 'The standard mode. Uses deep reasoning to structure content and grounds claims with standard academic citations.',
    speed: '⚡⚡',
    quality: '⭐⭐',
    research: 'Standard',
  },
  {
    id: 'deep_research',
    title: 'Deep Research Verified',
    icon: <Microscope size={24} />,
    color: '#10b981',
    desc: 'Runs multiple AI agents to verify every claim against external databases. Includes a strict quality audit.',
    speed: '⚡',
    quality: '⭐⭐⭐',
    research: 'Exhaustive',
  }
];

export default function GenerationModeSelector({ selectedMode, onSelectMode }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <h3 style={{ marginBottom: '1rem', color: '#fbcfe8' }}>Select Generation Engine</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {modes.map((mode) => (
          <div 
            key={mode.id}
            onClick={() => onSelectMode(mode.id)}
            style={{
              background: selectedMode === mode.id ? `rgba(${hexToRgb(mode.color)}, 0.15)` : 'rgba(0,0,0,0.3)',
              border: `2px solid ${selectedMode === mode.id ? mode.color : 'rgba(255,255,255,0.05)'}`,
              borderRadius: '12px',
              padding: '1.5rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
              transform: selectedMode === mode.id ? 'translateY(-2px)' : 'none',
              boxShadow: selectedMode === mode.id ? `0 8px 24px rgba(${hexToRgb(mode.color)}, 0.2)` : 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem', color: mode.color }}>
              {mode.icon}
              <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#fff' }}>{mode.title}</h4>
            </div>
            
            <p style={{ color: '#a0aec0', fontSize: '0.9rem', marginBottom: '1.5rem', minHeight: '60px' }}>
              {mode.desc}
            </p>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#cbd5e1', background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <span style={{ color: '#64748b' }}>Speed</span>
                <span>{mode.speed}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <span style={{ color: '#64748b' }}>Quality</span>
                <span>{mode.quality}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <span style={{ color: '#64748b' }}>Research</span>
                <span>{mode.research}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Helper to convert hex to rgb for rgba usage
function hexToRgb(hex) {
  var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? 
    `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255, 255, 255';
}
