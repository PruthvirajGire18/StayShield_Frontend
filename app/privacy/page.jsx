import PublicShell from '@/components/PublicShell';

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Legal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="surface-card mt-8 space-y-6 p-6 text-sm leading-7 text-slate-700 sm:p-8">
          <div>
            <h2 className="text-base font-semibold text-slate-950">1. Data We Collect</h2>
            <p className="mt-1.5 text-slate-600">
              We collect host profile information (name, email, phone number), property details, connected calendar `.ics` links, claim evidence photos/invoices, and payout destination details (UPI ID or Bank account details).
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">2. Encryption &amp; Storage</h2>
            <p className="mt-1.5 text-slate-600">
              Connected calendar `.ics` URLs and bank account numbers are encrypted at rest using AES-256-GCM. Passwords are hashed using bcrypt. Evidence media is stored securely via Cloudinary, and payment checkouts are processed directly by Razorpay without storing raw card or UPI PIN credentials on StayShield servers.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">3. Access &amp; Auditability</h2>
            <p className="mt-1.5 text-slate-600">
              Payout destination details are accessible only to you and authorized StayShield adjusters/administrators for processing approved claim settlements. Administrative actions are logged in an internal audit trail.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
