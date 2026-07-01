import { NextResponse } from 'next/server';
export const maxDuration = 60;
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium-min';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { generatePdfBuffer } from '@/utils/pdfGenerator';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

const pdfSchema = z.object({
  htmlContent: z.string().min(1, "HTML content is required"),
  subject: z.string().optional(),
  dept: z.string().optional(),
  inst: z.string().optional(),
  headerLeft: z.string().optional(),
  headerRight: z.string().optional(),
  footerLeft: z.string().optional(),
  footerRight: z.string().optional(),
  fontFamily: z.string().optional(),
  wizardMode: z.string().optional().default('professional_report'),
  lineSpacing: z.string().optional(),
  docConfig: z.object({
    marginTop: z.number().optional().default(35),
    marginBottom: z.number().optional().default(35),
    marginLeft: z.number().optional().default(15),
    marginRight: z.number().optional().default(15),
    fontSize: z.number().optional().default(12),
    showHeader: z.boolean().optional().default(true),
    showFooter: z.boolean().optional().default(true)
  }).optional()
});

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
    const parsed = pdfSchema.safeParse(rawBody);
    
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
    }

    const pdfBuffer = await generatePdfBuffer(parsed.data);

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Report_${parsed.data.subject ? parsed.data.subject.replace(/[^a-zA-Z0-9]/g, '_') : 'Document'}.pdf"`
      }
    });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("PDF Generation Error:", error);
    return NextResponse.json({ error: "Failed to generate PDF: " + error.message }, { status: 500 });
  }
}
