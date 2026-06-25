"use client";

import React from 'react';
import { Award, AlertTriangle, Lightbulb, Target } from 'lucide-react';

export default function QualityPanel({ analysis }) {
  if (!analysis) {
    return null;
  }

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981'; // Green
    if (score >= 70) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  return (
    <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
          <Target size={18} color="#ec4899" /> AI Quality Audit
        </h3>
        <div style={{ 
          background: `rgba(${getScoreColor(analysis.score).replace('#', '')}, 0.1)`, 
          color: getScoreColor(analysis.score),
          padding: '0.3rem 0.8rem',
          borderRadius: '100px',
          fontWeight: 'bold',
          fontSize: '1.2rem',
          border: `1px solid ${getScoreColor(analysis.score)}`
        }}>
          {analysis.score}/100
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Document Tone</div>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '4px', color: '#e2e8f0', fontSize: '0.9rem' }}>
          {analysis.tone}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* Strengths */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
            <Award size={16} /> Key Strengths
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.5' }}>
            {analysis.strengths?.map((s, i) => <li key={i} style={{ marginBottom: '0.3rem' }}>{s}</li>)}
          </ul>
        </div>

        {/* Gaps */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
            <AlertTriangle size={16} /> Identified Gaps
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.5' }}>
            {analysis.gaps?.map((g, i) => <li key={i} style={{ marginBottom: '0.3rem' }}>{g}</li>)}
          </ul>
        </div>

        {/* Recommendations */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
            <Lightbulb size={16} /> AI Recommendations
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.5' }}>
            {analysis.recommendations?.map((r, i) => <li key={i} style={{ marginBottom: '0.3rem' }}>{r}</li>)}
          </ul>
        </div>

      </div>
    </div>
  );
}
