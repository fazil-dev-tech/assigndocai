import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { saveAs } from 'file-saver';
import DocumentEditor from '../editor/DocumentEditor';
import AILoadingOverlay from './shared/AILoadingOverlay';
import { fetchSecure } from '@/utils/fetchSecure';

const LogEntry = React.memo(({ log }) => {
  const [time] = useState(() => {
    const d = new Date();
    const hrs = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    const secs = d.getSeconds().toString().padStart(2, '0');
    const ms = d.getMilliseconds().toString().padStart(3, '0');
    return `${hrs}:${mins}:${secs}.${ms}`;
  });
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} style={{ marginBottom: '0.75rem', lineHeight: 1.6, display: 'flex', gap: '12px' }}>
      <span style={{ color: '#94a3b8', flexShrink: 0 }}>[{time}]</span> 
      {log.includes('Error') || log.includes('Failed') ? <span style={{ color: '#ef4444', fontWeight: 'bold', overflowWrap: 'break-word', whiteSpace: 'pre-wrap', flex: 1 }}>{log}</span> : 
       log.includes('Queueing') || log.includes('Waiting') || log.includes('SYSTEM') || log.includes('TARGET') || log.includes('MODE') ? <span style={{ color: '#d97706', overflowWrap: 'break-word', whiteSpace: 'pre-wrap', flex: 1 }}>{log}</span> : 
       log.includes('Complete') || log.includes('✅') || log.includes('🎉') ? <span style={{ color: '#10b981', fontWeight: 'bold', overflowWrap: 'break-word', whiteSpace: 'pre-wrap', flex: 1 }}>{log}</span> : 
       <span style={{ overflowWrap: 'break-word', whiteSpace: 'pre-wrap', flex: 1 }}>{log}</span>}
    </motion.div>
  );
});
LogEntry.displayName = 'LogEntry';

export default function BatchWizard({
  batchStep,
  setBatchStep,
  batchMode,
  setBatchMode,
  form,
  updateForm,
  includeImages,
  setIncludeImages,
  setView,
  toast,
  handleFile,
  isExtracting,
  extractedQuestions,
  setExtractedQuestions,
  uploadedFile,
  handleCSVUpload,
  downloadCSVTemplate,
  batchStudents,
  setBatchStudents,
  startBatchGeneration,
  isBatchGenerating,
  batchProgress,
  batchLogs,
  batchZipBlob,
  batchReports,
  setBatchReports,
  compileBatchZip,
  isAnalyzingCSV,
  docConfig,
  setDocConfig
}) {
  const [reviewStudentIndex, setReviewStudentIndex] = useState(0);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [batchLogs]);

  // Ultra-Thin Milky White & Crimson Red Theme Variables
  const theme = {
    bgGlass: 'rgba(255, 255, 255, 0.85)',
    borderCrimson: '1px solid rgba(225, 29, 72, 0.2)',
    crimsonPrimary: '#e11d48',
    crimsonDark: '#be123c',
    crimsonLight: '#ffe4e6',
    textDark: '#0f172a',
    textMuted: '#475569',
    shadowBase: '0 10px 40px rgba(0, 0, 0, 0.05)',
    shadowCrimson: '0 10px 30px rgba(225, 29, 72, 0.15)',
    gradientCrimson: 'linear-gradient(135deg, #e11d48, #be123c)'
  };

  const buttonStyle = {
    background: theme.gradientCrimson,
    color: '#fff',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: theme.shadowCrimson,
    transition: 'all 0.3s ease'
  };

  const buttonBackStyle = {
    background: 'transparent',
    color: theme.textMuted,
    border: `1px solid ${theme.textMuted}`,
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    border: '1px solid rgba(0,0,0,0.1)',
    background: 'rgba(255,255,255,0.9)',
    color: theme.textDark,
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: theme.textDark,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  return (
    <motion.div className="page active" key="batch-wizard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .batch-input:focus {
          border-color: #e11d48 !important;
          outline: none !important;
          box-shadow: 0 0 0 3px rgba(225, 29, 72, 0.2) !important;
        }
        .batch-checkbox {
          accent-color: #e11d48 !important;
        }
        
        /* Mobile responsive layout for Batch Editor (Step 5) */
        @media (max-width: 768px) {
          .batch-editor-layout {
            flex-direction: column !important;
            gap: 0.75rem !important;
            padding: 0.5rem !important;
            border-radius: 16px !important;
            height: calc(100vh - 150px) !important; 
          }
          .batch-identities-sidebar {
            width: 100% !important;
            height: 90px !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            padding: 0.5rem !important;
            align-items: center;
            border-radius: 12px !important;
          }
          .batch-identities-title {
            writing-mode: vertical-rl;
            transform: rotate(180deg);
            margin: 0 !important;
            padding: 0 0.5rem 0 0 !important;
            font-size: 0.7rem !important;
            text-align: center;
          }
          .batch-identity-card {
            width: 150px !important;
            min-width: 150px !important;
            height: 100% !important;
            justify-content: center !important;
            padding: 0.5rem !important;
          }
          .stepper {
            flex-wrap: wrap !important;
            justify-content: center !important;
            gap: 1rem !important;
            padding: 1rem !important;
          }
          .step-label {
            display: none !important; /* Hide labels on mobile to save space */
          }
          .responsive-pad {
            padding: 1.5rem !important;
            margin: 1rem auto !important;
            width: calc(100% - 2rem) !important;
          }
          .mobile-stack {
            flex-direction: column !important;
          }
          .grid-mobile-stack {
            grid-template-columns: 1fr !important;
          }
          .header-footer-grid {
            grid-template-columns: 1fr !important;
          }
          .mobile-actions {
            flex-direction: column !important;
          }
          .mobile-actions button {
            width: 100% !important;
          }
        }
      `}</style>
      
      {/* Crimson Stepper */}
      <div className="stepper" style={{ background: theme.bgGlass, backdropFilter: 'blur(10px)', borderBottom: theme.borderCrimson }}>
        {['Details', 'Questions', 'Class CSV', 'Review', 'Generate'].map((label, i) => (
          <div key={i} className={`step ${batchStep === i ? 'active' : ''} ${batchStep > i ? 'done' : ''}`}>
            <div className="step-dot" style={{ 
              background: batchStep >= i ? theme.crimsonPrimary : '#fff', 
              color: batchStep >= i ? '#fff' : theme.textMuted,
              border: batchStep >= i ? 'none' : '2px solid rgba(0,0,0,0.1)',
              boxShadow: batchStep === i ? `0 0 0 4px ${theme.crimsonLight}` : 'none'
            }}>{batchStep > i ? '✓' : i + 1}</div>
            <div className="step-label" style={{ color: batchStep >= i ? theme.crimsonPrimary : theme.textMuted, fontWeight: batchStep === i ? '800' : '600' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* STEP 0: Details */}
      {batchStep === 0 && (
        <div className="stagger-enter responsive-card responsive-pad" style={{ maxWidth: '700px', margin: '2rem auto', width: '100%', padding: '3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', borderRadius: '24px', border: theme.borderCrimson, boxShadow: theme.shadowBase }}>
          <h2 style={{ marginBottom: '1.5rem', color: theme.crimsonPrimary, fontWeight: '900', letterSpacing: '-0.5px' }}>Batch Architecture Details</h2>
          
          <div style={{ background: theme.crimsonLight, padding: '1.5rem', borderRadius: '16px', marginBottom: '2.5rem', border: theme.borderCrimson }}>
            <label style={{...labelStyle, color: theme.crimsonDark, marginBottom: '0.75rem'}}>🪄 Enhance Inputs (Magic Fill)</label>
            <div className="mobile-stack" style={{ display: 'flex', gap: '1rem' }}>
              <input id="magicFillInputBatch" className="batch-input" placeholder="Enter a rough idea (e.g. 'Cloud computing evolution')" style={{...inputStyle, flex: 1, background: '#fff'}} />
              <button onClick={async (e) => {
                const btn = e.currentTarget;
                const input = document.getElementById('magicFillInputBatch').value;
                if (!input) return typeof toast === 'function' ? toast('Please enter an idea first', 'error') : console.error('Enter an idea');
                const originalText = btn.innerHTML;
                btn.innerHTML = '🪄 Thinking...';
                btn.style.opacity = 0.8;
                btn.disabled = true;
                try {
                  const res = await fetchSecure('/api/copilot/magic-fill', {
                    method: 'POST',
                    body: JSON.stringify({ topic: input })
                  });
                  const data = await res.json();
                  if (data.metadata) {
                    updateForm('title', data.metadata.title || form.title);
                    updateForm('subject', data.metadata.subject || form.subject);
                    updateForm('course', data.metadata.course || form.course);
                    updateForm('dept', data.metadata.dept || form.dept);
                    updateForm('inst', data.metadata.inst || form.inst);
                    updateForm('professor', data.metadata.professor || form.professor);
                    updateForm('level', data.metadata.level || form.level || 'Undergraduate');
                    updateForm('tone', data.metadata.tone || form.tone || 'Academic');
                    updateForm('guidelines', data.metadata.guidelines || form.guidelines);
                    if (typeof toast === 'function') toast('Inputs magically enhanced!', 'success');
                  }
                } catch (err) {
                  console.error(err);
                  if (typeof toast === 'function') toast('Magic Fill failed', 'error');
                }
                btn.innerHTML = originalText;
                btn.style.opacity = 1;
                btn.disabled = false;
              }}
              style={{ ...buttonStyle, padding: '0.75rem 1.5rem', whiteSpace: 'nowrap' }}>
                🪄 Enhance
              </button>
            </div>
          </div>

          <div className="grid-mobile-stack" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Batch Mode</label>
              <select className="batch-input" style={inputStyle} value={batchMode} onChange={e => setBatchMode(e.target.value)}>
                <option value="question_paper">Question Paper Solver (PDF Upload)</option>
                <option value="professional_report">Professional Report (Unique CSV Topics)</option>
                <option value="project_assignment">Project Assignment (Unique CSV Ideas)</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Assignment Title</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. Assignment on Data Structures" value={form.title} onChange={e => updateForm('title', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Subject</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. Biology" value={form.subject} onChange={e => updateForm('subject', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Course Code</label>
              <input className="batch-input" style={inputStyle} value={form.course} onChange={e => updateForm('course', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Department</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. ISE, CSE, Mechanical" value={form.dept || ''} onChange={e => updateForm('dept', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Institution</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. Stanford University" value={form.inst || ''} onChange={e => updateForm('inst', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Instructor / Professor</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. Dr. Alan Turing" value={form.professor || ''} onChange={e => updateForm('professor', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Academic Level</label>
              <select className="batch-input" style={inputStyle} value={form.level || 'Undergraduate'} onChange={e => updateForm('level', e.target.value)}>
                <option value="High School">High School</option>
                <option value="Undergraduate">Undergraduate (B.Tech/BSc)</option>
                <option value="Graduate">Graduate (M.Tech/MSc)</option>
                <option value="PhD / Research">PhD / Research</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Report Tone</label>
              <select className="batch-input" style={inputStyle} value={form.tone || 'Academic'} onChange={e => updateForm('tone', e.target.value)}>
                <option value="Academic">Formal & Academic</option>
                <option value="Analytical">Analytical & Data-Driven</option>
                <option value="Persuasive">Persuasive & Argumentative</option>
                <option value="Descriptive">Descriptive & Explanatory</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Formatting Guidelines / Custom Instructions (Optional)</label>
              <input className="batch-input" style={inputStyle} placeholder="e.g. APA format, write exactly 5 paragraphs, use British English" value={form.guidelines || ''} onChange={e => updateForm('guidelines', e.target.value)} />
            </div>

            <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, color: theme.crimsonDark, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>📑</span> Headers & Footers
                </h4>
                <button 
                  onClick={(e) => {
                    const year = new Date().getFullYear();
                    const nextYear = (year + 1).toString().slice(-2);
                    updateForm('headerLeft', form.course ? `${form.course} | AY ${year}-${nextYear}` : `AY ${year}-${nextYear}`);
                    updateForm('headerRight', form.title ? (form.title.length > 30 ? form.title.substring(0, 30) + '...' : form.title) : form.subject || '');
                    updateForm('footerLeft', `Dept of ${form.dept || 'CS'}, ${form.inst || 'SIT'}`);
                    updateForm('footerRight', 'Page ');
                    if (typeof toast === 'function') toast('✨ Academic headers & footers suggested!', 'success');
                  }}
                  style={{ background: theme.crimsonPrimary, color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 10px rgba(225, 29, 72, 0.3)' }}
                  onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  ✨ Auto-Suggest
                </button>
              </div>
              <div className="header-footer-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{...labelStyle, fontSize: '0.75rem'}}>Header Left</label>
                  <input className="batch-input" style={inputStyle} placeholder="e.g. CS101 - AY 2024-25" value={form.headerLeft || ''} onChange={e => updateForm('headerLeft', e.target.value)} />
                </div>
                <div>
                  <label style={{...labelStyle, fontSize: '0.75rem'}}>Header Right</label>
                  <input className="batch-input" style={inputStyle} placeholder="e.g. Assignment 1" value={form.headerRight || ''} onChange={e => updateForm('headerRight', e.target.value)} />
                </div>
                <div>
                  <label style={{...labelStyle, fontSize: '0.75rem'}}>Footer Left</label>
                  <input className="batch-input" style={inputStyle} placeholder="e.g. Internal Use Only" value={form.footerLeft || ''} onChange={e => updateForm('footerLeft', e.target.value)} />
                </div>
                <div>
                  <label style={{...labelStyle, fontSize: '0.75rem'}}>Footer Right</label>
                  <input className="batch-input" style={inputStyle} placeholder="e.g. Page number" value={form.footerRight || ''} onChange={e => updateForm('footerRight', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: theme.crimsonLight, padding: '1rem 1.5rem', borderRadius: '12px', border: theme.borderCrimson }}>
            <input type="checkbox" className="batch-checkbox" id="includeImagesBatch" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
            <label htmlFor="includeImagesBatch" style={{ cursor: 'pointer', fontSize: '0.95rem', color: theme.crimsonDark }}>
              <strong>Generate AI Diagrams & Images</strong> <span style={{ opacity: 0.8 }}>(when explicitly asked in a question)</span>
            </label>
          </div>

          <div className="mobile-stack" style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <button style={buttonBackStyle} onClick={() => setView('dashboard')}>← Dashboard</button>
            <button style={buttonStyle} onClick={() => {
              if (!form.title || !form.subject) return toast('Title & Subject required', 'error');
              if (batchMode === 'question_paper') setBatchStep(1); else setBatchStep(2);
            }}>Next Step →</button>
          </div>
        </div>
      )}

      {/* STEP 1: Questions Upload */}
      {batchStep === 1 && (
        <div className="stagger-enter responsive-card responsive-pad" style={{ maxWidth: '700px', margin: '2rem auto', width: '100%', padding: '3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', borderRadius: '24px', border: theme.borderCrimson, boxShadow: theme.shadowBase }}>
          <h2 style={{ marginBottom: '1.5rem', color: theme.crimsonPrimary, fontWeight: '900' }}>Upload Question Paper</h2>
          <div style={{ padding: '3rem 2rem', border: `2px dashed ${theme.crimsonPrimary}`, borderRadius: '16px', background: 'rgba(225,29,72,0.03)', textAlign: 'center', position: 'relative' }}>
            {isExtracting ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} style={{ width: '48px', height: '48px', borderRadius: '50%', border: `4px solid ${theme.crimsonLight}`, borderTopColor: theme.crimsonPrimary }} />
                <h3 style={{ color: theme.crimsonPrimary, margin: 0 }}>AI Vision is Extracting...</h3>
                <p style={{ color: theme.textMuted, fontSize: '0.9rem', margin: 0 }}>Reading document contents, please wait.</p>
              </div>
            ) : (
              <>
                <input type="file" accept=".pdf,.txt,.png,.jpg" onChange={handleFile} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                <h3 style={{ color: theme.textDark, margin: 0 }}>Drop PDF / Image Here</h3>
                <p style={{ color: theme.textMuted, fontSize: '0.9rem', marginTop: '0.5rem' }}>AI Vision will automatically extract all questions.</p>
              </>
            )}
          </div>
          {extractedQuestions.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: theme.textDark }}>Extracted Questions ({extractedQuestions.length})</h4>
              <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {extractedQuestions.map((q, i) => (
                  <div key={i} style={{ display: 'flex', gap: '1rem', background: '#fff', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                    <div style={{ background: theme.crimsonPrimary, color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>{q.num}</div>
                    <textarea style={{ flex: 1, border: 'none', resize: 'vertical', minHeight: '40px', outline: 'none', color: theme.textDark, fontFamily: 'inherit', fontSize: '0.9rem' }} value={q.text} onChange={e => { const u = [...extractedQuestions]; u[i].text = e.target.value; setExtractedQuestions(u); }} />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mobile-stack" style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <button style={buttonBackStyle} onClick={() => setBatchStep(0)}>← Back</button>
            <button style={buttonStyle} onClick={() => { if (extractedQuestions.length === 0) return toast(uploadedFile ? 'No text extracted. Try another file.' : 'Upload file first', 'error'); setBatchStep(2); }}>Next Step →</button>
          </div>
        </div>
      )}

      {/* STEP 2: CSV Upload */}
      {batchStep === 2 && (
        <div className="stagger-enter responsive-card responsive-pad" style={{ maxWidth: '700px', margin: '2rem auto', width: '100%', padding: '3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', borderRadius: '24px', border: theme.borderCrimson, boxShadow: theme.shadowBase }}>
          <h2 style={{ marginBottom: '0.5rem', color: theme.crimsonPrimary, fontWeight: '900' }}>Upload Class List (CSV)</h2>
          <p style={{ color: theme.textMuted, marginBottom: '2rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
            {batchMode === 'question_paper' && "Format: Name, USN (e.g., John Doe, 1SI21IS001)"}
            {batchMode === 'professional_report' && "Format: Name, USN, Report Topic, Custom Instructions (e.g., John, 001, AI Systems, Focus on ML)"}
            {batchMode === 'project_assignment' && "Format: Name, USN, Project Idea (e.g., John, 001, E-Commerce Platform)"}
          </p>
          <div style={{ padding: '3rem 2rem', border: `2px dashed ${theme.crimsonPrimary}`, borderRadius: '16px', background: 'rgba(225,29,72,0.03)', textAlign: 'center', position: 'relative' }}>
            <input type="file" accept=".csv,.txt" onChange={handleCSVUpload} disabled={isAnalyzingCSV} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: isAnalyzingCSV ? 'not-allowed' : 'pointer' }} />
            {isAnalyzingCSV ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} style={{ fontSize: '3rem', marginBottom: '1rem', display: 'inline-block' }}>⚙️</motion.div>
            ) : (
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
            )}
            <h3 style={{ color: theme.textDark, margin: 0 }}>
              {isAnalyzingCSV ? "AI is analyzing roster..." : "Drop CSV Roster Here"}
            </h3>
          </div>
          <div className="mobile-stack" style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button style={buttonBackStyle} onClick={() => setBatchStep(batchMode === 'question_paper' ? 1 : 0)}>← Back</button>
            <button onClick={downloadCSVTemplate} style={{ border: `1px solid ${theme.crimsonPrimary}`, color: theme.crimsonPrimary, background: 'transparent', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}>📥 Download Template</button>
          </div>
        </div>
      )}

      {/* STEP 3.5: Bulk Selection */}
      {batchStep === 3.5 && (
        <div className="stagger-enter responsive-card responsive-pad" style={{ maxWidth: '800px', margin: '2rem auto', width: '100%', padding: '3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', borderRadius: '24px', border: theme.borderCrimson, boxShadow: theme.shadowBase }}>
          <h2 style={{ marginBottom: '0.5rem', color: theme.crimsonPrimary, fontWeight: '900' }}>Select Target Students</h2>
          <p style={{ color: theme.textMuted, marginBottom: '2rem' }}>Choose which identities to generate reports for in this batch.</p>

          <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '16px', maxHeight: '400px', overflowY: 'auto', padding: '1rem', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.02)' }}>
            <div className="mobile-actions" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '0.75rem' }}>
              <label style={{ display: 'flex', gap: '1rem', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold', color: theme.textDark }}>
                <input type="checkbox" className="batch-checkbox" checked={batchStudents.every(s => s.selected !== false)} onChange={(e) => { const val = e.target.checked; setBatchStudents(batchStudents.map(s => ({ ...s, selected: val }))); }} style={{ width: '18px', height: '18px' }} />
                <span>Select All ({batchStudents.length})</span>
              </label>
            </div>

            {batchStudents.map((student, idx) => (
              <label key={student.id || idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.8rem', borderBottom: '1px solid rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(225,29,72,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <input type="checkbox" className="batch-checkbox" checked={student.selected !== false} onChange={(e) => { const updated = [...batchStudents]; updated[idx].selected = e.target.checked; setBatchStudents(updated); }} style={{ width: '18px', height: '18px' }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 'bold', color: theme.textDark }}>{student.name} <span style={{ color: theme.textMuted, fontWeight: 'normal' }}>({student.roll || 'No USN'})</span></span>
                  {batchMode === 'professional_report' && <span style={{ fontSize: '0.8rem', color: theme.crimsonPrimary }}>Topic: {student.topic}</span>}
                  {batchMode === 'project_assignment' && <span style={{ fontSize: '0.8rem', color: theme.crimsonPrimary }}>Project: {student.projectIdea}</span>}
                </div>
              </label>
            ))}
          </div>

          <div className="mobile-stack" style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <button style={buttonBackStyle} onClick={() => setBatchStep(2)}>← Back</button>
            <button style={buttonStyle} onClick={() => setBatchStep(3)}>Next: Review →</button>
          </div>
        </div>
      )}

      {/* STEP 3: Review */}
      {batchStep === 3 && (
        <div className="stagger-enter responsive-card responsive-pad" style={{ maxWidth: '700px', margin: '2rem auto', width: '100%', padding: '3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', borderRadius: '24px', border: theme.borderCrimson, boxShadow: theme.shadowBase }}>
          <h2 style={{ marginBottom: '1.5rem', color: theme.crimsonPrimary, fontWeight: '900' }}>Ready for Batch Generation</h2>
          <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}><span style={{ color: theme.textMuted, fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1px' }}>SUBJECT</span><br /><strong style={{ color: theme.textDark, fontSize: '1.1rem' }}>{form.subject}</strong></div>
            <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}><span style={{ color: theme.textMuted, fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1px' }}>STUDENTS</span><br /><strong style={{ color: theme.crimsonPrimary, fontSize: '1.1rem' }}>{batchStudents.filter(s => s.selected !== false).length} Identities</strong></div>
            {batchMode === 'question_paper' && (
              <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}><span style={{ color: theme.textMuted, fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1px' }}>QUESTIONS</span><br /><strong style={{ color: theme.textDark, fontSize: '1.1rem' }}>{extractedQuestions.length} Questions</strong></div>
            )}
            <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}><span style={{ color: theme.textMuted, fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1px' }}>AI WORKLOAD</span><br /><strong style={{ color: theme.textDark, fontSize: '1.1rem' }}>{batchMode === 'question_paper' ? batchStudents.filter(s => s.selected !== false).length * extractedQuestions.length : batchStudents.filter(s => s.selected !== false).length} Concurrent Calls</strong></div>
          </div>

          <div style={{ background: theme.crimsonLight, border: theme.borderCrimson, padding: '1.5rem', borderRadius: '16px', marginBottom: '2.5rem' }}>
            <p style={{ margin: 0, color: theme.crimsonDark, fontSize: '0.95rem', lineHeight: 1.5 }}>
              <strong>⚠️ Engine Ready:</strong> The Ultra-Thin V2 Batch Engine will orchestrate concurrent AI processes. Ensure your device remains awake during this process.
            </p>
          </div>

          <div className="mobile-stack" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button style={buttonBackStyle} onClick={() => setBatchStep(3.5)}>← Back</button>
            <button style={{ ...buttonStyle, padding: '1rem 2rem', fontSize: '1.1rem' }} onClick={startBatchGeneration}>🚀 Initialize Batch Workers</button>
          </div>
        </div>
      )}

      {/* STEP 4: Generating */}
      {batchStep === 4 && (
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          {isBatchGenerating && (
            <div style={{ width: '100%', maxWidth: '800px' }}>
              <div className="mobile-stack" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '0 1rem' }}>
                <div>
                  <motion.div animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    <h2 style={{ color: theme.crimsonPrimary, fontWeight: '900', margin: 0 }}>Processing Batch...</h2>
                  </motion.div>
                  <p style={{ color: theme.textMuted, margin: '0.25rem 0 0 0', fontWeight: '600' }}>V2 Ultra-Thin Engine Active</p>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <motion.div 
                    animate={{ rotate: 360 }} 
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} 
                    style={{ width: '28px', height: '28px', borderRadius: '50%', border: '4px solid rgba(225,29,72,0.2)', borderTopColor: theme.crimsonPrimary }} 
                  />
                </div>

              </div>

              {/* Ultra-Thin Terminal */}
              <div style={{ background: '#f8fafc', border: theme.borderCrimson, borderRadius: '24px', padding: '2rem', fontFamily: '"Fira Code", monospace', fontSize: '0.9rem', color: theme.textDark, height: '400px', overflowY: 'auto', boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.03), 0 10px 30px rgba(225,29,72,0.1)' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1rem' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#ef4444' }} />
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#f59e0b' }} />
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#10b981' }} />
                  <span style={{ marginLeft: '12px', color: theme.textMuted, fontSize: '0.8rem', fontWeight: 'bold' }}>ULTRA-THIN TERMINAL // V2</span>
                </div>
                {batchLogs && batchLogs.length > 0 ? batchLogs.map((log, i) => (
                  <LogEntry key={i} log={log} />
                )) : (
                  <div style={{ color: theme.textMuted, fontStyle: 'italic' }}>Allocating Edge Workers...</div>
                )}
                <div ref={terminalEndRef} />
                <motion.div animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block', width: '10px', height: '18px', background: theme.crimsonPrimary, marginTop: '8px', verticalAlign: 'middle' }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 5: Batch Review & Edit */}
      {batchStep === 5 && batchReports && (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
          {batchReports[reviewStudentIndex] && (
            <DocumentEditor 
              key={reviewStudentIndex}
              report={batchReports[reviewStudentIndex]} 
              form={form}
              setForm={updateForm}
              docConfig={docConfig}
              setDocConfig={setDocConfig}
              onReportChange={(updatedAnswers) => {
                const newReports = [...batchReports];
                newReports[reviewStudentIndex] = {
                  ...newReports[reviewStudentIndex],
                  answers: updatedAnswers
                };
                setBatchReports(newReports);
              }}
              customHeaderActions={
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', display: 'flex', alignItems: 'center', padding: '2px 14px 2px 2px' }}>
                    <div style={{ background: theme.crimsonPrimary, color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 'bold', marginRight: '8px' }}>
                      {reviewStudentIndex + 1}/{batchReports.length}
                    </div>
                    <select 
                      value={reviewStudentIndex} 
                      onChange={(e) => setReviewStudentIndex(Number(e.target.value))}
                      style={{ background: 'transparent', color: '#fff', border: 'none', outline: 'none', padding: '6px 0', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', appearance: 'none', maxWidth: '200px', textOverflow: 'ellipsis' }}
                    >
                      {batchReports.map((report, idx) => (
                        <option key={idx} value={idx} style={{ color: '#000' }}>
                          {report.student?.name || `Student ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                    <span style={{ color: 'rgba(255,255,255,0.5)', pointerEvents: 'none', fontSize: '0.7rem', marginLeft: '4px' }}>▼</span>
                  </div>
                  
                  <button 
                    onClick={async () => {
                      setBatchStep(6);
                      await compileBatchZip(batchReports, form, docConfig);
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)', transition: 'transform 0.2s' }}
                  >
                    <span>📦</span> Package
                  </button>
                </div>
              }
            />
          )}
        </motion.div>
      )}

      {/* STEP 6: Downloading */}
      {batchStep === 6 && (
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ color: theme.crimsonDark, fontWeight: '900', fontSize: '2.5rem', margin: 0 }}>{batchZipBlob ? 'Mission Accomplished' : 'Packaging ZIP...'}</h2>
            {!batchZipBlob && <p style={{ color: theme.textMuted, fontWeight: '600', marginTop: '0.5rem' }}>Executing cloud synchronization & DOCX conversions.</p>}
          </div>
          
          {batchZipBlob ? (
            <div className="stagger-enter" style={{ textAlign: 'center', padding: '4rem 3rem', background: theme.bgGlass, backdropFilter: 'blur(20px)', border: theme.borderCrimson, borderRadius: '32px', maxWidth: '600px', width: '100%', boxShadow: theme.shadowBase }}>
              <div style={{ fontSize: '6rem', marginBottom: '1.5rem', filter: 'drop-shadow(0 10px 20px rgba(225,29,72,0.2))' }}>📦</div>
              <h2 style={{ color: theme.crimsonPrimary, marginBottom: '0.5rem', fontWeight: '900' }}>Archive Ready</h2>
              <p style={{ color: theme.textMuted, marginBottom: '2.5rem', fontSize: '1.1rem' }}>Generated {batchStudents.filter(s => s.selected !== false).length} ultra-thin documents.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                <button style={{ ...buttonStyle, padding: '1.25rem 3rem', fontSize: '1.2rem', width: '100%' }} onClick={() => saveAs(batchZipBlob, `${form.subject}_Class_Reports.zip`)}>
                  📥 Download Master ZIP
                </button>

                <div style={{ padding: '1.5rem', textAlign: 'center', width: '100%', background: '#fff', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                  <h4 style={{ marginBottom: '1rem', color: theme.crimsonDark, fontWeight: '800' }}>📄 SIT Official Template</h4>
                  <a href="/SIT_Front_Page.docx" download style={{ ...buttonBackStyle, display: 'inline-block', textDecoration: 'none', border: `1px solid ${theme.crimsonPrimary}`, color: theme.crimsonPrimary }}>📥 Get Front Page Template</a>
                </div>

                <button style={{ ...buttonBackStyle, border: 'none', textDecoration: 'underline' }} onClick={() => setView('dashboard')}>
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} style={{ width: '60px', height: '60px', borderRadius: '50%', border: `4px solid ${theme.crimsonLight}`, borderTopColor: theme.crimsonPrimary }} />
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
