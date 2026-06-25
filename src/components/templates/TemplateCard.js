import React from 'react';

export default function TemplateCard({ title, description, icon, isPremium, onSelect, color }) {
  return (
    <div
      onClick={onSelect}
      style={{
        background: 'rgba(255, 255, 255, 0.03)',
        border: `1px solid rgba(255, 255, 255, 0.1)`,
        borderRadius: '12px',
        padding: '1.5rem',
        cursor: 'pointer',
        position: 'relative',
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        boxShadow: `0 4px 20px rgba(0, 0, 0, 0.2)`
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.borderColor = color || 'var(--accent)';
        e.currentTarget.style.boxShadow = `0 8px 30px ${color || 'var(--accent)'}40`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        e.currentTarget.style.boxShadow = `0 4px 20px rgba(0, 0, 0, 0.2)`;
      }}
    >
      {/* Glow Effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: `linear-gradient(90deg, transparent, ${color || 'var(--accent)'}, transparent)`
      }} />

      {isPremium && (
        <span style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          color: 'white',
          fontSize: '0.65rem',
          padding: '2px 8px',
          borderRadius: '10px',
          fontWeight: 'bold',
          letterSpacing: '0.5px',
          boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)'
        }}>
          PRO
        </span>
      )}

      <div style={{ fontSize: '2.5rem', marginBottom: '1rem', color: color || 'var(--accent)' }}>
        {icon}
      </div>
      <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#f8fafc' }}>
        {title}
      </h3>
      <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5' }}>
        {description}
      </p>

      <div style={{
        marginTop: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: color || 'var(--accent)',
        fontSize: '0.9rem',
        fontWeight: 'bold'
      }}>
        <span>Select Template</span>
        <span>→</span>
      </div>
    </div>
  );
}
