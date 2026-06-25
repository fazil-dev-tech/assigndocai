import React from 'react';
import { motion } from 'framer-motion';

export default function DashboardView({
  user,
  stats,
  savedReports,
  startWizard,
  startBatchWizard,
  setView,
  setForm,
  setWizardMode,
  setShowQNums,
  setReport
}) {
  return (
    <motion.div className="page active" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="liquid-glass-card stagger-enter hero-section">
        <div className="hero-content">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(236,72,153,0.1)', padding: '0.35rem 0.85rem', borderRadius: '20px', border: '1px solid rgba(236,72,153,0.3)', marginBottom: '1rem', boxShadow: '0 0 15px rgba(236,72,153,0.2)' }}>
            <span style={{ width: '8px', height: '8px', background: '#ec4899', borderRadius: '50%', boxShadow: '0 0 10px #ec4899', animation: 'pulse-glow-ring 2s infinite' }}></span>
            <span className="mono" style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>WELCOME BACK</span>
          </div>
          <h1 className="hero-title">
            Hello, <span className="text-gradient" style={{ filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.4))' }}>{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '400px', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Generate professional, AI-powered academic reports with pixel-perfect SIT VTU formatting.
          </p>
        </div>
        <div className="hero-bg-icon">📄</div>
      </div>

      <div className="stats-grid" style={{ marginTop: '2rem' }}>
        {[
          { icon: '📊', label: 'Reports Generated', value: stats.reports, color: '#ec4899' },
          { icon: '📝', label: 'Total Words', value: stats.words.toLocaleString(), color: '#10b981' },
          { icon: '⚡', label: 'AI Engine', value: 'Neural Core', color: '#f59e0b' },
          { icon: '📧', label: 'Emails Sent', value: stats.emails, color: '#8b5cf6' },
        ].map((s, i) => (
          <div key={i} className="stat-card stagger-enter glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div id="create-new-section" style={{ paddingTop: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: 'var(--accent)' }}>✦</span> Select Generation Module
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <div
            className="premium-module-card"
            onClick={() => startWizard('professional_report')}
            style={{ '--card-glow-color': 'rgba(236, 72, 153, 0.5)' }}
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
            style={{ '--card-glow-color': 'rgba(16, 185, 129, 0.5)' }}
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
            style={{ '--card-glow-color': 'rgba(59, 130, 246, 0.5)' }}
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

      {user?.email === 'mohamedfazilpasha156@gmail.com' && (
        <>
          <h3 style={{ marginBottom: '1rem', color: '#f59e0b' }}>Admin Tools</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', cursor: 'pointer', borderColor: '#f59e0b44', transition: 'transform 0.2s' }} onClick={startBatchWizard} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📦</div>
              <h4 style={{ marginBottom: '0.5rem' }}>Batch Generator</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Upload CSV of students for bulk unique report generation.</p>
            </div>
            <a href="/admin" className="liquid-glass-card stagger-enter" style={{ padding: '1.5rem', cursor: 'pointer', textDecoration: 'none', color: 'inherit', display: 'block', borderColor: '#f59e0b44', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📊</div>
              <h4 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Analytics, audit logs, and global user management.</p>
            </a>
          </div>
        </>
      )}

      <h3 style={{ marginBottom: '1rem' }}>Recent Reports</h3>
      {savedReports.length === 0 ? (
        <div className="liquid-glass-card stagger-enter" style={{ padding: '4rem 2rem', textAlign: 'center', background: 'linear-gradient(145deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.9) 100%)', border: '1px dashed rgba(139,92,246,0.3)' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem', filter: 'drop-shadow(0 0 20px rgba(139,92,246,0.5))' }}>✨</div>
          <h3 style={{ color: '#f8fafc', marginBottom: '0.5rem' }}>Your Workspace is Empty</h3>
          <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '400px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
            Unlock the power of AI to generate academic reports, assignments, or question papers instantly.
          </p>
          <button className="btn btn-primary" onClick={() => setView('wizard')} style={{ fontSize: '1.1rem', padding: '0.8rem 2rem', background: 'linear-gradient(to right, #ec4899, #8b5cf6)', boxShadow: '0 4px 15px rgba(236,72,153,0.4)' }}>
            + Generate First Report
          </button>
        </div>
      ) : (
        <div className="report-grid">
          {savedReports.map((r, i) => {
            let totalWords = 0;
            if (r.report && r.report.answers) {
              totalWords = r.report.answers.reduce((sum, a) => sum + String(a.answerHTML || '').replace(/<[^>]+>/g, '').split(/\s+/).length, 0);
            } else if (r.word_count) {
              totalWords = r.word_count;
            }
            const displayDate = r.date || r.created_at || new Date().toISOString();
            const displayTitle = r.title || r.assignment_title || 'Untitled Report';
            const displaySubject = r.subject || r.course_name || 'General';

            return (
              <div key={r.id || i} className="liquid-glass-card stagger-enter report-item">
                <div className="report-meta">
                  <span className="badge badge-success">Local Save</span>
                  <span>{new Date(displayDate).toLocaleDateString()}</span>
                </div>
                <h4 style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.1rem' }}>{displayTitle}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{displaySubject}</p>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{totalWords.toLocaleString()} words</div>
                <button className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', fontSize: '0.85rem' }} onClick={(e) => {
                  e.stopPropagation();
                  let dummyForm = { title: r.title || r.assignment_title || 'Untitled', subject: r.subject || 'General', students: [{ name: '', roll: '' }] };
                  let savedAnswers = [];

                  if (r.report && r.report.reportData) {
                    dummyForm = r.report.reportData;
                    savedAnswers = r.report.answers || [];
                  } else if (r.html_content) {
                    try {
                      savedAnswers = JSON.parse(r.html_content);
                    } catch (err) {
                      savedAnswers = [{ text: '', answerHTML: r.html_content }];
                    }
                  }

                  setForm(dummyForm);
                  const loadedMode = dummyForm.wizardMode || savedAnswers[0]?.wizardMode || r.wizard_mode || 'professional_report';
                  setWizardMode(loadedMode);
                  setShowQNums(loadedMode === 'question_paper');
                  setReport({ reportData: dummyForm, answers: savedAnswers });
                  setView('editor');
                }}>👀 View Report</button>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
