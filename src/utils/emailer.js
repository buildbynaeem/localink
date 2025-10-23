import nodemailer from 'nodemailer';

// Sends an email using SMTP credentials if provided; otherwise uses an Ethereal test account
// Environment variables (optional):
// - SMTP_HOST
// - SMTP_PORT
// - SMTP_SECURE ("true"/"false")
// - SMTP_USER
// - SMTP_PASS
// - EMAIL_FROM (default: "Localink <no-reply@localink.test>")
export async function sendNotificationEmail({ to, subject, text, html, from: customFrom, replyTo }) {
  try {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : undefined;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    let transporter;

    if (host && user && pass) {
      transporter = nodemailer.createTransport({
        host,
        port: port ?? 587,
        secure: secure ?? false,
        auth: { user, pass },
      });
    } else {
      // Fallback to Ethereal for development/demo
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
    }

    const defaultFrom = process.env.EMAIL_FROM || 'Localink <no-reply@localink.test>';
    const from = customFrom || defaultFrom;

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
      replyTo,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('Email preview URL:', previewUrl);
    } else {
      console.log('Email sent:', info.messageId);
    }

    return { success: true, messageId: info.messageId, previewUrl };
  } catch (err) {
    console.error('sendNotificationEmail error:', err);
    return { success: false, error: err?.message || 'Unknown error' };
  }
}

export default {
  sendNotificationEmail,
};