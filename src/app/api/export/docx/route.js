import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { z } from 'zod';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { generateDocxBuffer } from '@/utils/docxGenerator';


const docxSchema = z.object({
  reportData: z.any().optional(),
  answers: z.any().optional(),
  lineSpacing: z.any().optional(),
  margins: z.any().optional(),
  typography: z.any().optional()
}).passthrough();



export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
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
