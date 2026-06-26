import { NextResponse } from 'next/server';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, HeadingLevel, Header, Footer, PageNumber, ImageRun } from 'docx';
import { parse } from 'node-html-parser';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';
import { requireAuth, AuthError } from '@/utils/authMiddleware';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});
import fs from 'fs';
import path from 'path';

const docxSchema = z.object({
  reportData: z.object({
    subject: z.string().optional(),
    dept: z.string().optional(),
    inst: z.string().optional(),
    headerLeft: z.string().optional(),
    headerRight: z.string().optional(),
    footerLeft: z.string().optional(),
    footerRight: z.string().optional(),
    fontFamily: z.string().optional()
  }).passthrough().catch({}),
  answers: z.array(z.any()).optional().default([]),
  lineSpacing: z.string().optional(),
  margins: z.string().optional()
});

/* ── Convert HTML string to an array of docx Paragraph objects ── */
async function htmlToDocxParagraphs(html, fontFamily) {
  const paragraphs = [];
  const cleanHtml = (html || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\[?START_REPORT\]?/gi, '')
    .replace(/\[?END_REPORT\]?/gi, '')
    .replace(/(?:\*\*|<strong>)?AI\s+Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
    .replace(/(?:\*\*|<strong>)?Confidence\s+Score:\s*\d+%\s*(?:\*\*|<\/strong>)?/gi, '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '');
  const root = parse(`<div>${cleanHtml}</div>`);
  const docxFontMap = {
    'Times New Roman': 'Times New Roman',
    'Arial': 'Arial',
    'Courier New': 'Courier New',
    'Georgia': 'Georgia',
    'Handwritten': 'Caveat',
    'Architects Daughter': 'Architects Daughter',
    'Inter': 'Inter'
  };
  const font = docxFontMap[fontFamily] || fontFamily || 'Times New Roman';

  function parseTextRuns(node, currentFormat = {}) {
    let runs = [];
    if (!node) return runs;
    if (node.nodeType === 3) {
      let text = node.text;
      if (text) {
        text = text.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ');
        if (text) runs.push(new TextRun({ text, size: 24, font: font, color: '000000', ...currentFormat }));
      }
      return runs;
    }
    const tag = node.tagName?.toLowerCase();
    if (tag === 'style' || tag === 'script') return runs;
    const format = { ...currentFormat };
    if (tag === 'strong' || tag === 'b') format.bold = true;
    if (tag === 'em' || tag === 'i') format.italics = true;
    if (tag === 'u') format.underline = {};
    if (tag === 's' || tag === 'del' || tag === 'strike') format.strike = true;
    if (tag === 'sup') format.superScript = true;
    if (tag === 'sub') format.subScript = true;

    if (tag === 'br') {
      runs.push(new TextRun({ break: 1 }));
    }
    if (node.childNodes) {
      for (const child of node.childNodes) {
        runs.push(...parseTextRuns(child, format));
      }
    }
    return runs;
  }

  async function processNodes(nodes) {
    for (const node of nodes) {
      if (node.nodeType === 3) {
        let text = node.text;
        text = text.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
        if (text) paragraphs.push(new Paragraph({ children: [new TextRun({ text, size: 24, font: font, color: '000000' })], widowControl: true }));
        continue;
      }

      const tag = node.tagName?.toLowerCase();
      if (tag === 'style' || tag === 'script') continue;

      if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
        const level = { h1: HeadingLevel.HEADING_1, h2: HeadingLevel.HEADING_2, h3: HeadingLevel.HEADING_3, h4: HeadingLevel.HEADING_4 }[tag];
        paragraphs.push(new Paragraph({ 
          children: parseTextRuns(node), 
          heading: level, 
          spacing: { before: 200, after: 100 },
          keepNext: true,
          keepLines: true,
          widowControl: true
        }));
      } else if (tag === 'ul' || tag === 'ol') {
        const items = node.querySelectorAll('li');
        items.forEach(li => {
          const runs = parseTextRuns(li);
          runs.unshift(new TextRun({ text: '• ', size: 24, font: font, color: '000000' }));
          paragraphs.push(new Paragraph({
            children: runs,
            spacing: { after: 60 },
            indent: { left: 720 },
            alignment: AlignmentType.JUSTIFIED,
            widowControl: true
          }));
        });
      } else if (tag === 'p') {
        const runs = parseTextRuns(node);
        if (runs.length > 0) paragraphs.push(new Paragraph({ children: runs, spacing: { after: 120 }, alignment: AlignmentType.JUSTIFIED, widowControl: true }));
      } else if (tag === 'img') {
        const src = node.getAttribute('src');
        if (src) {
          if (src.startsWith('data:image/svg')) {
            paragraphs.push(new Paragraph({
              children: [new TextRun({ text: "[Diagram generated in SVG format. Please export as PDF to view this diagram.]", font: font, size: 20, italics: true, color: '888888' })],
              alignment: AlignmentType.CENTER,
              spacing: { before: 200, after: 200 }
            }));
            continue;
          }

          let imageBuffer = null;
          if (src.startsWith('data:image')) {
            const base64Data = src.replace(/^data:image\/\w+;base64,/, '');
            imageBuffer = Buffer.from(base64Data, 'base64');
          } else if (src.startsWith('http')) {
            try {
              const res = await fetch(src);
              if (res.ok) {
                const arrayBuffer = await res.arrayBuffer();
                imageBuffer = Buffer.from(arrayBuffer);
              }
            } catch (err) {
              console.error("Error fetching image from URL in DOCX exporter:", err);
            }
          }
          if (imageBuffer) {
            paragraphs.push(
              new Paragraph({
                children: [
                  new ImageRun({
                    data: imageBuffer,
                    transformation: { width: 450, height: 450 }
                  })
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 200, after: 200 }
              })
            );
          }
        }
      } else if (tag === 'table') {
        const rows = [];
        const trElements = node.querySelectorAll('tr');
        for (const tr of trElements) {
          const cells = [];
          const cellElements = tr.querySelectorAll('th, td');
          for (const cell of cellElements) {
            const cellParas = [];
            // Check if cell has text content or children
            for (const child of cell.childNodes) {
              if (child.nodeType === 3) {
                const text = child.text?.trim();
                if (text) {
                  cellParas.push(new Paragraph({
                    children: [new TextRun({ text, size: 20, font: font, color: '000000' })]
                  }));
                }
              } else {
                const childTag = child.tagName?.toLowerCase();
                const runs = parseTextRuns(child);
                if (runs.length > 0) {
                  cellParas.push(new Paragraph({ children: runs }));
                }
              }
            }
            if (cellParas.length === 0) {
              cellParas.push(new Paragraph({ children: [] }));
            }
            cells.push(new TableCell({
              children: cellParas,
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
                left: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' },
                right: { style: BorderStyle.SINGLE, size: 4, color: 'cccccc' }
              }
            }));
          }
          if (cells.length > 0) {
            rows.push(new TableRow({ children: cells }));
          }
        }
        if (rows.length > 0) {
          paragraphs.push(new Table({
            rows: rows,
            width: { size: 100, type: WidthType.PERCENTAGE }
          }));
        }
      } else if (tag === 'pre') {
        const text = node.text || '';
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text, font: 'Courier New', size: 18, color: '000000' })],
          spacing: { before: 100, after: 100 },
          indent: { left: 360 }
        }));
      } else if (tag === 'figcaption') {
        const text = node.text?.trim() || '';
        if (text) paragraphs.push(new Paragraph({ children: [new TextRun({ text, size: 20, font: font, color: '666666', italics: true })], alignment: AlignmentType.CENTER, spacing: { after: 120 }, widowControl: true }));
      } else if (tag === 'figure') {
        await processNodes(node.childNodes);
      } else if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'span' || tag === 'center') {
        await processNodes(node.childNodes);
      } else if (tag === 'strong' || tag === 'b' || tag === 'em' || tag === 'i') {
        const runs = parseTextRuns(node);
        if (runs.length > 0) paragraphs.push(new Paragraph({ children: runs, spacing: { after: 80 }, alignment: AlignmentType.JUSTIFIED, widowControl: true }));
      } else {
        if (node.childNodes && node.childNodes.length > 0) {
          await processNodes(node.childNodes);
        } else {
          const text = node.text?.trim() || '';
          if (text) paragraphs.push(new Paragraph({ children: [new TextRun({ text, size: 24, font: font, color: '000000' })], spacing: { after: 80 }, alignment: AlignmentType.JUSTIFIED, widowControl: true }));
        }
      }
    }
  }

  await processNodes(root.childNodes);
  return paragraphs;
}

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 100, ip); // HIGH limit: 100 exports per minute
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const rawBody = await request.json();
    const parsed = docxSchema.safeParse(rawBody);
    
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
    }

    const { reportData, answers, lineSpacing: reqLineSpacing, margins: reqMargins } = parsed.data;
    const wizardMode = reportData.wizardMode || 'professional_report';

    // Compute DOCX margins from the incoming margins string
    const marginMap = { narrow: 720, normal: 1440, wide: 2880 };
    const docxMargin = marginMap[reqMargins] || 1440;

    // Compute DOCX line spacing from the incoming lineSpacing (e.g. '1.5' → 360)
    const docxLineSpacing = Math.round(parseFloat(reqLineSpacing || '1') * 240);
    const accentColorHex = wizardMode === 'project_assignment' 
        ? '10b981' 
        : (wizardMode === 'question_paper' ? '1d4ed8' : '8B0000');
    const docxFontMap = {
      'Times New Roman': 'Times New Roman',
      'Arial': 'Arial',
      'Courier New': 'Courier New',
      'Georgia': 'Georgia',
      'Handwritten': 'Caveat',
      'Architects Daughter': 'Architects Daughter',
      'Inter': 'Inter'
    };
    const font = docxFontMap[reportData.fontFamily] || reportData.fontFamily || 'Times New Roman';
    const hLeft = reportData.headerLeft || 'Academic year - 2025-26';
    const hRight = reportData.headerRight || reportData.subject || 'Subject';
    const fLeft = reportData.footerLeft || `Dept of ${reportData.dept || 'ISE'}, ${reportData.inst || 'SIT Tumakuru-03'}`;
    const showPageNumber = !reportData.footerRight || reportData.footerRight.includes('<span class="pageNumber"></span>');

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: { font: font },
            paragraph: {
              spacing: { line: docxLineSpacing, before: 0, after: 120 },
            }
          },
        },
        paragraphStyles: [
          {
            id: "Heading1",
            name: "Heading 1",
            basedOn: "Normal",
            next: "Normal",
            quickFormat: true,
            run: { size: 32, bold: true, color: "000000", font: font },
            paragraph: { spacing: { before: 240, after: 120 }, alignment: AlignmentType.CENTER, keepNext: true, keepLines: true },
          },
          {
            id: "Heading2",
            name: "Heading 2",
            basedOn: "Normal",
            next: "Normal",
            quickFormat: true,
            run: { size: 28, bold: true, color: "1F497D", font: font }, // Dark blue
            paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, keepLines: true },
          },
          {
            id: "Heading3",
            name: "Heading 3",
            basedOn: "Normal",
            next: "Normal",
            quickFormat: true,
            run: { size: 24, bold: true, color: "1F497D", font: font },
            paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, keepLines: true },
          },
          {
            id: "Heading4",
            name: "Heading 4",
            basedOn: "Normal",
            next: "Normal",
            quickFormat: true,
            run: { size: 24, bold: true, italics: true, color: "000000", font: font },
            paragraph: { spacing: { before: 120, after: 120 }, keepNext: true, keepLines: true },
          }
        ]
      },
      sections: [
        {
          properties: {
            page: { margin: { top: docxMargin, right: docxMargin, bottom: docxMargin, left: docxMargin } },
          },
          headers: {
            default: new Header({
              children: [
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  borders: {
                    top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    right: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    bottom: { style: BorderStyle.SINGLE, size: 12, color: accentColorHex },
                    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
                  },
                  rows: [
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph({ text: hLeft })],
                          borders: { top: {style: BorderStyle.NONE}, bottom: {style: BorderStyle.NONE}, left: {style: BorderStyle.NONE}, right: {style: BorderStyle.NONE} }
                        }),
                        new TableCell({
                          children: [new Paragraph({ text: hRight, alignment: AlignmentType.RIGHT })],
                          borders: { top: {style: BorderStyle.NONE}, bottom: {style: BorderStyle.NONE}, left: {style: BorderStyle.NONE}, right: {style: BorderStyle.NONE} }
                        })
                      ]
                    })
                  ]
                }),
                new Paragraph({ text: "", spacing: { after: 200 } }), // Padding below header
              ]
            })
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({ text: "", spacing: { before: 200 } }), // Padding above footer
                new Table({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  borders: {
                    top: { style: BorderStyle.SINGLE, size: 12, color: accentColorHex },
                    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    right: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
                    insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
                  },
                  rows: [
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [new Paragraph({ text: fLeft })],
                          borders: { top: {style: BorderStyle.NONE}, bottom: {style: BorderStyle.NONE}, left: {style: BorderStyle.NONE}, right: {style: BorderStyle.NONE} }
                        }),
                        new TableCell({
                          children: [new Paragraph({
                            alignment: AlignmentType.RIGHT,
                            children: showPageNumber 
                              ? [new TextRun({ children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES] })]
                              : [new TextRun({ text: reportData.footerRight || "" })]
                          })],
                          borders: { top: {style: BorderStyle.NONE}, bottom: {style: BorderStyle.NONE}, left: {style: BorderStyle.NONE}, right: {style: BorderStyle.NONE} }
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          },
          children: await (async function() {
            const blocks = [];
            const isExamSolver = wizardMode === 'question_paper';
            
            if (reportData.includeCoverPage && !isExamSolver) {
              blocks.push(
                new Paragraph({ text: reportData.universityName || 'Visvesvaraya Technological University', heading: HeadingLevel.HEADING_2, alignment: AlignmentType.CENTER }),
                new Paragraph({ text: reportData.inst || 'Siddaganga Institute of Technology', heading: HeadingLevel.HEADING_3, alignment: AlignmentType.CENTER }),
                new Paragraph({ text: "", spacing: { after: 800 } }),
                new Paragraph({ text: reportData.title || 'Assignment Report', heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }),
                new Paragraph({ text: reportData.subject || 'Subject Name', alignment: AlignmentType.CENTER, run: { size: 28, italics: true } }),
                new Paragraph({ text: "", spacing: { after: 800 } }),
                new Paragraph({ text: "Submitted by:", alignment: AlignmentType.CENTER, run: { bold: true } }),
                ...(reportData.students || []).map(s => new Paragraph({ text: `${s.name || ''} ${s.roll ? '(' + s.roll + ')' : ''}`, alignment: AlignmentType.CENTER })),
                new Paragraph({ text: "", spacing: { after: 600 } }),
                new Paragraph({ text: `Faculty / Guide: ${reportData.faculty || 'Guide Name'}`, alignment: AlignmentType.CENTER, run: { bold: true } }),
                new Paragraph({ text: `Academic Year: ${reportData.academicYear || '2025-26'}`, alignment: AlignmentType.CENTER }),
                new Paragraph({ pageBreakBefore: true, text: "" })
              );
            }

            if (reportData.includeTableOfContents && !isExamSolver) {
              blocks.push(new Paragraph({ text: 'Table of Contents', heading: HeadingLevel.HEADING_2, alignment: AlignmentType.CENTER }));
              blocks.push(new Paragraph({ text: "", spacing: { after: 400 } }));
              (answers || []).forEach(a => {
                if (!a.special) {
                  blocks.push(new Paragraph({ text: a.text || 'Section' }));
                }
              });
              blocks.push(new Paragraph({ pageBreakBefore: true, text: "" }));
            }

            for (let idx = 0; idx < (answers || []).length; idx++) {
              const a = answers[idx];
              if (idx > 0) {
                blocks.push(new Paragraph({ pageBreakBefore: true, text: "" }));
              }

              const isNewUnit = idx === 0 || a.unit !== answers[idx - 1].unit;
              if (isNewUnit && a.unit && isExamSolver) {
                blocks.push(
                  new Paragraph({ 
                    text: a.unit.toUpperCase(), 
                    heading: HeadingLevel.HEADING_2, 
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 240, after: 120 },
                    keepNext: true,
                    keepLines: true,
                    widowControl: true
                  })
                );
              }

              if (a.text) {
                const qPrefix = isExamSolver ? `Q${a.num || idx + 1}: ` : '';
                blocks.push(
                  new Paragraph({ 
                    text: `${qPrefix}${a.text}`, 
                    heading: HeadingLevel.HEADING_3,
                    spacing: { before: 120, after: 120 },
                    keepNext: true,
                    keepLines: true,
                    widowControl: true
                  })
                );
              }

              const paras = await htmlToDocxParagraphs(a.answerHTML, font);
              blocks.push(...paras);
            }
            return blocks;
          })(),
        },
      ],
    });


    const buffer = await Packer.toBuffer(doc);

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="Report_${reportData.subject || 'Assignment'}.docx"`,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      },
    });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("DOCX Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
