import React from 'react';

export default function Toolbar({ onFormat, layoutDensity, onToggleDensity, isEditing, onToggleEditing }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '8px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      flexWrap: 'wrap',
      marginBottom: '1rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    }}>
      <button className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'}`} 
        onClick={onToggleEditing}
        style={{ marginRight: '1rem' }}
      >
        {isEditing ? '🔒 Lock Editing' : '✏️ Live Edit'}
      </button>

      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }}></div>

      <button className="btn btn-secondary" onClick={() => onFormat('bold')} title="Bold" disabled={!isEditing} style={{ fontWeight: 'bold' }}>B</button>
      <button className="btn btn-secondary" onClick={() => onFormat('italic')} title="Italic" disabled={!isEditing} style={{ fontStyle: 'italic' }}>I</button>
      <button className="btn btn-secondary" onClick={() => onFormat('underline')} title="Underline" disabled={!isEditing} style={{ textDecoration: 'underline' }}>U</button>
      
      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }}></div>
      
      <button className="btn btn-secondary" onClick={() => onFormat('justifyLeft')} title="Align Left" disabled={!isEditing}>⇤</button>
      <button className="btn btn-secondary" onClick={() => onFormat('justifyCenter')} title="Align Center" disabled={!isEditing}>↔</button>
      <button className="btn btn-secondary" onClick={() => onFormat('justifyRight')} title="Align Right" disabled={!isEditing}>⇥</button>
      
      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }}></div>
      
      <button className="btn btn-secondary" onClick={() => onFormat('removeFormat')} title="Clear Formatting" disabled={!isEditing} style={{ color: '#f87171' }}>Tₓ</button>
      
      <div style={{ flexGrow: 1 }}></div>

      <button className="btn btn-secondary" onClick={onToggleDensity} title="Toggle Layout Density">
        {layoutDensity === 'standard' ? '↙️ Compact' : '↗️ Standard'}
      </button>
    </div>
  );
}
