'use client';
import { useState } from 'react';
import { Mail, Clock, ShieldCheck, Copy, Send } from 'lucide-react';
import PublicShell from '@/components/PublicShell';
import { useToast } from '@/components/ToastProvider';

const SUPPORT_EMAIL = 'support@stayshield.in';

export default function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Claim & Payout Support');
  const [message, setMessage] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      toast({ type: 'success', title: 'Email copied', message: SUPPORT_EMAIL });
    } catch {
      toast({ type: 'error', title: 'Copy failed', message: SUPPORT_EMAIL });
    }
  };

  const handleOpenMailClient = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[StayShield] ${topic} - ${name || 'Host Inquiry'}`);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Support</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Contact &amp; Claims Support
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Need help connecting an `.ics` calendar, verifying a Razorpay policy payment, or checking a claim settlement? Reach our underwriting desk directly.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="surface-card p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Mail className="h-4 w-4 text-emerald-700" />
                  Support Desk
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
              <p className="mt-2 font-mono text-sm font-medium text-emerald-800">{SUPPORT_EMAIL}</p>
              <p className="mt-1 text-xs text-slate-500">Include your Policy # or Claim # for faster review.</p>
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <Clock className="h-4 w-4 text-emerald-700" />
                Response &amp; Review Windows
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li>• Claim filing window: within 72 hours of guest check-out</li>
                <li>• Adjuster review target: 24–48 business hours</li>
                <li>• Billing &amp; iCal sync support: Mon–Sat, 9:00 AM – 7:00 PM IST</li>
              </ul>
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Grievance &amp; Billing Escalation
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                For payment capture discrepancies or claim adjudication disputes, send your Razorpay Payment ID or Claim Number to our support desk.
              </p>
            </div>
          </div>

          <div className="surface-card p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-950">Draft a Support Email</h2>
            <p className="mt-1 text-xs text-slate-500">
              Opens your default email client pre-filled with your inquiry details.
            </p>

            <form onSubmit={handleOpenMailClient} className="mt-5 space-y-4">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field-control"
                  placeholder="Rohan Sharma"
                />
              </div>

              <div>
                <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="field-control"
                >
                  <option value="Claim & Payout Support">Claim &amp; Payout Support</option>
                  <option value="Calendar (.ics) Sync Help">Calendar (.ics) Sync Help</option>
                  <option value="Billing & Refund Inquiry">Billing &amp; Refund Inquiry</option>
                  <option value="General Partnership">General / Partnership</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-msg" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Message (include Policy # or Claim # if applicable)
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field-control"
                  placeholder="Describe your question..."
                />
              </div>

              <button type="submit" className="btn-primary w-full sm:w-auto">
                <Send className="h-4 w-4" />
                Open in Email App
              </button>
            </form>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
