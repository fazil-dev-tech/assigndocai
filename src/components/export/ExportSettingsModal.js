"use client";

import React from 'react';
import { Settings, FileText, Type, Maximize } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ExportSettingsModal({ isOpen, onClose, form, setForm, onExportPdf, onExportDocx }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          style={{
            background: '#0a0510', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '16px',
            width: '100%', maxWidth: '600px', padding: '2rem', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
              <Settings color="#ec4899" /> Export Settings
            </h2>
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#a0aec0', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
            {/* Fonts */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                <Type size={16} /> Typography
              </label>
              <select 
                className="premium-input"
                value={form.fontFamily || 'Times New Roman'}
                onChange={(e) => setForm({ ...form, fontFamily: e.target.value })}
                style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
              >
                <option value="Times New Roman" style={{ background: '#1a1025' }}>Times New Roman (Standard Academic)</option>
                <option value="Arial" style={{ background: '#1a1025' }}>Arial (Clean Sans-Serif)</option>
                <option value="Courier New" style={{ background: '#1a1025' }}>Courier New (Monospace)</option>
                <option value="Georgia" style={{ background: '#1a1025' }}>Georgia (Elegant Serif)</option>
              </select>
            </div>

            {/* Layout */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                <Maximize size={16} /> Layout Margins
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <select 
                  className="premium-input"
                  value={form.marginType || 'normal'}
                  onChange={(e) => setForm({ ...form, marginType: e.target.value })}
                  style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                >
                  <option value="normal" style={{ background: '#1a1025' }}>Normal (1&quot; all sides)</option>
                  <option value="narrow" style={{ background: '#1a1025' }}>Narrow (0.5&quot; all sides)</option>
                  <option value="wide" style={{ background: '#1a1025' }}>Wide (2&quot; sides)</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" id="page-numbers" checked={form.includePageNumbers !== false} onChange={(e) => setForm({ ...form, includePageNumbers: e.target.checked })} />
                  <label htmlFor="page-numbers" style={{ color: '#cbd5e1', cursor: 'pointer' }}>Include Page Numbers</label>
                </div>
              </div>
            </div>

            {/* Cover Page Options */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                <FileText size={16} /> Document Structure
              </label>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.includeCover !== false} onChange={(e) => setForm({ ...form, includeCover: e.target.checked })} />
                  Include Formal Cover Page
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.includeTOC !== false} onChange={(e) => setForm({ ...form, includeTOC: e.target.checked })} />
                  Auto-generate Table of Contents
                </label>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button onClick={onExportPdf} style={{ background: 'rgba(236, 72, 153, 0.2)', color: '#fbcfe8', border: '1px solid rgba(236,72,153,0.4)', padding: '1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              Export PDF
            </button>
            <button onClick={onExportDocx} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none', padding: '1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              Export True DOCX
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
