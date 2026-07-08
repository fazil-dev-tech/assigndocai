import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Trash2 } from 'lucide-react';

export default function AdminReportsTable({
  reportViewArrangement, setReportViewArrangement,
  auditSort, setAuditSort,
  currentAuditReports,
  auditTotalPages, auditPage, setAuditPage,
  setViewingReport, deleteReport
}) {
  return (
    <div>
      <div className="admin-audit-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>Global Audit Log</h3>
        <div className="admin-audit-controls" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.6)', borderRadius: '8px', padding: '4px', border: '1px solid rgba(226,232,240,1)' }}>
            <button onClick={() => setReportViewArrangement('list')} style={{ background: reportViewArrangement === 'list' ? '#ffffff' : 'transparent', color: reportViewArrangement === 'list' ? '#e11d48' : '#64748b', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600, boxShadow: reportViewArrangement === 'list' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>List</button>
            <button onClick={() => setReportViewArrangement('grid')} style={{ background: reportViewArrangement === 'grid' ? '#ffffff' : 'transparent', color: reportViewArrangement === 'grid' ? '#e11d48' : '#64748b', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600, boxShadow: reportViewArrangement === 'grid' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>Grid</button>
          </div>
          
          <select value={auditSort} onChange={e => setAuditSort(e.target.value)} style={{ background: 'rgba(255,255,255,0.6)', color: '#0f172a', border: '1px solid rgba(226,232,240,1)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', fontWeight: 600 }}>
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="words_high">Sort: Highest Words</option>
          </select>
        </div>
      </div>
      
      {reportViewArrangement === 'list' ? (
        <div className="table-container glass-panel" style={{ borderRadius: '20px', overflowX: 'auto', overflowY: 'hidden' }}>
          <table style={{ width: '100%', minWidth: '700px', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'rgba(255,255,255,0.4)', borderBottom: '1px solid rgba(226,232,240,1)' }}>
              <tr>
                <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Identity</th>
                <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Document Task</th>
                <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Timestamp</th>
                <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'right' }}>Tokens</th>
                <th style={{ padding: '1.2rem 1.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentAuditReports.map((r, i) => (
                <tr key={r.id || i} className="hover-row" style={{ borderBottom: '1px solid rgba(226,232,240,0.6)' }}>
                  <td style={{ padding: '1.2rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #e11d48, #be123c)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800 }}>
                        {r.user_id?.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: '0.95rem', color: '#0f172a', fontWeight: 700 }}>{r.user_id}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', color: '#475569', fontSize: '0.95rem', fontWeight: 600 }}>
                    {r.assignment_title && r.assignment_title.length > 40 ? r.assignment_title.substring(0,40)+'...' : r.assignment_title || 'Untitled Generation'}
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
                    {new Date(r.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right', fontWeight: 800, color: '#10b981', fontSize: '1rem' }}>
                    +{r.word_count?.toLocaleString()}
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', textAlign: 'center' }}>
                    <button onClick={() => setViewingReport(r)} style={{ background: 'transparent', border: 'none', color: '#0f172a', cursor: 'pointer', padding: '5px', transition: 'transform 0.2s' }} onMouseOver={e=>e.currentTarget.style.transform='scale(1.2)'} onMouseOut={e=>e.currentTarget.style.transform='scale(1)'}>
                      <Eye size={18} />
                    </button>
                    <button onClick={() => { if (window.confirm('Are you sure you want to delete this report?')) deleteReport(r.id); }} style={{ background: 'transparent', border: 'none', color: '#e11d48', cursor: 'pointer', padding: '5px', marginLeft: '10px', transition: 'transform 0.2s' }} onMouseOver={e=>e.currentTarget.style.transform='scale(1.2)'} onMouseOut={e=>e.currentTarget.style.transform='scale(1)'}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {currentAuditReports.map((r, i) => (
            <motion.div key={r.id || i} className="glass-panel" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: i * 0.05 }} style={{ borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(225, 29, 72, 0.15)', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800 }}>
                    {r.user_id?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#475569', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600 }}>{r.user_id}</div>
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(226,232,240,1)', padding: '4px 8px', borderRadius: '12px', fontWeight: 600 }}>
                  {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
              <h4 style={{ fontSize: '1rem', color: '#0f172a', margin: '0 0 0.5rem', lineHeight: 1.4, fontWeight: 700 }}>
                {r.assignment_title && r.assignment_title.length > 50 ? r.assignment_title.substring(0,50)+'...' : r.assignment_title || 'Untitled Generation'}
              </h4>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', marginTop: 'auto', paddingTop: '1rem' }}>
                +{r.word_count?.toLocaleString()} <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Tokens</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid rgba(226,232,240,1)', paddingTop: '1rem' }}>
                <button onClick={() => setViewingReport(r)} style={{ flex: 1, padding: '8px', background: '#ffffff', border: '1px solid rgba(226,232,240,1)', color: '#0f172a', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'background 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }} onMouseOver={e=>e.currentTarget.style.background='rgba(241, 245, 249, 1)'} onMouseOut={e=>e.currentTarget.style.background='#ffffff'}><Eye size={16}/> Inspect</button>
                <button onClick={() => { if (window.confirm('Are you sure you want to delete this report?')) deleteReport(r.id); }} style={{ flex: 1, padding: '8px', background: 'rgba(225, 29, 72, 0.1)', border: 'none', color: '#e11d48', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(225, 29, 72, 0.2)'} onMouseOut={e=>e.currentTarget.style.background='rgba(225, 29, 72, 0.1)'}><Trash2 size={16}/> Purge</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {auditTotalPages > 1 && (
        <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
          <button disabled={auditPage === 1} onClick={() => setAuditPage(p => p - 1)} style={{ padding: '8px 20px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(226,232,240,1)', borderRadius: '12px', color: '#0f172a', cursor: auditPage === 1 ? 'not-allowed' : 'pointer', opacity: auditPage === 1 ? 0.5 : 1, fontWeight: 700, transition: 'all 0.2s' }} onMouseOver={e=>!e.currentTarget.disabled && (e.currentTarget.style.background='#ffffff')} onMouseOut={e=>!e.currentTarget.disabled && (e.currentTarget.style.background='rgba(255,255,255,0.6)')}>Previous</button>
          <div style={{ color: '#0f172a', fontSize: '0.9rem', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(226,232,240,1)', padding: '0 15px', borderRadius: '12px', fontWeight: 700 }}>Page {auditPage} of {auditTotalPages}</div>
          <button disabled={auditPage === auditTotalPages} onClick={() => setAuditPage(p => p + 1)} style={{ padding: '8px 20px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(226,232,240,1)', borderRadius: '12px', color: '#0f172a', cursor: auditPage === auditTotalPages ? 'not-allowed' : 'pointer', opacity: auditPage === auditTotalPages ? 0.5 : 1, fontWeight: 700, transition: 'all 0.2s' }} onMouseOver={e=>!e.currentTarget.disabled && (e.currentTarget.style.background='#ffffff')} onMouseOut={e=>!e.currentTarget.disabled && (e.currentTarget.style.background='rgba(255,255,255,0.6)')}>Next</button>
        </div>
      )}
    </div>
  );
}
