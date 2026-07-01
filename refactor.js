const fs = require('fs');

async function refactor() {
  let code = fs.readFileSync('src/app/page.js', 'utf8');

  // 1. Add Imports
  code = code.replace(
    "import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';",
    "import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';\nimport { useAuthSession } from '@/hooks/useAuthSession';\nimport { useBatchGenerator } from '@/hooks/useBatchGenerator';\nimport { useDocumentExport } from '@/hooks/useDocumentExport';"
  );

  // 2. Remove Auth State (useState)
  const authStateStart = code.indexOf('const [user, setUser] = useState(null);');
  const authStateEnd = code.indexOf('const [includeImages, setIncludeImages] = useState(true);');
  if (authStateStart > -1 && authStateEnd > -1) {
    code = code.substring(0, authStateStart) + code.substring(authStateEnd);
  }

  // 3. Remove Batch State
  const batchStateStart = code.indexOf('const [batchStep, setBatchStep] = useState(0);');
  const batchStateEnd = code.indexOf('const startBatchWizard = () => {');
  if (batchStateStart > -1 && batchStateEnd > -1) {
    code = code.substring(0, batchStateStart) + code.substring(batchStateEnd);
  }

  // 4. Insert view state correctly
  code = code.replace(
    'export default function Home() {',
    `export default function Home() {
  const [view, setView] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('assignai_user');
      return stored ? 'dashboard' : 'landing';
    }
    return 'landing';
  });`
  );

  // Remove the old view state
  const viewStateBlock = `  const [view, setView] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('assignai_user');
      return stored ? 'dashboard' : 'landing';
    }
    return 'landing';
  });`;
  let firstViewIdx = code.indexOf(viewStateBlock);
  let secondViewIdx = code.indexOf(viewStateBlock, firstViewIdx + 1);
  if (secondViewIdx > -1) {
    code = code.substring(0, secondViewIdx) + code.substring(secondViewIdx + viewStateBlock.length);
  }

  // Insert Hooks Invocations
  const hooksInjection = `  const {
    user, setUser, authEmail, setAuthEmail, authName, setAuthName,
    authOtp, setAuthOtp, otpSent, setOtpSent, isAuthenticating, setIsAuthenticating,
    loginType, setLoginType, requestOtp, verifyOtp, signOut
  } = useAuthSession({ toast, view, setView });

  const {
    batchStep, setBatchStep, batchMode, setBatchMode, batchStudents, setBatchStudents,
    batchLogs, setBatchLogs, batchProgress, setBatchProgress, isBatchGenerating, setIsBatchGenerating,
    batchZipBlob, setBatchZipBlob, startBatchWizard, handleCSVUpload, downloadCSVTemplate, startBatchGeneration
  } = useBatchGenerator({ toast, setView, user, form, extractedQuestions, includeImages, fetchSecure });

  const {
    emailTo, setEmailTo, emailSending, setEmailSending,
    exportPdf, exportDocx, handleDownload, sendEmail,
    downloadScaffoldScripts, downloadProjectBoilerplate
  } = useDocumentExport({ toast, form, docConfig, wizardMode, report, fetchSecure, setShowScannerModal });
`;
  
  const authInsertIdx = code.indexOf('/* ── AUTH ── */');
  if (authInsertIdx > -1) {
    code = code.substring(0, authInsertIdx) + hooksInjection + '\n' + code.substring(authInsertIdx);
  }

  // 5. Remove old auth logic functions
  const oldAuthStart = code.indexOf('useEffect(() => {\n    const checkUser = () => {');
  const oldAuthEnd = code.indexOf('/* ── FETCH REAL STATS + REPORT HISTORY ── */');
  if (oldAuthStart > -1 && oldAuthEnd > -1) {
    code = code.substring(0, oldAuthStart) + code.substring(oldAuthEnd);
  }

  // 6. Remove old batch logic functions
  const oldBatchStart = code.indexOf('const startBatchWizard = () => {');
  const oldBatchEnd = code.indexOf('const startAdmin = () => { setView(\'admin\'); };');
  if (oldBatchStart > -1 && oldBatchEnd > -1) {
    code = code.substring(0, oldBatchStart) + code.substring(oldBatchEnd);
  }

  // 7. Remove old export logic functions
  const oldExportStart = code.indexOf('/* ── EXPORT: PDF (generates real base64 for email too) ── */');
  const oldExportEnd = code.indexOf('const handleRerollSingle = async (index) => {');
  if (oldExportStart > -1 && oldExportEnd > -1) {
    // We need to also remove `const pdfBlobRef = useRef(null);` and `const [emailTo, setEmailTo] = useState('');` and `emailSending`
    const extraExportStart = code.lastIndexOf('const pdfBlobRef = useRef(null);', oldExportStart);
    if (extraExportStart > -1) {
      code = code.substring(0, extraExportStart) + code.substring(oldExportEnd);
    } else {
      code = code.substring(0, oldExportStart) + code.substring(oldExportEnd);
    }
  }

  fs.writeFileSync('src/app/page.js', code);
  console.log('Refactor complete.');
}

refactor().catch(console.error);
