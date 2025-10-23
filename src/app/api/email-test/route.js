import { sendNotificationEmail } from '../../../utils/emailer.js'

export async function POST(request) {
  try {
    const body = await request.json();
    const { to, subject = 'Localink Email Test', message = 'Test email from Localink.' } = body;

    if (!to) {
      return new Response(JSON.stringify({ error: 'Missing `to` email address' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const text = message;
    const html = `<div style="font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif;">
      <h2 style="margin:0 0 8px;">${subject}</h2>
      <p style="margin:0;">${message}</p>
    </div>`;

    await sendNotificationEmail({ to, subject, text, html });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Email test failed:', error);
    return new Response(JSON.stringify({ success: false, error: error?.message || 'Unknown error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}