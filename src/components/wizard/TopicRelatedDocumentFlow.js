import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TopicRelatedDocumentFlow({ form, setForm, askAI, onComplete, toast }) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedDirection, setSelectedDirection] = useState(null);

  const handleAnalyzeTopic = async () => {
    if (!topic.trim()) {
      toast('Please enter a topic', 'error');
      return;
    }
    setLoading(true);
    try {
      const token = (() => {
        try {
          return JSON.parse(window.localStorage.getItem('assignai_user') || '{}')?.token || '';
        } catch {
          return '';
        }
      })();
      const res = await fetch('/api/project-assignment/suggest-directions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ topic })
      });
      const resData = await res.json();
      if (!res.ok || !resData.success) throw new Error(resData.error || 'API failed');
      setSuggestions(resData.data);
    } catch (err) {
      toast('Failed to analyze topic. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDirection = (direction) => {
    setSelectedDirection(direction);
    setForm(f => ({
      ...f,
      title: direction.title,
      subject: 'Computer Science',
      topic: direction.description,
      techStack: direction.stack
    }));
  };

  const handleGenerate = () => {
    if (!selectedDirection) return;
    
    const projectSections = [
      "Abstract",
      "Problem Statement",
      "System Architecture",
      "Module Description",
      "Database Design",
      "Implementation Plan",
      "Conclusion"
    ].map((q, i) => ({ num: i + 1, text: q, answerHTML: '' }));

    onComplete(projectSections);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#f8fafc', fontWeight: 'bold' }}>Topic Architecture Wizard</h2>
      <p style={{ color: '#94a3b8', marginBottom: '3rem', fontSize: '1.2rem' }}>
        Enter a broad topic. Our AI architect will design 3 specific, enterprise-grade project structures for you to choose from.
      </p>

      {!suggestions.length && !loading && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '3rem', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
        >
          <label style={{ display: 'block', marginBottom: '1rem', color: '#cbd5e1', fontSize: '1.1rem', fontWeight: 'bold' }}>What is your base project topic?</label>
          <input 
            type="text" 
            className="form-control" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. AI Attendance System, E-Commerce, Hospital Management..."
            style={{ width: '100%', marginBottom: '2rem', padding: '1.2rem', fontSize: '1.2rem', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
          />
          <button 
            className="btn btn-primary" 
            onClick={handleAnalyzeTopic}
            style={{ width: '100%', padding: '1.2rem', fontSize: '1.2rem', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', border: 'none' }}
          >
            Analyze & Design Architectures ✨
          </button>
        </motion.div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div style={{ display: 'inline-block', padding: '2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="spinner" style={{ width: '50px', height: '50px', border: '4px solid rgba(139, 92, 246, 0.3)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 2rem' }}></div>
            <h3 style={{ color: '#f8fafc', marginBottom: '1rem' }}>Architecting Solutions...</h3>
            <p style={{ color: '#94a3b8' }}>Analyzing market trends, structuring databases, and drafting APIs.</p>
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {suggestions.length > 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h3 style={{ marginBottom: '2rem', color: '#f8fafc', fontSize: '1.8rem' }}>Select an Architecture Direction</h3>
          <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '3rem' }}>
            {suggestions.map((s, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                key={i}
                onClick={() => handleSelectDirection(s)}
                style={{
                  background: selectedDirection?.title === s.title ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255,255,255,0.02)',
                  border: `2px solid ${selectedDirection?.title === s.title ? '#8b5cf6' : 'rgba(255,255,255,0.05)'}`,
                  padding: '2rem',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: selectedDirection?.title === s.title ? '0 0 20px rgba(139, 92, 246, 0.3)' : 'none',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {selectedDirection?.title === s.title && (
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: '#8b5cf6' }} />
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h4 style={{ margin: 0, color: '#f8fafc', fontSize: '1.5rem' }}>{s.title}</h4>
                  <span style={{ fontSize: '0.9rem', padding: '4px 12px', background: s.difficulty === 'High' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: s.difficulty === 'High' ? '#fca5a5' : '#6ee7b7', borderRadius: '20px', fontWeight: 'bold' }}>
                    {s.difficulty} Complexity
                  </span>
                </div>
                <p style={{ color: '#cbd5e1', marginBottom: '1.5rem', fontSize: '1.1rem', lineHeight: '1.6' }}>{s.description}</p>
                
                <div style={{ display: 'flex', gap: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                  <div>
                    <strong style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', textTransform: 'uppercase' }}>Tech Stack</strong>
                    <span style={{ color: '#a78bfa', fontWeight: 'bold' }}>{s.stack}</span>
                  </div>
                  <div>
                    <strong style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', textTransform: 'uppercase' }}>Key Modules</strong>
                    <span style={{ color: '#e2e8f0' }}>{s.modules?.slice(0, 3).join(', ')}...</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => { setSuggestions([]); setSelectedDirection(null); }} style={{ padding: '1rem 2rem' }}>
              ← Change Topic
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleGenerate}
              disabled={!selectedDirection}
              style={{ padding: '1rem 2rem', fontSize: '1.1rem', background: selectedDirection ? 'linear-gradient(135deg, #10b981, #059669)' : '#475569', border: 'none' }}
            >
              Generate Full Documentation →
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
