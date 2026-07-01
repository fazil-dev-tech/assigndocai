import React, { useState } from 'react';
import { Users, FileText, Database } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import TiltCard from './TiltCard';

export default function AdminStatsCards({ dbUsers, savedReports, stats, uptimeDays, chartData }) {
  const [todayStart] = useState(() => new Date(Date.now() - 86400000));

  return (
    <div className="admin-bento-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
      <TiltCard className="bento-widget glass-panel" style={{ gridColumn: 'span 4', borderRadius: '24px', padding: '1.8rem', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '220px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(225,29,72,0.1) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(20px)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', zIndex: 1 }}>
          <Users size={18} color="#e11d48" />
          <h4 style={{ color: '#0f172a', fontSize: '0.9rem', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>Global Identity Network</h4>
        </div>
        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '1rem', letterSpacing: '-1px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          {dbUsers.length} <span style={{ fontSize: '1rem', color: '#64748b', fontWeight: 600 }}>Total Users</span>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.4)', padding: '0.8rem', borderRadius: '14px', border: '1px solid rgba(226,232,240,1)' }}>
            <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Active Users</div>
            <div style={{ fontSize: '1.1rem', color: '#0f172a', fontWeight: 800 }}>{new Set(savedReports.map(r => r.user_id)).size}</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.4)', padding: '0.8rem', borderRadius: '14px', border: '1px solid rgba(226,232,240,1)' }}>
            <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Suspended</div>
            <div style={{ fontSize: '1.1rem', color: '#e11d48', fontWeight: 800 }}>
              {dbUsers.filter(u => u.is_suspended).length}
            </div>
          </div>
        </div>
      </TiltCard>

      <TiltCard className="bento-widget glass-panel" style={{ gridColumn: 'span 4', borderRadius: '24px', padding: '1.8rem', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '220px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', zIndex: 1 }}>
          <Database size={18} color="#e11d48" />
          <h4 style={{ color: '#0f172a', fontSize: '0.9rem', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>Docs Compiled</h4>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', zIndex: 1, marginBottom: '1rem' }}>
          <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-2px', lineHeight: 1 }}>{stats.reports}</div>
          <div style={{ paddingBottom: '0.3rem' }}>
            <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>+{savedReports.filter(r => new Date(r.created_at) > todayStart).length} Today</div>
            <div style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase' }}>{new Set(savedReports.map(r => (r.subject || r.assignment_title || '').trim().toLowerCase()).filter(Boolean)).size} Unique Subjects</div>
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '65%', opacity: 0.8, zIndex: 0, pointerEvents: 'none' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 15, right: 0, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fb7185" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#fb7185" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="reports" stroke="#e11d48" fillOpacity={1} fill="url(#colorReports)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </TiltCard>

      <TiltCard className="bento-widget glass-panel" style={{ gridColumn: 'span 4', borderRadius: '24px', padding: '1.8rem', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '220px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <FileText size={18} color="#e11d48" />
          <h4 style={{ color: '#0f172a', fontSize: '0.9rem', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>Tokens Rendered</h4>
        </div>
        <div style={{ fontSize: '3rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem', letterSpacing: '-1px', textShadow: '0 4px 20px rgba(225,29,72,0.1)' }}>{stats.words.toLocaleString()}</div>
        <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.4)', padding: '0.8rem', borderRadius: '14px', border: '1px solid rgba(226,232,240,1)' }}>
            <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Avg Tokens / Doc</div>
            <div style={{ fontSize: '1.1rem', color: '#0f172a', fontWeight: 800 }}>{stats.reports > 0 ? Math.round(stats.words / stats.reports).toLocaleString() : 0}</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.4)', padding: '0.8rem', borderRadius: '14px', border: '1px solid rgba(226,232,240,1)' }}>
            <div style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>System Uptime</div>
            <div style={{ fontSize: '1.1rem', color: '#10b981', fontWeight: 800 }}>{uptimeDays} Days</div>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}
