const fs = require('fs');

const block = fs.readFileSync('scripts/preview_block.txt', 'utf8');
const text = fs.readFileSync('src/app/page.js', 'utf8');

// Strip the outer condition `{view === 'preview' && report && (` and the closing `)}`
// We need to wrap it in a React fragment.
let componentBody = block;
componentBody = componentBody.replace("{view === 'preview' && report && (", "<>");
const lastBracket = componentBody.lastIndexOf(")}");
if (lastBracket !== -1) {
  componentBody = componentBody.substring(0, lastBracket) + "</>" + componentBody.substring(lastBracket + 2);
}

const componentCode = `import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PreviewView({
  view,
  report,
  user,
  form,
  setForm,
  setReport,
  layoutDensity,
  setLayoutDensity,
  emailTo,
  setEmailTo,
  emailSending,
  sendEmail,
  isEditing,
  setIsEditing,
  handleRerollSingle,
  showUnits,
  showQNums,
  wizardMode,
  DOMPurify,
  setView,
  handleDownload,
  handleAIAnalysis,
  downloadProjectBoilerplate,
  toast,
  handleFormatText
}) {
  return (
    ${componentBody}
  );
}
`;

fs.writeFileSync('src/components/preview/PreviewView.js', componentCode);

const replaceStr = `{view === 'preview' && report && (
                  <PreviewView
                    view={view}
                    report={report}
                    user={user}
                    form={form}
                    setForm={setForm}
                    setReport={setReport}
                    layoutDensity={layoutDensity}
                    setLayoutDensity={setLayoutDensity}
                    emailTo={emailTo}
                    setEmailTo={setEmailTo}
                    emailSending={emailSending}
                    sendEmail={sendEmail}
                    isEditing={isEditing}
                    setIsEditing={setIsEditing}
                    handleRerollSingle={handleRerollSingle}
                    showUnits={showUnits}
                    showQNums={showQNums}
                    wizardMode={wizardMode}
                    DOMPurify={DOMPurify}
                    setView={setView}
                    handleDownload={handleDownload}
                    handleAIAnalysis={handleAIAnalysis}
                    downloadProjectBoilerplate={downloadProjectBoilerplate}
                    toast={toast}
                    handleFormatText={handleFormatText}
                  />
                )}`;

let newText = text.replace(block, replaceStr);

if (!newText.includes("import PreviewView")) {
  const importStr = "import PreviewView from '../components/preview/PreviewView';\n";
  const lastImportIndex = newText.lastIndexOf("import ");
  const endOfLastImport = newText.indexOf("\\n", lastImportIndex) + 1 || newText.indexOf("\n", lastImportIndex) + 1;
  newText = newText.substring(0, endOfLastImport) + importStr + newText.substring(endOfLastImport);
}

fs.writeFileSync('src/app/page.js', newText);
console.log('PreviewView extracted and replaced successfully!');
