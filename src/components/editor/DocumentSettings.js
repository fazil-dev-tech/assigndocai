import React from 'react';

export default function DocumentSettings({ form, setForm }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid rgba(255, 255, 255, 0.05)',
      borderRadius: '8px',
      padding: '1.5rem',
      color: '#f8fafc',
      height: '100%'
    }}>
      <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--accent)' }}>Document Settings</h3>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>Header Left</label>
        <input 
          type="text" 
          name="headerLeft"
          value={form.headerLeft || ''} 
          onChange={handleChange}
          className="premium-input"
          placeholder="e.g. Academic year 2025-26"
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>Header Right</label>
        <input 
          type="text" 
          name="headerRight"
          value={form.headerRight || ''} 
          onChange={handleChange}
          className="premium-input"
          placeholder="e.g. Operating Systems"
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>Font Family</label>
        <select 
          name="fontFamily"
          value={form.fontFamily || 'Times New Roman'} 
          onChange={handleChange}
          className="premium-input"
        >
          <option value="Times New Roman">Times New Roman</option>
          <option value="Arial">Arial</option>
          <option value="Courier New">Courier New</option>
          <option value="Georgia">Georgia</option>
        </select>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>Border Style</label>
        <select 
          name="borderStyle"
          value={form.borderStyle || 'none'} 
          onChange={handleChange}
          className="premium-input"
        >
          <option value="none">None</option>
          <option value="solid">Solid (1px)</option>
          <option value="solid-thick">Solid (2px)</option>
          <option value="double">Double</option>
          <option value="dashed">Dashed</option>
        </select>
      </div>
    </div>
  );
}
