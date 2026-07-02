import React from 'react';

export default function OutlineCard({ chapter, index, onUpdate, onDelete, onExpand }) {
  return (
    <div style={{
      background: 'rgba(20,20,20,0.6)', 
      border: '1px solid rgba(255,255,255,0.1)', 
      borderRadius: '8px', 
      padding: '1rem',
      marginBottom: '1rem',
      position: 'relative'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <input 
          className="premium-input"
          value={chapter.unit} 
          onChange={(e) => onUpdate(index, { ...chapter, unit: e.target.value })}
          style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.1rem', fontWeight: 'bold', width: '70%' }}
        />
        <div>
          <button className="premium-button" onClick={() => onExpand(index)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', marginRight: '0.5rem' }} title="Expand with AI">
            🧠 Expand
          </button>
          <button className="premium-button" onClick={() => onDelete(index)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', boxShadow: 'none' }} title="Delete">
            ✕
          </button>
        </div>
      </div>
      <textarea 
        className="premium-input"
        value={chapter.text} 
        onChange={(e) => onUpdate(index, { ...chapter, text: e.target.value })}
        style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', color: '#a0aec0', padding: '0.5rem', borderRadius: '4px', minHeight: '60px', resize: 'vertical' }}
      />
    </div>
  );
}
