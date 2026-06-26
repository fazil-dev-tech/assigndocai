const fs = require('fs');
const text = fs.readFileSync('src/app/page.js', 'utf8');

const dashStartStr = "{view === 'dashboard' && (";
const modeHeaderStartStr = "{view === 'mode_header' && (";

let dashStartIndex = text.indexOf(dashStartStr);
let modeHeaderStartIndex = text.indexOf(modeHeaderStartStr);

if (dashStartIndex !== -1 && modeHeaderStartIndex !== -1) {
  const dashEndIndex = text.lastIndexOf(')}', modeHeaderStartIndex) + 2;

  const dashboardBlock = text.substring(dashStartIndex, dashEndIndex);
  
  const newBlock = `{view === 'dashboard' && (
                  <motion.div className="page active" key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5, ease: "easeOut" }} style={{ display: 'flex', flexDirection: 'column' }}>
                    <DashboardView
                      user={user}
                      stats={stats}
                      savedReports={savedReports}
                      isLoadingData={isLoadingData}
                      deleteReport={deleteReport}
                      setView={setView}
                      setReport={setReport}
                      setForm={setForm}
                      toast={toast}
                      signOut={async () => {
                        await fetchSecure('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email: user.email, otp: '000000', action: 'logout' }) });
                        setUser(null);
                        setView('auth');
                      }}
                    />
                  </motion.div>
                )}`;

  let newText = text.replace(dashboardBlock, newBlock);
  
  // Also need to add the import statement at the top
  if (!newText.includes("import DashboardView")) {
    const importStr = "import DashboardView from '../components/dashboard/DashboardView';\n";
    // Find the last import
    const lastImportIndex = newText.lastIndexOf("import ");
    const endOfLastImport = newText.indexOf("\\n", lastImportIndex) + 1 || newText.indexOf("\n", lastImportIndex) + 1;
    newText = newText.substring(0, endOfLastImport) + importStr + newText.substring(endOfLastImport);
  }

  fs.writeFileSync('src/app/page.js', newText);
  console.log('Dashboard block replaced successfully!');
} else {
  console.log('Markers not found.');
}
