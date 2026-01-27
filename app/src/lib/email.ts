/**
 * Email Service
 * Sends transactional emails via SMTP (mail.biblesvoice.com)
 */

import nodemailer from 'nodemailer';

// Validate required environment variables
function validateConfig() {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required email configuration: ${missing.join(', ')}. Please set these environment variables.`);
  }
}

// Create transporter lazily to allow for missing config in development
let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    validateConfig();

    const port = parseInt(process.env.SMTP_PORT || '587');

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // true for 465 (SSL), false for 587 (STARTTLS)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  return transporter;
}

/**
 * Check if email service is properly configured
 */
export function isEmailConfigured(): boolean {
  return !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASSWORD &&
    process.env.SMTP_FROM
  );
}

/**
 * Send email verification link to new user
 */
export async function sendVerificationEmail(to: string, verificationUrl: string): Promise<void> {
  const mail = getTransporter();

  await mail.sendMail({
    from: `"BiblesVoice" <${process.env.SMTP_FROM}>`,
    to,
    subject: 'Verify your BiblesVoice account',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f5f5dc; padding: 40px 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden;">
    <div style="background: linear-gradient(135deg, #8b4513 0%, #654321 100%); padding: 30px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 28px;">Welcome to BiblesVoice!</h1>
    </div>
    <div style="padding: 40px 30px;">
      <p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
        Thank you for creating your account. Please verify your email address to get started with your reading journey.
      </p>
      <div style="text-align: center; margin: 35px 0;">
        <a href="${verificationUrl}" style="display: inline-block; background-color: #8b4513; color: #fff; padding: 14px 35px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
          Verify Email Address
        </a>
      </div>
      <p style="color: #666; font-size: 14px; line-height: 1.5;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="color: #8b4513; font-size: 12px; word-break: break-all; background-color: #f9f6f1; padding: 12px; border-radius: 4px;">
        ${verificationUrl}
      </p>
      <p style="color: #999; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
        This link will expire in 24 hours. If you didn't create this account, please ignore this email.
      </p>
    </div>
  </div>
</body>
</html>
    `,
    text: `Welcome to BiblesVoice!\n\nPlease verify your email address by visiting:\n${verificationUrl}\n\nThis link expires in 24 hours.\n\nIf you didn't create this account, please ignore this email.`,
  });
}

/**
 * Send password reset link
 */
export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const mail = getTransporter();

  await mail.sendMail({
    from: `"BiblesVoice" <${process.env.SMTP_FROM}>`,
    to,
    subject: 'Reset your BiblesVoice password',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f5f5dc; padding: 40px 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden;">
    <div style="background: linear-gradient(135deg, #8b4513 0%, #654321 100%); padding: 30px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 28px;">Password Reset Request</h1>
    </div>
    <div style="padding: 40px 30px;">
      <p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
        We received a request to reset the password for your BiblesVoice account. Click the button below to choose a new password.
      </p>
      <div style="text-align: center; margin: 35px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #8b4513; color: #fff; padding: 14px 35px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
          Reset Password
        </a>
      </div>
      <p style="color: #666; font-size: 14px; line-height: 1.5;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="color: #8b4513; font-size: 12px; word-break: break-all; background-color: #f9f6f1; padding: 12px; border-radius: 4px;">
        ${resetUrl}
      </p>
      <p style="color: #999; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
        This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email - your password will remain unchanged.
      </p>
    </div>
  </div>
</body>
</html>
    `,
    text: `Password Reset Request\n\nWe received a request to reset your BiblesVoice password.\n\nReset your password by visiting:\n${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore this email.`,
  });
}
