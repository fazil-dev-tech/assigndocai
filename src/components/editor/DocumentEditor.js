import React, { useState, useRef, useEffect } from 'react';
import AIAssistantModal from './AIAssistantModal';

export default function DocumentEditor({ form, setForm, report, onBack, onDownloadPdf, onDownloadDocx, onSendEmail, emailTo, setEmailTo, emailSending }) {
  const [localReport, setLocalReport] = useState(report?.answers || []);
  const [isEditing, setIsEditing] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(null);
  const [showHeadings, setShowHeadings] = useState(true);
  
  // Ultra Options State
  const [headerGap, setHeaderGap] = useState('30px');
  const [footerGap, setFooterGap] = useState('4rem');
  const [textAlign, setTextAlign] = useState('justify');
  const [paragraphIndent, setParagraphIndent] = useState('0');
  
  // Mobile sidebar toggle
  const [showSidebar, setShowSidebar] = useState(false);
  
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
    <div className="page active editor-layout">
      <style>{`
        .editor-layout { display: flex; flex-direction: row; height: 100vh; width: 100%; overflow: hidden; background: transparent; }
        .editor-sidebar { width: 320px; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(16px); border-right: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; padding: 2rem; overflow-y: auto; color: #f8fafc; box-shadow: 4px 0 25px rgba(0,0,0,0.5); z-index: 50; transition: transform 0.3s ease; }
        .editor-canvas-container { flex: 1; overflow: auto; display: flex; flex-direction: column; align-items: center; padding: 2rem; }
        .mobile-menu-btn { display: none; position: fixed; bottom: 20px; right: 20px; z-index: 100; background: linear-gradient(135deg, #8b5cf6, #6d28d9); color: white; border: none; border-radius: 50%; width: 56px; height: 56px; box-shadow: 0 4px 15px rgba(0,0,0,0.3); cursor: pointer; font-size: 24px; }
        @media (max-width: 768px) {
          .editor-sidebar { position: fixed; left: 0; top: 0; height: 100vh; transform: translateX(-100%); width: 300px; max-width: 85vw; }
          .editor-sidebar.open { transform: translateX(0); }
          .editor-canvas-container { padding: 1rem; align-items: flex-start; } /* align-items flex-start to prevent clipping on left when horizontally scrolling */
          .dark-wrapper { padding: 1rem !important; margin: 0 auto; min-width: 210mm; }
          .mobile-menu-btn { display: flex; align-items: center; justify-content: center; }
        }
      `}</style>
      
      {/* Mobile Toggle Button */}
      <button className="mobile-menu-btn" onClick={() => setShowSidebar(!showSidebar)}>
        {showSidebar ? '✕' : '⚙️'}
      </button>

      {/* ─── LEFT PANEL: GLASSMORPHIC ACTIONS ─── */}
      <div className={`editor-sidebar ${showSidebar ? 'open' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <button className="btn btn-secondary" onClick={onBack} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>← Back to Dashboard</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontSize: '0.75rem', background: 'rgba(16,185,129,0.1)', padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(16,185,129,0.2)' }}>
            <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 5px #10b981' }} /> Auto-Saved
          </div>
        </div>
        
        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '1rem' }}>Export</h3>
        <button className="btn btn-primary" onClick={onDownloadPdf} style={{ marginBottom: '0.75rem', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #ef4444, #b91c1c)' }}>📕 Export as PDF</button>
        <button className="btn btn-primary" onClick={onDownloadDocx} style={{ marginBottom: '2rem', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>📝 Export as DOCX</button>

        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '1rem' }}>Email Report</h3>
        <input type="email" placeholder="Enter email address" value={emailTo || ''} onChange={(e) => setEmailTo(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.75rem' }} />
        <button className="btn btn-primary" onClick={onSendEmail} disabled={emailSending} style={{ marginBottom: '2rem', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' }}>
          {emailSending ? 'Sending...' : '📧 Send Email'}
        </button>

        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '1rem' }}>Editor Actions</h3>
        <button className="btn btn-primary" onClick={() => setIsEditing(!isEditing)} style={{ marginBottom: isEditing ? '0.5rem' : '2rem', width: '100%', justifyContent: 'center', background: isEditing ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.05)', border: isEditing ? 'none' : '1px solid rgba(255,255,255,0.2)', transition: 'all 0.3s' }}>
          {isEditing ? '✓ Done Editing' : '✏️ Live Edit'}
        </button>

        {isEditing && (
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <button onClick={() => handleFormatText('bold')} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', padding: '0.5rem', fontWeight: 'bold', borderRadius: '8px', transition: 'all 0.2s' }}>B</button>
            <button onClick={() => handleFormatText('italic')} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', padding: '0.5rem', fontStyle: 'italic', borderRadius: '8px', transition: 'all 0.2s' }}>I</button>
            <button onClick={() => handleFormatText('underline')} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', padding: '0.5rem', textDecoration: 'underline', borderRadius: '8px', transition: 'all 0.2s' }}>U</button>
          </div>
        )}

        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '1rem' }}>Page Setup</h3>
        
        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <input type="checkbox" checked={showHeadings} onChange={(e) => setShowHeadings(e.target.checked)} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
          Show Section Headings
        </label>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Font Family</label>
        <select className="form-control" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="Inter" style={{ background: '#1e293b' }}>Inter (Sans-serif)</option>
          <option value="'Times New Roman', serif" style={{ background: '#1e293b' }}>Times New Roman (Serif)</option>
          <option value="'JetBrains Mono', monospace" style={{ background: '#1e293b' }}>JetBrains Mono (Monospace)</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Margins</label>
        <select className="form-control" value={margins} onChange={(e) => setMargins(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="normal" style={{ background: '#1e293b' }}>Normal (1 inch)</option>
          <option value="narrow" style={{ background: '#1e293b' }}>Narrow (0.5 inch)</option>
          <option value="wide" style={{ background: '#1e293b' }}>Wide (2 inch)</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Line Spacing</label>
        <select className="form-control" value={lineSpacing} onChange={(e) => setLineSpacing(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="1" style={{ background: '#1e293b' }}>Single (1.0)</option>
          <option value="1.15" style={{ background: '#1e293b' }}>1.15</option>
          <option value="1.5" style={{ background: '#1e293b' }}>1.5</option>
          <option value="2" style={{ background: '#1e293b' }}>Double (2.0)</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Page Border</label>
        <select className="form-control" value={form.borderStyle || 'none'} onChange={(e) => setForm({...form, borderStyle: e.target.value})} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="none" style={{ background: '#1e293b' }}>None</option>
          <option value="solid" style={{ background: '#1e293b' }}>Solid (1px)</option>
          <option value="solid-thick" style={{ background: '#1e293b' }}>Thick Solid (2px)</option>
          <option value="double" style={{ background: '#1e293b' }}>Double (4px)</option>
          <option value="dashed" style={{ background: '#1e293b' }}>Dashed</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Text Alignment</label>
        <select className="form-control" value={textAlign} onChange={(e) => setTextAlign(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="left" style={{ background: '#1e293b' }}>Left Align</option>
          <option value="center" style={{ background: '#1e293b' }}>Center</option>
          <option value="right" style={{ background: '#1e293b' }}>Right Align</option>
          <option value="justify" style={{ background: '#1e293b' }}>Justified</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Paragraph Indent</label>
        <select className="form-control" value={paragraphIndent} onChange={(e) => setParagraphIndent(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="0" style={{ background: '#1e293b' }}>None</option>
          <option value="0.5in" style={{ background: '#1e293b' }}>0.5 inch (Academic)</option>
          <option value="1in" style={{ background: '#1e293b' }}>1 inch</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Header Gap</label>
        <select className="form-control" value={headerGap} onChange={(e) => setHeaderGap(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="10px" style={{ background: '#1e293b' }}>Tight (10px)</option>
          <option value="30px" style={{ background: '#1e293b' }}>Normal (30px)</option>
          <option value="60px" style={{ background: '#1e293b' }}>Spacious (60px)</option>
        </select>

        <label style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>Footer Gap</label>
        <select className="form-control" value={footerGap} onChange={(e) => setFooterGap(e.target.value)} style={{ marginBottom: '1.25rem', width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option value="2rem" style={{ background: '#1e293b' }}>Tight (2rem)</option>
          <option value="4rem" style={{ background: '#1e293b' }}>Normal (4rem)</option>
          <option value="8rem" style={{ background: '#1e293b' }}>Spacious (8rem)</option>
        </select>
        
        <hr style={{ margin: '2rem 0', borderColor: 'rgba(255,255,255,0.1)' }} />
        
        <h3 style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '1rem' }}>Structure</h3>
        <button className="btn btn-secondary" onClick={addPage} style={{ width: '100%', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(255,255,255,0.3)' }}>+ Add New Page</button>
      </div>

      {/* ─── RIGHT PANEL: A4 CANVAS ─── */}
      <div className="editor-canvas-container">
        
        {/* Premium Dark Wrapper for Canvas */}
        <div className="dark-wrapper" style={{
          background: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.05)',
          padding: '3rem',
          boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          {/* A4 Document Paper */}
          <div 
            id="export-content" 
            ref={documentRef}
            style={{
              width: '210mm', // A4 Width
              minHeight: '297mm', // A4 Height
              background: '#ffffff',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5), 0 0 20px rgba(255,255,255,0.1)',
              padding: getMarginCSS(),
              fontFamily: fontFamily,
              fontSize: fontSize,
              lineHeight: lineSpacing,
              color: '#000000',
              boxSizing: 'border-box',
              position: 'relative'
            }}
          >
            {/* Academic Page Border */}
            {form.borderStyle && form.borderStyle !== 'none' && (
              <div style={{
                position: 'absolute',
                top: '12mm',
                bottom: '12mm',
                left: '12mm',
                right: '12mm',
                border: getBorderCSS(),
                pointerEvents: 'none',
                zIndex: 10
              }} />
            )}

            {/* Header Zone */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1.5px solid #000000', paddingBottom: '10px', marginBottom: headerGap, color: '#000000', fontSize: '10pt', fontFamily: 'sans-serif' }}>
              <span contentEditable={isEditing} suppressContentEditableWarning>{form.headerLeft || 'AssignAI Academic Document'}</span>
              <span contentEditable={isEditing} suppressContentEditableWarning>{form.headerRight || form.subject || 'Assignment'}</span>
            </div>

            <h1 style={{ textAlign: 'center', fontSize: '24pt', fontWeight: '900', marginBottom: '2.5rem', color: '#000000', lineHeight: 1.3 }}>
              {form.title || 'Untitled Document'}
            </h1>

            {/* Report Sections */}
            {localReport.map((a, i) => (
              <div key={i} style={{ marginBottom: showHeadings ? '2.5rem' : '1rem', position: 'relative', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
                
                {isEditing && (
                  <div style={{ position: 'absolute', right: '-70px', top: 0, display: 'flex', flexDirection: 'column', gap: '5px', zIndex: 20 }}>
                    <button onClick={() => movePage(i, 'up')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>↑</button>
                    <button onClick={() => movePage(i, 'down')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>↓</button>
                    <button onClick={() => removePage(i)} style={{ border: '1px solid #fca5a5', background: '#fee2e2', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>✕</button>
                    <button onClick={() => { setSelectedSectionIndex(i); setShowAI(true); }} style={{ border: '1px solid #a78bfa', background: '#ede9fe', color: '#8b5cf6', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', fontSize: '0.8rem', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>AI ✨</button>
                  </div>
                )}
                
                {showHeadings && (
                  <h3 
                    contentEditable={isEditing}
                    suppressContentEditableWarning
                    style={{ fontSize: '16pt', fontWeight: 'bold', marginBottom: '1rem', color: '#000000' }}
                  >
                    {a.text || `Section ${i + 1}`}
                  </h3>
                )}
                
                <div 
                  contentEditable={isEditing}
                  suppressContentEditableWarning
                  dangerouslySetInnerHTML={{ __html: a.answerHTML || '<p>Content will appear here...</p>' }}
                  style={{
                    textAlign: textAlign,
                    textIndent: paragraphIndent,
                    outline: isEditing ? '2px dashed #93c5fd' : 'none',
                    padding: isEditing ? '1rem' : '0',
                    background: isEditing ? 'rgba(239,246,255,0.5)' : 'transparent',
                    borderRadius: isEditing ? '8px' : '0',
                    minHeight: isEditing ? '60px' : 'auto',
                    transition: 'all 0.2s',
                    color: '#000000' // Strictly enforce black text
                  }}
                />
              </div>
            ))}

            {/* Footer Zone */}
            <div style={{ marginTop: footerGap, display: 'flex', justifyContent: 'center', borderTop: '1px solid #000000', paddingTop: '15px', color: '#000000', fontSize: '10pt', fontFamily: 'sans-serif' }}>
              <span>Generated securely by AssignAI Neural Engine</span>
            </div>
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
