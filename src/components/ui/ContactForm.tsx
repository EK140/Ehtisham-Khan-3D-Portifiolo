'use client';
import { FormEvent, useRef, useState } from 'react';
import { contactSchema } from '@/lib/validation';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

const field =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-colors focus:border-ember focus:bg-white/10';

export default function ContactForm() {
  const startedAt = useRef(Date.now());
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') ?? ''),
      email: String(fd.get('email') ?? ''),
      subject: String(fd.get('subject') ?? ''),
      message: String(fd.get('message') ?? ''),
      website: String(fd.get('website') ?? ''),
      startedAt: startedAt.current,
    };
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Errors = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as keyof Errors;
        if (!next[k]) next[k] = i.message;
      });
      setErrors(next);
      setStatus('error');
      setMessage('Check the highlighted fields and try again.');
      return;
    }
    setErrors({});
    setStatus('sending');
    setMessage('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; errors?: Errors };
      if (res.ok) {
        setStatus('success');
        setMessage(data.message ?? 'Message sent. Thank you.');
        form.reset();
        startedAt.current = Date.now();
      } else {
        if (data.errors) setErrors(data.errors);
        setStatus('error');
        setMessage(data.message ?? 'Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Could not reach the server. Check your connection and try again.');
    }
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1 text-xs text-flare">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm text-white/70">Full name</label>
        <input id="name" name="name" autoComplete="name" className={field} placeholder="Your name" {...aria('name')} />
        {err('name')}
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm text-white/70">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" {...aria('email')} />
        {err('email')}
      </div>
      <div>
        <label htmlFor="subject" className="mb-1.5 block text-sm text-white/70">Subject</label>
        <input id="subject" name="subject" className={field} placeholder="What is this about?" {...aria('subject')} />
        {err('subject')}
      </div>
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm text-white/70">Message</label>
        <textarea id="message" name="message" rows={5} className={`${field} resize-none`} placeholder="Tell me about your project" {...aria('message')} />
        {err('message')}
      </div>
      {/* honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button
        type="submit"
        disabled={status === 'sending'}
        className="inline-flex w-full items-center justify-center rounded-full bg-ember px-7 py-3.5 text-sm font-bold text-ink shadow-[0_0_30px_rgba(229,15,45,0.45)] transition-shadow hover:shadow-[0_0_46px_rgba(229,15,45,0.8)] disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p role="status" aria-live="polite" className={`min-h-[1.25rem] text-sm ${status === 'success' ? 'text-emerald-400' : status === 'error' ? 'text-flare' : ''}`}>
        {message}
      </p>
    </form>
  );
}
