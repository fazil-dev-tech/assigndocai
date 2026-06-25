import React from 'react';
import TemplateCard from './TemplateCard';

const TEMPLATES = {
  professional_report: [
    { id: 'blank', title: 'Blank Document', description: 'Start from scratch with a clean slate.', icon: '📄', color: '#94a3b8', isPremium: false },
    { id: 'sit_report', title: 'Standard SIT Report', description: 'Official VTU / SIT formatting.', icon: '🎓', color: '#ec4899', isPremium: true },
    { id: 'research', title: 'Research Paper', description: 'IEEE style formatting and academic tone.', icon: '🔬', color: '#3b82f6', isPremium: true },
    { id: 'internship', title: 'Internship Report', description: 'Standard industry internship formatting.', icon: '🏢', color: '#f59e0b', isPremium: true }
  ],
  project_assignment: [
    { id: 'topic_related_document', title: 'Topic Related Document', description: 'Enter a topic, get 3 AI suggestions, and generate full architecture & docs.', icon: '💡', color: '#8b5cf6', isPremium: true },
    { id: 'web_app', title: 'Web Application Project', description: 'Frontend, backend, DB, and API documentation.', icon: '🌐', color: '#10b981', isPremium: true },
    { id: 'ai_ml', title: 'AI/ML Project', description: 'Dataset, model selection, metrics, and training docs.', icon: '🤖', color: '#3b82f6', isPremium: true },
    { id: 'dbms', title: 'DBMS Project', description: 'ER diagrams, schemas, normalization, and SQL docs.', icon: '🗄️', color: '#f59e0b', isPremium: true },
    { id: 'final_year', title: 'Final Year Project', description: 'Complete structured documentation for final year submissions.', icon: '🎓', color: '#ec4899', isPremium: true }
  ],
  question_paper: [
    { id: 'exam_model', title: 'Exam Model Answer', description: 'VTU style long and short answer model solutions.', icon: '📝', color: '#10b981', isPremium: true },
    { id: 'step_by_step', title: 'Step-by-Step Solution', description: 'Detailed breakdowns for numericals and derivations.', icon: '🔢', color: '#3b82f6', isPremium: true },
    { id: 'programming', title: 'Programming Answer', description: 'Code blocks, algorithm flows, and complexity analysis.', icon: '💻', color: '#8b5cf6', isPremium: true }
  ]
};

export default function TemplateGallery({ onSelectTemplate, onBack, wizardMode }) {
  const modeTemplates = TEMPLATES[wizardMode] || TEMPLATES.professional_report;
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <button 
        onClick={onBack}
        style={{
          background: 'transparent',
          border: 'none',
          color: '#94a3b8',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '1rem',
          marginBottom: '2rem',
          padding: 0
        }}
      >
        <span>←</span> Back to Dashboard
      </button>

      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#f8fafc' }}>
          Template Gallery
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Select a starting template for your document. Our AI will automatically structure the generated content to match your chosen format.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem'
      }}>
        {modeTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            {...template}
            onSelect={() => onSelectTemplate(template.id)}
          />
        ))}
      </div>
    </div>
  );
}
