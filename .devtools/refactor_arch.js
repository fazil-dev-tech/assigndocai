const fs = require('fs');
const file = 'src/components/landing/LandingPage.js';
let content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

const startIndex = 76; 
const endIndex = 389;  

const extractedLines = lines.slice(startIndex, endIndex);

let extractedCode = extractedLines.join('\n');

const newFileContent = `import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Cpu, Database, Brain, FileText, Globe } from 'lucide-react';

` + extractedCode + `\n\nexport default ArchitectureDiagram;\n`;

fs.writeFileSync('src/components/landing/ArchitectureDiagram.js', newFileContent);

lines.splice(startIndex, endIndex - startIndex);
lines.splice(6, 0, "import ArchitectureDiagram from './ArchitectureDiagram';");

fs.writeFileSync(file, lines.join('\n'));
console.log('Architecture Refactor Successful');
