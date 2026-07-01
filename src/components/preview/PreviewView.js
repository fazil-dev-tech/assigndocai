import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PreviewView({
  view,
  report,
  user,
  form,
  setForm,
  setReport,
  layoutDensity,
  setLayoutDensity,
  emailTo,
  setEmailTo,
  emailSending,
  sendEmail,
  isEditing,
  setIsEditing,
  handleRerollSingle,
  showUnits,
  showQNums,
  wizardMode,
  DOMPurify,
  setView,
  handleDownload,
  handleAIAnalysis,
  downloadProjectBoilerplate,
  toast,
  handleFormatText
}) {
  const [mobileScale, setMobileScale] = useState(1);
  const containerRef = useRef(null);

  useEffect(() => {
    const calculateScale = () => {
      if (!containerRef.current) return;
      const width = window.innerWidth;
      if (width <= 850) {
        // Adjust for padding (e.g. 16px to 32px depending on screen)
        const padding = width <= 480 ? 16 : 32;
        const availableWidth = width - padding;
        setMobileScale(Math.min(1, availableWidth / 794));
      } else {
        setMobileScale(1);
      }
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, []);

  return (
    <>
      <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', padding: '2rem', boxSizing: 'border-box', overflow: 'visible' }}>

        <div className="preview-actions-bar" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="preview-btn-group" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={() => setView('dashboard')}>← Back</button>
            <button className="btn btn-primary" onClick={() => handleDownload('pdf')}>📕 Download PDF</button>
            <button className="btn btn-primary" onClick={() => handleDownload('docx')} style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>📝</span> Export True DOCX
            </button>
            <a href="/SIT_Front_Page.docx" download className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', background: 'rgba(255,255,255,0.05)' }}>
              📄 SIT Front Page
            </a>
            <button
              className="btn btn-secondary"
              onClick={handleAIAnalysis}
              style={{ background: 'rgba(124, 58, 237, 0.2)', border: '1px solid rgba(124, 58, 237, 0.4)', color: '#ddd', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              🔬 AI Quality Analyzer
            </button>
            {wizardMode === 'project_assignment' && (
              <button
                className="btn btn-secondary"
                onClick={downloadProjectBoilerplate}
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#fff',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>📦</span> Boilerplate (.zip)
              </button>
            )}
            <button className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setIsEditing(!isEditing); toast(isEditing ? 'Live Edit Mode Disabled' : 'Live Edit Mode Enabled! You can now type directly on the document.', 'info'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>{isEditing ? '🔒' : '✏️'}</span> {isEditing ? 'Lock Editing' : 'Live Edit'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: '0.5rem' }}>
                          <span style={{ fontSize: '0.85rem', color: '#a0aec0' }}>Font:</span>
                          <select
                            className="form-control"
                            value={form.fontFamily || 'Times New Roman'}
                            onChange={(e) => {
                              setForm(prev => ({ ...prev, fontFamily: e.target.value }));
                              toast(`Font changed to ${e.target.value}`, 'success');
                            }}
                            style={{
                              background: 'rgba(0,0,0,0.5)',
                              color: '#fff',
                              borderColor: 'rgba(255,255,255,0.2)',
                              borderRadius: 'var(--radius-md)',
                              padding: '0.4rem 0.8rem',
                              cursor: 'pointer',
                              fontSize: '0.9rem',
                              width: 'auto',
                              minWidth: '150px'
                            }}
                          >
                            <option value="Times New Roman" style={{ background: '#1a1025' }}>Times New Roman</option>
                            <option value="Arial" style={{ background: '#1a1025' }}>Arial</option>
                            <option value="Courier New" style={{ background: '#1a1025' }}>Courier New</option>
                            <option value="Georgia" style={{ background: '#1a1025' }}>Georgia</option>
                            <option value="Handwritten" style={{ background: '#1a1025' }}>Handwritten (Caveat)</option>
                            <option value="Architects Daughter" style={{ background: '#1a1025' }}>Architects Daughter</option>
                          </select>
                        </div>

                        <AnimatePresence>
                          {isEditing && (
                            <motion.div
                              initial={{ opacity: 0, width: 0, x: -20 }}
                              animate={{ opacity: 1, width: 'auto', x: 0 }}
                              exit={{ opacity: 0, width: 0, x: -20 }}
                              style={{
                                display: 'flex',
                                gap: '0.25rem',
                                background: 'rgba(0,0,0,0.4)',
                                padding: '0.25rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--accent)',
                                boxShadow: '0 0 15px rgba(236,72,153,0.3)',
                                marginLeft: '0.5rem'
                              }}
                            >
                              <button className="btn btn-secondary" onClick={() => handleFormatText('bold')} title="Bold" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', fontWeight: 'bold' }}>B</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('italic')} title="Italic" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', fontStyle: 'italic' }}>I</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('underline')} title="Underline" style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1.1rem', textDecoration: 'underline' }}>U</button>
                              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)', margin: '0 0.5rem' }}></div>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyLeft')} title="Align Left" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>⇤</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyCenter')} title="Align Center" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>↔</button>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('justifyRight')} title="Align Right" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '1rem' }}>⇥</button>
                              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)', margin: '0 0.5rem' }}></div>
                              <button className="btn btn-secondary" onClick={() => handleFormatText('removeFormat')} title="Clear Formatting" style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', color: '#f87171' }}>Tₓ</button>
                              <button className="btn btn-secondary" onClick={() => {
                                const next = layoutDensity === 'standard' ? 'compact' : 'standard';
                                setLayoutDensity(next);
                                toast(`Layout switched to ${next} density`, 'success');
                              }} style={{ padding: '0.4rem 0.6rem', border: 'none', background: 'transparent', fontSize: '0.85rem', color: '#60a5fa', marginLeft: '0.25rem' }}>
                                {layoutDensity === 'standard' ? '↙️ Shrink' : '↗️ Standard'}
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <div className="preview-email-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
                        <input type="email" className="form-control" placeholder="email@uni.edu" value={emailTo} onChange={e => setEmailTo(e.target.value)} style={{ maxWidth: '300px', width: '100%' }} />
                        <button className="btn btn-secondary" onClick={sendEmail} disabled={emailSending} style={{ flexShrink: 0 }}>{emailSending ? '⏳ Sending...' : '✉️ Email PDF'}</button>
                      </div>
                    </div>

                    {/* A4 Professional Preview Workspace */}
                    <div className="report-page-container" style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      backdropFilter: 'blur(10px)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.5)',
                      width: '100%',
                      overflow: 'visible',
                      WebkitOverflowScrolling: 'touch',
                      flex: 1
                    }} ref={containerRef}>
                      <div className="preview-container-inner" style={{ display: 'flex', width: '100%', justifyContent: 'center', padding: '2rem 0.5rem 5rem 0.5rem' }}>
                        <div id="report-preview-content" className={`a4-container ${layoutDensity === 'compact' ? 'compact-density' : ''}`} style={{
                          margin: 0,
                          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.3)',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          transformOrigin: 'top center',
                          transform: mobileScale !== 1 ? `scale(${mobileScale})` : undefined,
                          marginBottom: mobileScale !== 1 ? `-${1122.5 * (1 - mobileScale)}px` : undefined,
                          position: 'relative',
                          fontFamily: form.fontFamily === 'Handwritten' ? "'Caveat', cursive" : (form.fontFamily === 'Architects Daughter' ? "'Architects Daughter', cursive" : form.fontFamily || '"Times New Roman", Times, serif')
                        }}>

                          {/* ── CONTINUOUS DOCUMENT ── */}
                          <div className="report-document" style={{ borderRadius: '4px', overflow: 'hidden' }}>

                            {/* Single HTML header for screen preview (hidden during PDF export) */}
                            <div className={`report-header ${isEditing ? 'is-editing' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1.5px solid ${wizardMode === 'project_assignment' ? '#10b981' : (wizardMode === 'question_paper' ? '#1d4ed8' : '#8b0000')}`, paddingBottom: '5px', marginBottom: '15px' }}>
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, headerLeft: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.headerLeft !== undefined ? form.headerLeft : `Academic year - ${form.year || '2025-26'}`) }}
                              />
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, headerRight: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.headerRight !== undefined ? form.headerRight : (form.subject?.split(' | Student:')[0] || '')) }}
                              />
                            </div>

                            <div className="report-body">
                              {report.answers.map((a, i) => {
                                const isNewUnit = i === 0 || a.unit !== report.answers[i - 1].unit;
                                return (
                                  <React.Fragment key={i}>
                                    {/* 1. QUESTION PAPER FORMAT */}
                                    {wizardMode === 'question_paper' && (
                                      <div className={`question-block ${isNewUnit && i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative' }}>
                                        {isEditing && (
                                          <button
                                            className="btn btn-secondary"
                                            style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }}
                                            onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}
                                          >
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        {showUnits && isNewUnit && a.unit && (
                                          <h1 className="unit-heading avoid-break" style={{ textAlign: 'center', fontSize: '18pt', marginTop: '0px', marginBottom: '10pt', textTransform: 'uppercase', fontFamily: 'inherit', fontWeight: 'bold', color: '#000', pageBreakAfter: 'avoid' }}>
                                            {a.unit}
                                          </h1>
                                        )}
                                        <div style={{ marginBottom: '1.5rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid' }}>
                                          <p className="q-heading" style={{ fontFamily: 'inherit', fontSize: '13pt', margin: '0 0 1rem 0', lineHeight: '1.4', pageBreakAfter: 'avoid' }}>
                                            {showQNums && (
                                              <em style={{ color: '#2b6cb0', fontWeight: 'bold', marginRight: '6px' }}>Q{a.num || i + 1}:</em>
                                            )}
                                            <strong style={{ color: '#000' }}>{a.text}</strong>
                                          </p>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}

                                    {/* 2. PROFESSIONAL REPORT FORMAT */}
                                    {wizardMode === 'professional_report' && (
                                      <div className={`chapter-block ${i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative', pageBreakBefore: i !== 0 ? 'always' : 'auto' }}>
                                        {isEditing && (
                                          <button className="btn btn-secondary" style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }} onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}>
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        <div style={{ marginBottom: '2rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid', textAlign: 'center' }}>
                                          {!a.isAbstract && !a.isTOC && (
                                            <div style={{ fontSize: '14pt', color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.5rem', fontFamily: 'sans-serif' }}>
                                              Chapter {a.num}
                                            </div>
                                          )}
                                          <h2 className="chapter-heading" style={{ fontFamily: 'Georgia, serif', fontSize: '24pt', margin: '0', color: '#0f172a', fontWeight: 'bold' }}>
                                            {a.text}
                                          </h2>
                                          <div style={{ width: '50px', height: '3px', background: '#ec4899', margin: '1rem auto' }}></div>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} style={{ fontFamily: 'Georgia, serif', fontSize: '12pt', lineHeight: '1.8' }} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}

                                    {/* 3. PROJECT ASSIGNMENT FORMAT */}
                                    {wizardMode === 'project_assignment' && (
                                      <div className={`tech-block ${i !== 0 ? 'new-unit-break' : ''}`} style={{ position: 'relative', marginBottom: '3rem', pageBreakBefore: i !== 0 ? 'always' : 'auto' }}>
                                        {isEditing && (
                                          <button className="btn btn-secondary" style={{ position: 'absolute', top: '-10px', right: '0px', fontSize: '0.8rem', padding: '4px 8px', zIndex: 10, background: 'var(--bg-card)', borderColor: 'var(--accent)' }} onClick={(e) => { e.stopPropagation(); handleRerollSingle(i); }}>
                                            🔄 Reroll AI
                                          </button>
                                        )}
                                        <div style={{ marginBottom: '1.5rem', pageBreakInside: 'avoid', pageBreakAfter: 'avoid', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                                          <h2 className="tech-heading" style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '18pt', margin: '0', color: '#0f172a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <span style={{ background: '#10b981', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '12pt' }}>
                                              {a.isArch ? 'SYS' : `STEP ${a.num}`}
                                            </span>
                                            {a.text}
                                          </h2>
                                        </div>
                                        <div className={`report-content ${isEditing ? 'is-editing' : ''}`} style={{ fontFamily: 'system-ui, sans-serif', fontSize: '11pt', lineHeight: '1.6' }} contentEditable={isEditing} suppressContentEditableWarning={true} onBlur={(e) => { if (!isEditing) return; const newHtml = e.currentTarget.innerHTML; const newAnswers = [...report.answers]; newAnswers[i].answerHTML = newHtml; setReport({ ...report, answers: newAnswers }); }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.answerHTML || 'Error generating answer. Please try again.') }} />
                                      </div>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>

                            {/* Single HTML footer for screen preview (hidden during PDF export) */}
                            <div className={`report-footer ${isEditing ? 'is-editing' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1.5px solid ${wizardMode === 'project_assignment' ? '#10b981' : (wizardMode === 'question_paper' ? '#1d4ed8' : '#8b0000')}`, paddingTop: '5px', marginTop: '25px' }}>
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, footerLeft: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.footerLeft !== undefined ? form.footerLeft : `Dept of ${form.dept || ''}, ${form.inst || ''}`) }}
                              />
                              <span
                                contentEditable={isEditing}
                                suppressContentEditableWarning={true}
                                onBlur={(e) => { if (isEditing) setForm({ ...form, footerRight: e.currentTarget.innerText }) }}
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.footerRight !== undefined ? form.footerRight : 'Page Preview') }}
                              />
                            </div>

                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </>
  );
}
