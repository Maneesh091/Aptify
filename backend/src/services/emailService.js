import nodemailer from 'nodemailer';

let cachedTransporter = null;

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_SECURE = 'false', SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Email service is not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env)');
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return cachedTransporter;
}

// Sends a 6-digit email verification OTP to a prospective account holder.
export async function sendOtpEmail({ to, name, otp }) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `Aptify <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to,
    subject: `${otp} is your Aptify verification code`,
    text: `Hi ${name},\n\nYour Aptify email verification code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e6e2d8; border-radius: 16px; background: #faf9f5; color: #1a1916;">
        <h2 style="margin: 0 0 8px; font-size: 20px;">Verify your Aptify email</h2>
        <p style="margin: 0 0 18px; font-size: 14px; color: #6b675e;">Hi ${name}, enter this 6-digit code to finish creating your account:</p>
        <div style="font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 8px; text-align: center; padding: 16px; border-radius: 12px; background: #ffffff; border: 1px solid #e6e2d8; color: #c6613f;">
          ${otp}
        </div>
        <p style="margin: 18px 0 0; font-size: 12px; color: #938e84;">This verification code expires in 10 minutes.</p>
      </div>
    `,
  });
}
