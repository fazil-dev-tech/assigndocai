import { NextResponse } from 'next/server';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { generateDocxBuffer } from '@/utils/docxGenerator';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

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

    const buffer = await generateDocxBuffer(parsed.data);

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="Report_${parsed.data.reportData.subject || 'Assignment'}.docx"`,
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
