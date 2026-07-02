import React from 'react';
import { motion } from 'framer-motion';
import { saveAs } from 'file-saver';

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
  batchZipBlob
}) {
  return (
    <motion.div className="page active" key="batch-wizard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="stepper">
        <div className="stepper-line"><div className="stepper-progress" style={{ width: `${(batchStep / 4) * 100}%` }} /></div>
        {['Details', 'Questions', 'Class CSV', 'Review', 'Generate'].map((label, i) => (
          <div key={i} className={`step ${batchStep === i ? 'active' : ''} ${batchStep > i ? 'done' : ''}`}>
            <div className="step-dot">{batchStep > i ? '✓' : i + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        ))}
      </div>

      {/* STEP 0: Details */}
      {batchStep === 0 && (
        <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Batch Details</h2>
          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Batch Mode</label>
              <select className={form.isAdmin ? "admin-input" : "premium-input"} value={batchMode} onChange={e => setBatchMode(e.target.value)}>
                <option value="question_paper">Question Paper Solver (PDF Upload)</option>
                <option value="professional_report">Professional Report (Unique CSV Topics)</option>
                <option value="project_assignment">Project Assignment (Unique CSV Ideas)</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Assignment Title</label>
              <input className={form.isAdmin ? "admin-input" : "premium-input"} placeholder="e.g. Assignment on Data Structures" value={form.title} onChange={e => updateForm('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Subject</label>
              <input className={form.isAdmin ? "admin-input" : "premium-input"} placeholder="e.g. Biology" value={form.subject} onChange={e => updateForm('subject', e.target.value)} />
            </div>
            <div className="form-group">
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Course Code</label>
              <input className={form.isAdmin ? "admin-input" : "premium-input"} value={form.course} onChange={e => updateForm('course', e.target.value)} />
            </div>
            <div className="form-group">
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Department</label>
              <input className={form.isAdmin ? "admin-input" : "premium-input"} list="dept-options" placeholder="e.g. ISE, CSE, Mechanical" value={form.dept} onChange={e => updateForm('dept', e.target.value)} />
              <datalist id="dept-options">
                <option value="ISE" />
                <option value="CSE" />
                <option value="ECE" />
              </datalist>
            </div>
            <div className="form-group">
              <label className={form.isAdmin ? "admin-label" : "premium-label"}>Institution</label>
              <input className={form.isAdmin ? "admin-input" : "premium-input"} value={form.inst} onChange={e => updateForm('inst', e.target.value)} />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(236,72,153,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(236,72,153,0.2)' }}>
            <input type="checkbox" id="includeImagesBatch" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
            <label htmlFor="includeImagesBatch" style={{ cursor: 'pointer', fontSize: '0.95rem', color: form.isAdmin ? '#0f172a' : 'var(--text-primary)' }}>
              <strong>Generate AI Diagrams & Images</strong> <span style={{ color: form.isAdmin ? '#64748b' : 'var(--text-secondary)' }}>(when explicitly asked in a question)</span>
            </label>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setView('dashboard')}>← Dashboard</button>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => {
              if (!form.title || !form.subject) return toast('Title & Subject required', 'error');
              if (batchMode === 'question_paper') {
                setBatchStep(1);
              } else {
                setBatchStep(2); // Skip PDF upload for Report & Project modes
              }
            }}>Next →</button>
          </div>
        </div>
      )}

      {/* STEP 1: Questions Upload */}
      {batchStep === 1 && (
        <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Upload Question Paper</h2>
          <div className="upload-zone">
            <input type="file" accept=".pdf,.txt,.png,.jpg" onChange={handleFile} />
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
            <h3>Drop Question Paper</h3>
          </div>
          {extractedQuestions.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.75rem' }}>Extracted ({extractedQuestions.length})</h4>
              <div className="q-editor" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {extractedQuestions.map((q, i) => (
                  <div key={i} className="q-card">
                    <div className="q-num">{q.num}</div>
                    <div className="q-text">
                      <textarea className="q-textarea" value={q.text} onChange={e => { const u = [...extractedQuestions]; u[i].text = e.target.value; setExtractedQuestions(u); }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setBatchStep(0)}>← Back</button>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => { if (extractedQuestions.length === 0) return toast(uploadedFile ? 'No text extracted from PDF. Please upload an image instead for AI Vision.' : 'Upload file first', 'error'); setBatchStep(2); }}>Next →</button>
          </div>
        </div>
      )}

      {/* STEP 2: CSV Upload */}
      {batchStep === 2 && (
        <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Upload Class List (CSV)</h2>
          <p style={{ color: form.isAdmin ? '#64748b' : 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            {batchMode === 'question_paper' && "Format: Name, USN (e.g., John Doe, 1SI21IS001)"}
            {batchMode === 'professional_report' && "Format: Name, USN, Report Topic, Custom Instructions (e.g., John, 001, AI Systems, Focus on ML)"}
            {batchMode === 'project_assignment' && "Format: Name, USN, Project Idea (e.g., John, 001, E-Commerce Platform)"}
          </p>
          <div className="upload-zone">
            <input type="file" accept=".csv,.txt" onChange={handleCSVUpload} />
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
            <h3>Drop CSV Here</h3>
          </div>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setBatchStep(batchMode === 'question_paper' ? 1 : 0)}>← Back</button>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={downloadCSVTemplate} style={{ border: '1px solid #3b82f6', color: '#3b82f6', background: 'transparent' }}>📥 Download Template</button>
          </div>
        </div>
      )}

      {/* STEP 3.5: Bulk Selection */}
      {batchStep === 3.5 && (
        <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Select Students</h2>
          <p style={{ color: form.isAdmin ? '#64748b' : 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Choose which students to generate reports for in this batch.
          </p>

          <div style={{ background: form.isAdmin ? '#f1f5f9' : 'rgba(0,0,0,0.2)', border: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto', padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
              <label style={{ display: 'flex', gap: '1rem', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold' }}>
                <input
                  type="checkbox"
                  checked={batchStudents.every(s => s.selected !== false)}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setBatchStudents(batchStudents.map(s => ({ ...s, selected: val })));
                  }}
                />
                <span>Select All ({batchStudents.length})</span>
              </label>
            </div>

            {batchStudents.map((student, idx) => (
              <label key={student.id || idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.8rem', borderBottom: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={student.selected !== false}
                  onChange={(e) => {
                    const updated = [...batchStudents];
                    updated[idx].selected = e.target.checked;
                    setBatchStudents(updated);
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 'bold', color: form.isAdmin ? '#0f172a' : '#fff' }}>{student.name} ({student.roll || 'No USN'})</span>
                  {batchMode === 'professional_report' && <span style={{ fontSize: '0.8rem', color: form.isAdmin ? '#475569' : '#a0aec0' }}>Topic: {student.topic}</span>}
                  {batchMode === 'project_assignment' && <span style={{ fontSize: '0.8rem', color: form.isAdmin ? '#475569' : '#a0aec0' }}>Project: {student.projectIdea}</span>}
                </div>
              </label>
            ))}
          </div>

          <div style={{ position: 'sticky', bottom: '0', background: form.isAdmin ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setBatchStep(2)}>← Back</button>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setBatchStep(3)} style={{ boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)' }}>Next: Review →</button>
          </div>
        </div>
      )}

      {/* STEP 3: Review */}
      {batchStep === 3 && (
        <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Ready for Batch Generation</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div><span className="mono">SUBJECT</span><br /><strong>{form.subject}</strong></div>
            <div><span className="mono">STUDENTS</span><br /><strong>{batchStudents.length} Students</strong></div>
            {batchMode === 'question_paper' && (
              <div><span className="mono">QUESTIONS</span><br /><strong>{extractedQuestions.length} Questions</strong></div>
            )}
            <div><span className="mono">TOTAL AI CALLS</span><br /><strong>{batchMode === 'question_paper' ? batchStudents.length * extractedQuestions.length : batchStudents.length} API Calls</strong></div>
          </div>

          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
            <p style={{ margin: 0, color: form.isAdmin ? '#e11d48' : '#fca5a5', fontSize: '0.9rem' }}>
              <strong>⚠️ Important Notice:</strong> To prevent hitting AI rate limits while generating reports for multiple students, please use different Gmail logins across multiple tabs or browsers. Generating too many reports on a single account may cause the AI provider to temporarily block your requests.
            </p>
          </div>

          <div style={{ position: 'sticky', bottom: '0', background: form.isAdmin ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={() => setBatchStep(2)}>← Back</button>
            <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} onClick={startBatchGeneration} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}>🚀 Start Batch Generation</button>
          </div>
        </div>
      )}

      {/* STEP 4: Generating */}
      {batchStep === 4 && (
        <div className="loader-container" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {isBatchGenerating ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', width: '100%', maxWidth: '800px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '0 1rem' }}>
                <div style={{ textAlign: 'left' }}>
                  <motion.div animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    <h3 style={{ color: '#fb7185', fontWeight: '800', fontSize: '1.5rem', margin: 0 }}>Batch Generating Reports...</h3>
                  </motion.div>
                  <p style={{ fontSize: '0.95rem', color: form.isAdmin ? '#64748b' : '#94a3b8', margin: '0.25rem 0 0 0' }}>Processing {batchStudents.length} iterations with Enterprise Architecture.</p>
                </div>
                <div style={{ background: 'rgba(225, 29, 72, 0.1)', border: '1px solid rgba(225, 29, 72, 0.3)', padding: '0.5rem 1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fb7185', boxShadow: '0 0 8px rgba(251, 113, 133, 0.8)' }} />
                  <span style={{ fontSize: '1.25rem', fontWeight: '900', color: form.isAdmin ? '#e11d48' : '#fb7185', fontFamily: 'monospace' }}>
                    {Math.round(batchProgress)}%
                  </span>
                </div>
              </div>

              {/* TERMINAL LOGS UI */}
              <div style={{ background: form.isAdmin ? '#f8fafc' : 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(225, 29, 72, 0.3)', borderRadius: '16px', padding: '1.5rem', textAlign: 'left', fontFamily: '"Fira Code", monospace', fontSize: '0.85rem', color: form.isAdmin ? '#0f172a' : '#a3e635', height: '360px', overflowY: 'auto', boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.5), 0 10px 30px rgba(225,29,72,0.1)' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '1rem', borderBottom: form.isAdmin ? '1px solid rgba(226,232,240,1)' : '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                  <span style={{ marginLeft: '10px', color: '#64748b', fontSize: '0.75rem', fontWeight: 'bold' }}>TERMINAL // ASSIGNAI BATCH WORKER</span>
                </div>
                {batchLogs && batchLogs.length > 0 ? batchLogs.map((log, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} style={{ marginBottom: '0.5rem', lineHeight: 1.5 }}>
                    <span style={{ color: form.isAdmin ? '#64748b' : '#94a3b8', marginRight: '8px' }}>[{new Date().toLocaleTimeString()}]</span> 
                    {log.includes('Error') || log.includes('Failed') ? <span style={{ color: '#ef4444' }}>{log}</span> : 
                     log.includes('Queueing') || log.includes('Waiting') ? <span style={{ color: '#fbbf24' }}>{log}</span> : 
                     log.includes('Complete') || log.includes('✅') ? <span style={{ color: '#10b981' }}>{log}</span> : 
                     <span style={{ color: '#38bdf8' }}>{log}</span>}
                  </motion.div>
                )) : (
                  <div style={{ color: '#64748b', fontStyle: 'italic' }}>Initializing AI Batch Workers...</div>
                )}
                {/* Auto-scroll anchor point handled via CSS or manual effect, but smooth scroll overflow works well */}
                <motion.div animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block', width: '8px', height: '15px', background: '#e11d48', marginTop: '5px' }} />
              </div>

            </div>
          ) : batchZipBlob ? (
            <div style={{ textAlign: 'center', padding: '3rem 2rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '24px', maxWidth: '600px', width: '100%', marginTop: '2rem' }}>
              <div style={{ fontSize: '5rem', marginBottom: '1.5rem', textShadow: '0 10px 30px rgba(16,185,129,0.3)' }}>📦</div>
              <h2 style={{ color: '#10b981', marginBottom: '0.5rem' }}>Batch Generation Complete!</h2>
              <p style={{ color: form.isAdmin ? '#475569' : '#a0aec0', marginBottom: '2rem' }}>Successfully processed {batchStudents.length} reports.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} style={{ padding: '1.2rem 2.5rem', fontSize: '1.1rem', background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 10px 25px rgba(16, 185, 129, 0.4)' }} onClick={() => saveAs(batchZipBlob, `${form.subject}_Class_Reports.zip`)}>
                  📥 Download ZIP Archive
                </button>

                <div className={`stagger-enter ${form.isAdmin ? "admin-batch-card" : "liquid-glass-card"}`} style={{ padding: '1.5rem', textAlign: 'center', width: '100%', background: 'rgba(255,255,255,0.02)' }}>
                  <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#fb7185' }}>📄 Official SIT Front Page</h4>
                  <p style={{ fontSize: '0.85rem', color: form.isAdmin ? '#64748b' : '#94a3b8', marginBottom: '1.25rem' }}>Download the editable SIT Front Page template to attach to your reports.</p>
                  <a href="/SIT_Front_Page.docx" download className={form.isAdmin ? "admin-primary-btn" : "premium-button"} style={{ display: 'inline-block', textDecoration: 'none', fontSize: '0.85rem', padding: '0.6rem 1.2rem' }}>📥 Download SIT Template (DOCX)</a>
                </div>

                <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} style={{ marginTop: '0.5rem', background: 'transparent', border: '1px solid rgba(225,29,72,0.3)', color: '#fb7185' }} onClick={() => setView('dashboard')}>
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 2rem', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '24px', maxWidth: '500px', width: '100%', marginTop: '2rem' }}>
              <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>❌</div>
              <h2 style={{ color: '#ef4444' }}>Batch Generation Failed</h2>
              <p style={{ color: form.isAdmin ? '#475569' : '#a0aec0', marginTop: '1rem' }}>Please check the terminal logs or try again.</p>
              <button className={form.isAdmin ? "admin-primary-btn" : "premium-button"} style={{ marginTop: '2rem' }} onClick={() => setBatchStep(3)}>
                Go Back & Retry
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
