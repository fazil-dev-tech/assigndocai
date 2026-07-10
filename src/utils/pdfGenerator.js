import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium-min';
import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

export async function generatePdfBuffer(parsedData) {
  let { htmlContent, subject, dept, inst, headerLeft, headerRight, footerLeft, footerRight, fontFamily, docConfig, wizardMode, lineSpacing } = parsedData;

  // Server-side safety cleanup: strip any AI envelope tags or confidence headers
    // Omni-Engineer Mandatory SSRF/XSS Sanitization for Puppeteer
    const window = new JSDOM('').window;
    const purify = DOMPurify(window);
  if (htmlContent) {
    htmlContent = htmlContent
      .replace(/\[?START_REPORT\]?/gi, '')
      .replace(/\[?END_REPORT\]?/gi, '')
      .replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
      .replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();

    htmlContent = purify.sanitize(htmlContent);
  }

  // Default margins if not provided
  const mt = docConfig?.marginTop ?? 35;
  const mb = docConfig?.marginBottom ?? 35;
  const ml = docConfig?.marginLeft ?? 15;
  const mr = docConfig?.marginRight ?? 15;
  const fs = docConfig?.fontSize ?? 12;
  const font = fontFamily || 'Times New Roman';
  const getFontFamilyStack = (fontName) => {
    const stacks = {
      'Times New Roman': "'Times New Roman', Cambria, Georgia, serif",
      'Arial': "Arial, Helvetica, sans-serif",
      'Courier New': "'Courier New', Courier, monospace",
      'Georgia': "Georgia, serif",
      'Handwritten': "'Caveat', cursive",
      'Architects Daughter': "'Architects Daughter', cursive",
      'Inter': "'Inter', sans-serif"
    };
    return stacks[fontName] || `'${fontName}', sans-serif`;
  };
  const fontStack = getFontFamilyStack(font);

  const accentColor = wizardMode === 'project_assignment' 
      ? '#10b981' 
      : (wizardMode === 'question_paper' ? '#1d4ed8' : '#8b0000');

  // Dynamically calculate header/footer paddings to prevent overlap with content
  // We add an extra 12mm "safe buffer" to the Puppeteer margins so the body text stops early.
  // We then push the header/footer into that empty space using padding.
  let safeMt = mt;
  let headerPaddingTop = 0;
  let headerFontSize = fs < 11 ? fs : 11; // Scale down header font if body is small
  if (docConfig?.showHeader !== false) {
    safeMt = mt + 12; // Add 12mm buffer to body text margin
    headerPaddingTop = mt - 5; // Push header down so it sits at 'mt' visual distance
    if (headerPaddingTop < 2) headerPaddingTop = 2;
  }

  let safeMb = mb;
  let footerPaddingBottom = 0;
  if (docConfig?.showFooter !== false) {
    safeMb = mb + 12; // Add 12mm buffer to body text margin
    footerPaddingBottom = mb - 5; // Push footer up so it sits at 'mb' visual distance
    if (footerPaddingBottom < 2) footerPaddingBottom = 2;
  }

  let browser;
  try {
    const isLocal = process.env.NODE_ENV === 'development' || process.platform === 'win32';
    
    const chromiumPack = 'https://github.com/Sparticuz/chromium/releases/download/v149.0.0/chromium-v149.0.0-pack.tar';
    const executablePath = isLocal 
        ? process.env.CHROME_EXECUTABLE_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
        : await chromium.executablePath(chromiumPack);

    try {
      browser = await puppeteer.launch({
        args: isLocal ? ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] : [...chromium.args, '--disable-dev-shm-usage', '--disable-gpu'],
        defaultViewport: chromium.defaultViewport,
        executablePath,
        headless: isLocal ? true : chromium.headless,
      });
    } catch (launchError) {
      console.error("[pdfGenerator] Puppeteer launch failed:", launchError);
      throw new Error(`Puppeteer launch failed: ${launchError.message}`);
    }

    const page = await browser.newPage();

    // Wrap the raw report HTML in a proper document structure with print CSS
    const fullHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Architects+Daughter&family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css">
      <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
      <style>
        @page { 
          size: A4; 
          margin: ${safeMt}mm ${mr}mm ${safeMb}mm ${ml}mm; 
        }

        *, *::before, *::after {
          box-sizing: border-box;
        }

        body { 
          margin: 0; 
          padding: 0;
          font-family: ${fontStack};
          line-height: ${lineSpacing || '1.6'};
          font-size: ${fs}pt;
          color: #1a1a1a;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        #export-content {
          padding: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
          color: black !important;
        }

        /* ── TYPOGRAPHY ── */
        h1 { font-size: 20pt; font-weight: 700; margin: 18pt 0 10pt 0; color: #111; }
        h2 { font-size: 16pt; font-weight: 700; margin: 16pt 0 8pt 0; color: #1a1a1a; border-bottom: 1.5px solid ${accentColor}; padding-bottom: 4pt; }
        h3 { font-size: 13pt; font-weight: 700; margin: 14pt 0 6pt 0; color: #333; }
        h4 { font-size: 12pt; font-weight: 700; margin: 12pt 0 4pt 0; color: #444; font-style: italic; }
        
        p { 
          margin: 0 0 8pt 0; 
          text-align: justify; 
          text-justify: inter-word;
          orphans: 3; 
          widows: 3; 
        }

        strong, b { font-weight: 700; }
        em, i { font-style: italic; }

        /* ── LISTS ── */
        ul, ol { 
          margin: 4pt 0 10pt 0; 
          padding-left: 24pt; 
        }
        li { 
          margin-bottom: 3pt; 
          orphans: 3; 
          widows: 3; 
        }

        /* ── TABLES ── */
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 12pt 0; 
          font-size: 10.5pt;
          page-break-inside: avoid;
          break-inside: avoid;
        }
        th, td { 
          border: 1px solid #cbd5e1; 
          padding: 6pt 10pt; 
          text-align: left; 
          vertical-align: top;
        }
        th { 
          background-color: #f1f5f9; 
          font-weight: 700; 
          color: #0f172a; 
        }
        tr:nth-child(even) { 
          background-color: #f8fafc; 
        }
        thead { display: table-header-group; }
        tfoot { display: table-footer-group; }

        /* ── CODE BLOCKS ── */
        pre { 
          font-family: 'JetBrains Mono', 'Courier New', monospace; 
          font-size: 9pt; 
          background-color: #f8fafc; 
          padding: 10pt; 
          border: 1px solid #e2e8f0; 
          border-left: 4px solid ${accentColor}; 
          border-radius: 4px;
          max-width: 100%; 
          overflow: auto; 
          word-wrap: break-word; 
          white-space: pre-wrap; 
          margin: 8pt 0;
          page-break-inside: avoid;
          break-inside: avoid;
          text-align: left !important;
        }
        code {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          font-size: 9.5pt;
          background-color: #f1f5f9;
          padding: 1pt 4pt;
          border-radius: 3px;
        }

        /* ── IMAGES ── */
        img, svg, canvas { 
          max-width: 85%; 
          height: auto; 
          display: block; 
          margin: 12pt auto; 
          border-radius: 4px;
          page-break-inside: avoid;
        }
        figcaption, .img-caption {
          font-size: 9.5pt;
          font-style: italic;
          text-align: center;
          margin-top: 4pt;
          color: #666;
        }
        figure {
          break-inside: avoid;
          page-break-inside: avoid;
          margin: 10pt 0;
        }

        /* ── PAGINATION RULES ── */
        h1, h2, h3, h4, h5, h6 {
          page-break-after: avoid;
          break-after: avoid;
          page-break-inside: avoid;
          break-inside: avoid;
        }
        h1 + p, h2 + p, h3 + p, h4 + p {
          page-break-before: avoid;
          break-before: avoid;
        }
        .answer-block, .avoid-break, .diagram-block, pre, blockquote, tr, li {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }

        /* ── HORIZONTAL RULES ── */
        hr {
          border: none;
          border-top: 1px solid #e2e8f0;
          margin: 14pt 0;
        }

        /* ── BLOCKQUOTES ── */
        blockquote {
          border-left: 3px solid ${accentColor};
          margin: 8pt 0;
          padding: 6pt 12pt;
          color: #475569;
          font-style: italic;
          background: #f8fafc;
        }

        /* ── LINKS ── */
        a { color: ${accentColor}; text-decoration: underline; }

        /* ── TABLE OF CONTENTS ── */
        .toc-item {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 6pt;
          page-break-inside: avoid;
        }
        .toc-item a {
          text-decoration: none;
          color: inherit;
          font-weight: 500;
        }
        .toc-item a::after {
          content: leader('.') target-counter(attr(href), page);
        }

      </style>
    </head>
    <body>
      <div class="document-container">
        ${htmlContent}
      </div>
    </body>
    </html>
  `;

    // Set content and wait for DOM (faster than networkidle2)
    try {
      await page.setContent(fullHtml, { waitUntil: 'domcontentloaded', timeout: 30000 });
      // Explicitly wait for fonts and images to ensure perfect rendering without 30s network idle delay
      await page.evaluate(async () => {
        // Syntax Highlighting Initialization
        const waitForHljs = () => new Promise(resolve => {
          if (window.hljs) return resolve();
          let attempts = 0;
          const interval = setInterval(() => {
            if (window.hljs || attempts > 30) {
              clearInterval(interval);
              resolve();
            }
            attempts++;
          }, 100);
        });
        await waitForHljs();
        if (window.hljs) {
          window.hljs.highlightAll();
        }

        await document.fonts.ready;
        const images = Array.from(document.images);
        await Promise.all(images.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve; // Continue even if an image fails to load
          });
        }));
      });
    } catch (e) {
      console.warn("Puppeteer content load timed out or failed, proceeding with PDF generation anyway...");
    }

    const hLeft = purify.sanitize((headerLeft || 'Academic year - 2025-26')).replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const hRight = purify.sanitize((headerRight || subject || '')).replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const fLeft = purify.sanitize((footerLeft || `Dept of ${dept || 'Computer Science'}, ${inst || 'University'}`)).replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const fRight = purify.sanitize((footerRight || `Page <span class="pageNumber"></span>`)).replace(/\[page\]/gi, '<span class="pageNumber"></span>');

    const headerTemplate = `
      <div style="width: 100%; font-size: ${headerFontSize}pt; font-family: ${fontStack}; padding: ${headerPaddingTop}mm ${mr}mm 5px ${ml}mm; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.5px solid ${accentColor}; box-sizing: border-box;">
        <div style="color: #000;">${hLeft}</div>
        <div style="color: #000;">${hRight}</div>
      </div>
    `;

    const footerTemplate = `
      <div style="width: 100%; font-size: ${headerFontSize}pt; font-family: ${fontStack}; padding: 5px ${mr}mm ${footerPaddingBottom}mm ${ml}mm; display: flex; justify-content: space-between; align-items: flex-start; border-top: 1.5px solid ${accentColor}; box-sizing: border-box;">
        <div style="color: #000;">${fLeft}</div>
        <div style="color: #000;">${fRight}</div>
      </div>
    `;

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: headerTemplate,
      footerTemplate: footerTemplate,
      margin: {
        top: `${safeMt}mm`,
        right: `${mr}mm`,
        bottom: `${safeMb}mm`,
        left: `${ml}mm`
      }
    });

    return pdfBuffer;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
