import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { contactSchema } from '@/lib/validation';
import { rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

export async function POST(req: Request) {
  // 1. Rate limit per IP (5 messages per hour)
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const rl = rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { message: `Too many messages from this connection. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
    );
  }

  // 2. Parse and validate (server-side, never trust the client)
  const raw = await req.text();
  if (raw.length > 20_000) return NextResponse.json({ message: 'Message is too large.' }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }
  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      const k = String(i.path[0]);
      if (!errors[k]) errors[k] = i.message;
    });
    return NextResponse.json({ message: 'Check the highlighted fields and try again.', errors }, { status: 400 });
  }
  const { name, email, subject, message, website, startedAt } = parsed.data;

  // 3. Spam protection: honeypot, too-fast submit, link stuffing
  if (website && website.length > 0) {
    // pretend success so bots learn nothing
    return NextResponse.json({ message: 'Message sent. Thank you.' });
  }
  if (typeof startedAt === 'number' && Date.now() - startedAt < 2500) {
    return NextResponse.json({ message: 'That was very fast. Please wait a moment and send again.' }, { status: 400 });
  }
  if ((message.match(/https?:\/\//gi) ?? []).length > 3) {
    return NextResponse.json({ message: 'Too many links in the message.' }, { status: 400 });
  }

  // 4. Server-only configuration
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  if (!apiKey || !to) {
    console.error('[contact] RESEND_API_KEY or CONTACT_EMAIL is not set');
    return NextResponse.json({ message: 'The contact form is not configured yet. Please try again later.' }, { status: 503 });
  }

  // 5. Send
  try {
    const resend = new Resend(apiKey);
    const from = process.env.CONTACT_FROM || 'Portfolio Contact <onboarding@resend.dev>';
    const cleanSubject = oneLine(subject);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: email,
      subject: `[Portfolio] ${cleanSubject}`,
      text: `From: ${oneLine(name)} <${email}>\nSubject: ${cleanSubject}\n\n${message}`,
      html: `<div style="font-family:system-ui,sans-serif;max-width:560px">
        <h2 style="margin:0 0 12px">New portfolio message</h2>
        <p><strong>Name:</strong> ${escapeHtml(oneLine(name))}<br/>
        <strong>Email:</strong> ${escapeHtml(email)}<br/>
        <strong>Subject:</strong> ${escapeHtml(cleanSubject)}</p>
        <hr style="border:none;border-top:1px solid #ddd"/>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>`,
    });
    if (error) {
      console.error('[contact] Resend error:', error);
      return NextResponse.json({ message: 'The message could not be delivered. Please try again later.' }, { status: 502 });
    }
    return NextResponse.json({ message: 'Message sent. Thank you, I will reply soon.' });
  } catch (err) {
    console.error('[contact] unexpected error:', err);
    return NextResponse.json({ message: 'Something went wrong on the server. Please try again later.' }, { status: 500 });
  }
}
