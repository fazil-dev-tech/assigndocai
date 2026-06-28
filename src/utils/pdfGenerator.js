import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

export async function generatePdfBuffer(parsedData) {
  let { htmlContent, subject, dept, inst, headerLeft, headerRight, footerLeft, footerRight, fontFamily, docConfig, wizardMode, lineSpacing } = parsedData;

  // Server-side safety cleanup: strip any AI envelope tags or confidence headers
  if (htmlContent) {
    htmlContent = htmlContent
      .replace(/\[?START_REPORT\]?/gi, '')
      .replace(/\[?END_REPORT\]?/gi, '')
      .replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
      .replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();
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

  let browser;
  try {
    const isLocal = process.env.NODE_ENV === 'development' || process.platform === 'win32';
    
    const executablePath = isLocal 
        ? process.env.CHROME_EXECUTABLE_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
        : await chromium.executablePath();

    browser = await puppeteer.launch({
      args: isLocal ? ['--no-sandbox', '--disable-setuid-sandbox'] : chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath,
      headless: isLocal ? true : chromium.headless,
    });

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
      <style>
        @page { 
          size: A4; 
          margin: ${mt}mm ${mr}mm ${mb}mm ${ml}mm; 
        }
        body { 
          margin: 0; 
          padding: 0;
          font-family: ${fontStack};
          line-height: ${lineSpacing || '1.25'};
          font-size: ${fs}pt;
        }
        #export-content {
          padding: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        
        ul, ol { margin-bottom: 6px; padding-left: 20px; }
        
        img, svg, canvas { max-width: 65%; height: auto; display: block; margin: 15px auto; border-radius: 4px; }
        pre { font-family: 'JetBrains Mono', 'Courier New', monospace; font-size: 9.5pt; background-color: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-left: 4px solid ${accentColor}; max-width: 100%; overflow: auto; margin: 10px auto; word-wrap: break-word; white-space: pre-wrap; }
        
        /* Table Styling */
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
        th { background-color: #f1f5f9; font-weight: bold; color: #0f172a; }

        strong, b { font-weight: bold; }

        /* Strict Pagination Rules */
        h1, h2, h3, h4, h5, h6, .page-title, .section-title, .question-heading, .q-heading {
          page-break-after: avoid;
          break-after: avoid;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Paragraphs immediately after headings should not break away */
        h1 + p, h2 + p, h3 + p, h4 + p, h5 + p, h6 + p {
          page-break-before: avoid;
          break-before: avoid;
        }

        p, li, div, span {
          orphans: 3;
          widows: 3;
        }

        table, tr, img, figure, pre, .diagram-block, .answer-block, .figure-with-caption, .avoid-break {
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Table header repetition on multi-page tables */
        thead { display: table-header-group; }
        tfoot { display: table-footer-group; }

        /* Figures stay with their captions */
        figure {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        /* Table Formatting */
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 12pt 0;
          font-family: inherit;
          font-size: 11pt;
        }
        th, td {
          border: 1px solid #e2e8f0;
          padding: 8px;
          text-align: left;
        }
        th {
          background-color: #f1f5f9;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f8fafc;
        }

        /* Images */
        img {
          max-width: 90%;
          height: auto;
          display: block;
          margin: 0 auto;
        }
        figcaption, .img-caption {
          font-size: 10pt;
          font-style: italic;
          text-align: center;
          margin-top: 4pt;
        }

        /* Layout Container */
        .document-container {
          padding: 0;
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

    // Set content and wait for network (like webfonts/images) to load
    try {
      await page.setContent(fullHtml, { waitUntil: 'networkidle2', timeout: 30000 });
    } catch (e) {
      console.warn("Puppeteer networkidle2 timed out, proceeding with PDF generation anyway...");
    }

    const hLeft = (headerLeft || 'Academic year - 2025-26').replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const hRight = (headerRight || subject || '').replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const fLeft = (footerLeft || `Dept of ${dept || 'Computer Science'}, ${inst || 'University'}`).replace(/\[page\]/gi, '<span class="pageNumber"></span>');
    const fRight = (footerRight || `Page <span class="pageNumber"></span>`).replace(/\[page\]/gi, '<span class="pageNumber"></span>');

    // Dynamically calculate header/footer paddings to prevent overlap with content
    // Header takes about 6mm of height. We want it to be above the content (mt).
    // If mt is very small (e.g., 10mm), the header must be pushed up.
    let safeMt = mt;
    let headerPaddingTop = 8;
    if (docConfig?.showHeader !== false) {
      safeMt = Math.max(mt, 15); // Require at least 15mm margin if header is shown
      headerPaddingTop = Math.max(2, safeMt - 10); // Positions header bottom edge ~4mm above content
    }

    let safeMb = mb;
    let footerPaddingBottom = 4;
    if (docConfig?.showFooter !== false) {
      safeMb = Math.max(mb, 15); // Require at least 15mm margin if footer is shown
      footerPaddingBottom = Math.max(2, safeMb - 10);
    }

    const headerTemplate = `
      <div style="width: 100%; font-size: 11pt; font-family: ${fontStack}; padding: ${headerPaddingTop}mm ${mr}mm 5px ${ml}mm; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.5px solid ${accentColor}; box-sizing: border-box;">
        <div style="color: #000;">${hLeft}</div>
        <div style="color: #000;">${hRight}</div>
      </div>
    `;

    const footerTemplate = `
      <div style="width: 100%; font-size: 11pt; font-family: ${fontStack}; padding: 5px ${mr}mm ${footerPaddingBottom}mm ${ml}mm; display: flex; justify-content: space-between; align-items: flex-start; border-top: 1.5px solid ${accentColor}; box-sizing: border-box;">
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
