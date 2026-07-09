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
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
            body { font-family: 'Inter', -apple-system, sans-serif; margin: 0; padding: 0; background-color: #050505; -webkit-font-smoothing: antialiased; }
            .glass-card { padding: 35px 30px; background-color: #121214; border: 1px solid #27272a; border-radius: 16px; box-shadow: 0 20px 40px rgba(0,0,0,0.8); text-align: center; }
            .btn { display: inline-block; background: linear-gradient(135deg, #e11d48, #be123c); color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 50px; font-weight: 600; font-size: 14px; box-shadow: 0 10px 25px rgba(225, 29, 72, 0.4); border: 1px solid rgba(255, 255, 255, 0.2); transition: all 0.2s ease; }
            @media only screen and (max-width: 600px) { .glass-card { padding: 25px 20px !important; } }
          </style>
        </head>
        <body style="margin:0; padding:0; background-color:#050505;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #050505;">
            <tr>
              <td align="center" style="padding: 30px 15px;">
                <table border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; width: 100%;">
                  <tr>
                    <td class="glass-card" style="padding: 35px 30px; background-color: #121214; border: 1px solid #27272a; border-radius: 16px; text-align: center;">
                      
                      <!-- Logo -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 26px; font-weight: 800; color: #ffffff; margin-bottom: 25px;">
                        Assign<span style="color: #e11d48;">AI</span>
                      </div>
                      
                      <p style="font-family: 'Inter', sans-serif; font-size: 15px; color: #a1a1aa; line-height: 1.5; margin: 0 0 25px 0;">
                        Secure access requested. Use the token below to authenticate.
                      </p>
                      
                      <!-- Code Block -->
                      <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                        <span style="font-family: 'Inter', sans-serif; font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #71717a; display: block; margin-bottom: 8px;">Verification Code</span>
                        <div style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 700; color: #ffffff; letter-spacing: 8px; margin: 0;">
                          ${code}
                        </div>
                      </div>

                      <p style="font-family: 'Inter', sans-serif; font-size: 13px; color: #71717a; margin: 0 0 15px 0;">
                        Or bypass the token by activating the smart link:
                      </p>

                      <div style="margin-bottom: 30px;">
                        <a href="${magicLink}" class="btn" style="font-family: 'Inter', sans-serif; display: inline-block; background-color: #e11d48; color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 50px; font-weight: 600; font-size: 14px; border: 1px solid rgba(255, 255, 255, 0.2);">
                          Instantly Authenticate
                        </a>
                      </div>

                      <!-- Footer -->
                      <div style="font-family: 'Inter', sans-serif; font-size: 11px; color: #52525b; line-height: 1.5; border-top: 1px solid #27272a; padding-top: 20px;">
                        <p style="margin: 0 0 4px 0;"><strong>Protocol Notice:</strong> Token expires in 10 minutes. If you did not initialize this, delete this transmission.</p>
                        <p style="margin: 0;">&copy; ${new Date().getFullYear()} AssignAI Architecture.</p>
                      </div>

                    </td>
                  </tr>
                </table>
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
