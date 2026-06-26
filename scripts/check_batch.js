const fs = require('fs');
const text = fs.readFileSync('src/app/page.js', 'utf8');

const batchWizardStartStr = "{view === 'batch-wizard' && (";

let start = text.indexOf(batchWizardStartStr);
let end = text.lastIndexOf(')}', text.length);

console.log(text.substring(start, start + 500));
