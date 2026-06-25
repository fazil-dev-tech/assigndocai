export default function Loading() {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'rgba(3, 1, 6, 0.85)',
      backdropFilter: 'blur(24px)',
      zIndex: 99999,
      color: '#fff',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      <div style={{
        position: 'relative',
        width: '80px', height: '80px',
        display: 'flex', justifyContent: 'center', alignItems: 'center'
      }}>
        {/* Outer Ring */}
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '2px solid rgba(168, 85, 247, 0.2)',
          borderTopColor: '#a855f7',
          borderRadius: '50%',
          animation: 'spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite'
        }} />
        {/* Inner Ring */}
        <div style={{
          position: 'absolute',
          inset: '15px',
          border: '2px solid rgba(56, 189, 248, 0.2)',
          borderTopColor: '#38bdf8',
          borderBottomColor: '#38bdf8',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite reverse'
        }} />
        {/* Core Crystal */}
        <div style={{
          width: '20px', height: '20px',
          background: 'linear-gradient(135deg, #c084fc, #38bdf8)',
          borderRadius: '4px',
          boxShadow: '0 0 20px #a855f7',
          animation: 'pulse 2s ease-in-out infinite'
        }} />
      </div>
      <div style={{
        marginTop: '2rem',
        fontSize: '0.85rem',
        letterSpacing: '3px',
        textTransform: 'uppercase',
        color: '#c084fc',
        textShadow: '0 0 10px rgba(192, 132, 252, 0.5)'
      }}>
        Initializing Neural Pathways...
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.2) rotate(45deg); opacity: 1; } }
      `}} />
    </div>
  );
}
