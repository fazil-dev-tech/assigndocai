import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, Clock, Trash2, Download, Edit3 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export default function DashboardView({ 
  user, 
  stats, 
  savedReports, 
  isLoadingData, 
  deleteReport, 
  setView, 
  setReport, 
  setForm, 
  setWizardMode,
  signOut,
  startWizard
}) {
  const [showBatchContactModal, setShowBatchContactModal] = useState(false);
  const [batchContactNumber, setBatchContactNumber] = useState('');
  const [isSubmittingBatch, setIsSubmittingBatch] = useState(false);
  const [batchSubmitStatus, setBatchSubmitStatus] = useState(null);

  const handleBatchRequest = async () => {
    if (!batchContactNumber.trim()) return;
    setIsSubmittingBatch(true);
    setBatchSubmitStatus(null);
    try {
      const supabase = createClient();
      const session = await supabase.auth.getSession();
      const token = session?.data?.session?.access_token;
      
      const response = await fetch('/api/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          recipient: 'assigndocai.team@gmail.com',
          subject: 'Requesting Batch Generation Access',
          message: `Hello AssignDoc AI Team,\n\nUser ${user?.email || 'Unknown'} is requesting access to the Batch Generation module.\n\nContact Number Provided: ${batchContactNumber}\n\nPlease reach out to them regarding this request.\n\nThank you.`,
          attachmentType: 'none'
        })
      });
      if (response.ok) {
        setBatchSubmitStatus('success');
        setTimeout(() => {
          setShowBatchContactModal(false);
          setBatchSubmitStatus(null);
          setBatchContactNumber('');
        }, 2000);
      } else {
        setBatchSubmitStatus('error');
      }
    } catch (err) {
      setBatchSubmitStatus('error');
    } finally {
      setIsSubmittingBatch(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#fff', padding: '2rem' }}>
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', background: 'linear-gradient(to right, #c084fc, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0]}
          </h1>
          <p style={{ color: '#94a3b8', margin: 0 }}>What would you like to create today?</p>
        </div>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="stat-card" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ color: '#c084fc', margin: '0 0 0.5rem 0', fontSize: '2rem' }}>{stats?.reports || 0}</h3>
          <p style={{ color: '#a0aec0', margin: 0, fontSize: '0.9rem' }}>Documents Created</p>
        </div>
        <div className="stat-card" style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ color: '#7dd3fc', margin: '0 0 0.5rem 0', fontSize: '2rem' }}>{((stats?.words || 0) / 1000).toFixed(1)}k</h3>
          <p style={{ color: '#a0aec0', margin: 0, fontSize: '0.9rem' }}>Words Generated</p>
        </div>
        <div className="stat-card" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ color: '#6ee7b7', margin: '0 0 0.5rem 0', fontSize: '2rem' }}>{Math.max(1, (stats?.reports || 0) * 2.5).toFixed(1)}h</h3>
          <p style={{ color: '#a0aec0', margin: 0, fontSize: '0.9rem' }}>Hours Saved</p>
        </div>
      </div>

      <div id="create-new-section" style={{ marginBottom: '3rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', color: '#e2e8f0' }}>
          <span style={{ color: '#8b5cf6' }}>✦</span> Select Generation Module
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div
            className="premium-module-card"
            onClick={() => startWizard('professional_report')}
            style={{ '--card-glow-color': 'rgba(236, 72, 153, 0.5)', cursor: 'pointer' }}
          >
            <div className="card-glow"></div>
            <div className="icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            <h4>Professional Report</h4>
            <p>Generate a complete, highly structured academic or industry report from scratch.</p>
            <div className="premium-module-btn-wrapper">
              <div className="premium-module-btn">
                Create Now <span>→</span>
              </div>
            </div>
          </div>

          <div
            className="premium-module-card"
            onClick={() => startWizard('project_assignment')}
            style={{ '--card-glow-color': 'rgba(16, 185, 129, 0.5)', cursor: 'pointer' }}
          >
            <div className="card-glow"></div>
            <div className="icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="6"></circle>
                <circle cx="12" cy="12" r="2"></circle>
                <line x1="22" y1="2" x2="15.5" y2="8.5"></line>
              </svg>
            </div>
            <h4>Project Assignment</h4>
            <p>Solve structured project constraints, code architectures, and technical plans.</p>
            <div className="premium-module-btn-wrapper">
              <div className="premium-module-btn">
                Create Now <span>→</span>
              </div>
            </div>
          </div>

          <div
            className="premium-module-card"
            onClick={() => startWizard('question_paper')}
            style={{ '--card-glow-color': 'rgba(59, 130, 246, 0.5)', cursor: 'pointer' }}
          >
            <div className="card-glow"></div>
            <div className="icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <path d="M9 15l2 2 4-4"></path>
              </svg>
            </div>
            <h4>Question Paper Solver</h4>
            <p>Upload an exam PDF to automatically extract and generate accurate solutions.</p>
            <div className="premium-module-btn-wrapper">
              <div className="premium-module-btn">
                Create Now <span>→</span>
              </div>
            </div>
          </div>

          {/* Batch Generation Card */}
          <div
            className="premium-module-card"
            onClick={() => setShowBatchContactModal(true)}
            style={{ '--card-glow-color': 'rgba(245, 158, 11, 0.5)', cursor: 'pointer' }}
          >
            <div className="card-glow"></div>
            <div className="icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
            <h4>Batch Generation</h4>
            <p>Generate hundreds of unique reports from a CSV file automatically.</p>
            <div className="premium-module-btn-wrapper">
              <div className="premium-module-btn">
                Request Access <span>→</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', margin: 0, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={24} color="#8b5cf6" /> Recent Documents
        </h2>
      </div>

      {isLoadingData ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid rgba(139, 92, 246, 0.3)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
      ) : (!savedReports || savedReports.length === 0) ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
          <FileText size={48} color="#475569" style={{ marginBottom: '1rem' }} />
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#94a3b8' }}>No documents yet</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Generate your first AI-powered academic report</p>
          <button className="premium-button" onClick={() => setView('mode_header')}>Start Creating</button>
        </div>
      ) : (
        <div className="reports-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {savedReports.map(rep => (
            <motion.div
              key={rep.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: 'rgba(30, 41, 59, 0.4)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '12px',
                padding: '1.5rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column'
              }}
              whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(139, 92, 246, 0.2)', border: '1px solid rgba(139, 92, 246, 0.4)' }}
              onClick={() => {
                let parsedHTML = [];
                try {
                  parsedHTML = JSON.parse(rep.html_content);
                } catch (e) {
                  parsedHTML = [{ unit: '', text: 'Legacy Document', answerHTML: rep.html_content }];
                }
                setReport({ answers: parsedHTML });
                setForm({ title: rep.title, subject: rep.subject, headerLeft: `Ref: ${String(rep.id).substring(0, 8)}`, headerRight: rep.title });
                
                const loadedMode = parsedHTML[0]?.wizardMode || 'professional_report';
                if (setWizardMode) setWizardMode(loadedMode);
                
                setView('editor');
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#f1f5f9', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {(!rep.title || rep.title.trim() === 'Untitled Document') ? (rep.subject || 'Generated Report') : rep.title}
                </h3>
                <div style={{ padding: '0.25rem 0.5rem', background: 'rgba(139, 92, 246, 0.2)', color: '#c084fc', fontSize: '0.75rem', borderRadius: '4px', whiteSpace: 'nowrap', marginLeft: '1rem' }}>
                  {new Date(rep.created_at).toLocaleDateString()}
                </div>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '0 0 1.5rem 0', textTransform: 'capitalize' }}>
                {(!rep.title || rep.title.trim() === 'Untitled Document') ? (rep.topic || 'AI Document') : (rep.subject || 'General Academic')}
              </p>
              
              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {rep.word_count ? `${rep.word_count.toLocaleString()} words` : 'Draft'}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      let parsedHTML = [];
                      try {
                        parsedHTML = JSON.parse(rep.html_content);
                      } catch (err) {
                        parsedHTML = [{ answerHTML: rep.html_content }];
                      }
                      const combinedHtml = parsedHTML.map(a => a.answerHTML).join('<br/>');
                      const payload = {
                        htmlContent: combinedHtml,
                        subject: rep.subject,
                        title: rep.title,
                        wizardMode: parsedHTML[0]?.wizardMode || 'professional_report'
                      };
                      try {
                        // We use toast if available, or just fallback
                        const res = await fetch('/api/export/pdf', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(payload)
                        });
                        if (!res.ok) throw new Error('PDF Generation Failed');
                        const blob = await res.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `Report_${(rep.title || rep.subject || 'Document').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
                        a.click();
                      } catch (err) {
                        console.error('Download failed:', err);
                        typeof toast === 'function' ? toast('Failed to download PDF. Please open the document.', 'error') : console.error('Failed to download PDF.');
                      }
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#10b981', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', borderRadius: '4px' }}
                    title="Download PDF"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Clicking edit does the same as clicking the card
                      let parsedHTML = [];
                      try {
                        parsedHTML = JSON.parse(rep.html_content);
                      } catch (err) {
                        parsedHTML = [{ unit: '', text: 'Legacy Document', answerHTML: rep.html_content }];
                      }
                      setReport({ answers: parsedHTML });
                      setForm({ title: rep.title, subject: rep.subject, headerLeft: `Ref: ${String(rep.id).substring(0, 8)}`, headerRight: rep.title });
                      const loadedMode = parsedHTML[0]?.wizardMode || 'professional_report';
                      if (setWizardMode) setWizardMode(loadedMode);
                      setView('editor');
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', borderRadius: '4px' }}
                    title="Edit"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Delete this document?')) deleteReport(rep.id);
                    }}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', borderRadius: '4px' }}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Batch Contact Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showBatchContactModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.8)',
                backdropFilter: 'blur(12px)',
                zIndex: 99999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem'
              }}
              onClick={() => setShowBatchContactModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                onClick={e => e.stopPropagation()}
                style={{
                  background: 'linear-gradient(145deg, rgba(30,41,59,0.95) 0%, rgba(15,23,42,0.95) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '24px',
                  padding: '2.5rem',
                  width: '100%',
                  maxWidth: '440px',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255,255,255,0.1), 0 0 40px rgba(139, 92, 246, 0.15)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                  {/* Ambient Glow */}
                  <div style={{ position: 'absolute', top: '-50%', left: '-20%', width: '150%', height: '100%', background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 60%)', pointerEvents: 'none', zIndex: 0 }} />
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ margin: '0 0 1rem 0', color: '#f8fafc', fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 'bold', letterSpacing: '-0.5px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.2)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                        <span style={{ fontSize: '1.25rem' }}>📦</span>
                      </div>
                      Batch Generation
                    </h2>
                    <p style={{ color: '#94a3b8', fontSize: '1rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
                      For batch generation access, please contact our enterprise team. Enter your contact number below to securely pre-fill an email request.
                    </p>
                  <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: 500 }}>Contact Number</label>
                    <input
                      type="tel"
                      value={batchContactNumber}
                      onChange={(e) => setBatchContactNumber(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      disabled={isSubmittingBatch}
                      style={{
                        width: '100%',
                        padding: '1rem',
                        background: 'rgba(15, 23, 42, 0.6)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        outline: 'none',
                        fontSize: '1rem',
                        transition: 'all 0.2s',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
                        opacity: isSubmittingBatch ? 0.6 : 1
                      }}
                      onFocus={(e) => { e.target.style.borderColor = '#a855f7'; e.target.style.boxShadow = '0 0 0 3px rgba(168, 85, 247, 0.2), inset 0 2px 4px rgba(0,0,0,0.2)'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'; e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.2)'; }}
                    />
                    {batchSubmitStatus === 'success' && (
                      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} style={{ color: '#10b981', fontSize: '0.9rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                        <span style={{ fontSize: '1rem' }}>✓</span> Request sent successfully!
                      </motion.div>
                    )}
                    {batchSubmitStatus === 'error' && (
                      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} style={{ color: '#ef4444', fontSize: '0.9rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                        <span style={{ fontSize: '1rem' }}>⚠️</span> Failed to send request.
                      </motion.div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => {
                        setShowBatchContactModal(false);
                        setBatchSubmitStatus(null);
                      }}
                      disabled={isSubmittingBatch}
                      style={{
                        padding: '0.75rem 1.25rem',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        color: '#cbd5e1',
                        cursor: isSubmittingBatch ? 'not-allowed' : 'pointer',
                        fontSize: '0.95rem',
                        fontWeight: 500,
                        transition: 'all 0.2s',
                        opacity: isSubmittingBatch ? 0.5 : 1
                      }}
                      onMouseOver={e => { if (!isSubmittingBatch) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
                      onMouseOut={e => { if (!isSubmittingBatch) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleBatchRequest}
                      disabled={isSubmittingBatch || !batchContactNumber.trim()}
                      style={{
                        padding: '0.75rem 1.5rem',
                        background: 'linear-gradient(135deg, #a855f7 0%, #6d28d9 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '12px',
                        fontWeight: 600,
                        cursor: (isSubmittingBatch || !batchContactNumber.trim()) ? 'not-allowed' : 'pointer',
                        fontSize: '0.95rem',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 8px 16px rgba(139, 92, 246, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)',
                        opacity: (isSubmittingBatch || !batchContactNumber.trim()) ? 0.6 : 1,
                        transform: 'translateY(0)'
                      }}
                      onMouseOver={(e) => { if (!isSubmittingBatch && batchContactNumber.trim()) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 20px rgba(139, 92, 246, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)'; } }}
                      onMouseOut={(e) => { if (!isSubmittingBatch && batchContactNumber.trim()) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(139, 92, 246, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)'; } }}
                    >
                      {isSubmittingBatch ? (
                        <>
                          <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                          Sending...
                        </>
                      ) : 'Contact Team'}
                    </button>
                  </div>
                  </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
