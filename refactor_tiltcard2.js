const fs = require('fs');

let code = fs.readFileSync('src/app/admin786/page.js', 'utf8');

const tiltStart = code.indexOf('const TiltCard = ({ children, style, className }) => {');
const tiltEnd = code.indexOf('export default function FuturisticAdminPortal() {');

if (tiltStart > -1 && tiltEnd > -1) {
  code = code.substring(0, tiltStart) + code.substring(tiltEnd);
  const imports = "import TiltCard from '../../components/admin/TiltCard';\n";
  code = code.replace('import React,', imports + 'import React,');
  fs.writeFileSync('src/app/admin786/page.js', code);
  console.log('Successfully removed TiltCard from page.js and added import.');
} else {
  console.log('TiltCard not found. start:', tiltStart, 'end:', tiltEnd);
}
