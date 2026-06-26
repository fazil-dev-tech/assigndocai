const fs = require('fs');
const text = fs.readFileSync('src/app/page.js', 'utf8');

const previewStartStr = "{view === 'preview' && report && (";
const batchWizardStartStr = "{view === 'batch-wizard' && (";

let start = text.indexOf(previewStartStr);
let end = text.indexOf(batchWizardStartStr);

let block = text.substring(start, end);
fs.writeFileSync('scripts/preview_block.txt', block);
console.log('Done');
