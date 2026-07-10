import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { z } from 'zod';
import nodemailer from 'nodemailer';
import { generatePdfBuffer } from '@/utils/pdfGenerator';
import { generateDocxBuffer } from '@/utils/docxGenerator';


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

    const plainTextMessage = message ? message.replace(/<[^>]+>/g, '').trim() : "";
    const textFallback = `Your Document is Ready\n\nWe have successfully generated your requested document. Please find it attached to this email.\n\n${plainTextMessage}\n\nThis document was generated automatically by AssignAI.`;

    const mailOptions = {
      from: `"AssignAI" <${process.env.SMTP_USER}>`,
      replyTo: process.env.EMAIL_USER || process.env.SMTP_USER,
      to: recipient,
      subject: subject || "Your Generated Document from AssignAI",
      text: textFallback,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
            body { font-family: 'Inter', -apple-system, sans-serif; margin: 0; padding: 0; background-color: #f9fafb; -webkit-font-smoothing: antialiased; }
            .glass-card { padding: 30px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); }
            @media only screen and (max-width: 600px) { .glass-card { padding: 25px 20px !important; } }
          </style>
        </head>
        <body style="margin:0; padding:0; background-color:#f9fafb;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f9fafb;">
            <tr>
              <td align="center" style="padding: 40px 15px;">
                <table border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; width: 100%;">
                  <tr>
                    <td class="glass-card" style="padding: 30px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px;">
                      
                      <!-- Logo -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 24px; font-weight: 800; color: #111827; text-align: center; margin-bottom: 20px;">
                        Assign<span style="color: #2563eb;">AI</span>
                      </div>
                      
                      <!-- Header -->
                      <div style="text-align: center; margin-bottom: 25px;">
                        <h2 style="font-family: 'Inter', sans-serif; font-size: 20px; font-weight: 600; color: #111827; margin: 0 0 8px 0;">Your Document is Ready</h2>
                        <p style="font-family: 'Inter', sans-serif; font-size: 15px; color: #4b5563; margin: 0; line-height: 1.5;">We have successfully generated your requested document. Please find it attached to this email.</p>
                      </div>

                      <!-- Action Badge -->
                      <div style="text-align: center; margin-bottom: 25px;">
                        <span style="font-family: 'Inter', sans-serif; display: inline-block; background-color: #eff6ff; color: #1d4ed8; padding: 8px 16px; border-radius: 50px; font-size: 13px; font-weight: 600; border: 1px solid #bfdbfe;">
                          Document Attached
                        </span>
                      </div>

                      <!-- Content Box -->
                      ${message.trim() ? `
                      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
                        <div style="font-family: 'Inter', sans-serif; font-size: 14px; color: #334155; line-height: 1.6; margin: 0;">
                          ${message.trim().startsWith('<') ? message : `<p style="margin: 0;">${message.replace(/\n/g, '<br>')}</p>`}
                        </div>
                      </div>
                      ` : ''}

                      <!-- Footer -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px;">
                        <p style="margin: 0 0 4px 0;">This is a transactional email regarding your document request from AssignAI.</p>
                        <p style="margin: 0 0 4px 0;">If you did not request this, please ignore this email.</p>
                        <p style="margin: 0;">&copy; ${new Date().getFullYear()} AssignAI. All rights reserved.</p>
                      </div>

                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
      attachments: attachments,
      headers: {
        'X-Entity-Ref-ID': Date.now().toString(),
        'X-Mailer': 'AssignAI Transactional Mailer',
        'X-Auto-Response-Suppress': 'OOF, AutoReply',
      }
    };

    if (process.env.NODE_ENV === 'development') {
      console.log(`[EMAIL ROUTE] Authorized User ${user.email} sending to ${recipient}`);
      console.log(`[EMAIL ROUTE] Subject: ${subject}`);
      console.log(`[EMAIL ROUTE] Attachment: ${attachmentType}`);
    }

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
