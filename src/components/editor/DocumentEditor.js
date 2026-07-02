import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import AIAssistantModal from './AIAssistantModal';
import { fetchSecure } from '@/utils/fetchSecure';
import { motion, AnimatePresence } from 'framer-motion';
import DOMPurify from 'dompurify';

const sanitizeHtml = (html) => typeof window !== 'undefined' ? DOMPurify.sanitize(html) : html;

export default function DocumentEditor({ form, setForm, docConfig, setDocConfig, report, onBack, onDownloadPdf, onDownloadDocx, onPrintPreview, onSendEmail, emailTo, setEmailTo, emailSending, onAnalyzeQuality, onOptimize, isOptimizing }) {
  const [localReport, setLocalReport] = useState(report?.answers || []);
  const [isEditing, setIsEditing] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(null);
  const [showHeadings, setShowHeadings] = useState(true);

  // Sync edits to state so TOC and PDF grab latest
  const updateSection = (index, field, value) => {
    setLocalReport(prev => {
      const newReport = [...prev];
      newReport[index] = { ...newReport[index], [field]: value };
      return newReport;
    });
  };

  // Ultra Options State
  const [headerGap, setHeaderGap] = useState('30px');
  const [footerGap, setFooterGap] = useState('4rem');
  const [textAlign, setTextAlign] = useState('justify');
  const [paragraphIndent, setParagraphIndent] = useState('0');

  // Mobile sidebar toggle
  const [showSidebar, setShowSidebar] = useState(false);
  const [mobileReflow, setMobileReflow] = useState(false);

  useEffect(() => {
    const handleToggle = () => setShowSidebar(prev => !prev);
    window.addEventListener('toggle-editor-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-editor-sidebar', handleToggle);
  }, []);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [headerTarget, setHeaderTarget] = useState(null);
  useEffect(() => {
    // eslint-disable-next-line
    setHeaderTarget(document.getElementById('editor-header-actions'));
    const handleDesktopToggle = () => setIsSidebarCollapsed(prev => !prev);
    window.addEventListener('toggle-desktop-sidebar', handleDesktopToggle);
    return () => window.removeEventListener('toggle-desktop-sidebar', handleDesktopToggle);
  }, []);

  // Disclaimer
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  // Page Setup State
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('12pt');
  const [lineSpacing, setLineSpacing] = useState('1.5');

  // NEW: Expanded state variables
  const [canvasTheme, setCanvasTheme] = useState('light'); // light | dark
  const [paragraphSpacingBefore, setParagraphSpacingBefore] = useState('0');
  const [paragraphSpacingAfter, setParagraphSpacingAfter] = useState('12px');

  // NEW: Color picker states
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);

  const [qualityAnalysis, setQualityAnalysis] = useState({ visible: false, isLoading: false, data: null });
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [diagramEditor, setDiagramEditor] = useState({ visible: false, index: -1, prompt: '', isGenerating: false });
  const [floatingAI, setFloatingAI] = useState({ visible: false, x: 0, y: 0, text: '', range: null, isLoading: false });
  const [isGeneratingBib, setIsGeneratingBib] = useState(false);

  const canvasContainerRef = useRef(null);
  const [scale, setScale] = useState(1);
  // Disabled dynamic scaling to keep A4 page size strictly constant

  const handleGenerateTOC = () => {
    let currentNumber = 1;
    const tocItems = localReport.filter(s => s.heading && s.wizardMode !== 'toc').map((section) => {
      // Find the visual index for the link
      const actualIndex = localReport.findIndex(s => s === section);

      let displayHeading = section.heading.replace(/^[\d\.]+\s*/, '');
      if (form.autoNumbering) {
        displayHeading = `${currentNumber}. ${displayHeading}`;
        currentNumber++;
      }

      return `<li class="toc-item" style="display: flex; justify-content: space-between; border-bottom: 1px dotted rgba(0,0,0,0.3); margin-bottom: 0.5rem;">
          <a href="#section-${actualIndex}" style="color: inherit; text-decoration: none; font-weight: 500;">${displayHeading}</a>
        </li>`;
    });

    if (tocItems.length === 0) return;

    const tocHTML = `
      <div class="toc-container" style="padding: 1rem 0; margin-bottom: 2rem; font-family: inherit;">
        <h2 style="margin-top: 0; color: inherit; border-bottom: 2px solid currentColor; padding-bottom: 0.5rem; margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 1px; font-size: 16pt; font-weight: bold;">Table of Contents</h2>
        <ul style="list-style-type: none; padding-left: 0; margin: 0; line-height: 2;">
          ${tocItems.join('\n')}
        </ul>
      </div>
    `;

    const tocSection = {
      heading: "Table of Contents",
      text: "Table of Contents",
      answerHTML: tocHTML,
      wizardMode: "toc"
    };

    setLocalReport([tocSection, ...localReport.filter(s => s.wizardMode !== 'toc')]);
  };

  const handleGenerateBibliography = async () => {
    setIsGeneratingBib(true);
    try {
      const fullText = localReport.map(r => r.heading + '\n' + r.answerHTML).join('\n\n');
      const res = await fetchSecure('/api/copilot/citations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: form.title || form.subject || 'Document', text: fullText })
      });
      const data = await res.json();
      if (data.bibliography) {
        const bibHTML = `
          <div class="bibliography-container" style="padding: 1rem 0; font-family: inherit;">
             <h2 style="margin-top: 0; color: inherit; border-bottom: 2px solid currentColor; padding-bottom: 0.5rem; margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 1px; font-size: 16pt; font-weight: bold;">References</h2>
             <div style="line-height: 1.8; padding-left: 0.5in;">
               ${data.bibliography}
             </div>
          </div>
        `;
        const bibSection = {
          heading: "Bibliography",
          text: "Bibliography",
          answerHTML: bibHTML,
          wizardMode: "bibliography"
        };
        setLocalReport([...localReport.filter(s => s.wizardMode !== 'bibliography'), bibSection]);
      }
    } catch (e) {
      console.error('Failed to generate bibliography:', e);
    } finally {
      setIsGeneratingBib(false);
    }
  };

  const handleAnalyzeQualityLocal = async () => {
    setQualityAnalysis({ visible: true, isLoading: true, data: null });
    try {
      const fullText = localReport.map(r => r.heading + '\n' + r.answerHTML).join('\n\n');
      const res = await fetchSecure('/api/copilot/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: form.title || form.subject || 'Document', fullText })
      });
      const data = await res.json();
      if (data.analysis) {
        setQualityAnalysis({ visible: true, isLoading: false, data: data.analysis });
      }
    } catch (e) {
      console.error(e);
      setQualityAnalysis({ visible: true, isLoading: false, data: 'Failed to generate analysis.' });
    }
  };

  const handlePrintPreview = async () => {
    if (!onPrintPreview) {
      window.print();
      return;
    }
    setIsPreviewLoading(true);
    try {
      const blob = await onPrintPreview();
      if (blob) {
        const url = URL.createObjectURL(blob);
        setPreviewPdfUrl(url);
      }
    } catch (e) {
      console.error('Preview failed:', e);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleRegenerateDiagram = async () => {
    if (diagramEditor.index < 0) return;
    setDiagramEditor(prev => ({ ...prev, isGenerating: true }));
    try {
      const res = await fetchSecure('/api/copilot/erdiagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: diagramEditor.prompt })
      });
      const data = await res.json();
      if (data.diagram) {
        const newReport = [...localReport];
        const section = newReport[diagramEditor.index];
        // Replace old mermaid code with new
        section.answerHTML = section.answerHTML.replace(/<div class="mermaid">[\s\S]*?<\/div>/, `<div class="mermaid">${data.diagram}</div>`);
        setLocalReport(newReport);
        setDiagramEditor({ visible: false, index: -1, prompt: '', isGenerating: false });
      }
    } catch (e) {
      console.error('Failed to regenerate diagram:', e);
    } finally {
      setDiagramEditor(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const handleFloatingAI = async (action) => {
    setFloatingAI(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await fetchSecure('/api/copilot/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, text: floatingAI.text })
      });
      const data = await res.json();
      if (data.modifiedText && floatingAI.range) {
        floatingAI.range.deleteContents();
        floatingAI.range.insertNode(document.createTextNode(data.modifiedText));

        // Save the new HTML back to localReport
        const newReport = [...localReport];
        newReport[selectedSectionIndex].answerHTML = documentRef.current.innerHTML;
        setLocalReport(newReport);
      }
    } catch (e) {
      console.error('Failed to modify text:', e);
    } finally {
      setFloatingAI({ visible: false, x: 0, y: 0, text: '', range: null, isLoading: false });
    }
  };

  const documentRef = useRef(null);
  
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const handleSaveToCloud = async () => {
    if (!report?.id) {
      toast('Cannot save: Document ID missing', 'error');
      return;
    }
    setIsSavingCloud(true);
    try {
      const allText = localReport.map(a => (a.answerHTML || '').replace(/<[^>]+>/g, '')).join(' ');
      const wordCount = allText.split(/\s+/).filter(w => w.length > 0).length;
      
      const res = await fetchSecure('/api/reports', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: report.id,
          title: form.title || form.subject || 'AI Document',
          subject: form.subject || '',
          htmlContent: JSON.stringify(localReport),
          wordCount
        })
      });
      if (!res.ok) throw new Error('Failed to save to cloud');
      toast('Saved to cloud successfully!', 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setIsSavingCloud(false);
    }
  };

  // ─── STATISTICS (live computed) ───
  const docStats = useMemo(() => {
    const allText = localReport.map(a => (a.answerHTML || '').replace(/<[^>]+>/g, '')).join(' ');
    const words = allText.split(/\s+/).filter(w => w.length > 0).length;
    const chars = allText.length;
    const pages = Math.max(1, Math.ceil(words / 275)); // ~275 words per A4 page
    const readingTime = Math.max(1, Math.ceil(words / 200)); // ~200 wpm
    return { words, chars, pages, readingTime };
  }, [localReport]);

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
    return `${docConfig?.marginTop ?? 10}mm ${docConfig?.marginRight ?? 15}mm ${docConfig?.marginBottom ?? 10}mm ${docConfig?.marginLeft ?? 15}mm`;
  };

  const addPage = () => {
    const newPage = { num: localReport.length + 1, text: 'New Section', answerHTML: '<p>Start typing here...</p>' };
    setLocalReport([...localReport, newPage]);
  };

  const handleRemoveBlankSpaces = () => {
    // 1. Clean HTML inside sections
    let cleanedReport = localReport.map(section => {
      let html = section.answerHTML || '';
      html = html.replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '');
      html = html.replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br/>');
      return { ...section, answerHTML: html };
    });

    // 2. Filter out sections that are completely empty
    cleanedReport = cleanedReport.filter(section => {
      const stripped = (section.answerHTML || '').replace(/<[^>]*>?/gm, '').trim();
      // Keep TOC or sections that have actual text
      return section.wizardMode === 'toc' || stripped.length > 0;
    });

    setLocalReport(cleanedReport);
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

  // ─── TOOLBAR BUTTON STYLE HELPER ───
  const tbBtn = (extra = {}) => ({
    ...extra
  });

  // ─── SECTION LABEL STYLE ───
  const sectionLabel = { fontSize: '0.85rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.4rem', marginTop: '0.5rem' };
  const fieldLabel = { fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.2rem' };
  const selectStyle = { marginBottom: '0.6rem', width: '100%', padding: '6px 8px', borderRadius: '6px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' };
  const optStyle = { background: '#1e293b' };

  // Preset color palettes
  const textColors = ['#000000', '#dc2626', '#ea580c', '#16a34a', '#2563eb', '#7c3aed', '#db2777', '#0891b2'];
  const highlightColors = ['transparent', '#fef08a', '#bbf7d0', '#bfdbfe', '#e9d5ff', '#fecdd3', '#fed7aa', '#99f6e4'];

  return (
    <div className="page active editor-layout">
      {/* DISCLAIMER MODAL */}
      <AnimatePresence>
        {showDisclaimer && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="editor-disclaimer-card"
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899)' }}></div>
              <div className="editor-disclaimer-icon-wrapper" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '1rem', borderRadius: '50%' }} className="editor-disclaimer-icon">✨</div>
              </div>
              <h2 className="editor-disclaimer-title" style={{ color: '#f8fafc', marginBottom: '0.5rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Editor Mode Active</h2>
              <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.5', marginBottom: '1.25rem', fontWeight: '500' }}>
                You are viewing the <strong style={{ color: '#f8fafc' }}>Live Editor</strong>. This view is optimized for quick text editing and is <strong style={{ color: '#f8fafc' }}>NOT</strong> the final layout.
              </p>

              <div style={{ background: 'linear-gradient(145deg, rgba(30, 64, 175, 0.2), rgba(139, 92, 246, 0.1))', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '1rem', borderRadius: '16px', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#c084fc', fontWeight: '700', fontSize: '1rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>📄</span> Professional PDF Output
                </div>
                <p style={{ color: '#e2e8f0', fontSize: '0.9rem', margin: 0, lineHeight: '1.5' }}>
                  The backend automatically formats your document into a <strong>professionally styled PDF</strong>. Click <strong style={{ color: '#fff', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>&quot;🖨️ Print Preview&quot;</strong> at the top to see the true result.
                </p>
              </div>

              <div className="mobile-rotation-banner" style={{ display: 'none', background: 'rgba(220, 38, 38, 0.15)', border: '1px solid rgba(220, 38, 38, 0.3)', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
                <div style={{ fontSize: '2rem', animation: 'rotatePhone 2.5s infinite ease-in-out', flexShrink: 0 }}>📱</div>
                <div>
                  <strong style={{ color: '#fca5a5', display: 'block', fontSize: '0.95rem', marginBottom: '4px' }}>Rotate Your Device</strong>
                  <span style={{ color: '#fecaca', fontSize: '0.8rem', lineHeight: '1.4', display: 'block' }}>For the best editing experience on mobile, please rotate your phone to <strong>landscape mode</strong>.</span>
                </div>
              </div>

              <style>{`
                .editor-disclaimer-card {
                  background: rgba(30, 41, 59, 0.95); border: 1px solid rgba(139, 92, 246, 0.4); border-radius: 24px;
                  padding: 2.5rem; max-width: 550px; width: 100%; text-align: center;
                  box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.05);
                  position: relative; overflow: hidden; box-sizing: border-box;
                }
                .editor-disclaimer-title { font-size: 1.75rem; }
                .editor-disclaimer-icon { font-size: 3.5rem; line-height: 1; }
                
                @media (max-width: 768px) { 
                  .mobile-rotation-banner { display: flex !important; } 
                  .editor-disclaimer-card { padding: 1.5rem 1rem; border-radius: 20px; }
                  .editor-disclaimer-title { font-size: 1.4rem; }
                  .editor-disclaimer-icon { font-size: 2.5rem; }
                }
                @keyframes rotatePhone { 0% { transform: rotate(0deg); } 20% { transform: rotate(-90deg); } 80% { transform: rotate(-90deg); } 100% { transform: rotate(0deg); } }
              `}</style>

              <button
                onClick={() => setShowDisclaimer(false)}
                style={{ width: '100%', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white', border: 'none', padding: '1rem 2rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.6)'; }}
                onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.4)'; }}
              >
                Understood, Let&apos;s Edit!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .editor-layout { display: flex; flex-direction: row; height: 100vh; width: 100%; overflow: hidden; background: transparent; position: relative; }
        .editor-sidebar { width: 310px; background: rgba(15, 23, 42, 0.82); backdrop-filter: blur(20px); border-right: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; padding: 1.25rem; overflow-y: auto; color: #f8fafc; box-shadow: 4px 0 25px rgba(0,0,0,0.5); z-index: 50; transition: margin-left 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); flex-shrink: 0; }
        .editor-sidebar.collapsed { margin-left: -310px; }
        .editor-canvas-container { flex: 1; overflow: auto; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding: clamp(1rem, 5vw, 4rem) clamp(0.2rem, 1vw, 0.5rem); position: relative; box-sizing: border-box; }
        .sidebar-toggle-btn { position: absolute; left: ${isSidebarCollapsed ? '1rem' : '320px'}; top: 1.5rem; z-index: 60; background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.15); color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: left 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s; box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
        .sidebar-toggle-btn:hover { transform: scale(1.1); background: rgba(139, 92, 246, 0.8); }
        .toolbar-row { display: flex; flex-wrap: wrap; gap: 3px; padding: 6px; background: rgba(0,0,0,0.4); border-radius: 10px; border: 1px solid rgba(255,255,255,0.06); margin-bottom: 4px; }
        .toolbar-row button { background: rgba(255,255,255,0.06); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; padding: 6px 8px; border-radius: 6px; font-size: 13px; line-height: 1; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); display: flex; align-items: center; justify-content: center; min-width: 30px; position: relative; overflow: hidden; }
        .toolbar-row button:hover { background: rgba(139, 92, 246, 0.3); border-color: rgba(139, 92, 246, 0.6); transform: translateY(-1px); box-shadow: 0 4px 10px rgba(139, 92, 246, 0.2); }
        .toolbar-row button:active { transform: translateY(0); box-shadow: none; background: rgba(139, 92, 246, 0.5); }
        .toolbar-divider { width: 1px; background: rgba(255,255,255,0.12); margin: 2px 4px; align-self: stretch; }
        .color-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 8px; background: rgba(15,23,42,0.95); border: 1px solid rgba(255,255,255,0.15); border-radius: 10px; position: absolute; top: calc(100% + 8px); left: 0; z-index: 100; box-shadow: 0 8px 25px rgba(0,0,0,0.5); }
        .color-swatch { width: 26px; height: 26px; border-radius: 6px; border: 2px solid rgba(255,255,255,0.15); cursor: pointer; transition: transform 0.15s; }
        .color-swatch:hover { transform: scale(1.15); border-color: #8b5cf6; }
        .stat-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .stat-item:last-child { border-bottom: none; }
        .stat-value { font-size: 1.1rem; font-weight: 700; color: #c084fc; }
        .stat-label { font-size: 0.8rem; color: #94a3b8; }
        @media (max-width: 768px) {
          .editor-sidebar { position: fixed; left: 0; top: 0; height: 100vh; transform: translateX(-100%); width: 300px; max-width: 85vw; z-index: 200; }
          .editor-sidebar.open { transform: translateX(0); box-shadow: 8px 0 40px rgba(0,0,0,0.7); }
          .editor-canvas-container { padding: 0.75rem; align-items: flex-start; overflow-x: hidden; }
          .dark-wrapper { padding: 0.75rem !important; margin: 0 auto; min-width: unset; transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: top center; }
          .section-action-bar button { padding: 8px 12px !important; font-size: 1.2rem !important; }
          .sidebar-toggle-btn { display: none !important; }
          .toolbar-row { gap: 2px; padding: 4px; }
          .toolbar-row button { min-width: 28px; padding: 5px 6px; font-size: 12px; }
        }
        @media (max-width: 768px) and (orientation: landscape) {
          .editor-sidebar { width: 310px; max-width: 45vw; }
          .dark-wrapper { max-width: 100%; }
          .editor-canvas-container { padding: 0.5rem; }
          .hide-on-mobile { display: none !important; }
        }
        @media (max-width: 480px) {
          .dark-wrapper { padding: 0.5rem !important; font-size: 14px !important; }
          .editor-canvas-container { padding: 0.5rem; }
        }
        
        .premium-btn {
          font-size: 0.8rem; padding: 6px 12px; white-space: nowrap; border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; gap: 6px; align-items: center; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          backdrop-filter: blur(8px);
        }
        .premium-btn-pdf { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); color: #fca5a5; }
        .premium-btn-pdf:hover { background: rgba(239, 68, 68, 0.2); border-color: rgba(239, 68, 68, 0.4); transform: translateY(-1px); }

        .premium-btn-docx { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); color: #93c5fd; }
        .premium-btn-docx:hover { background: rgba(59, 130, 246, 0.2); border-color: rgba(59, 130, 246, 0.4); transform: translateY(-1px); }

        .premium-btn-preview { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: #e2e8f0; }
        .premium-btn-preview:hover { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.2); transform: translateY(-1px); }

        .premium-email-container { display: flex; align-items: center; gap: 4px; background: rgba(0,0,0,0.2); padding: 4px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); }
        .premium-email-input { padding: 6px 10px; border-radius: 6px; border: 1px solid transparent; background: rgba(255,255,255,0.05); color: #fff; font-size: 0.8rem; width: 240px; outline: none; transition: all 0.2s; }
        .premium-email-input:focus { background: rgba(255,255,255,0.1); border-color: rgba(139, 92, 246, 0.5); }
        .premium-btn-send { background: linear-gradient(135deg, #8b5cf6, #6d28d9); border: none; color: white; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .premium-btn-send:hover { opacity: 0.9; transform: translateY(-1px); }
        .premium-btn-send:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
      `}</style>

      {/* Header Buttons Portal */}
      {headerTarget && createPortal(
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="premium-btn premium-btn-pdf" onClick={onDownloadPdf}>
              <span>📕</span> <span className="hide-on-mobile">PDF</span>
            </button>
            <button className="premium-btn premium-btn-docx" onClick={() => onDownloadDocx(localReport, { textAlign, paragraphIndent, paragraphSpacingBefore, paragraphSpacingAfter })}>
              <span>📝</span> <span className="hide-on-mobile">DOCX</span>
            </button>
            <button className="premium-btn premium-btn-preview" onClick={handlePrintPreview} disabled={isPreviewLoading}>
              {isPreviewLoading ? '⏳' : '🖨️'} <span className="hide-on-mobile">Preview</span>
            </button>
          </div>
          
          <div className="premium-email-container">
            <input className="premium-email-input" type="email" placeholder="Email..." value={emailTo || ''} onChange={(e) => setEmailTo(e.target.value)} />
            <button className="premium-btn-send" onClick={onSendEmail} disabled={emailSending}>
              {emailSending ? '...' : '📧 Send'}
            </button>
          </div>
        </div>,
        headerTarget
      )}

      {/* Mobile Sidebar Backdrop Overlay */}
      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 199, display: 'none'
          }}
          className="mobile-backdrop"
        />
      )}
      <style>{`@media (max-width: 768px) { .mobile-backdrop { display: block !important; } }`}</style>

      {/* Desktop Sidebar Toggle Button */}
      <button
        className="sidebar-toggle-btn"
        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        <span style={{ transform: isSidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
          ⫷
        </span>
      </button>

      {/* ─── LEFT SIDEBAR (Controls & Tools) ─── */}
      <div className={`editor-sidebar ${showSidebar ? 'open' : ''} ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '8px' }}>
          <button 
            className="premium-button" 
            onClick={onBack} 
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.85rem', padding: '6px 14px', borderRadius: '20px', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500', cursor: 'pointer' }}>
            <span style={{ fontSize: '1rem', lineHeight: 1 }}>←</span> Dashboard
          </button>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              onClick={handleSaveToCloud}
              disabled={isSavingCloud || !report?.id}
              style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd', fontSize: '0.75rem', padding: '5px 12px', borderRadius: '20px', cursor: (isSavingCloud || !report?.id) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px', transition: 'all 0.2s', fontWeight: '600' }}
            >
              {isSavingCloud ? '...' : '☁️ Save'}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.75rem', background: 'rgba(16,185,129,0.1)', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(16,185,129,0.2)', fontWeight: '600' }}>
              <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 8px #10b981' }} /> Local
            </div>
          </div>
        </div>

        {/* ═══ RICH-TEXT TOOLBAR (visible when editing) ═══ */}
        {isEditing && (
          <div style={{ marginBottom: '1.5rem' }} onMouseDown={(e) => {
            // Prevent focus loss so formatting commands work on the highlighted text
            if (e.target.closest('button') || e.target.closest('.color-swatch')) {
              e.preventDefault();
            }
          }}>
            {/* Row 1: Core formatting */}
            <div className="toolbar-row">
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('bold')} style={tbBtn({ fontWeight: 'bold' })} title="Bold (Ctrl+B)">B</button>
                <button onClick={() => handleFormatText('italic')} style={tbBtn({ fontStyle: 'italic' })} title="Italic (Ctrl+I)">I</button>
                <button onClick={() => handleFormatText('underline')} style={tbBtn({ textDecoration: 'underline' })} title="Underline (Ctrl+U)">U</button>
                <button onClick={() => handleFormatText('strikeThrough')} style={tbBtn({ textDecoration: 'line-through' })} title="Strikethrough">S̶</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('formatBlock', 'H1')} style={tbBtn({ fontWeight: 'bold' })} title="Heading 1">H1</button>
                <button onClick={() => handleFormatText('formatBlock', 'H2')} style={tbBtn({ fontWeight: 'bold' })} title="Heading 2">H2</button>
                <button onClick={() => handleFormatText('formatBlock', 'H3')} style={tbBtn({ fontWeight: 'bold' })} title="Heading 3">H3</button>
                <button onClick={() => handleFormatText('formatBlock', 'P')} style={tbBtn()} title="Paragraph">P</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('superscript')} style={tbBtn({ fontSize: '11px' })} title="Superscript">X²</button>
                <button onClick={() => handleFormatText('subscript')} style={tbBtn({ fontSize: '11px' })} title="Subscript">X₂</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                {/* Text Color */}
                <div style={{ position: 'relative' }}>
                  <button onClick={() => { setShowTextColorPicker(!showTextColorPicker); setShowHighlightPicker(false); }} style={tbBtn()} title="Text Color">
                    <span style={{ borderBottom: '3px solid #ef4444' }}>A</span>
                  </button>
                  {showTextColorPicker && (
                    <div className="color-grid">
                      {textColors.map(c => (
                        <div key={c} className="color-swatch" style={{ background: c }} onClick={() => { handleFormatText('foreColor', c); setShowTextColorPicker(false); }} />
                      ))}
                    </div>
                  )}
                </div>
                {/* Highlight Color */}
                <div style={{ position: 'relative' }}>
                  <button onClick={() => { setShowHighlightPicker(!showHighlightPicker); setShowTextColorPicker(false); }} style={tbBtn()} title="Highlight">
                    <span style={{ background: '#fef08a', color: '#000', padding: '0 3px', borderRadius: '2px' }}>H</span>
                  </button>
                  {showHighlightPicker && (
                    <div className="color-grid">
                      {highlightColors.map(c => (
                        <div key={c} className="color-swatch" style={{ background: c === 'transparent' ? '#fff' : c, border: c === 'transparent' ? '2px dashed #ccc' : '2px solid rgba(255,255,255,0.15)' }} onClick={() => { handleFormatText('hiliteColor', c); handleFormatText('backColor', c); setShowHighlightPicker(false); }} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="toolbar-row">
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('justifyLeft')} style={tbBtn()} title="Align Left">⫷</button>
                <button onClick={() => handleFormatText('justifyCenter')} style={tbBtn()} title="Align Center">⫸</button>
                <button onClick={() => handleFormatText('justifyRight')} style={tbBtn()} title="Align Right">⫹</button>
                <button onClick={() => handleFormatText('justifyFull')} style={tbBtn()} title="Justify">☰</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('insertOrderedList')} style={tbBtn()} title="Numbered List">1.</button>
                <button onClick={() => handleFormatText('insertUnorderedList')} style={tbBtn()} title="Bullet List">•</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('indent')} style={tbBtn()} title="Indent">→|</button>
                <button onClick={() => handleFormatText('outdent')} style={tbBtn()} title="Outdent">|←</button>
              </div>
              <div className="toolbar-divider" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('insertHorizontalRule')} style={tbBtn()} title="Horizontal Rule">─</button>
                <button onClick={() => handleFormatText('removeFormat')} style={tbBtn()} title="Clear Formatting">✕</button>
              </div>
            </div>

            {/* Row 3: Undo/Redo & Layout */}
            <div className="toolbar-row">
              <div style={{ display: 'flex', gap: '3px' }}>
                <button onClick={() => handleFormatText('undo')} style={tbBtn()} title="Undo (Ctrl+Z)">↶</button>
                <button onClick={() => handleFormatText('redo')} style={tbBtn()} title="Redo (Ctrl+Y)">↷</button>
              </div>
            </div>
          </div>
        )}

        {/* ═══ EDITOR ACTIONS ═══ */}
        <h3 style={sectionLabel}>Editor Actions</h3>

        <div style={{
          position: 'relative',
          marginBottom: '0.75rem',
          width: '100%',
          borderRadius: '22px',
          background: isEditing ? 'linear-gradient(90deg, #10b981, #34d399, #10b981, #10b981)' : 'linear-gradient(90deg, #3b82f6, #a855f7, #ec4899, #3b82f6)',
          backgroundSize: '300% 300%',
          animation: 'lightning-border 3s linear infinite',
          padding: '2px',
          boxShadow: isEditing ? '0 0 20px rgba(16, 185, 129, 0.4)' : '0 0 20px rgba(168, 85, 247, 0.4)'
        }}>
          <style>{`
            @keyframes lightning-border {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
          `}</style>
          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="premium-button" 
            onClick={() => setIsEditing(!isEditing)} 
            style={{ 
              width: '100%', 
              justifyContent: 'center', 
              background: 'linear-gradient(135deg, #1e1e2e, #111118)', 
              border: 'none', 
              borderRadius: '20px',
              padding: '11px 16px',
              color: '#fff',
              fontWeight: 'bold',
              letterSpacing: '0.5px',
              position: 'relative'
            }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>{isEditing ? '✓' : '✏️'}</span>
              <span style={{ 
                color: '#fff',
                textShadow: isEditing ? '0 0 10px rgba(16,185,129,0.5)' : '0 0 10px rgba(168,85,247,0.5)',
                fontWeight: '700',
                letterSpacing: '0.5px'
              }}>
                {isEditing ? 'Done Editing' : 'Enable Live Edit'}
              </span>
            </span>
          </motion.button>
        </div>


        {!isEditing && onAnalyzeQuality && (
          <div style={{
            position: 'relative',
            marginBottom: '1.5rem',
            width: '100%',
            borderRadius: '22px',
            background: 'linear-gradient(90deg, #3b82f6, #a855f7, #ec4899, #3b82f6)',
            backgroundSize: '300% 300%',
            animation: 'lightning-border 3s linear infinite',
            padding: '2px',
            boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)'
          }}>
            <motion.button 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="premium-button" 
              onClick={onAnalyzeQuality} 
              style={{ 
                width: '100%', 
                justifyContent: 'center', 
                background: 'linear-gradient(135deg, #1e1e2e, #111118)', 
                border: 'none', 
                borderRadius: '20px',
                padding: '11px 16px',
                color: '#fff',
                fontWeight: 'bold',
                letterSpacing: '0.5px',
                position: 'relative'
              }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.1rem' }}>✨</span>
                <span style={{ 
                  color: '#fff',
                  textShadow: '0 0 10px rgba(168,85,247,0.5)',
                  fontWeight: '700',
                  letterSpacing: '0.5px'
                }}>
                  AI Quality Analyzer
                </span>
              </span>
            </motion.button>
          </div>
        )}

        {/* ═══ PAGE SETUP ═══ */}
        <h3 style={sectionLabel}>Page Setup</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={showHeadings} onChange={(e) => setShowHeadings(e.target.checked)} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Show Section Headings
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={mobileReflow} onChange={(e) => setMobileReflow(e.target.checked)} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Mobile Reflow (Fill screen)
          </label>
        </div>

        <label style={fieldLabel}>Font Family</label>
        <select className="premium-input" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={selectStyle}>
          <option value="Inter" style={optStyle}>Inter (Sans-serif)</option>
          <option value="'Times New Roman', serif" style={optStyle}>Times New Roman (Serif)</option>
          <option value="Georgia, serif" style={optStyle}>Georgia (Serif)</option>
          <option value="'Garamond', serif" style={optStyle}>Garamond (Serif)</option>
          <option value="'Merriweather', serif" style={optStyle}>Merriweather (Serif)</option>
          <option value="Arial, Helvetica, sans-serif" style={optStyle}>Arial (Sans-serif)</option>
          <option value="'Roboto', sans-serif" style={optStyle}>Roboto (Sans-serif)</option>
          <option value="'Courier New', monospace" style={optStyle}>Courier New (Monospace)</option>
          <option value="'JetBrains Mono', monospace" style={optStyle}>JetBrains Mono (Monospace)</option>
        </select>

        <label style={fieldLabel}>Font Size</label>
        <select className="premium-input" value={fontSize} onChange={(e) => setFontSize(e.target.value)} style={selectStyle}>
          <option value="10pt" style={optStyle}>10pt</option>
          <option value="11pt" style={optStyle}>11pt</option>
          <option value="12pt" style={optStyle}>12pt (Default)</option>
          <option value="13pt" style={optStyle}>13pt</option>
          <option value="14pt" style={optStyle}>14pt</option>
          <option value="16pt" style={optStyle}>16pt</option>
        </select>

        <label style={fieldLabel}>Margins (in mm)</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '0.75rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Top</label>
            <input type="number" className="premium-input" style={{ ...selectStyle, marginBottom: 0, padding: '8px' }} value={docConfig?.marginTop ?? 13} onChange={e => setDocConfig && setDocConfig({ ...docConfig, marginTop: parseInt(e.target.value) || 0 })} />
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Bottom</label>
            <input type="number" className="premium-input" style={{ ...selectStyle, marginBottom: 0, padding: '8px' }} value={docConfig?.marginBottom ?? 13} onChange={e => setDocConfig && setDocConfig({ ...docConfig, marginBottom: parseInt(e.target.value) || 0 })} />
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Left</label>
            <input type="number" className="premium-input" style={{ ...selectStyle, marginBottom: 0, padding: '8px' }} value={docConfig?.marginLeft ?? 13} onChange={e => setDocConfig && setDocConfig({ ...docConfig, marginLeft: parseInt(e.target.value) || 0 })} />
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Right</label>
            <input type="number" className="premium-input" style={{ ...selectStyle, marginBottom: 0, padding: '8px' }} value={docConfig?.marginRight ?? 13} onChange={e => setDocConfig && setDocConfig({ ...docConfig, marginRight: parseInt(e.target.value) || 0 })} />
          </div>
        </div>

        {/* ═══ HEADER / FOOTER EDIT ═══ */}
        <h3 style={sectionLabel}>Header / Footer / Title</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.showHeader ?? true} onChange={(e) => setForm({ ...form, showHeader: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Show Header Document Line
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.showTitle ?? true} onChange={(e) => setForm({ ...form, showTitle: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Show Document Main Title
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.coverPage ?? false} onChange={(e) => setForm({ ...form, coverPage: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Make Title a Cover Page (Page Break after)
          </label>
        </div>

        {form.showHeader !== false && (
          <>
            <label style={fieldLabel}>Header Left</label>
            <input type="text" value={form.headerLeft || ''} onChange={(e) => setForm({ ...form, headerLeft: e.target.value })} placeholder="e.g. Academic Year" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
            <label style={fieldLabel}>Header Right</label>
            <input type="text" value={form.headerRight || ''} onChange={(e) => setForm({ ...form, headerRight: e.target.value })} placeholder="e.g. Subject Name" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
          </>
        )}
        <label style={fieldLabel}>Footer Left</label>
        <input type="text" value={form.footerLeft || ''} onChange={(e) => setForm({ ...form, footerLeft: e.target.value })} placeholder="e.g. Dept of CSE, SIT" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
        <label style={fieldLabel}>Footer Right</label>
        <input type="text" value={form.footerRight ?? 'Page [page]'} onChange={(e) => setForm({ ...form, footerRight: e.target.value })} placeholder="e.g. Page [page]" title="Use [page] to automatically number pages in PDF exports" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
        
        <hr style={{ margin: '0.75rem 0', borderColor: 'rgba(255,255,255,0.08)' }} />

        <label style={fieldLabel}>Line Spacing</label>
        <select className="premium-input" value={lineSpacing} onChange={(e) => setLineSpacing(e.target.value)} style={selectStyle}>
          <option value="1" style={optStyle}>Single (1.0)</option>
          <option value="1.15" style={optStyle}>1.15 (Comfortable)</option>
          <option value="1.5" style={optStyle}>1.5 (Academic)</option>
          <option value="2" style={optStyle}>Double (2.0)</option>
          <option value="2.5" style={optStyle}>Extra Wide (2.5)</option>
        </select>

        <label style={fieldLabel}>Page Border</label>
        <select className="premium-input" value={form.borderStyle || 'none'} onChange={(e) => setForm({ ...form, borderStyle: e.target.value })} style={selectStyle}>
          <option value="none" style={optStyle}>None</option>
          <option value="solid" style={optStyle}>Solid (1px)</option>
          <option value="solid-thick" style={optStyle}>Thick Solid (2px)</option>
          <option value="double" style={optStyle}>Double (4px)</option>
          <option value="dashed" style={optStyle}>Dashed</option>
        </select>

        <label style={fieldLabel}>Text Alignment</label>
        <select className="premium-input" value={textAlign} onChange={(e) => setTextAlign(e.target.value)} style={selectStyle}>
          <option value="left" style={optStyle}>Left Align</option>
          <option value="center" style={optStyle}>Center</option>
          <option value="right" style={optStyle}>Right Align</option>
          <option value="justify" style={optStyle}>Justified</option>
        </select>

        <label style={fieldLabel}>Paragraph Indent</label>
        <select className="premium-input" value={paragraphIndent} onChange={(e) => setParagraphIndent(e.target.value)} style={selectStyle}>
          <option value="0" style={optStyle}>None</option>
          <option value="0.5in" style={optStyle}>0.5 inch (Academic)</option>
          <option value="1in" style={optStyle}>1 inch</option>
        </select>


        <hr style={{ margin: '0.75rem 0', borderColor: 'rgba(255,255,255,0.08)' }} />

        {/* ═══ HEADER / FOOTER EDIT ═══ */}
        <h3 style={sectionLabel}>Header / Footer / Title</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.showHeader ?? true} onChange={(e) => setForm({ ...form, showHeader: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Show Header Document Line
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.showTitle ?? true} onChange={(e) => setForm({ ...form, showTitle: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Show Document Main Title
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.coverPage ?? false} onChange={(e) => setForm({ ...form, coverPage: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Make Title a Cover Page (Page Break after)
          </label>
        </div>

        {form.showHeader !== false && (
          <>
            <label style={fieldLabel}>Header Left</label>
            <input type="text" value={form.headerLeft || ''} onChange={(e) => setForm({ ...form, headerLeft: e.target.value })} placeholder="e.g. Academic Year" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
            <label style={fieldLabel}>Header Right</label>
            <input type="text" value={form.headerRight || ''} onChange={(e) => setForm({ ...form, headerRight: e.target.value })} placeholder="e.g. Subject Name" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
          </>
        )}
        <label style={fieldLabel}>Footer Left</label>
        <input type="text" value={form.footerLeft || ''} onChange={(e) => setForm({ ...form, footerLeft: e.target.value })} placeholder="e.g. Dept of CSE, SIT" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />
        <label style={fieldLabel}>Footer Right</label>
        <input type="text" value={form.footerRight ?? 'Page [page]'} onChange={(e) => setForm({ ...form, footerRight: e.target.value })} placeholder="e.g. Page [page]" title="Use [page] to automatically number pages in PDF exports" style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.3)', color: '#fff', marginBottom: '0.6rem', fontSize: '0.8rem' }} />

        <hr style={{ margin: '0.75rem 0', borderColor: 'rgba(255,255,255,0.08)' }} />


        {/* ═══ SPACING ═══ */}
        <h3 style={sectionLabel}>Spacing</h3>

        <label style={fieldLabel}>Paragraph Spacing (Before)</label>
        <select className="premium-input" value={paragraphSpacingBefore} onChange={(e) => setParagraphSpacingBefore(e.target.value)} style={selectStyle}>
          <option value="0" style={optStyle}>None</option>
          <option value="6px" style={optStyle}>6px (Tight)</option>
          <option value="12px" style={optStyle}>12px (Normal)</option>
          <option value="24px" style={optStyle}>24px (Spacious)</option>
        </select>

        <label style={fieldLabel}>Paragraph Spacing (After)</label>
        <select className="premium-input" value={paragraphSpacingAfter} onChange={(e) => setParagraphSpacingAfter(e.target.value)} style={selectStyle}>
          <option value="0" style={optStyle}>None</option>
          <option value="6px" style={optStyle}>6px (Tight)</option>
          <option value="12px" style={optStyle}>12px (Normal)</option>
          <option value="24px" style={optStyle}>24px (Spacious)</option>
        </select>

        <label style={fieldLabel}>Header Gap</label>
        <select className="premium-input" value={headerGap} onChange={(e) => setHeaderGap(e.target.value)} style={selectStyle}>
          <option value="10px" style={optStyle}>Tight (10px)</option>
          <option value="30px" style={optStyle}>Normal (30px)</option>
          <option value="60px" style={optStyle}>Spacious (60px)</option>
        </select>

        <label style={fieldLabel}>Footer Gap</label>
        <select className="premium-input" value={footerGap} onChange={(e) => setFooterGap(e.target.value)} style={selectStyle}>
          <option value="2rem" style={optStyle}>Tight (2rem)</option>
          <option value="4rem" style={optStyle}>Normal (4rem)</option>
          <option value="8rem" style={optStyle}>Spacious (8rem)</option>
        </select>

        {/* ═══ FORMATTING OPTIONS ═══ */}
        <h3 style={sectionLabel}>Formatting Options</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.preventPageBreaks ?? true} onChange={(e) => setForm({ ...form, preventPageBreaks: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Prevent sections splitting across pages
          </label>
          <label style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.autoNumbering ?? false} onChange={(e) => setForm({ ...form, autoNumbering: e.target.checked })} style={{ accentColor: '#8b5cf6', width: '16px', height: '16px', cursor: 'pointer' }} />
            Auto-number sections (1. 2. 3.)
          </label>
        </div>

        <hr style={{ margin: '0.75rem 0', borderColor: 'rgba(255,255,255,0.08)' }} />

        {/* ═══ STRUCTURE ═══ */}
        <h3 style={sectionLabel}>Structure</h3>
        <button className="premium-button" onClick={addPage} style={{ width: '100%', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px dashed rgba(255,255,255,0.3)', marginBottom: '2rem' }}>+ Add New Section</button>
      </div>

      {/* ─── RIGHT PANEL: A4 CANVAS ─── */}
      <div className="editor-canvas-container" ref={canvasContainerRef} style={{ overflowX: 'auto', padding: mobileReflow ? '0px' : undefined }}>

        {/* Premium Dark Wrapper for Canvas */}
        <div className="dark-wrapper" style={{
          transform: mobileReflow ? 'none' : `scale(${scale})`,
          background: canvasTheme === 'dark' ? 'rgba(30, 30, 40, 0.6)' : 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
          borderRadius: mobileReflow ? '0px' : '16px',
          border: mobileReflow ? 'none' : '1px solid rgba(255,255,255,0.05)',
          padding: mobileReflow ? '0px' : '1rem',
          boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)',
          flexShrink: 0,
          margin: '0 auto',
          width: mobileReflow ? '100%' : 'auto',
          transformOrigin: 'top center'
        }}>
          {/* A4 Document Paper */}
          <div
            id="export-content"
            ref={documentRef}
            style={{
              maxWidth: mobileReflow ? '100%' : '210mm',
              minWidth: mobileReflow ? 'auto' : '210mm',
              width: '100%',
              minHeight: mobileReflow ? '100%' : '297mm',
              background: canvasTheme === 'dark' ? '#1e1e2e' : '#ffffff',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5), 0 0 20px rgba(255,255,255,0.1)',
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              padding: mobileReflow ? '15px' : getMarginCSS(),
              fontFamily: fontFamily,
              fontSize: fontSize,
              lineHeight: lineSpacing,
              color: canvasTheme === 'dark' ? '#e2e8f0' : '#000000',
              boxSizing: 'border-box',
              position: 'relative'
            }}
          >


            {/* Academic Page Border */}
            {form.borderStyle && form.borderStyle !== 'none' && (
              <div style={{
                position: 'absolute',
                top: mobileReflow ? '5px' : '12mm',
                bottom: mobileReflow ? '5px' : '12mm',
                left: mobileReflow ? '5px' : '12mm',
                right: mobileReflow ? '5px' : '12mm',
                border: getBorderCSS(),
                pointerEvents: 'none',
                zIndex: 10
              }} />
            )}

            {/* Header Zone */}
            {form.showHeader !== false && (
              <div className="report-header" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1.5px solid ${canvasTheme === 'dark' ? '#94a3b8' : '#000000'}`, paddingBottom: '10px', marginBottom: headerGap, color: canvasTheme === 'dark' ? '#cbd5e1' : '#000000', fontSize: '10pt', fontFamily: 'sans-serif' }}>
                <span contentEditable={isEditing} suppressContentEditableWarning onBlur={(e) => setForm({ ...form, headerLeft: e.target.innerText })}>{form.headerLeft || 'AssignAI Academic Document'}</span>
                <span contentEditable={isEditing} suppressContentEditableWarning onBlur={(e) => setForm({ ...form, headerRight: e.target.innerText })}>{form.headerRight || form.subject || 'Assignment'}</span>
              </div>
            )}

            {form.showTitle !== false && (
              <h1
                contentEditable={isEditing}
                suppressContentEditableWarning
                onBlur={(e) => setForm({ ...form, title: e.target.innerText })}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && e.currentTarget.innerText.trim() === '') {
                    e.preventDefault();
                    setForm({ ...form, showTitle: false });
                  }
                }}
                style={{ textAlign: 'center', fontSize: '24pt', fontWeight: '900', marginBottom: '2.5rem', color: canvasTheme === 'dark' ? '#f1f5f9' : '#000000', lineHeight: 1.3, minHeight: isEditing ? '35px' : '0' }}
              >
                {form.title || (isEditing ? '' : (form.subject || 'AI Document'))}
              </h1>
            )}

            {/* If Cover Page is checked, force a page break after the title block */}
            {form.showTitle !== false && form.coverPage && (
              <div className="visual-page-break" style={{ pageBreakAfter: 'always', breakAfter: 'page' }}></div>
            )}

            <style>{`
              .section-wrapper { position: relative; border-radius: 8px; transition: background 0.2s; }
              .section-wrapper:hover { background: ${isEditing ? (canvasTheme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)') : 'transparent'}; }
              .section-action-bar { opacity: 0; transition: all 0.2s ease-in-out; position: absolute; top: 10px; right: 10px; display: flex; gap: 5px; zIndex: 50; pointer-events: none; background: rgba(255,255,255,0.9); padding: 4px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
              .section-wrapper:focus-within .section-action-bar { opacity: 1; transform: translateY(0); pointer-events: auto; }
              .section-wrapper [contenteditable="true"] { outline: none !important; }
              .section-wrapper [contenteditable="true"]:focus { 
                outline: none !important; 
              }
              @media print {
                .section-action-bar { display: none !important; }
                .section-wrapper { background: transparent !important; border: none !important; margin-bottom: 0 !important; padding-bottom: 0 !important; }
                .section-wrapper::after { display: none !important; }
                [contenteditable="true"] { outline: none !important; background: transparent !important; padding: 0 !important; }
                body { background: #fff !important; }
                .editor-sidebar { display: none !important; }
              }
              @media screen {
                .visual-page-break {
                  border-bottom: 2px dashed rgba(148, 163, 184, 0.4) !important;
                  margin-bottom: 3rem !important;
                  padding-bottom: 3rem !important;
                  position: relative;
                }
                .visual-page-break::after {
                  content: "✂️ Visual Section Break";
                  position: absolute;
                  bottom: -12px;
                  left: 50%;
                  transform: translateX(-50%);
                  background: #f8fafc;
                  padding: 4px 12px;
                  color: #64748b;
                  font-size: 11px;
                  border-radius: 12px;
                  border: 1px solid rgba(148, 163, 184, 0.4);
                  font-family: sans-serif;
                }
              }
              #export-content p {
                margin-top: ${paragraphSpacingBefore} !important;
                margin-bottom: ${paragraphSpacingAfter} !important;
                text-indent: ${paragraphIndent} !important;
              }
            `}</style>

            {/* Report Sections */}
            {localReport.map((a, i) => {
              // Calculate section number (ignore TOC and un-numbered things)
              const isStandardSection = a.wizardMode !== 'toc';
              const sectionIndex = form.autoNumbering && isStandardSection
                ? localReport.slice(0, i + 1).filter(s => s.wizardMode !== 'toc').length
                : null;

              const sectionTitle = form.autoNumbering && isStandardSection && a.heading
                ? `${sectionIndex}. ${a.heading.replace(/^[\d\.]+\s*/, '')}`
                : a.heading;

              // Only apply pageBreakInside avoid if the global toggle is ON and it's NOT the TOC
              const shouldAvoidBreak = (form.preventPageBreaks !== false) && (a.wizardMode !== 'toc');

              return (
                <div key={i} id={`section-${i}`} className={`section-wrapper ${i !== localReport.length - 1 && (!form.coverPage || i > 0) ? 'visual-page-break' : ''}`} style={{ marginBottom: showHeadings ? '2.5rem' : '1rem', breakInside: shouldAvoidBreak ? 'avoid' : 'auto', pageBreakInside: shouldAvoidBreak ? 'avoid' : 'auto', padding: isEditing ? '10px' : '0' }}>

                  {isEditing && (
                    <div className="section-action-bar">
                      <button onClick={() => movePage(i, 'up')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', color: '#000' }}>↑</button>
                      <button onClick={() => movePage(i, 'down')} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', color: '#000' }}>↓</button>
                      <button onClick={() => removePage(i)} style={{ border: '1px solid #fca5a5', background: '#fee2e2', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', padding: '4px 8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>✕</button>
                    </div>
                  )}

                  {showHeadings && (
                    <h3
                      className="chapter-title"
                      contentEditable={isEditing}
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        let newHeading = e.currentTarget.innerText;
                        if (form.autoNumbering && isStandardSection) {
                          newHeading = newHeading.replace(new RegExp(`^${sectionIndex}\\\\.?\\\\s*`), '');
                        }
                        updateSection(i, 'heading', newHeading);
                        updateSection(i, 'text', newHeading);
                      }}
                      style={{ fontSize: '16pt', fontWeight: 'bold', marginBottom: '1rem', color: canvasTheme === 'dark' ? '#e2e8f0' : '#000000' }}
                    >
                      {form.autoNumbering && isStandardSection
                        ? `${sectionIndex}. ${(a.text || `Section ${i + 1}`).replace(/^[\d\.]+\s*/, '')}`
                        : (a.text || `Section ${i + 1}`)
                      }
                    </h3>
                  )}

                  <div
                    className="chapter-content"
                    contentEditable={isEditing}
                    suppressContentEditableWarning
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && e.currentTarget.innerText.trim() === '') {
                        e.preventDefault();
                        removePage(i);
                      }
                    }}
                    onBlur={(e) => updateSection(i, 'answerHTML', e.currentTarget.innerHTML)}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(a.answerHTML || '<p>Content will appear here...</p>') }}
                    style={{
                      textAlign: textAlign,
                      outline: 'none',
                      padding: isEditing ? '1rem' : '0',
                      background: 'transparent',
                      borderRadius: isEditing ? '8px' : '0',
                      minHeight: isEditing ? '60px' : 'auto',
                      transition: 'all 0.2s',
                      color: canvasTheme === 'dark' ? '#e2e8f0' : '#000000'
                    }}
                  />
                </div>
              );
            })}

            {/* Footer Zone */}
            {form.showFooter !== false && (
              <div className="report-footer" style={{ marginTop: footerGap, display: 'flex', justifyContent: 'space-between', borderTop: `1.5px solid ${canvasTheme === 'dark' ? '#94a3b8' : '#000000'}`, paddingTop: '10px', color: canvasTheme === 'dark' ? '#cbd5e1' : '#000000', fontSize: '10pt', fontFamily: 'sans-serif' }}>
                <span contentEditable={isEditing} suppressContentEditableWarning onBlur={(e) => setForm({ ...form, footerLeft: e.target.innerText })}>{form.footerLeft || `Dept of ${form.dept || 'Computer Science'}, ${form.inst || 'University'}`}</span>
                <span contentEditable={isEditing} suppressContentEditableWarning onBlur={(e) => setForm({ ...form, footerRight: e.target.innerText })}>{form.footerRight || 'Page 1'}</span>
              </div>
            )}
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
      {/* ─── AI QUALITY ANALYZER SIDEBAR ─── */}
      <style>{`
        @keyframes spinAnalyzer { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
      <div style={{
        position: 'fixed',
        top: 0,
        right: qualityAnalysis.visible ? '0' : '-450px',
        width: '450px',
        height: '100vh',
        background: '#fff',
        boxShadow: '-5px 0 25px rgba(0,0,0,0.2)',
        zIndex: 1050,
        transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #ec4899, #be185d)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>✨ Quality Analysis</h3>
          <button onClick={() => setQualityAnalysis({ ...qualityAnalysis, visible: false })} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer', opacity: 0.8 }}>✕</button>
        </div>
        <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto', color: '#334155', lineHeight: '1.6', fontSize: '0.95rem' }}>
          {qualityAnalysis.isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
              <div style={{ border: '4px solid rgba(236,72,153,0.2)', borderTop: '4px solid #ec4899', borderRadius: '50%', width: '40px', height: '40px', animation: 'spinAnalyzer 1s linear infinite' }}></div>
              <p style={{ color: '#64748b', fontWeight: '500' }}>Analyzing document quality...</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {qualityAnalysis.data?.match(/Strengths/i) && qualityAnalysis.data?.match(/Areas for Improvement/i) ? (
                <>
                  <div style={{ background: 'rgba(236,72,153,0.05)', border: '1px solid rgba(236,72,153,0.2)', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ color: '#be185d', marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>✨ Quality Score</h4>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ec4899' }}>
                      {qualityAnalysis.data?.match(/Quality Score.*?(\d+)/i)?.[1] || 'N/A'}/100
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ color: '#0f172a', marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>👍 Strengths</h4>
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml((qualityAnalysis.data?.split(/Strengths/i)[1]?.split(/Areas for Improvement/i)[0] || '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')) }} />
                  </div>

                  <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ color: '#9f1239', marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🔧 Areas for Improvement</h4>
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml((qualityAnalysis.data?.split(/Areas for Improvement/i)[1] || '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')) }} />
                  </div>
                </>
              ) : (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                  <h4 style={{ color: '#0f172a', marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>✨ Full Analysis</h4>
                  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(qualityAnalysis.data?.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') || '') }} />
                </div>
              )}

              {onOptimize && (
                <button
                  onClick={onOptimize}
                  disabled={isOptimizing}
                  style={{
                    marginTop: '1rem',
                    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                    color: '#fff',
                    border: 'none',
                    padding: '1rem',
                    borderRadius: '8px',
                    cursor: isOptimizing ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { if (!isOptimizing) e.currentTarget.style.transform = 'scale(1.02)' }}
                  onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
                >
                  {isOptimizing ? '⚡ Optimizing Document...' : '✨ Auto-Optimize Document'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* FULL SCREEN PRINT PREVIEW MODAL */}
      <AnimatePresence>
        {previewPdfUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', zIndex: 99999, display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ padding: '1rem 2rem', background: '#0f172a', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                  onClick={() => setPreviewPdfUrl(null)}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                  onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
                  onMouseOut={(e) => { e.currentTarget.style.background = 'transparent' }}
                >
                  ← Back to Editor
                </button>
                <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🖨️ Print Preview <span style={{ fontSize: '0.8rem', background: '#3b82f6', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Exact PDF Fidelity</span></h3>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                {onDownloadDocx && (
                  <button onClick={() => onDownloadDocx(localReport)} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', border: 'none', color: 'white', padding: '0.6rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)', transition: 'transform 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    📝 Download DOCX
                  </button>
                )}
                <button onClick={() => {
                  const a = document.createElement('a');
                  a.href = previewPdfUrl;
                  a.download = `${form?.subject || 'Report'}_AssignAI.pdf`;
                  a.click();
                }} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: 'white', padding: '0.6rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)', transition: 'transform 0.2s' }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  ↓ Download PDF
                </button>
              </div>
            </div>
            <div style={{ flex: 1, padding: '2rem', display: 'flex', justifyContent: 'center', background: '#1e293b', overflow: 'hidden' }}>
              <iframe
                src={previewPdfUrl}
                style={{ width: '100%', maxWidth: '1200px', height: '100%', border: 'none', background: '#fff', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}
                title="PDF Preview"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
