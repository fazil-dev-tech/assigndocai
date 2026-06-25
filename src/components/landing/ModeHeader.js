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
          background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px', padding: '3rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          position: 'relative', overflow: 'hidden'
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent)' }} />
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '3rem' }}>{details.icon}</span>
          <h1 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--accent)' }}>{details.title}</h1>
        </div>
        
        <p style={{ fontSize: '1.2rem', color: '#cbd5e1', lineHeight: '1.6', marginBottom: '2rem' }}>
          {details.description}
        </p>

        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#f8fafc' }}>You can generate:</h3>
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem', margin: 0, padding: 0, listStyle: 'none' }}>
            {details.generates.map((item, idx) => (
              <li key={idx} style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent)' }}>•</span> {item}
              </li>
            ))}
          </ul>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '3rem' }}>
          <p style={{ color: '#94a3b8', marginBottom: '1rem', fontSize: '1.1rem' }}>
            Recommended next step: <strong>{details.nextStep}</strong>
          </p>
          <button 
            className="btn btn-primary" 
            onClick={onContinue}
            style={{ fontSize: '1.2rem', padding: '1rem 3rem', borderRadius: '50px' }}
          >
            Continue →
          </button>
        </div>
      </motion.div>
    </div>
  );
}
