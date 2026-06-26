import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchSecure } from '@/utils/fetchSecure';

export default function AIAssistantModal({ onClose, onApply, currentHtml }) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAction = async (actionType) => {
    setIsLoading(true);
    setError(null);
    try {
      let customPrompt = prompt;
      if (actionType === 'professional') customPrompt = "Make this text highly professional and academic.";
      if (actionType === 'expand') customPrompt = "Expand on this text with more technical details.";
      if (actionType === 'summarize') customPrompt = "Summarize this text concisely.";
      if (actionType === 'fix') customPrompt = "Fix grammar, spelling, and improve readability.";

      const res = await fetchSecure('/api/nvidia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `System: You are an elite academic editor. You must return ONLY HTML formatted text as output. Do not wrap in markdown blocks, do not include preamble. Apply the user instruction to the provided HTML content while preserving its core meaning.\n\nInstruction: ${customPrompt || 'Rewrite and improve'}\n\nContent to Edit:\n${currentHtml || ''}`
        })
      });

      if (!res.ok) throw new Error('Failed to generate AI response');
      
      const data = await res.json();
      onApply(data.text);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000, 
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: '#ffffff', border: '1px solid rgba(226,232,240,1)',
        borderRadius: '16px', padding: '2rem', width: '550px', maxWidth: '90%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '0.5rem', color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ✨ AI Editor Assistant
        </h3>
        <p style={{ color: '#64748b', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Select a quick action or type a custom instruction to rewrite this section.
        </p>
        
        {error && <div style={{ background: '#fee2e2', color: '#ef4444', padding: '10px', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '1.5rem' }}>
          <button onClick={() => handleAction('professional')} disabled={isLoading} style={{ flex: '1 1 calc(50% - 5px)', padding: '10px', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>🎓 Professionalize</button>
          <button onClick={() => handleAction('expand')} disabled={isLoading} style={{ flex: '1 1 calc(50% - 5px)', padding: '10px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>📈 Expand Details</button>
          <button onClick={() => handleAction('summarize')} disabled={isLoading} style={{ flex: '1 1 calc(50% - 5px)', padding: '10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>✂️ Summarize</button>
          <button onClick={() => handleAction('fix')} disabled={isLoading} style={{ flex: '1 1 calc(50% - 5px)', padding: '10px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>✅ Fix Grammar</button>
        </div>

        <div style={{ position: 'relative' }}>
          <textarea 
            rows="3"
            placeholder="Or type custom instructions (e.g. Make it sound like Shakespeare)..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '1.5rem', fontFamily: 'inherit', fontSize: '0.9rem', color: '#0f172a' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button onClick={onClose} disabled={isLoading} style={{ padding: '10px 20px', background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
          <button onClick={() => handleAction('custom')} disabled={isLoading || !prompt} style={{ padding: '10px 20px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isLoading ? '🤖 AI is writing...' : '✨ Apply Custom'}
          </button>
        </div>
      </div>
    </div>
  );
}
