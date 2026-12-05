import PublicShell from '@/components/PublicShell';

export default function RefundPolicyPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="section-eyebrow">Billing &amp; Cancellations</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Cancellation &amp; Refund Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

        <div className="surface-card mt-8 space-y-6 p-6 text-sm leading-7 text-slate-700 sm:p-8">
          <div>
            <h2 className="text-base font-semibold text-slate-950">1. Unpaid Scheduled Policies</h2>
            <p className="mt-1.5 text-slate-600">
              If a guest reservation is canceled on Airbnb, Vrbo, Booking.com, or Direct calendar before premium payment is made, StayShield automatically marks the corresponding `Scheduled` policy as `Void` during calendar synchronization at ₹0 charge.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">2. Paid &amp; Active Policies</h2>
            <p className="mt-1.5 text-slate-600">
              Once a policy is paid and activated for an upcoming or ongoing stay, coverage is immediately provisioned and a Certificate of Coverage is issued. If a stay is canceled prior to check-in due to verified platform cancellation, hosts may contact StayShield Support with the policy number and cancellation proof for refund review.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">3. Duplicate Charges</h2>
            <p className="mt-1.5 text-slate-600">
              StayShield prevents duplicate orders per policy and automatically deduplicates overlapping bookings across multiple calendar feeds. In the rare event of a payment gateway capture anomaly, verified duplicate charges are refunded to the original payment method within 5–7 business days.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
