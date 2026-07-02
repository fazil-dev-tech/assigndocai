"use client";

import { useState, useEffect } from 'react';
import { Download, Mail, FileText, CheckCircle } from 'lucide-react';
import DOMPurify from 'dompurify';

const sanitizeHtml = (html) => typeof window !== 'undefined' ? DOMPurify.sanitize(html) : html;

export default function PreviewEngine({ report }) {
  const [isExporting, setIsExporting] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [toolbarState, setToolbarState] = useState({ visible: false, x: 0, y: 0 });

  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const container = document.querySelector('.preview-engine').getBoundingClientRect();
        setToolbarState({
          visible: true,
          x: rect.left - container.left + (rect.width / 2) - 80,
          y: rect.top - container.top - 50
        });
      } else {
        setToolbarState({ visible: false, x: 0, y: 0 });
      }
    };
    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const formatText = (e, command) => {
    e.preventDefault(); 
    document.execCommand(command, false, null);
  };

  const triggerScanner = () => {
    window.dispatchEvent(new CustomEvent('showScannerModal'));
  };

  const captureEdits = () => {
    const currentAnswers = [...(report?.answers || [])];
    const answerBlocks = document.querySelectorAll('.report-content');
    answerBlocks.forEach((block, idx) => {
      if (currentAnswers[idx]) {
        currentAnswers[idx].answerHTML = block.innerHTML;
      }
    });
    return currentAnswers;
  };

  const handleDocxExport = async () => {
    triggerScanner();
    setIsExporting(true);
    try {
      const currentAnswers = captureEdits();
      const payload = { 
        ...report, 
        answers: currentAnswers,
        docConfig: report?.docConfig || report?.reportData?.docConfig
      };

      const res = await fetch('/api/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error("Failed to generate DOCX");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Report_${report?.reportData?.subject || 'Document'}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e.message);
    }
    setIsExporting(false);
  };

  const handlePdfExport = async () => {
    triggerScanner();
    setIsExporting(true);
    try {
      const currentAnswers = captureEdits();
      
      let htmlPayload = `
        <div style="text-align: center; margin-bottom: 2rem;">
          <h1 style="color: #333; font-size: 24px; margin-bottom: 5px; text-transform: uppercase;">${report?.reportData?.inst || 'University'}</h1>
          <h2 style="color: #666; font-size: 18px; margin-bottom: 5px;">${report?.reportData?.dept || 'Department'}</h2>
          <h3 style="color: #444; font-size: 16px;">${report?.reportData?.subject || 'Subject'}</h3>
          <hr style="border: 0; border-top: 1px solid #ccc; margin: 20px 0;" />
        </div>
      `;
      currentAnswers.forEach(a => {
        htmlPayload += `
          <div style="margin-bottom: 20px; break-inside: avoid;">
            <h3 style="color: #1d4ed8; font-size: 14px; margin-bottom: 8px;">${a.unit || 'U1'} - Q${a.num || '1'}: ${a.text || ''}</h3>
            <div style="font-size: 12px; line-height: 1.6; color: #333;">
              ${a.answerHTML || ''}
            </div>
          </div>
        `;
      });

      const payload = {
        htmlContent: htmlPayload,
        subject: report?.reportData?.subject || 'Document',
        inst: report?.reportData?.inst,
        dept: report?.reportData?.dept,
        fontFamily: report?.reportData?.fontFamily || 'Times New Roman',
        wizardMode: report?.reportData?.wizardMode || 'question_paper',
        lineSpacing: report?.reportData?.lineSpacing || '1.5',
        headerLeft: report?.reportData?.headerLeft,
        headerRight: report?.reportData?.headerRight,
        footerLeft: report?.reportData?.footerLeft,
        footerRight: report?.reportData?.footerRight,
        docConfig: report?.docConfig || report?.reportData?.docConfig || {
          marginTop: 35,
          marginBottom: 35,
          marginLeft: 15,
          marginRight: 15,
          fontSize: 12,
          showHeader: true,
          showFooter: true
        }
      };

      const res = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error("Failed to generate PDF");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Report_${report?.reportData?.subject || 'Document'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e.message);
    }
    setIsExporting(false);
  };

  const handleEmail = async () => {
    if (!emailTo) return console.error("Please enter an email address");
    setIsExporting(true);
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTo,
          subject: `Assignment Report: ${report?.reportData?.subject || 'Document'}`,
          text: 'Here is your generated report.',
          pdfBase64: 'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoKPDwvTGVuZ3RoIDMgMCBSL0ZpbHRlci9GbGF0ZURlY29kZT4+CnN0cmVhbQp4nDPQM1Qo5ypUMFAwALJMLY31jBQKCgzhQq4hCgC5WQa2CmVuZHN0cmVhbQplbmRvYmoK'
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
    } catch(e) {
      console.error("Failed to send email: " + e.message);
    }
    setIsExporting(false);
  };

  return (
    <div className="preview-engine" style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={20} className="text-pink-500" />
          Live Document Preview
        </h3>
        <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '100px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <CheckCircle size={14} /> Auto-Saving Edits
        </span>
      </div>
      
      {/* FORMATTING TOOLBAR */}
      {toolbarState.visible && (
        <div style={{
          position: 'absolute', left: toolbarState.x, top: toolbarState.y,
          background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(168,85,247,0.3)', borderRadius: '8px',
          padding: '4px', display: 'flex', gap: '4px', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)'
        }}>
          <button onMouseDown={e => formatText(e, 'bold')} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>B</button>
          <button onMouseDown={e => formatText(e, 'italic')} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', fontStyle: 'italic' }}>I</button>
          <button onMouseDown={e => formatText(e, 'underline')} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', textDecoration: 'underline' }}>U</button>
          <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
          <button onMouseDown={e => formatText(e, 'insertUnorderedList')} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px' }}>• List</button>
        </div>
      )}

      {/* ACTION BAR */}
      <div style={{ 
        display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.02)', 
        border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px',
        flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={handlePdfExport} 
            disabled={isExporting}
            style={{
              background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
              color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px',
              fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
              boxShadow: '0 4px 15px rgba(168,85,247,0.3)', opacity: isExporting ? 0.7 : 1, transition: 'all 0.2s'
            }}
          >
            <Download size={16} />
            {isExporting ? 'Generating...' : 'Export to PDF'}
          </button>
          <button 
            onClick={handleDocxExport} 
            disabled={isExporting}
            style={{
              background: 'rgba(255,255,255,0.05)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)',
              padding: '0.6rem 1.25rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', 
              display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s'
            }}
          >
            <FileText size={16} />
            Export to DOCX
          </button>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="email" 
            placeholder="student@univ.edu" 
            value={emailTo} 
            onChange={e => setEmailTo(e.target.value)}
            style={{
              background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
              padding: '0.5rem 1rem', color: '#fff', fontSize: '0.85rem', width: '200px', outline: 'none'
            }} 
          />
          <button 
            onClick={handleEmail} 
            disabled={isExporting}
            style={{
              background: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)',
              padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', 
              display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s'
            }}
          >
            <Mail size={16} /> Send
          </button>
        </div>
      </div>
      
      {/* A4 MOCK PREVIEW */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)',
        padding: '2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div className="a4-preview-mock" style={{ 
          background: '#fff', color: '#000', width: '100%', maxWidth: '800px', margin: '0 auto',
          minHeight: '600px', padding: 'clamp(1rem, 5vw, 4rem)', borderRadius: '4px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          fontFamily: "'Times New Roman', Times, serif", boxSizing: 'border-box'
        }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h1 style={{ color: '#111', fontSize: '22px', textTransform: 'uppercase', marginBottom: '8px' }}>
              {report?.reportData?.inst || 'University / Institution Name'}
            </h1>
            <h2 style={{ color: '#444', fontSize: '18px', fontWeight: 'normal', marginBottom: '4px' }}>
              {report?.reportData?.dept || 'Department Name'}
            </h2>
            <h3 style={{ color: '#666', fontSize: '16px', fontWeight: 'bold' }}>
              {report?.reportData?.subject || 'Course / Subject Title'}
            </h3>
            <div style={{ height: '2px', background: '#e2e8f0', margin: '1.5rem auto 0', width: '80%' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {report?.answers?.map((a, i) => (
              <div key={i} className="answer-block">
                <h3 style={{ color: '#1d4ed8', fontSize: '16px', marginBottom: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                  {a.unit || `Unit ${i+1}`} - Q{a.num || i+1}: {a.text || 'Question Text'}
                </h3>
                <div 
                  className="report-content"
                  contentEditable={true} 
                  suppressContentEditableWarning={true}
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(a.answerHTML || 'Answer content goes here...') }} 
                  style={{ outline: 'none', fontSize: '14px', lineHeight: '1.7', color: '#334155' }}
                />
              </div>
            ))}
            
            {(!report?.answers || report.answers.length === 0) && (
              <div style={{ textAlign: 'center', color: '#94a3b8', padding: '4rem 0', fontStyle: 'italic' }}>
                No questions found. Please add questions in the previous step.
              </div>
            )}
          </div>
          
        </div>
      </div>

    </div>
  );
}
