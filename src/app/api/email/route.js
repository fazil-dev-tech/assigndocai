import { NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';
import nodemailer from 'nodemailer';
import { generatePdfBuffer } from '@/utils/pdfGenerator';
import { generateDocxBuffer } from '@/utils/docxGenerator';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

const emailSchema = z.object({
  recipient: z.string().email("Invalid recipient email"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message body is required"),
  attachmentType: z.enum(['pdf', 'docx', 'both', 'none']).optional().default('none'),
  reportId: z.string().optional(),
  
  // PDF Generation Config
  htmlContent: z.string().optional(),
  dept: z.string().optional(),
  inst: z.string().optional(),
  headerLeft: z.string().optional(),
  headerRight: z.string().optional(),
  footerLeft: z.string().optional(),
  footerRight: z.string().optional(),
  fontFamily: z.string().optional(),
  wizardMode: z.string().optional().default('professional_report'),
  docConfig: z.object({
    marginTop: z.number().optional().default(35),
    marginBottom: z.number().optional().default(35),
    marginLeft: z.number().optional().default(15),
    marginRight: z.number().optional().default(15),
    fontSize: z.number().optional().default(12)
  }).optional(),
  
  // DOCX Generation Config
  reportData: z.any().optional(),
  answers: z.array(z.any()).optional(),
  lineSpacing: z.string().optional(),
  margins: z.string().optional()
});

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 10, ip); // Limit: 10 emails per minute
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded for emailing" }, { status: 429 });
    }

    const rawBody = await request.json();
    const parsed = emailSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
    }

    const { recipient, subject, message, attachmentType } = parsed.data;

    let attachments = [];

    // Dynamically generate PDF attachment
    if (attachmentType === 'pdf' || attachmentType === 'both') {
      if (!parsed.data.htmlContent) {
        return NextResponse.json({ error: "htmlContent is required for PDF generation" }, { status: 400 });
      }
      try {
        const pdfBuffer = await generatePdfBuffer(parsed.data);
        attachments.push({
          filename: `Report_${subject ? subject.replace(/[^a-zA-Z0-9]/g, '_') : 'Document'}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        });
      } catch (pdfErr) {
        console.error("PDF Generation failed in Email Route:", pdfErr);
        return NextResponse.json({ error: "Failed to generate PDF attachment" }, { status: 500 });
      }
    }

    // Dynamically generate DOCX attachment
    if (attachmentType === 'docx' || attachmentType === 'both') {
      try {
        const docxBuffer = await generateDocxBuffer(parsed.data);
        attachments.push({
          filename: `Report_${subject ? subject.replace(/[^a-zA-Z0-9]/g, '_') : 'Document'}.docx`,
          content: docxBuffer,
          contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        });
      } catch (docxErr) {
        console.error("DOCX Generation failed in Email Route:", docxErr);
        return NextResponse.json({ error: "Failed to generate DOCX attachment" }, { status: 500 });
      }
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS?.replace(/"/g, '')
      }
    });

    const mailOptions = {
      from: `"AssignAI" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
      to: recipient,
      subject: subject,
      text: message,
      html: message.trim().startsWith('<') ? message : `<p>${message.replace(/\n/g, '<br>')}</p>`,
      attachments: attachments
    };

    console.log(`[EMAIL ROUTE] Authorized User ${user.email} sending to ${recipient}`);
    console.log(`[EMAIL ROUTE] Subject: ${subject}`);
    console.log(`[EMAIL ROUTE] Attachment: ${attachmentType}`);

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ 
      success: true, 
      message: "Email queued for delivery successfully",
      data: { recipient, timestamp: new Date().toISOString() }
    }, { status: 200 });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Email Route Error:", error);
    return NextResponse.json({ error: "Server error while processing email" }, { status: 500 });
  }
}
