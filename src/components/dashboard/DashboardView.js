import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Plus, Clock, Trash2 } from 'lucide-react';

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
  return (
    <div className="dashboard-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#fff', padding: '2rem' }}>
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', background: 'linear-gradient(to right, #c084fc, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0]}
          </h1>
          <p style={{ color: '#94a3b8', margin: 0 }}>What would you like to create today?</p>
        </div>
        <button onClick={signOut} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          Sign Out
        </button>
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
          <button className="btn btn-primary" onClick={() => setView('mode_header')}>Start Creating</button>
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
    </div>
  );
}
