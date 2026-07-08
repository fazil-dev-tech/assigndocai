import { useState, useRef } from 'react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';

export function useDocumentExport({ toast, form, docConfig, wizardMode, report, fetchSecure, setShowScannerModal }) {
  const pdfBlobRef = useRef(null);
  const [emailTo, setEmailTo] = useState('');
  const [emailSending, setEmailSending] = useState(false);

  /* ── EXPORT: PDF (generates real base64 for email too) ── */
  const exportPdf = async (returnBlob = false) => {
    if (!returnBlob) toast('Generating PDF...', 'info');
    try {
      const el = document.getElementById('export-content') || document.getElementById('report-preview-content');
      if (!el) {
        throw new Error('Report content not found. Please make sure you are on the Editor or Preview page.');
      }

      // Clone element and strip the screen-only preview header and footer
      const clone = el.cloneNode(true);
      const screenHeader = clone.querySelector('.report-header');
      if (screenHeader) screenHeader.remove();
      const screenFooter = clone.querySelector('.report-footer');
      if (screenFooter) screenFooter.remove();

      // Strip dynamic mobile scaling inline styles before export so the PDF is 100% full scale
      if (clone.style) {
        clone.style.transform = '';
        clone.style.marginBottom = '';
      }
      const a4Containers = clone.querySelectorAll('.a4-container');
      a4Containers.forEach(container => {
        container.style.transform = '';
        container.style.marginBottom = '';
      });

      // Read live editor settings from the DOM for WYSIWYG fidelity
      const liveLineSpacing = el?.style?.lineHeight || '1.5';
      const liveFontFamily = el?.style?.fontFamily || form.fontFamily || 'Times New Roman';

      const payload = {
        htmlContent: clone.outerHTML,
        subject: form.subject,
        dept: form.dept,
        inst: form.inst,
        headerLeft: form.headerLeft,
        headerRight: form.headerRight,
        footerLeft: form.footerLeft,
        footerRight: form.footerRight,
        docConfig: docConfig,
        wizardMode: wizardMode,
        lineSpacing: liveLineSpacing,
        fontFamily: liveFontFamily
      };

      const res = await fetchSecure('/api/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('PDF Generation failed on server');
      const blob = await res.blob();

      if (returnBlob) {
        pdfBlobRef.current = blob;
        return blob;
      } else {
        saveAs(blob, `Report_${(form.subject || 'Assignment').replace(/\s+/g, '_')}.pdf`);
        toast('PDF downloaded!', 'success');
      }
    } catch (e) {
      console.error(e);
      toast('PDF generation failed: ' + e.message, 'error');
      if (returnBlob) throw e;
    } finally {
      const el = document.getElementById('export-content');
      if (el) el.classList.remove('pdf-export-mode');
      if (setShowScannerModal) setShowScannerModal(false);
    }
  };

  /* ── EXPORT: DOCX ── */
  const exportDocx = async (liveAnswers = null, liveConfig = {}) => {
    toast('Generating Word document...', 'info');
    try {
      // Read live editor settings from the DOM for WYSIWYG fidelity
      const el = document.getElementById('export-content') || document.getElementById('report-preview-content');
      const liveLineSpacing = el?.style?.lineHeight || '1.5';
      const livePadding = el?.style?.padding || '25.4mm';
      // Infer margins key from padding
      let marginsKey = 'normal';
      if (livePadding.includes('12.7')) marginsKey = 'narrow';
      else if (livePadding.includes('50.8')) marginsKey = 'wide';

      let answersToExport = [];
      if (el) {
        // Query the live DOM to capture manual edits immediately, bypassing async React state closures
        const titles = Array.from(el.querySelectorAll('.chapter-title'));
        const contents = Array.from(el.querySelectorAll('.chapter-content'));

        if (contents.length > 0) {
          answersToExport = contents.map((contentNode, i) => ({
            unit: `Chapter ${i + 1}`,
            num: i + 1,
            text: titles[i]?.innerText || `Chapter ${i + 1}`,
            answerHTML: contentNode.innerHTML
          }));
        } else {
          answersToExport = liveAnswers || report?.answers || [];
        }
      } else {
        answersToExport = liveAnswers || report?.answers || [];
      }

      const res = await fetchSecure('/api/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportData: { ...form, wizardMode },
          answers: answersToExport,
          lineSpacing: liveLineSpacing,
          margins: marginsKey,
          typography: liveConfig
        })
      });
      if (!res.ok) throw new Error('Server error');
      const blob = await res.blob();
      saveAs(blob, `Report_${(form.subject || 'Assignment').replace(/\s+/g, '_')}.docx`);
      toast('Word document downloaded!', 'success');
    } catch (e) {
      toast('DOCX failed: ' + e.message, 'error');
    } finally {
      if (setShowScannerModal) setShowScannerModal(false);
    }
  };

  const handleDownload = (type, liveAnswers = null, liveConfig = {}) => {
    if (setShowScannerModal) setShowScannerModal(true);
    if (type === 'pdf') exportPdf(false);
    if (type === 'docx') exportDocx(liveAnswers, liveConfig);
  };

  /* ── EXPORT: EMAIL ── */
  const sendEmail = async (liveAnswers = null, liveConfig = null) => {
    if (!emailTo) { toast('Enter an email', 'error'); return; }
    setEmailSending(true);
    toast('Generating PDF for email attachment...', 'info');
    try {
      const el = document.getElementById('export-content');
      if (!el) throw new Error("Report content not found");

      // Capture the current live-edited header/footer text from screen elements directly
      let activeHeaderLeft = form.headerLeft;
      let activeHeaderRight = form.headerRight;
      let activeFooterLeft = form.footerLeft;
      let activeFooterRight = form.footerRight;

      const screenHeaderEl = el.querySelector('.report-header');
      if (screenHeaderEl) {
        const spans = screenHeaderEl.querySelectorAll('span');
        if (spans[0]) activeHeaderLeft = spans[0].innerText;
        if (spans[1]) activeHeaderRight = spans[1].innerText;
      }
      const screenFooterEl = el.querySelector('.report-footer');
      if (screenFooterEl) {
        const spans = screenFooterEl.querySelectorAll('span');
        if (spans[0]) activeFooterLeft = spans[0].innerText;
        if (spans[1]) activeFooterRight = spans[1].innerText;
      }

      // Clone element and strip the screen-only preview header and footer
      const clone = el.cloneNode(true);
      const screenHeader = clone.querySelector('.report-header');
      if (screenHeader) screenHeader.remove();
      const screenFooter = clone.querySelector('.report-footer');
      if (screenFooter) screenFooter.remove();

      // Strip dynamic mobile scaling inline styles before export so the PDF is 100% full scale
      if (clone.style) {
        clone.style.transform = '';
        clone.style.marginBottom = '';
      }
      const a4Containers = clone.querySelectorAll('.a4-container');
      a4Containers.forEach(container => {
        container.style.transform = '';
        container.style.marginBottom = '';
      });

      // Read live editor settings from the DOM for WYSIWYG fidelity
      const liveLineSpacing = el?.style?.lineHeight || '1.5';
      const liveFontFamily = el?.style?.fontFamily || form.fontFamily || 'Times New Roman';

      // Pass raw content to the email route to generate BOTH PDF and DOCX on the backend concurrently
      const res = await fetchSecure('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTo,
          subject: `AssignAI Report: ${form.title || form.subject || 'Generated Document'}`,
          text: `Please find attached the AI-generated report for "${form.subject}".\n\nGenerated by AssignAI (Enterprise Edition).`,
          attachmentType: 'both',
          htmlContent: clone.outerHTML,
          reportData: liveConfig || form,
          answers: liveAnswers,
          headerLeft: activeHeaderLeft,
          headerRight: activeHeaderRight,
          footerLeft: activeFooterLeft,
          footerRight: activeFooterRight,
          lineSpacing: liveLineSpacing,
          fontFamily: liveFontFamily,
          docConfig: docConfig,
          wizardMode: wizardMode
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send email');
      }
      toast('Email sent successfully with PDF and Word documents!', 'success');
      setEmailTo('');
    } catch (e) {
      toast('Email failed: ' + e.message, 'error');
    }
    setEmailSending(false);
  };

  const downloadScaffoldScripts = () => {
    if (!report || !report.answers) { toast('No report to scaffold', 'error'); return; }
    let found = false;
    let scriptContent = `@echo off\n:: Project Scaffold Script generated by AssignAI\n:: Target: Windows (CMD/PowerShell)\necho Scaffolding Project: ${form.subject || 'Project'}...\n\n`;
    report.answers.forEach(a => {
      if (a.answerHTML && a.answerHTML.includes('class="scaffold-code"')) {
        found = true;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = a.answerHTML;
        const codeBlocks = tempDiv.querySelectorAll('.scaffold-code');
        codeBlocks.forEach(cb => {
          scriptContent += cb.innerText.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') + "\n";
        });
      }
    });
    if (found) {
      const blob = new Blob([scriptContent], { type: 'application/bat' });
      saveAs(blob, `Scaffold_${(form.subject || 'Project').replace(/\s+/g, '_')}.bat`);
      toast('Scaffold Script Downloaded!', 'success');
    } else {
      toast('No scaffold bash scripts found in report.', 'error');
    }
  };

  const downloadProjectBoilerplate = async () => {
    toast('Generating Project Boilerplate...', 'info');
    try {
      const zip = new JSZip();
      const techStack = form.techStack || [];
      const title = form.title || 'AssignAI Project';

      let devDeps = {};
      let dependencies = {};
      let scripts = {
        "start": "node src/index.js",
        "dev": "nodemon src/index.js"
      };

      let indexCode = `// ${title} - Generated Boilerplate\nconsole.log("Server starting...");\n`;
      let envExample = `PORT=3000\nNODE_ENV=development\n`;
      let readme = `# ${title}\n\nThis project boilerplate was generated automatically by AssignAI.\n\n## Tech Stack\n${techStack.map(s => `- ${s}`).join('\n')}\n\n## Get Started\n1. Run \`npm install\`\n2. Copy \`.env.example\` to \`.env\`\n3. Run \`npm run dev\`\n`;

      const stackStr = techStack.join(', ').toLowerCase();

      if (stackStr.includes('next.js') || stackStr.includes('nextjs')) {
        dependencies = { "next": "latest", "react": "latest", "react-dom": "latest" };
        scripts = { "dev": "next dev", "build": "next build", "start": "next start" };
        zip.file('src/app/page.js', `"use client";\nexport default function Home() {\n  return (\n    <main style={{ padding: '2rem', textAlign: 'center' }}>\n      <h1>Welcome to ${title}</h1>\n      <p>Powered by Next.js</p>\n    </main>\n  );\n}\n`);
        zip.file('src/app/layout.js', `export const metadata = {\n  title: '${title}',\n};\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`);
      } else if (stackStr.includes('express')) {
        dependencies = { "express": "^4.19.2", "cors": "^2.8.5", "dotenv": "^16.4.5" };
        devDeps = { "nodemon": "^3.1.0" };
        indexCode = `require('dotenv').config();\nconst express = require('express');\nconst cors = require('cors');\n\nconst app = express();\nconst PORT = process.env.PORT || 3000;\n\napp.use(cors());\napp.use(express.json());\n\napp.get('/', (req, res) => {\n  res.json({ message: "Welcome to ${title} API" });\n});\n\napp.listen(PORT, () => {\n  console.log(\`Server is running on port \${PORT}\`);\n});\n`;
        envExample += `DATABASE_URL=mongodb://localhost:27017/db\n`;
      } else if (stackStr.includes('fastapi') || stackStr.includes('python')) {
        readme = `# ${title}\n\nThis python project boilerplate was generated by AssignAI.\n\n## Tech Stack\n${techStack.map(s => `- ${s}`).join('\n')}\n\n## Get Started\n1. Create virtual env: \`python -m venv venv\`\n2. Activate: \`source venv/bin/activate\` or \`venv\\Scripts\\activate\`\n3. Install deps: \`pip install -r requirements.txt\`\n4. Run app: \`uvicorn main:app --reload\`\n`;
        zip.file('requirements.txt', `fastapi\nuvicorn\npydantic\nsqlalchemy\npython-dotenv\n`);
        zip.file('main.py', `from fastapi import FastAPI\nimport os\nfrom dotenv import load_dotenv\n\nload_dotenv()\n\napp = FastAPI(title="${title}")\n\n@app.get("/")\ndef read_root():\n    return {"message": "Welcome to ${title} API"}\n`);
        zip.file('.env.example', `PORT=8000\nDATABASE_URL=sqlite:///./test.db\n`);
      } else if (stackStr.includes('react')) {
        dependencies = { "react": "latest", "react-dom": "latest", "vite": "latest" };
        scripts = { "dev": "vite", "build": "vite build", "preview": "vite preview" };
        zip.file('index.html', `<!DOCTYPE html>\n<html>\n<head>\n  <title>${title}</title>\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`);
        zip.file('src/main.jsx', `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App.jsx';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>,\n);\n`);
        zip.file('src/App.jsx', `import React from 'react';\nexport default function App() {\n  return (\n    <div style={{ textAlign: 'center', marginTop: '50px' }}>\n      <h1>Welcome to ${title}</h1>\n      <p>React + Vite project starter</p>\n    </div>\n  );\n}\n`);
      }

      if (!stackStr.includes('python') && !stackStr.includes('fastapi')) {
        const packageJson = {
          name: title.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          version: "1.0.0",
          description: `${title} generated package`,
          main: stackStr.includes('next.js') || stackStr.includes('nextjs') ? undefined : "src/index.js",
          scripts,
          dependencies,
          devDependencies: devDeps
        };
        zip.file('package.json', JSON.stringify(packageJson, null, 2));
        if (!stackStr.includes('next.js') && !stackStr.includes('nextjs') && !stackStr.includes('react')) {
          zip.file('src/index.js', indexCode);
        }
        zip.file('.env.example', envExample);
      }

      zip.file('README.md', readme);
      zip.file('.gitignore', `node_modules/\n.env\n.env.local\ndist/\nbuild/\n.next/\nvenv/\n*.pyc\n`);

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_boilerplate.zip`);
      toast('Project Boilerplate .zip downloaded!', 'success');
    } catch (e) {
      console.error(e);
      toast('Boilerplate generation failed: ' + e.message, 'error');
    }
  };

  return {
    emailTo, setEmailTo,
    emailSending, setEmailSending,
    exportPdf,
    exportDocx,
    handleDownload,
    sendEmail,
    downloadScaffoldScripts,
    downloadProjectBoilerplate
  };
}
