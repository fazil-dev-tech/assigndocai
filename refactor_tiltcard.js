const fs = require('fs');

// Fix admin page tilt card definition
let code = fs.readFileSync('src/app/admin786/page.js', 'utf8');

const tiltStartStr = 'const TiltCard = ({ children, style, className }) => {';
const tiltEndStr = '};\n\nexport default function FuturisticAdminPortal() {';
const tiltStart = code.indexOf(tiltStartStr);
const tiltEnd = code.indexOf(tiltEndStr);

if (tiltStart > -1 && tiltEnd > -1) {
  // We remove the definition and add import at the top
  code = code.substring(0, tiltStart) + code.substring(tiltEnd + 4);
  const imports = "import TiltCard from '../../components/admin/TiltCard';\n";
  code = code.replace('import React,', imports + 'import React,');
  fs.writeFileSync('src/app/admin786/page.js', code);
  console.log('Removed local TiltCard definition and added import');
} else {
  console.log('Could not find TiltCard definition');
}

// Update AdminStatsCards import
let cardsCode = fs.readFileSync('src/components/admin/AdminStatsCards.js', 'utf8');
cardsCode = cardsCode.replace("import TiltCard from '../TiltCard';", "import TiltCard from './TiltCard';");
fs.writeFileSync('src/components/admin/AdminStatsCards.js', cardsCode);
console.log('Updated AdminStatsCards.js imports');
