"use client";

import React from 'react';
import { FileText, Link as LinkIcon, CheckCircle, ShieldAlert } from 'lucide-react';

export default function CitationPanel({ citations }) {
  if (!citations || citations.length === 0) {
    return (
      <div style={{ padding: '1.5rem', color: '#a0aec0', textAlign: 'center' }}>
        <ShieldAlert size={24} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
        <p>No external citations were loaded for this generation.</p>
        <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Use &quot;Deep Research&quot; mode to automatically fetch real academic sources.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h3 style={{ fontSize: '1rem', color: '#fbcfe8', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
        <FileText size={18} /> Verified Citations
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>
        The following academic sources were injected into the AI&apos;s context window during generation.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        {citations.map((cite, idx) => (
          <div key={idx} style={{ 
            background: 'rgba(255,255,255,0.03)', 
            borderLeft: '2px solid #10b981',
            padding: '0.8rem',
            borderRadius: '0 8px 8px 0',
            fontSize: '0.85rem',
            color: '#cbd5e1'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <CheckCircle size={14} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ wordBreak: 'break-word', lineHeight: '1.4' }}>{cite}</div>
            </div>
            {cite.includes('http') && (
              <a 
                href={cite.match(/https?:\/\/[^\s]+/)?.[0] || '#'} 
                target="_blank" 
                rel="noreferrer"
                style={{ 
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem', 
                  color: '#60a5fa', textDecoration: 'none', marginTop: '0.5rem', marginLeft: '1.5rem', fontSize: '0.8rem' 
                }}
              >
                <LinkIcon size={12} /> View Source
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
