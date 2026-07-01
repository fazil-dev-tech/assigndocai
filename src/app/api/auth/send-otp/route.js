import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import rateLimit from '@/utils/rateLimit';
import { z } from 'zod';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500,
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function POST(request) {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  const sendOtpSchema = z.object({
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    type: z.enum(['login', 'signup']).optional()
  });
  try {
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 10, ip); // Secure limit: 10 OTPs per minute
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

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
        return NextResponse.json({ error: "Account not found. Please create an account first." }, { status: 404 });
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
    // Replaced OTP with a hashed signature in the magic link for UI handling if needed, without exposing raw OTP
    const signature = crypto.createHmac('sha256', sessionSecret).update(`${email}:${hashedCode}`).digest('hex');
    const magicLink = `${baseUrl}?email=${encodeURIComponent(email)}&sig=${signature}&type=${type}`;

    const mailOptions = {
      from: `"AssignAI" <${process.env.SMTP_USER}>`,
      replyTo: process.env.EMAIL_USER || process.env.SMTP_USER,
      to: email,
      subject: `AssignAI Login Verification Code: ${code}`,
      text: `Hello,\n\nPlease use the following One-Time Passcode (OTP) to authenticate your session.\n\nYour Verification Code: ${code}\n\nNotice: This code will expire in 10 minutes. If you did not request this, please ignore this email.\n\nAssignAI`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #333333; line-height: 1.6; background-color: #f9fafb; margin: 0; padding: 20px; }
            .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; border: 1px solid #e5e7eb; }
            .header { border-bottom: 1px solid #e5e7eb; padding-bottom: 15px; margin-bottom: 20px; text-align: center; }
            .header h1 { margin: 0; color: #111827; font-size: 24px; font-weight: bold; }
            .code-box { background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 6px; margin: 25px 0; }
            .code { font-size: 32px; font-weight: bold; color: #111827; letter-spacing: 6px; margin: 0; font-family: monospace; }
            .magic-link { display: inline-block; background-color: #10b981; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 15px; }
            .footer { margin-top: 30px; font-size: 13px; color: #6b7280; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>AssignAI</h1>
            </div>
            <p>Hello,</p>
            <p>We received a request to sign in to your AssignAI account. Please use the verification code below to authenticate your session.</p>
            
            <div class="code-box">
              <span style="font-size: 12px; color: #6b7280; text-transform: uppercase; font-weight: bold;">Your Verification Code</span>
              <p class="code">${code}</p>
            </div>

            <div style="text-align: center;">
              <p style="color: #6b7280; font-size: 14px; margin-bottom: 10px;">Alternatively, you can sign in directly:</p>
              <a href="${magicLink}" class="magic-link">Sign In Instantly</a>
            </div>

            <div class="footer">
              <p><strong>Security Notice:</strong> This code will expire in 10 minutes. If you did not request this email, please safely ignore and delete it.</p>
              <p>&copy; ${new Date().getFullYear()} AssignAI. All rights reserved.</p>
            </div>
          </div>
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
