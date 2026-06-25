"use client";

import React from 'react';
import { Download, FileText, Settings, Share2, Mail } from 'lucide-react';

export default function ExportToolbar({ onExportPdf, onExportDocx, onOpenSettings, onEmail, emailSending }) {
  return (
    <div style={{
      display: 'flex', gap: '1rem', padding: '1rem',
      background: 'rgba(0,0,0,0.4)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)',
      alignItems: 'center', flexWrap: 'wrap'
    }}>
      <div style={{ display: 'flex', gap: '0.5rem', flex: 1 }}>
        <button 
          onClick={onExportPdf}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(236,72,153,0.1)', color: '#fbcfe8', border: '1px solid rgba(236,72,153,0.3)',
            padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s'
          }}
        >
          <FileText size={18} /> Quick PDF
        </button>

        <button 
          onClick={onExportDocx}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none',
            padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s'
          }}
        >
          <Download size={18} /> Export True DOCX
        </button>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button 
          onClick={onOpenSettings}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'transparent', color: '#a0aec0', border: '1px solid rgba(255,255,255,0.1)',
            padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s'
          }}
        >
          <Settings size={18} /> Export Settings
        </button>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button 
          onClick={onEmail}
          disabled={emailSending}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)',
            padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: emailSending ? 'not-allowed' : 'pointer', transition: 'all 0.2s'
          }}
        >
          <Mail size={18} /> {emailSending ? 'Sending...' : 'Email Document'}
        </button>
      </div>
    </div>
  );
}
