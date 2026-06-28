import React, { useState } from 'react';

const COMMON_TECH = [
  'React', 'Next.js', 'Node.js', 'Express', 'Python', 'Flask', 'Django', 
  'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Docker', 'AWS', 'Firebase', 
  'TailwindCSS', 'TypeScript', 'Java', 'Spring Boot', 'C#', '.NET', 'Flutter', 'React Native'
];

export default function TechStackChips({ selectedStack = [], onChange }) {
  const [customTech, setCustomTech] = useState('');
  const safeStack = selectedStack || [];

  const toggleTech = (tech) => {
    if (safeStack.includes(tech)) {
      onChange(safeStack.filter(t => t !== tech));
    } else {
      onChange([...safeStack, tech]);
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (customTech.trim() && !safeStack.includes(customTech.trim())) {
      onChange([...safeStack, customTech.trim()]);
    }
    setCustomTech('');
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {COMMON_TECH.map(tech => {
          const isSelected = safeStack.includes(tech);
          return (
            <span 
              key={tech} 
              onClick={() => toggleTech(tech)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '100px',
                fontSize: '0.85rem',
                cursor: 'pointer',
                background: isSelected ? 'rgba(236,72,153,0.2)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${isSelected ? 'rgba(236,72,153,0.5)' : 'rgba(255,255,255,0.1)'}`,
                color: isSelected ? '#fbcfe8' : '#a0aec0',
                transition: 'all 0.2s'
              }}
            >
              {tech}
            </span>
          );
        })}
        {/* Render custom technologies that are not in the COMMON_TECH list */}
        {safeStack.filter(tech => !COMMON_TECH.includes(tech)).map(tech => (
          <span 
            key={tech} 
            onClick={() => toggleTech(tech)}
            style={{
              padding: '0.4rem 0.8rem',
              borderRadius: '100px',
              fontSize: '0.85rem',
              cursor: 'pointer',
              background: 'rgba(236,72,153,0.2)',
              border: '1px solid rgba(236,72,153,0.5)',
              color: '#fbcfe8',
              transition: 'all 0.2s'
            }}
          >
            {tech}
          </span>
        ))}
      </div>
      <form onSubmit={handleAddCustom} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          placeholder="Add custom technology..." 
          value={customTech}
          onChange={(e) => setCustomTech(e.target.value)}
          style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', cursor: 'pointer' }}>
          Add
        </button>
      </form>
    </div>
  );
}
