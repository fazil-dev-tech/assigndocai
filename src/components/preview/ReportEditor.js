"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, FileText, CheckCircle, Edit3, Menu } from 'lucide-react';
import DOMPurify from 'dompurify';

export default function ReportEditor({ report, form, onUpdateForm, onUpdateAnswer, onDownload, onAnalyze, onAIFormat, isEditing, toggleEditing, isBatchMode }) {
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!report || !report.answers) return null;

  const theme = isBatchMode ? {
    bg: '#ffffff',
    sidebarBg: '#f8fafc',
    sidebarBorder: 'rgba(0,0,0,0.05)',
    textPrimary: '#0f172a',
    textSecondary: '#64748b',
    headerBorder: 'rgba(0,0,0,0.05)',
    activeBg: 'rgba(225,29,72,0.1)',
    activeBorder: '#e11d48',
    activeText: '#e11d48'
  } : {
    bg: 'var(--bg)',
    sidebarBg: 'rgba(0,0,0,0.4)',
    sidebarBorder: 'rgba(255,255,255,0.1)',
    textPrimary: '#fbcfe8',
    textSecondary: '#a0aec0',
    headerBorder: 'rgba(255,255,255,0.05)',
    activeBg: 'rgba(236,72,153,0.15)',
    activeBorder: '#ec4899',
    activeText: '#fff'
  };

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden', background: theme.bg, borderRadius: isBatchMode ? '0' : '12px', border: isBatchMode ? 'none' : `1px solid ${theme.sidebarBorder}` }}>
      
      {/* Sidebar Navigation */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }} 
            animate={{ width: 300, opacity: 1 }} 
            exit={{ width: 0, opacity: 0 }}
            style={{ 
              background: theme.sidebarBg, 
              borderRight: `1px solid ${theme.sidebarBorder}`,
              display: 'flex', flexDirection: 'column',
              overflowY: 'auto'
            }}
          >
            <div style={{ padding: '1.5rem', borderBottom: `1px solid ${theme.headerBorder}` }}>
              <h3 style={{ margin: 0, fontSize: '1rem', color: theme.textPrimary, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} /> Document Structure
              </h3>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {report.answers.map((ans, idx) => (
                <div 
                  key={idx}
                  onClick={() => setActiveSectionIndex(idx)}
                  style={{
                    padding: '0.8rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: activeSectionIndex === idx ? theme.activeBg : 'transparent',
                    borderLeft: `3px solid ${activeSectionIndex === idx ? theme.activeBorder : 'transparent'}`,
                    color: activeSectionIndex === idx ? theme.activeText : theme.textSecondary,
                    transition: 'all 0.2s',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ fontWeight: 'bold', marginBottom: '0.25rem', color: activeSectionIndex === idx ? theme.textPrimary : theme.textSecondary }}>
                    {ans.unit || `Section ${idx + 1}`}
                  </div>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.8 }}>
                    {ans.text}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        
        {/* Top Toolbar */}
        <div style={{ 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
          padding: '1rem 1.5rem', background: isBatchMode ? '#ffffff' : 'rgba(255,255,255,0.02)', borderBottom: `1px solid ${theme.headerBorder}`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'transparent', border: 'none', color: theme.textSecondary, cursor: 'pointer' }}>
              <Menu size={20} />
            </button>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: isBatchMode ? '#0f172a' : '#fff' }}>{form.title || 'Untitled Report'}</h2>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'}`} 
              onClick={toggleEditing}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
            >
              <Edit3 size={16} /> {isEditing ? 'Lock Document' : 'Live Edit'}
            </button>
            {!isBatchMode && (
              <>
                <button 
                  className="premium-button" 
                  onClick={onAnalyze}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(124, 58, 237, 0.2)', borderColor: 'rgba(124, 58, 237, 0.4)' }}
                >
                  <CheckCircle size={16} /> QA Check
                </button>
                <button 
                  className="premium-button" 
                  onClick={() => onDownload('pdf')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none' }}
                >
                  <Download size={16} /> Export PDF
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: isBatchMode ? '0 2rem 2rem 2rem' : '2rem', display: 'flex', justifyContent: 'center', background: isBatchMode ? '#ffffff' : '#e2e8f0' }}>
          
          {/* A4 Paper Wrapper */}
          <div id="report-preview-content" style={{
            background: '#fff',
            width: '100%',
            maxWidth: isBatchMode ? '100%' : '800px', // Full format in batch mode, A4 in single mode
            minHeight: isBatchMode ? '100%' : '1056px',
            padding: isBatchMode ? '1.5rem' : '2.5rem',
            boxShadow: isBatchMode ? 'none' : '0 10px 25px rgba(0,0,0,0.1)',
            border: isBatchMode ? '1px solid rgba(0,0,0,0.03)' : 'none',
            borderRadius: isBatchMode ? '12px' : '0',
            color: '#000',
            fontFamily: form.fontFamily || '"Times New Roman", serif'
          }}>
            {/* Native Screen Header/Footer bindings for export logic */}
            <div className="report-header" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #000', paddingBottom: '8px', marginBottom: '24px', fontSize: '11pt' }}>
              <span>{form.headerLeft || ''}</span>
              <span>{form.headerRight || ''}</span>
            </div>

            <div className="report-body">
              {report.answers.map((ans, idx) => (
                <div 
                  key={idx} 
                  style={{ display: activeSectionIndex === idx ? 'block' : 'none', minHeight: '400px' }}
                >
                  <h1 style={{ fontSize: '18pt', marginBottom: '16px', borderBottom: '1px solid #ccc', paddingBottom: '8px' }}>
                    {ans.unit || `Section ${idx + 1}`}
                  </h1>
                  <h2 style={{ fontSize: '14pt', marginBottom: '24px', color: '#333' }}>{ans.text}</h2>
                  
                  <div 
                    className="report-content"
                    contentEditable={isEditing}
                    suppressContentEditableWarning={true}
                    onBlur={(e) => {
                      if (onUpdateAnswer) {
                        onUpdateAnswer(idx, e.currentTarget.innerHTML);
                      }
                    }}
                    dangerouslySetInnerHTML={{ __html: typeof window !== 'undefined' ? DOMPurify.sanitize(ans.answerHTML) : ans.answerHTML }}
                    style={{ 
                      outline: isEditing ? '2px dashed rgba(236,72,153,0.5)' : 'none',
                      padding: isEditing ? '1rem' : '0',
                      borderRadius: isEditing ? '8px' : '0',
                      lineHeight: '1.6',
                      fontSize: '12pt',
                      textAlign: 'justify'
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="report-footer" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #ccc', paddingTop: '8px', marginTop: '40px', fontSize: '10pt', color: '#666' }}>
              <span>{form.footerLeft || ''}</span>
              <span>{form.footerRight || 'Page 1'}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
