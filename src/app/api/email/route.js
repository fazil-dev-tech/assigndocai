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
  recipient: z.string().email("Invalid recipient email").optional(),
  to: z.string().email("Invalid recipient email").optional(),
  subject: z.any().optional(),
  message: z.any().optional(),
  text: z.any().optional(),
  attachmentType: z.any().optional(),
  pdfAttachment: z.any().optional(),
  reportId: z.any().optional(),
  htmlContent: z.any().optional(),
  dept: z.any().optional(),
  inst: z.any().optional(),
  headerLeft: z.any().optional(),
  headerRight: z.any().optional(),
  footerLeft: z.any().optional(),
  footerRight: z.any().optional(),
  fontFamily: z.any().optional(),
  wizardMode: z.any().optional(),
  docConfig: z.any().optional(),
  reportData: z.any().optional(),
  answers: z.any().optional(),
  lineSpacing: z.any().optional(),
  margins: z.any().optional()
}).passthrough();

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

    const recipient = parsed.data.recipient || parsed.data.to;
    const subject = parsed.data.subject;
    const message = parsed.data.message || parsed.data.text || "";
    const attachmentType = parsed.data.attachmentType;
    const pdfAttachment = parsed.data.pdfAttachment;

    if (!recipient) {
      return NextResponse.json({ error: "Recipient email is required (to or recipient)" }, { status: 400 });
    }

    let attachments = [];

    // Handle direct base64 attachment sent by client
    if (pdfAttachment) {
      try {
        const base64Data = pdfAttachment.includes(',') ? pdfAttachment.split(',')[1] : pdfAttachment;
        attachments.push({
          filename: `Report_${subject ? subject.replace(/[^a-zA-Z0-9]/g, '_') : 'Document'}.pdf`,
          content: Buffer.from(base64Data, 'base64'),
          contentType: 'application/pdf'
        });
      } catch (err) {
        console.error("Base64 Parsing failed:", err);
        return NextResponse.json({ error: "Failed to parse PDF attachment" }, { status: 500 });
      }
    }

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
      from: `"AssignAI" <${process.env.SMTP_USER}>`,
      replyTo: process.env.EMAIL_USER || process.env.SMTP_USER,
      to: recipient,
      subject: subject,
      text: message.replace(/<[^>]+>/g, '').trim(),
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
