import React, { useState, useRef, useEffect } from 'react';
import AIAssistantModal from './AIAssistantModal';

export default function DocumentEditor({ form, setForm, report, onBack, onDownloadPdf, onDownloadDocx }) {
  const [localReport, setLocalReport] = useState(report?.answers || []);
  const [isEditing, setIsEditing] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(null);
  
  // Page Setup State
  const [margins, setMargins] = useState('normal'); // narrow, normal, wide
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('12pt');
  const [lineSpacing, setLineSpacing] = useState('1.5');
  
  const documentRef = useRef(null);

  const handleFormatText = (command, value = null) => {
    document.execCommand(command, false, value);
  };

  const getBorderCSS = () => {
    switch (form.borderStyle) {
      case 'solid': return '1px solid #000';
      case 'solid-thick': return '2px solid #000';
      case 'double': return '4px double #000';
      case 'dashed': return '1px dashed #000';
      default: return 'none';
    }
  };

  const getMarginCSS = () => {
    switch (margins) {
      case 'narrow': return '12.7mm';
      case 'wide': return '50.8mm';
      default: return '25.4mm'; // normal
    }
  };

  const addPage = () => {
    const newPage = { num: localReport.length + 1, text: 'New Section', answerHTML: '<p>Start typing here...</p>' };
    setLocalReport([...localReport, newPage]);
  };

  const removePage = (index) => {
    if (window.confirm('Are you sure you want to remove this page?')) {
      const newDocs = localReport.filter((_, i) => i !== index);
      setLocalReport(newDocs);
    }
  };

  const movePage = (index, direction) => {
    if (direction === 'up' && index > 0) {
      const newDocs = [...localReport];
      [newDocs[index - 1], newDocs[index]] = [newDocs[index], newDocs[index - 1]];
      setLocalReport(newDocs);
    } else if (direction === 'down' && index < localReport.length - 1) {
      const newDocs = [...localReport];
      [newDocs[index + 1], newDocs[index]] = [newDocs[index], newDocs[index + 1]];
      setLocalReport(newDocs);
    }
  };

  return (
    <div className="page active" style={{ display: 'flex', height: '100vh', width: '100%', background: '#f1f5f9', overflow: 'hidden' }}>
      
      {/* ─── LEFT PANEL: ACTIONS & PROPERTIES ─── */}
      <div style={{ width: '300px', background: '#ffffff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', padding: '1.5rem', overflowY: 'auto' }}>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '2rem' }}>← Dashboard</button>
        
        <h3 style={{ fontSize: '1rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Export</h3>
        <button className="btn btn-primary" onClick={onDownloadPdf} style={{ marginBottom: '0.5rem', width: '100%', justifyContent: 'center' }}>📕 Export as PDF</button>
        <button className="btn btn-primary" onClick={onDownloadDocx} style={{ marginBottom: '2rem', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>📝 Export as DOCX</button>

        <h3 style={{ fontSize: '1rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Page Setup</h3>
        
        <label style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '0.25rem' }}>Font Family</label>
        <select className="form-control" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={{ marginBottom: '1rem', width: '100%' }}>
          <option value="Inter">Inter (Sans-serif)</option>
          <option value="'Times New Roman', serif">Times New Roman (Serif)</option>
          <option value="'JetBrains Mono', monospace">JetBrains Mono (Monospace)</option>
        </select>

        <label style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '0.25rem' }}>Margins</label>
        <select className="form-control" value={margins} onChange={(e) => setMargins(e.target.value)} style={{ marginBottom: '1rem', width: '100%' }}>
          <option value="normal">Normal (1 inch)</option>
          <option value="narrow">Narrow (0.5 inch)</option>
          <option value="wide">Wide (2 inch)</option>
        </select>

        <label style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '0.25rem' }}>Line Spacing</label>
        <select className="form-control" value={lineSpacing} onChange={(e) => setLineSpacing(e.target.value)} style={{ marginBottom: '1rem', width: '100%' }}>
          <option value="1">Single (1.0)</option>
          <option value="1.15">1.15</option>
          <option value="1.5">1.5</option>
          <option value="2">Double (2.0)</option>
        </select>

        <label style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '0.25rem' }}>Page Border</label>
        <select className="form-control" value={form.borderStyle || 'none'} onChange={(e) => setForm({...form, borderStyle: e.target.value})} style={{ marginBottom: '1rem', width: '100%' }}>
          <option value="none">None</option>
          <option value="solid">Solid (1px)</option>
          <option value="solid-thick">Thick Solid (2px)</option>
          <option value="double">Double (4px)</option>
          <option value="dashed">Dashed</option>
        </select>
        
        <hr style={{ margin: '2rem 0', borderColor: '#e2e8f0' }} />
        
        <h3 style={{ fontSize: '1rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Structure</h3>
        <button className="btn btn-secondary" onClick={addPage} style={{ width: '100%', justifyContent: 'center' }}>+ Add New Page</button>
      </div>

      {/* ─── RIGHT PANEL: A4 CANVAS ─── */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
        
        {/* Floating Format Toolbar */}
        <div style={{ position: 'sticky', top: '10px', zIndex: 100, background: '#1e293b', padding: '10px', borderRadius: '8px', display: 'flex', gap: '5px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', marginBottom: '1rem' }}>
          <button onClick={() => setIsEditing(!isEditing)} style={{ padding: '8px 12px', background: isEditing ? '#3b82f6' : 'transparent', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            {isEditing ? '✓ Done Editing' : '✏️ Edit Mode'}
          </button>
          {isEditing && (
            <>
              <div style={{ width: '1px', background: '#475569', margin: '0 5px' }} />
              <button onClick={() => handleFormatText('bold')} style={{ background: 'transparent', color: '#fff', border: 'none', cursor: 'pointer', padding: '8px', fontWeight: 'bold' }}>B</button>
              <button onClick={() => handleFormatText('italic')} style={{ background: 'transparent', color: '#fff', border: 'none', cursor: 'pointer', padding: '8px', fontStyle: 'italic' }}>I</button>
              <button onClick={() => handleFormatText('underline')} style={{ background: 'transparent', color: '#fff', border: 'none', cursor: 'pointer', padding: '8px', textDecoration: 'underline' }}>U</button>
            </>
          )}
        </div>

        {/* A4 Document Wrapper */}
        <div 
          id="export-content" 
          ref={documentRef}
          style={{
            width: '210mm', // A4 Width
            minHeight: '297mm', // A4 Height
            background: '#fff',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            padding: getMarginCSS(),
            fontFamily: fontFamily,
            fontSize: fontSize,
            lineHeight: lineSpacing,
            color: '#000',
            border: getBorderCSS(),
            boxSizing: 'border-box'
          }}
        >
          {/* Header Zone */}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ccc', paddingBottom: '10px', marginBottom: '20px', color: '#64748b', fontSize: '10pt' }}>
            <span contentEditable={isEditing} suppressContentEditableWarning>{form.headerLeft || 'Academic year 2025-26'}</span>
            <span contentEditable={isEditing} suppressContentEditableWarning>{form.headerRight || form.subject || 'Assignment'}</span>
          </div>

          <h1 style={{ textAlign: 'center', fontSize: '24pt', fontWeight: 'bold', marginBottom: '2rem', color: '#0f172a' }}>
            {form.title || 'Untitled Document'}
          </h1>

          {/* Report Sections */}
          {localReport.map((a, i) => (
            <div key={i} style={{ marginBottom: '2rem', position: 'relative', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
              
              {isEditing && (
                <div style={{ position: 'absolute', right: '-60px', top: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <button onClick={() => movePage(i, 'up')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px' }}>↑</button>
                  <button onClick={() => movePage(i, 'down')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px' }}>↓</button>
                  <button onClick={() => removePage(i)} style={{ border: '1px solid #fca5a5', background: '#fee2e2', color: '#ef4444', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px' }}>✕</button>
                  <button onClick={() => { setSelectedSectionIndex(i); setShowAI(true); }} style={{ border: '1px solid #a78bfa', background: '#ede9fe', color: '#8b5cf6', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px', fontSize: '0.8rem' }}>AI</button>
                </div>
              )}
              
              <h3 
                contentEditable={isEditing}
                suppressContentEditableWarning
                style={{ fontSize: '14pt', fontWeight: 'bold', marginBottom: '0.5rem', color: '#1e293b' }}
              >
                {a.text}
              </h3>
              
              <div 
                contentEditable={isEditing}
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: a.answerHTML }}
                style={{
                  textAlign: 'justify',
                  outline: isEditing ? '1px dashed #cbd5e1' : 'none',
                  padding: isEditing ? '0.5rem' : '0',
                  minHeight: isEditing ? '50px' : 'auto'
                }}
              />
            </div>
          ))}

          {/* Footer Zone */}
          <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'center', borderTop: '1px solid #ccc', paddingTop: '10px', color: '#64748b', fontSize: '10pt' }}>
            <span>Page 1</span> {/* Simplified for visual canvas, PDF handles actual pagination */}
          </div>
        </div>
      </div>

      {showAI && (
        <AIAssistantModal 
          onClose={() => setShowAI(false)}
          onApply={(newHtml) => {
            const newDocs = [...localReport];
            newDocs[selectedSectionIndex].answerHTML = newHtml;
            setLocalReport(newDocs);
            setShowAI(false);
          }}
          currentHtml={localReport[selectedSectionIndex]?.answerHTML}
        />
      )}
    </div>
  );
}
