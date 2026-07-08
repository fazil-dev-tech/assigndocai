import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, ShieldAlert, ExternalLink, PowerOff, Trash2, Eye } from 'lucide-react';

export default function AdminUsersTable({
  userSort, setUserSort,
  currentUsers,
  selectedUser, setSelectedUser,
  usersPage, setUsersPage, usersTotalPages,
  userMenuOpen, setUserMenuOpen,
  impersonateUser, suspendUser, deleteUser,
  savedReports, setViewingReport
}) {
  return (
    <div className="admin-users-layout" style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      {/* Left Pane - User List */}
      <div className="admin-users-list glass-panel" style={{ borderRadius: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem 1.8rem', borderBottom: '1px solid rgba(226,232,240,1)', background: 'rgba(255,255,255,0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Identities</h3>
            <select value={userSort} onChange={e => setUserSort(e.target.value)} style={{ background: 'rgba(255,255,255,0.6)', color: '#0f172a', border: '1px solid rgba(226,232,240,1)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', outline: 'none', fontWeight: 600 }}>
              <option value="reports_high">Sort: Reports</option>
              <option value="newest">Sort: Active</option>
              <option value="name_asc">Sort: A-Z</option>
            </select>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {currentUsers.map((u, i) => (
            <div key={i} onClick={() => setSelectedUser(u)} className="hover-user-row" style={{ padding: '1.2rem 1.8rem', borderBottom: '1px solid rgba(226,232,240,0.6)', display: 'flex', alignItems: 'center', gap: '1.2rem', cursor: 'pointer', transition: 'all 0.2s', background: selectedUser?.email === u.email ? 'rgba(255, 255, 255, 0.4)' : 'transparent', borderLeft: selectedUser?.email === u.email ? '4px solid #e11d48' : '4px solid transparent' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: u.is_suspended ? 'rgba(226,232,240,0.5)' : 'linear-gradient(135deg, #e11d48, #be123c)', boxShadow: u.is_suspended ? 'none' : '0 4px 10px rgba(225,29,72,0.2)', color: u.is_suspended ? '#94a3b8' : '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 800 }}>
                {u.name?.charAt(0).toUpperCase() || u.email.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: u.is_suspended ? '#94a3b8' : '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: u.is_suspended ? 'line-through' : 'none' }}>{u.name || 'Unknown Agent'}</div>
                <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '4px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <div style={{ fontSize: '1.2rem', color: u.is_suspended ? '#94a3b8' : '#0f172a', fontWeight: 800 }}>{u.reports}</div>
              </div>
            </div>
          ))}
        </div>
        {usersTotalPages > 1 && (
          <div style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(226,232,240,1)', background: 'rgba(255,255,255,0.4)' }}>
            <button disabled={usersPage === 1} onClick={() => setUsersPage(p => p - 1)} style={{ padding: '5px 10px', background: 'transparent', border: 'none', color: '#0f172a', cursor: 'pointer', fontWeight: 700 }}>&larr; Prev</button>
            <span style={{ fontSize: '0.8rem', color: '#475569', alignSelf: 'center', fontWeight: 600 }}>{usersPage} / {usersTotalPages}</span>
            <button disabled={usersPage === usersTotalPages} onClick={() => setUsersPage(p => p + 1)} style={{ padding: '5px 10px', background: 'transparent', border: 'none', color: '#0f172a', cursor: 'pointer', fontWeight: 700 }}>Next &rarr;</button>
          </div>
        )}
      </div>

      {/* Right Pane - DOSSIER */}
      <div className="glass-panel" style={{ flex: 1, borderRadius: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!selectedUser ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem' }}>
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(225,29,72,0.1)', border: '1px solid rgba(225,29,72,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', boxShadow: 'inset 0 2px 10px rgba(225,29,72,0.05)' }}>
              <Users size={40} color="#e11d48" strokeWidth={1.5} />
            </div>
            <h3 style={{ color: '#0f172a', fontSize: '1.4rem', marginBottom: '0.8rem', fontWeight: 800 }}>Select Identity Profile</h3>
            <p style={{ color: '#475569', maxWidth: '350px', fontSize: '0.95rem', lineHeight: 1.6, fontWeight: 500 }}>Detailed analytics, document history, and administrative access controls will initialize here.</p>
          </div>
        ) : (
          <motion.div key={selectedUser.email} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            {/* Profile Header */}
            <div style={{ padding: '3rem', borderBottom: '1px solid rgba(226,232,240,1)', background: 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)', position: 'relative' }}>
              {selectedUser.is_suspended && (
                <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: '#ef4444', color: '#ffffff', padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px', boxShadow: '0 2px 4px rgba(239,68,68,0.2)' }}>
                  <ShieldAlert size={14} /> SUSPENDED
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: selectedUser.is_suspended ? 'rgba(226,232,240,0.5)' : 'linear-gradient(135deg, #e11d48, #be123c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 800, color: selectedUser.is_suspended ? '#94a3b8' : '#ffffff', boxShadow: selectedUser.is_suspended ? 'none' : '0 10px 25px rgba(225,29,72,0.2), inset 0 2px 4px rgba(255,255,255,0.2)', border: selectedUser.is_suspended ? '1px solid rgba(226,232,240,1)' : 'none' }}>
                  {selectedUser.name?.charAt(0).toUpperCase() || selectedUser.email.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ margin: '0 0 0.5rem', fontSize: '2rem', fontWeight: 800, color: selectedUser.is_suspended ? '#94a3b8' : '#0f172a', letterSpacing: '-0.5px', textDecoration: selectedUser.is_suspended ? 'line-through' : 'none' }}>{selectedUser.name || 'Unknown User'}</h2>
                  <p style={{ margin: 0, color: '#475569', fontSize: '1rem', fontWeight: 600 }}>{selectedUser.email}</p>
                </div>
                <div>
                  <button onClick={() => impersonateUser(selectedUser)} style={{ padding: '10px 16px', background: '#ffffff', border: '1px solid rgba(226,232,240,1)', borderRadius: '12px', color: '#0f172a', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'background 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }} onMouseOver={e=>e.currentTarget.style.background='rgba(241, 245, 249, 1)'} onMouseOut={e=>e.currentTarget.style.background='#ffffff'}>
                    <ExternalLink size={16} /> Impersonate
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(226,232,240,1)' }}>
              <div style={{ flex: 1, padding: '1.5rem', borderRight: '1px solid rgba(226,232,240,1)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px', marginBottom: '0.5rem' }}>Total Reports</div>
                <div style={{ fontSize: '2rem', color: '#0f172a', fontWeight: 800 }}>{selectedUser.reports}</div>
              </div>
              <div style={{ flex: 1, padding: '1.5rem', borderRight: '1px solid rgba(226,232,240,1)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px', marginBottom: '0.5rem' }}>Words</div>
                <div style={{ fontSize: '2rem', color: '#10b981', fontWeight: 800 }}>{selectedUser.totalWords.toLocaleString()}</div>
              </div>
              <div style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px', marginBottom: '0.5rem' }}>Last Active</div>
                <div style={{ fontSize: '1.1rem', color: '#0f172a', fontWeight: 700, marginTop: '0.5rem' }}>{new Date(selectedUser.lastActive).toLocaleDateString()}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ padding: '1.5rem', display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.4)', borderBottom: '1px solid rgba(226,232,240,1)', position: 'relative' }}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{ padding: '10px 16px', background: '#ffffff', border: '1px solid rgba(226,232,240,1)', borderRadius: '12px', color: '#0f172a', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }} onMouseOver={e=>e.currentTarget.style.background='rgba(241, 245, 249, 1)'} onMouseOut={e=>e.currentTarget.style.background='#ffffff'}>
                Manage User Controls <span style={{ fontSize: '0.7rem' }}>▼</span>
              </button>
              
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    style={{ position: 'absolute', top: '4.5rem', left: '1.5rem', background: '#ffffff', borderRadius: '16px', border: '1px solid rgba(226,232,240,1)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', overflow: 'hidden', zIndex: 50, minWidth: '220px' }}
                  >
                    <div onClick={() => { suspendUser(selectedUser.email, selectedUser.is_suspended); setUserMenuOpen(false); }} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600, color: selectedUser.is_suspended ? '#10b981' : '#f59e0b', cursor: 'pointer', borderBottom: '1px solid rgba(226,232,240,0.6)', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(241, 245, 249, 1)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                      <PowerOff size={16} /> {selectedUser.is_suspended ? 'Restore Access' : 'Suspend Account'}
                    </div>
                    <div onClick={() => { if (window.confirm('Are you sure you want to PERMANENTLY delete this user?')) { deleteUser(selectedUser.email); setUserMenuOpen(false); } }} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600, color: '#e11d48', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(225, 29, 72, 0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                      <Trash2 size={16} /> Permanently Delete
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Activity Timeline & Reports */}
            <div style={{ padding: '2rem', flex: 1 }}>
              <h4 style={{ margin: '0 0 1.5rem', fontSize: '1rem', color: '#475569', fontWeight: 700 }}>Activity Timeline</h4>
              <div style={{ borderLeft: '2px solid rgba(226,232,240,1)', marginLeft: '10px', paddingLeft: '20px', position: 'relative' }}>
                {/* Fake Signup Event */}
                <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: '#e11d48', border: '2px solid #ffffff' }} />
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '2px', fontWeight: 600 }}>{new Date(selectedUser.createdAt || new Date('2024-01-01')).toLocaleString()}</div>
                  <div style={{ color: '#0f172a', fontSize: '0.95rem', fontWeight: 600 }}>Account Verified & Initialized</div>
                </div>
                {/* Actual Reports */}
                {savedReports.filter(r => r.user_id === selectedUser.email).map((r, idx) => (
                  <div key={idx} style={{ marginBottom: '1.5rem', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-27px', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: '#10b981', border: '2px solid #ffffff' }} />
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '4px', fontWeight: 600 }}>{new Date(r.created_at).toLocaleString()}</div>
                    <div style={{ background: '#ffffff', border: '1px solid rgba(226,232,240,1)', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                      <div>
                        <div style={{ color: '#0f172a', fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>Generated: {r.assignment_title || 'Untitled'}</div>
                        <div style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 700 }}>+{r.word_count} tokens</div>
                      </div>
                      <button onClick={() => setViewingReport(r)} style={{ background: 'rgba(226,232,240,0.5)', color: '#0f172a', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(226,232,240,1)'} onMouseOut={e=>e.currentTarget.style.background='rgba(226,232,240,0.5)'}>
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
