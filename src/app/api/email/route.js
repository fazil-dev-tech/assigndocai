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

    const mailOptions = {
      from: `"AssignAI" <${process.env.SMTP_USER}>`,
      replyTo: process.env.EMAIL_USER || process.env.SMTP_USER,
      to: recipient,
      subject: subject,
      text: message.replace(/<[^>]+>/g, '').trim(),
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
            body { font-family: 'Inter', -apple-system, sans-serif; margin: 0; padding: 0; background-color: #050505; -webkit-font-smoothing: antialiased; }
            .glass-card { padding: 30px; background-color: #121214; border: 1px solid #27272a; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.8); }
            @media only screen and (max-width: 600px) { .glass-card { padding: 25px 20px !important; } }
          </style>
        </head>
        <body style="margin:0; padding:0; background-color:#050505;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #050505;">
            <tr>
              <td align="center" style="padding: 30px 15px;">
                <table border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; width: 100%;">
                  <tr>
                    <td class="glass-card" style="padding: 30px; background-color: #121214; border: 1px solid #27272a; border-radius: 16px;">
                      
                      <!-- Logo -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 26px; font-weight: 800; color: #ffffff; text-align: center; margin-bottom: 20px;">
                        Assign<span style="color: #e11d48;">AI</span>
                      </div>
                      
                      <!-- Header -->
                      <div style="text-align: center; margin-bottom: 25px;">
                        <h2 style="font-family: 'Inter', sans-serif; font-size: 18px; font-weight: 600; color: #ffffff; margin: 0 0 6px 0;">Transmission Ready</h2>
                        <p style="font-family: 'Inter', sans-serif; font-size: 14px; color: #a1a1aa; margin: 0; line-height: 1.5;">Your requested documents have been successfully synthesized and formatted for review.</p>
                      </div>

                      <!-- Action Badge -->
                      <div style="text-align: center; margin-bottom: 25px;">
                        <span style="font-family: 'Inter', sans-serif; display: inline-block; background-color: #e11d48; color: #ffffff; padding: 10px 22px; border-radius: 50px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; border: 1px solid #f43f5e;">
                          Secure Transmission Attached
                        </span>
                      </div>

                      <!-- Content Box -->
                      <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                        <div style="font-family: 'Inter', sans-serif; font-size: 14px; color: #d4d4d8; line-height: 1.6; margin: 0;">
                          ${message.trim().startsWith('<') ? message : `<p style="margin: 0;">${message.replace(/\n/g, '<br>')}</p>`}
                        </div>
                      </div>

                      <!-- Footer -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 11px; color: #52525b; text-align: center; border-top: 1px solid #27272a; padding-top: 20px;">
                        <p style="margin: 0 0 4px 0;"><strong>System Notice:</strong> Synthesized by AssignAI and verified for integrity.</p>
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
      attachments: attachments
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
