const fs = require('fs');
const text = fs.readFileSync('src/app/page.js', 'utf8');

const previewStartStr = "{view === 'preview' && report && (";
const batchWizardStartStr = "{view === 'batch-wizard' && (";

console.log('Preview Start:', text.indexOf(previewStartStr));
console.log('Batch Start:', text.indexOf(batchWizardStartStr));
