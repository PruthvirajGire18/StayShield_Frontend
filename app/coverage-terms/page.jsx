import Link from 'next/link';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import PublicShell from '@/components/PublicShell';

export default function CoverageTermsPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Underwriting Terms</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Coverage Terms &amp; Exclusions
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          StayShield provides per-night accidental guest damage protection for short-term rental properties synced via connected booking calendars.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="surface-card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-700" />
              What Is Covered
            </div>
            <ul className="mt-4 space-y-2.5 text-xs leading-5 text-slate-600">
              <li>• Accidental damage by verified guests to Furniture, Electronics, Appliances, Glass &amp; Fixtures, Linens/Decor, and Structural interiors.</li>
              <li>• Coverage window from guest check-in (15:00 local) through check-out (11:00 local) on paid Active policies.</li>
              <li>• Guest bodily injury liability up to ₹5,00,000 exclusively under the Premier tier.</li>
              <li>• Repair or replacement quotes supported by photo evidence and vendor invoices.</li>
            </ul>
          </div>

          <div className="surface-card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
              <XCircle className="h-4.5 w-4.5 text-rose-600" />
              What Is Excluded
            </div>
            <ul className="mt-4 space-y-2.5 text-xs leading-5 text-slate-600">
              <li>• Normal wear and tear, gradual deterioration, or pre-existing property damage.</li>
              <li>• Owner-blocked stays (`OWNER_BLOCK`) and unpaid (`Scheduled` / `Lapsed_Unpaid` / `Void`) stays.</li>
              <li>• Cash, jewelry, bearer securities, or undeclared high-value items beyond policy limits.</li>
              <li>• Intentional acts by the host or incidents occurring outside the insured stay window.</li>
            </ul>
          </div>
        </div>

        <div className="surface-card mt-6 space-y-4 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Clock className="h-4.5 w-4.5 text-emerald-700" />
            Claim Filing &amp; Settlement Rules
          </div>
          <div className="grid gap-4 text-xs leading-6 text-slate-600 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="font-semibold text-slate-900">72-Hour Deadline</p>
              <p className="mt-1">Claims must be submitted digitally within 72 hours of guest check-out.</p>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="font-semibold text-slate-900">Deductible &amp; Cap</p>
              <p className="mt-1">Essential carries an ₹8,000 deductible; Standard &amp; Premier carry ₹0 deductible. Policy cap is cumulative per stay.</p>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="font-semibold text-slate-900">Direct Payouts</p>
              <p className="mt-1">Approved payouts are transferred to the host&apos;s saved UPI ID or Bank account with a recorded UTR reference.</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/register" className="btn-primary">Create Host Account</Link>
          <Link href="/contact" className="btn-secondary">Ask Underwriting Support</Link>
        </div>
      </section>
    </PublicShell>
  );
}
