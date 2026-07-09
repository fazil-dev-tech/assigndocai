import { NextResponse } from 'next/server';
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
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
            .bg-wrapper { background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #31133e 100%); background-color: #0f172a; padding: 40px 20px; min-height: 100vh; }
            .glass-card { 
              max-width: 550px; 
              margin: 0 auto; 
              background: rgba(255, 255, 255, 0.05); 
              border: 1px solid rgba(255, 255, 255, 0.15); 
              border-top: 1px solid rgba(255, 255, 255, 0.3);
              border-left: 1px solid rgba(255, 255, 255, 0.3);
              box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(255,255,255,0.02); 
              border-radius: 24px; 
              padding: 40px; 
              color: #f8fafc;
              backdrop-filter: blur(16px);
              -webkit-backdrop-filter: blur(16px);
            }
            .logo { font-size: 28px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 30px; text-align: center; background: linear-gradient(90deg, #fff, #cbd5e1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
            .logo span { color: #e11d48; -webkit-text-fill-color: #e11d48; }
            .content-wrapper { background: rgba(0, 0, 0, 0.2); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 30px; margin: 20px 0; box-shadow: inset 0 2px 10px rgba(0,0,0,0.2); }
            .content-text { font-size: 15px; line-height: 1.7; color: #cbd5e1; margin-bottom: 0; font-weight: 300; }
            .content-text h1, .content-text h2 { color: #ffffff; margin-top: 0; }
            .content-text p { margin-top: 0; margin-bottom: 15px; }
            .attachment-badge { display: inline-block; background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); padding: 8px 16px; border-radius: 50px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; }
            .footer { margin-top: 40px; font-size: 12px; color: #64748b; line-height: 1.5; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 25px; text-align: center; }
            body, table, td, p, a, li, blockquote { -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }
          </style>
        </head>
        <body style="margin:0; padding:0; background-color:#0f172a;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0f172a; background-image: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #31133e 100%);">
            <tr>
              <td align="center" style="padding: 60px 20px;">
                <table border="0" cellspacing="0" cellpadding="0" style="max-width: 550px; width: 100%; background-color: #1e293b; border-radius: 24px; box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5);">
                  <tr>
                    <td class="glass-card" style="padding: 45px 40px;">
                      
                      <div class="logo" style="font-family: 'Inter', Arial, sans-serif; font-size: 28px; font-weight: 800; color: #ffffff; margin-bottom: 25px; text-align: center;">
                        Assign<span>AI</span>
                      </div>
                      
                      <div style="text-align: center; margin-bottom: 25px;">
                        <h2 style="font-family: 'Inter', Arial, sans-serif; color: #ffffff; margin-top: 0; margin-bottom: 10px; font-size: 22px; font-weight: 600;">Hello,</h2>
                        <p style="font-family: 'Inter', Arial, sans-serif; color: #94a3b8; font-size: 15px; margin: 0; line-height: 1.6;">
                          Thank you for utilizing AssignAI's enterprise generative architecture. Your requested documents have been successfully synthesized, formatted, and compiled for review.
                        </p>
                      </div>

                      <div style="text-align: center;">
                        <span class="attachment-badge" style="font-family: 'Inter', Arial, sans-serif; display: inline-block; background-color: rgba(16, 185, 129, 0.15); color: #10b981; padding: 8px 16px; border-radius: 50px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px;">
                          Secure Transmission Attached
                        </span>
                      </div>

                      <div class="content-wrapper" style="background-color: #0f172a; border-radius: 16px; padding: 30px; margin: 20px 0;">
                        <div class="content-text" style="font-family: 'Inter', Arial, sans-serif; font-size: 15px; color: #cbd5e1; line-height: 1.7; margin: 0;">
                          ${message.trim().startsWith('<') ? message : `<p style="margin: 0;">${message.replace(/\n/g, '<br>')}</p>`}
                        </div>
                      </div>

                      <div class="footer" style="font-family: 'Inter', Arial, sans-serif; font-size: 12px; color: #64748b; line-height: 1.5; text-align: center;">
                        <p style="margin: 0 0 10px 0;"><strong>System Notice:</strong> Attached documents have been synthesized by AssignAI architecture and verified for integrity.</p>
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
