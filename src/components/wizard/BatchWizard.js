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
        <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Batch Details</h2>
          <div className="form-grid">
            <div className="form-group col-span-2">
              <label className="form-label">Batch Mode</label>
              <select className="form-control" value={batchMode} onChange={e => setBatchMode(e.target.value)}>
                <option value="question_paper">Question Paper Solver (PDF Upload)</option>
                <option value="professional_report">Professional Report (Unique CSV Topics)</option>
                <option value="project_assignment">Project Assignment (Unique CSV Ideas)</option>
              </select>
            </div>
            <div className="form-group col-span-2">
              <label className="form-label">Assignment Title</label>
              <input className="form-control" placeholder="e.g. Assignment on Data Structures" value={form.title} onChange={e => updateForm('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-control" placeholder="e.g. Biology" value={form.subject} onChange={e => updateForm('subject', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Course Code</label>
              <input className="form-control" value={form.course} onChange={e => updateForm('course', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-control" list="dept-options" placeholder="e.g. ISE, CSE, Mechanical" value={form.dept} onChange={e => updateForm('dept', e.target.value)} />
              <datalist id="dept-options">
                <option value="ISE" />
                <option value="CSE" />
                <option value="ECE" />
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Institution</label>
              <input className="form-control" value={form.inst} onChange={e => updateForm('inst', e.target.value)} />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(236,72,153,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(236,72,153,0.2)' }}>
            <input type="checkbox" id="includeImagesBatch" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }} />
            <label htmlFor="includeImagesBatch" style={{ cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              <strong>Generate AI Diagrams & Images</strong> <span style={{ color: 'var(--text-secondary)' }}>(when explicitly asked in a question)</span>
            </label>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setView('dashboard')}>← Dashboard</button>
            <button className="btn btn-primary" onClick={() => {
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
        <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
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
            <button className="btn btn-secondary" onClick={() => setBatchStep(0)}>← Back</button>
            <button className="btn btn-primary" onClick={() => { if (extractedQuestions.length === 0) return toast(uploadedFile ? 'No text extracted from PDF. Please upload an image instead for AI Vision.' : 'Upload file first', 'error'); setBatchStep(2); }}>Next →</button>
          </div>
        </div>
      )}

      {/* STEP 2: CSV Upload */}
      {batchStep === 2 && (
        <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Upload Class List (CSV)</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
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
            <button className="btn btn-secondary" onClick={() => setBatchStep(batchMode === 'question_paper' ? 1 : 0)}>← Back</button>
            <button className="btn" onClick={downloadCSVTemplate} style={{ border: '1px solid #3b82f6', color: '#3b82f6', background: 'transparent' }}>📥 Download Template</button>
          </div>
        </div>
      )}

      {/* STEP 3.5: Bulk Selection */}
      {batchStep === 3.5 && (
        <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '800px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Select Students</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Choose which students to generate reports for in this batch.
          </p>

          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto', padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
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
              <label key={student.id || idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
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
                  <span style={{ fontWeight: 'bold', color: '#fff' }}>{student.name} ({student.roll || 'No USN'})</span>
                  {batchMode === 'professional_report' && <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>Topic: {student.topic}</span>}
                  {batchMode === 'project_assignment' && <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>Project: {student.projectIdea}</span>}
                </div>
              </label>
            ))}
          </div>

          <div style={{ position: 'sticky', bottom: '0', background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
            <button className="btn btn-secondary" onClick={() => setBatchStep(2)}>← Back</button>
            <button className="btn btn-primary" onClick={() => setBatchStep(3)} style={{ boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)' }}>Next: Review →</button>
          </div>
        </div>
      )}

      {/* STEP 3: Review */}
      {batchStep === 3 && (
        <div className="liquid-glass-card stagger-enter" style={{ maxWidth: '700px', margin: '0 auto', width: '100%', padding: '2.5rem' }}>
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
            <p style={{ margin: 0, color: '#fca5a5', fontSize: '0.9rem' }}>
              <strong>⚠️ Important Notice:</strong> To prevent hitting AI rate limits while generating reports for multiple students, please use different Gmail logins across multiple tabs or browsers. Generating too many reports on a single account may cause the AI provider to temporarily block your requests.
            </p>
          </div>

          <div style={{ position: 'sticky', bottom: '0', background: 'rgba(15, 23, 42, 0.9)', padding: '1rem', marginTop: '2rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
            <button className="btn btn-secondary" onClick={() => setBatchStep(2)}>← Back</button>
            <button className="btn btn-primary" onClick={startBatchGeneration} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}>🚀 Start Batch Generation</button>
          </div>
        </div>
      )}

      {/* STEP 4: Generating */}
      {batchStep === 4 && (
        <div className="loader-container" style={{ minHeight: '60vh' }}>
          {isBatchGenerating ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 1.5rem' }}>
                <div style={{ position: 'absolute', inset: '10px', background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%' }} />
                <motion.svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', top: 0, left: 0 }} animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }}>
                  <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(168, 85, 247, 0.2)" strokeWidth="2" strokeDasharray="4 8" />
                </motion.svg>
                <motion.svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', top: 0, left: 0 }} animate={{ rotate: -360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}>
                  <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(192, 132, 252, 0.5)" strokeWidth="1" strokeDasharray="30 15 10 15" />
                </motion.svg>
                <motion.svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', top: 0, left: 0 }} animate={{ scale: [1, 1.05, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                  <circle cx="60" cy="60" r="38" fill="none" stroke="#d8b4fe" strokeWidth="2" strokeDasharray="60 40" strokeLinecap="round" />
                </motion.svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#e9d5ff', fontFamily: 'monospace', textShadow: '0 0 10px rgba(216,180,254,0.5)' }}>
                  {Math.round(batchProgress)}%
                </div>
              </div>
              <motion.div animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1.5, repeat: Infinity }}>
                <p style={{ color: '#d8b4fe', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.05em' }}>Batch Generating Reports...</p>
              </motion.div>
              <p style={{ fontSize: '0.9rem', color: '#a0aec0', marginTop: '0.5rem' }}>Running {batchStudents.length} iterations. Sit back and relax.</p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
              <h2>Batch Generation Complete!</h2>
            </div>
          )}
          {!isBatchGenerating && batchZipBlob && (
            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', alignItems: 'center' }}>
              <button className="btn btn-primary" style={{ padding: '1rem 2rem' }} onClick={() => saveAs(batchZipBlob, `${form.subject}_Class_Reports.zip`)}>
                📥 Download ZIP ({batchStudents.length} Reports)
              </button>

              <div className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', textAlign: 'center', width: '100%', maxWidth: '500px' }}>
                <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--accent)' }}>📄 Official SIT Front Page</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Download the editable SIT Front Page template to distribute or attach.</p>
                <a href="/SIT_Front_Page.docx" download className="btn btn-secondary" style={{ display: 'inline-block', textDecoration: 'none' }}>📥 Download SIT Template (DOCX)</a>
              </div>

              <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => setView('dashboard')}>
                Return to Dashboard
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
