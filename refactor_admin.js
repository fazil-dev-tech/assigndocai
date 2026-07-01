const fs = require('fs');
let code = fs.readFileSync('src/app/admin786/page.js', 'utf8');

// Add imports at the top
const imports = `import AdminStatsCards from '../../components/admin/AdminStatsCards';
import AdminUsersTable from '../../components/admin/AdminUsersTable';
import AdminReportsTable from '../../components/admin/AdminReportsTable';
`;
code = code.replace('import React,', imports + 'import React,');

// Replace the Bento Grid block
const statsStartStr = '{/* BENTO GRID */}';
const statsEndStr = '                  {/* LIVE TRAFFIC TICKER */}';
const statsStart = code.indexOf(statsStartStr);
const statsEnd = code.indexOf(statsEndStr);

if (statsStart > -1 && statsEnd > -1) {
  const replacement = `<AdminStatsCards 
                      dbUsers={dbUsers} 
                      savedReports={savedReports} 
                      stats={stats} 
                      uptimeDays={uptimeDays} 
                      chartData={chartData} 
                    />\n\n` + '                  {/* LIVE TRAFFIC TICKER */}';
  code = code.substring(0, statsStart) + replacement + code.substring(statsEnd + statsEndStr.length);
}

// Replace Global Audit Log block
const auditStartStr = '<div className="admin-audit-header"';
const auditEndStr = '{/* SYSTEM HEALTH / OBSERVABILITY TAB */}';
const auditStart = code.indexOf(auditStartStr);
const auditEnd = code.indexOf(auditEndStr);

if (auditStart > -1 && auditEnd > -1) {
  const realAuditStartStr = '{/* RECENT ACTIVITY WITH SORTING AND VIEW ARRANGEMENT */}';
  const realAuditStart = code.indexOf(realAuditStartStr);
  const realAuditEndStr = '                  </div>\n                </motion.div>\n              )}\n\n              {/* SYSTEM HEALTH / OBSERVABILITY TAB */}';
  const realAuditEnd = code.indexOf(realAuditEndStr);
  
  if (realAuditStart > -1 && realAuditEnd > -1) {
    const replacement = `{/* RECENT ACTIVITY WITH SORTING AND VIEW ARRANGEMENT */}
                  <AdminReportsTable 
                    reportViewArrangement={reportViewArrangement}
                    setReportViewArrangement={setReportViewArrangement}
                    auditSort={auditSort}
                    setAuditSort={setAuditSort}
                    currentAuditReports={currentAuditReports}
                    auditTotalPages={auditTotalPages}
                    auditPage={auditPage}
                    setAuditPage={setAuditPage}
                    setViewingReport={setViewingReport}
                    deleteReport={deleteReport}
                  />\n` + '                </motion.div>\n              )}\n\n              {/* SYSTEM HEALTH / OBSERVABILITY TAB */}';
    code = code.substring(0, realAuditStart) + replacement + code.substring(realAuditEnd + realAuditEndStr.length);
  }
}

// Replace Users Table block
const usersStartStr = '<div className="admin-users-layout"';
const usersEndStr = '              {/* SYSTEM CONFIGURATION TAB */}';
const usersStart = code.indexOf(usersStartStr);
const usersEnd = code.indexOf(usersEndStr);

if (usersStart > -1 && usersEnd > -1) {
  const replacement = `<AdminUsersTable 
                    userSort={userSort}
                    setUserSort={setUserSort}
                    currentUsers={currentUsers}
                    selectedUser={selectedUser}
                    setSelectedUser={setSelectedUser}
                    usersPage={usersPage}
                    setUsersPage={setUsersPage}
                    usersTotalPages={usersTotalPages}
                    userMenuOpen={userMenuOpen}
                    setUserMenuOpen={setUserMenuOpen}
                    impersonateUser={impersonateUser}
                    suspendUser={suspendUser}
                    deleteUser={deleteUser}
                    savedReports={savedReports}
                    setViewingReport={setViewingReport}
                  />
                </motion.div>
              )}\n\n` + '              {/* SYSTEM CONFIGURATION TAB */}';
  
  const realUsersEndStr = '                  </div>\n                </motion.div>\n              )}\n\n              {/* SYSTEM CONFIGURATION TAB */}';
  const realUsersEnd = code.indexOf(realUsersEndStr, usersStart);
  if (realUsersEnd > -1) {
    code = code.substring(0, usersStart) + replacement + code.substring(realUsersEnd + realUsersEndStr.length);
  }
}

fs.writeFileSync('src/app/admin786/page.js', code);
console.log('Modified admin786/page.js successfully');
