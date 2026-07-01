const fs = require('fs');
let code = fs.readFileSync('src/app/admin786/page.js', 'utf8');

const replacement = `
  const handleInspectReport = async (r) => {
    try {
      const token = localStorage.getItem('assignai_admin_token');
      const res = await fetch('/api/admin786?reportId=' + r.id, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      const data = await res.json();
      if (data.report) {
        setViewingReport(data.report);
      } else {
        alert('Could not fetch full report details');
      }
    } catch (e) {
      console.error(e);
      alert('Error fetching report details');
    }
  };
`;

if (code.includes('const [viewingReport, setViewingReport] = useState(null);')) {
  code = code.replace('const [viewingReport, setViewingReport] = useState(null);', 'const [viewingReport, setViewingReport] = useState(null);' + replacement);
  fs.writeFileSync('src/app/admin786/page.js', code);
  console.log('Added handleInspectReport');
} else {
  console.log('viewingReport state not found');
}
