import React from 'react';
import { motion } from 'framer-motion';

const MODE_DETAILS = {
  professional_report: {
    title: 'Professional Report',
    description: 'Create a complete academic or industry report with structured chapters, references, diagrams, and export-ready formatting.',
    generates: [
      'Academic reports',
      'Technical reports',
      'Seminar reports',
      'Internship reports',
      'Lab reports',
      'Industry reports'
    ],
    nextStep: 'Select a report template.',
    icon: '📄'
  },
  project_assignment: {
    title: 'Project Assignment',
    description: 'Create complete project documentation, architecture, technical plans, requirements, diagrams, code structure, testing, and deployment strategy.',
    generates: [
      'Topic Related Document',
      'Web app project document',
      'AI/ML project document',
      'DBMS project document',
      'IoT project document',
      'Final year project document'
    ],
    nextStep: 'Select a project template or generate from topic.',
    icon: '🚀'
  },
  question_paper: {
    title: 'Question Paper Solver',
    description: 'Upload a PDF or image question paper, extract questions, verify them, and generate exam-ready answers.',
    generates: [
      'Unit-wise answers',
      'Marks-wise answers',
      'Step-by-step answers',
      'Programming answers',
      'Diagram-based answers'
    ],
    nextStep: 'Upload your question paper.',
    icon: '✅'
  }
};

export default function ModeHeader({ mode, onBack, onContinue }) {
  const details = MODE_DETAILS[mode] || MODE_DETAILS.professional_report;

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', width: '100%', color: '#f8fafc' }}>
      <button 
        onClick={onBack}
        style={{
          background: 'transparent', border: 'none', color: '#94a3b8',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
          fontSize: '1rem', marginBottom: '2rem', padding: 0
        }}
      >
        <span>←</span> Dashboard → {details.title}
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'rgba(10, 10, 20, 0.6)', 
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px', 
          padding: 'clamp(1.5rem, 5vw, 3rem)', 
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          position: 'relative', 
          overflow: 'hidden',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          zIndex: 10
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent)' }} />
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 'clamp(2rem, 6vw, 3rem)' }}>{details.icon}</span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', margin: 0, color: 'var(--accent)' }}>{details.title}</h1>
        </div>
        
        <p style={{ fontSize: 'clamp(1rem, 3vw, 1.2rem)', color: '#cbd5e1', lineHeight: '1.6', marginBottom: '2rem' }}>
          {details.description}
        </p>

        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#f8fafc', fontSize: 'clamp(1.1rem, 3vw, 1.3rem)' }}>You can generate:</h3>
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', margin: 0, padding: 0, listStyle: 'none' }}>
            {details.generates.map((item, idx) => (
              <li key={idx} style={{ color: '#94a3b8', display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: 'clamp(0.95rem, 2.5vw, 1.05rem)', lineHeight: '1.4' }}>
                <span style={{ color: 'var(--accent)', marginTop: '2px' }}>•</span> 
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 'clamp(2rem, 6vw, 3rem)' }}>
          <p style={{ color: '#94a3b8', marginBottom: '1rem', fontSize: 'clamp(0.95rem, 3vw, 1.1rem)', textAlign: 'center' }}>
            Recommended next step: <strong>{details.nextStep}</strong>
          </p>
          <button 
            className="btn btn-primary" 
            onClick={onContinue}
            style={{ fontSize: 'clamp(1rem, 3vw, 1.2rem)', padding: '1rem 3rem', borderRadius: '50px', width: 'fit-content' }}
          >
            Continue →
          </button>
        </div>
      </motion.div>
    </div>
  );
}
