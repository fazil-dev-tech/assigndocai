import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIAssistantModal({ isOpen, onClose, selectedText, onApply }) {
  const [prompt, setPrompt] = useState('');

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000, 
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          style={{
            background: 'var(--bg-card)', border: '1px solid var(--border-color)',
            borderRadius: '12px', padding: '2rem', width: '500px', maxWidth: '90%'
          }}
        >
          <h3 style={{ marginBottom: '1rem', color: 'var(--accent)' }}>✨ AI Editor Assistant</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Instruct the AI on how to rewrite or improve the selected text.
          </p>
          
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', maxHeight: '100px', overflowY: 'auto' }}>
            <em>&quot;{selectedText}&quot;</em>
          </div>

          <textarea 
            className="form-control"
            rows="3"
            placeholder="e.g. Make it more formal, expand on the technical details..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            style={{ width: '100%', marginBottom: '1.5rem' }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={() => onApply(prompt)}>✨ Apply Changes</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
