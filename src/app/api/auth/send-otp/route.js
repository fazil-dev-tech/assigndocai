import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function POST(request) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const sendOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    type: z.enum(['login', 'signup']).optional()
  });
  try {
    
    const rawBody = await request.json();
    const parsed = sendOtpSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
    }

    const { type } = parsed.data; // type: 'login' | 'signup'
    const email = parsed.data.email.toLowerCase().trim();

    // Attempt to check users table
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('email, is_suspended')
      .eq('email', email)
      .single();
    
    // Ignore error if table doesn't exist, but enforce logic if it does
    if (!userError || userError.code === 'PGRST116') { // PGRST116 is not found
      if (type === 'signup' && existingUser) {
        return NextResponse.json({ error: "Account already exists. Please sign in." }, { status: 400 });
      }
      if (type === 'login' && !existingUser) {
        return NextResponse.json({ error: "Account not found. Please create an account first." }, { status: 400 });
      }
      // Block suspended users from logging in
      if (existingUser && existingUser.is_suspended) {
        return NextResponse.json({ error: "Your account has been suspended. Please contact the administrator." }, { status: 403 });
      }
    }

    // Generate 6-digit OTP using cryptographically secure random
    const code = crypto.randomInt(100000, 999999).toString();
    
    const hashedCode = crypto.createHash('sha256').update(code).digest('hex');
    
    // Calculate expiration (10 minutes from now)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Security check: Delete previous OTPs for this email to prevent accumulation
    await supabase.from('otps').delete().eq('email', email);

    // Save hashed OTP to database
    const { error: dbError } = await supabase
      .from('otps')
      .insert([
        { email, code: hashedCode, expires_at: expiresAt.toISOString() }
      ]);

    if (dbError) {
      console.error("DB Error:", dbError);
      return NextResponse.json({ error: "Failed to generate OTP" }, { status: 500 });
    }

    // Send Email using Custom SMTP
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS?.replace(/["']/g, '') // remove quotes, allow spaces which are valid in app passwords
      }
    });

    const sessionSecret = process.env.SESSION_SECRET;
    if (!sessionSecret) {
      console.error("CRITICAL: SESSION_SECRET is not set.");
      return NextResponse.json({ error: "Internal Server Error: Missing encryption configuration" }, { status: 500 });
    }

    const host = request.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') || host.startsWith('172.') || host.startsWith('192.') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;
    // Use the raw OTP code in the magic link so the frontend can auto-verify it
    const magicLink = `${baseUrl}?email=${encodeURIComponent(email)}&otp=${code}&type=${type}`;

    const mailOptions = {
      from: `"AssignAI" <${process.env.SMTP_USER}>`,
      replyTo: process.env.EMAIL_USER || process.env.SMTP_USER,
      to: email,
      subject: `AssignAI Login Verification Code: ${code}`,
      text: `Hello,\n\nPlease use the following One-Time Passcode (OTP) to authenticate your session.\n\nYour Verification Code: ${code}\n\nNotice: This code will expire in 10 minutes. If you did not request this, please ignore this email.\n\nAssignAI`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <!-- Fallback font for email clients -->
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
            .bg-wrapper { background-color: #0f172a; padding: 40px 20px; min-height: 100vh; }
            .glass-card { 
              max-width: 520px; 
              margin: 0 auto; 
              background: rgba(255, 255, 255, 0.05); 
              border: 1px solid rgba(255, 255, 255, 0.15); 
              border-top: 1px solid rgba(255, 255, 255, 0.3);
              border-left: 1px solid rgba(255, 255, 255, 0.3);
              box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5); 
              border-radius: 24px; 
              padding: 40px; 
              color: #f8fafc;
              text-align: center;
            }
            .logo { font-size: 28px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 24px; color: #ffffff; }
            .logo span { color: #e11d48; }
            .content-text { font-size: 16px; line-height: 1.6; color: #cbd5e1; margin-bottom: 30px; font-weight: 300; }
            .code-container { 
              background: rgba(0, 0, 0, 0.2); 
              border: 1px solid rgba(255, 255, 255, 0.08); 
              border-radius: 16px; 
              padding: 24px; 
              margin: 30px 0;
            }
            .code { font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 700; color: #ffffff; letter-spacing: 4px; margin: 0; }
            .btn { display: inline-block; background-color: #e11d48; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 50px; font-weight: 600; font-size: 15px; margin-top: 10px; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(225, 29, 72, 0.4); border: 1px solid rgba(255, 255, 255, 0.1); }
            .footer { margin-top: 40px; font-size: 12px; color: #64748b; line-height: 1.5; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 25px; }
            body, table, td, p, a, li, blockquote { -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }
            @media only screen and (max-width: 600px) {
              .glass-card { padding: 25px 20px !important; }
              .code-container { padding: 20px !important; }
              .code { font-size: 30px !important; }
            }
          </style>
        </head>
        <body style="margin:0; padding:0; background-color:#0f172a;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0f172a;">
            <tr>
              <td align="center" style="padding: 40px 15px;">
                <table border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; width: 100%; background-color: #1e293b; border-radius: 24px; box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5);">
                  <tr>
                    <td class="glass-card" style="padding: 40px;">
                      <div class="logo" style="font-family: 'Inter', Arial, sans-serif; font-size: 28px; font-weight: 800; color: #ffffff; margin-bottom: 24px;">
                        Assign<span style="color: #e11d48;">AI</span>
                      </div>
                      
                      <p class="content-text" style="font-family: 'Inter', Arial, sans-serif; font-size: 16px; color: #cbd5e1; line-height: 1.6; margin: 0 0 25px 0;">
                        Secure access requested. Please use the liquid crystal token below to authenticate your session.
                      </p>
                      
                      <div class="code-container" style="background-color: #0f172a; border-radius: 16px; padding: 25px; margin: 30px 0;">
                        <span class="code-label" style="font-family: 'Inter', Arial, sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; display: block; margin-bottom: 10px;">Verification Code</span>
                        <div class="code" style="font-family: monospace; font-size: 42px; font-weight: 700; color: #ffffff; letter-spacing: 8px;">
                          ${code}
                        </div>
                      </div>

                      <p class="content-text" style="font-family: 'Inter', Arial, sans-serif; font-size: 14px; color: #94a3b8; margin: 0;">
                        Or bypass the token by activating the smart link:
                      </p>

                      <div class="magic-link-wrapper" style="margin: 25px 0 35px 0;">
                        <a href="${magicLink}" class="magic-link" style="font-family: 'Inter', Arial, sans-serif; display: inline-block; background-color: #e11d48; color: #ffffff; text-decoration: none; padding: 16px 36px; border-radius: 50px; font-weight: 600; font-size: 15px;">
                          Instantly Authenticate
                        </a>
                      </div>

                      <div class="divider" style="height: 1px; background-color: #334155; margin: 30px 0;"></div>

                      <div class="footer" style="font-family: 'Inter', Arial, sans-serif; font-size: 12px; color: #64748b; line-height: 1.5;">
                        <p style="margin: 0 0 10px 0;"><strong>Protocol Notice:</strong> This crystalline token expires in exactly 10 minutes. If you did not initialize this request, your security remains intact. Simply delete this transmission.</p>
                        <p style="margin: 0;">&copy; ${new Date().getFullYear()} AssignAI Architecture.</p>
                      </div>

                    </td>
                  </tr>
                </table>
                <!-- End Glass Card -->
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("OTP Error:", error);
    return NextResponse.json({ error: "Failed to send OTP email" }, { status: 500 });
  }
}
