const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  if (!fs.existsSync(dir)) return filelist;
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.js') || dirFile.endsWith('.jsx') || dirFile.endsWith('.sql')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
};

const files = walkSync('./src').concat(walkSync('./supabase'));

const analysis = [];

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const size = Buffer.byteLength(content, 'utf8');
  
  const hasTodo = /TODO|FIXME/i.test(content);
  const hasMock = /mock|fake|dummy/i.test(content) && !file.includes('landingData.js');
  const hasConsoleLogClick = /onClick=\{.*console\.log/i.test(content);
  const hasAlertClick = /onClick=\{.*alert\(/i.test(content);
  const hasDb = /supabase\.from/i.test(content);
  const hasFetch = /fetch\(|axios\./i.test(content);
  const hasAuth = /auth\.users|auth\.uid|createRouteHandlerClient|createClientComponentClient/i.test(content);
  
  // Categorize
  let category = 'Other';
  if (file.includes('api\\')) category = 'API';
  else if (file.includes('components\\')) category = 'Component';
  else if (file.includes('app\\') && file.endsWith('page.js')) category = 'Page';
  else if (file.endsWith('.sql')) category = 'Database';

  // Identify fake/broken
  let status = 'UNKNOWN';
  if (hasMock || hasConsoleLogClick || hasAlertClick) status = 'MOCK_ONLY / UI_ONLY';
  else if (hasTodo) status = 'NEEDS_REFACTOR / PARTIALLY_WORKING';
  else if (category === 'API' && !hasDb && !hasFetch) status = 'BROKEN / NO_LOGIC';
  else status = 'POTENTIALLY_WORKING';

  analysis.push({
    file: file.replace(/\\/g, '/'),
    category,
    status,
    hasDb,
    hasAuth,
    hasTodo,
    hasMock,
    hasConsoleLogClick,
    size
  });
});

fs.writeFileSync('audit_results.json', JSON.stringify(analysis, null, 2));
console.log('Analysis complete. Found ' + files.length + ' files.');
