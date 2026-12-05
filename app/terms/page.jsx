import PublicShell from '@/components/PublicShell';

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Legal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="surface-card mt-8 space-y-6 p-6 text-sm leading-7 text-slate-700 sm:p-8">
          <div>
            <h2 className="text-base font-semibold text-slate-950">1. Platform Eligibility &amp; Accounts</h2>
            <p className="mt-1.5 text-slate-600">
              StayShield provides short-term rental property protection management tools for verified property hosts, adjusters, and administrators. You are responsible for maintaining accurate property details, declared contents valuations, and account credentials.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">2. Calendar Sync &amp; Policy Activation</h2>
            <p className="mt-1.5 text-slate-600">
              Connecting an `.ics` calendar feed authorizes StayShield to periodically fetch stay availability and generate scheduled policies for guest reservations. Coverage becomes active only once the corresponding policy premium is paid and verified via Razorpay.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">3. Pricing &amp; Plan Locks</h2>
            <p className="mt-1.5 text-slate-600">
              Base nightly rates and risk multipliers apply at policy creation and may recalculate for unbilled scheduled stays when property attributes change. Once a policy is active and paid, its coverage tier, limit, and deductible remain locked for that stay.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">4. Claims &amp; Adjudication</h2>
            <p className="mt-1.5 text-slate-600">
              All damage claims are subject to evidence review by an authorized StayShield adjuster, including date verification within the insured stay window, itemized repair quotes, and photo documentation. Fraudulent or misrepresented claims may result in rejection and account suspension.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
