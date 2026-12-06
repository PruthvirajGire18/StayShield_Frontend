'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import QuoteCalculator from '@/components/QuoteCalculator';
import {
  ShieldCheck,
  ArrowRight,
  CalendarSync,
  FileCheck2,
  CreditCard,
  Check,
  Lock,
  Clock,
} from 'lucide-react';

const COVERAGE_TIERS = [
  {
    name: 'Essential',
    rate: '₹400',
    cap: '₹4,00,000',
    liability: '—',
    deductible: '₹8,000',
    summary: 'Core accidental damage coverage for studios and city apartments.',
    features: [
      'Up to ₹4,00,000 property damage limit',
      'Automated iCal stay detection',
      'Digital PDF coverage certificate',
    ],
  },
  {
    name: 'Standard',
    rate: '₹750',
    cap: '₹8,00,000',
    liability: '—',
    deductible: '₹0',
    recommended: true,
    summary: 'Zero-deductible protection built for active Airbnb & Vrbo hosts.',
    features: [
      'Up to ₹8,00,000 property damage limit',
      '₹0 per-claim host deductible',
      '72-hour post-checkout claim window',
    ],
  },
  {
    name: 'Premier',
    rate: '₹1,150',
    cap: '₹20,00,000',
    liability: '₹5,00,000',
    deductible: '₹0',
    summary: 'High-limit protection with guest bodily injury liability for villas.',
    features: [
      'Up to ₹20,00,000 property damage limit',
      '₹5,00,000 guest bodily injury liability',
      '₹0 deductible & priority adjudication',
    ],
  },
];

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dashboardHref, setDashboardHref] = useState('/dashboard');

  useEffect(() => {
    let active = true;
    const checkAuthentication = async () => {
      await Promise.resolve();
      const token = localStorage.getItem('stayshield_token');
      const savedUser = localStorage.getItem('stayshield_user');
      if (!active || !token) return;

      let target = '/dashboard';
      try {
        const parsed = savedUser ? JSON.parse(savedUser) : null;
        if (parsed?.role === 'super_admin' || parsed?.role === 'adjuster') {
          target = '/dashboard/admin';
        }
      } catch {
        target = '/dashboard';
      }

      setDashboardHref(target);
      setIsLoggedIn(true);
    };
    checkAuthentication();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              StayShield
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#workflow" className="hover:text-slate-900">
              How it works
            </a>
            <a href="#coverage" className="hover:text-slate-900">
              Coverage tiers
            </a>
            <a href="#calculator" className="hover:text-slate-900">
              Quote Calculator
            </a>
            <Link href="/coverage-terms" className="hover:text-slate-900">
              Coverage Terms
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <Link href={dashboardHref} className="btn-primary px-4 py-2 text-sm">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary px-4 py-2 text-sm">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Per-night protection for short-term rentals
              </div>

              <h1 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-slate-950 sm:text-5xl">
                Insure occupied nights, not vacant calendars.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                Connect your Airbnb, Vrbo, or Booking.com iCal feed. StayShield detects verified guest reservations, prices coverage per stay, and gives you a single ledger for policies, certificates, and damage claims.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                {isLoggedIn ? (
                  <>
                    <Link href={dashboardHref} className="btn-primary px-5 py-2.5">
                      Open Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a href="#coverage" className="btn-secondary px-5 py-2.5">
                      View coverage tiers
                    </a>
                  </>
                ) : (
                  <>
                    <Link href="/register" className="btn-primary px-5 py-2.5">
                      Create host account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href="/login" className="btn-secondary px-5 py-2.5">
                      Sign in to console
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200/80 pt-6">
                <div>
                  <p className="text-xs font-medium text-slate-500">Owner blocks</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">₹0 charged</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Claim window</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">72 hrs post-checkout</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Coverage up to</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">₹20,00,000</p>
                </div>
              </div>
            </div>

            {/* Product Preview Card */}
            <div className="lg:col-span-6">
              <div className="surface-raised overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="ml-2 font-mono text-xs text-slate-500">Protection Console</span>
                  </div>
                  <span className="status-positive">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    iCal Synced
                  </span>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <p className="section-eyebrow">Active Policy</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-slate-900">POL-2026-48192</p>
                      <p className="mt-0.5 text-xs text-slate-500">Sunset Cliff Villa · Standard Tier</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">3-night stay</p>
                      <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">₹2,700</p>
                    </div>
                  </div>

                  {/* Mini timeline strip */}
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                      <span>14-day stay coverage</span>
                      <span>Occupied nights only</span>
                    </div>
                    <div className="grid grid-cols-10 gap-1.5">
                      <div className="h-7 rounded border border-slate-200 bg-slate-100" title="Vacant" />
                      <div className="h-7 rounded border border-emerald-700 bg-emerald-700" title="Active" />
                      <div className="h-7 rounded border border-emerald-700 bg-emerald-700" title="Active" />
                      <div className="h-7 rounded border border-emerald-700 bg-emerald-700" title="Active" />
                      <div className="h-7 rounded border border-slate-300 bg-slate-200" title="Owner Block" />
                      <div className="h-7 rounded border border-slate-300 bg-slate-200" title="Owner Block" />
                      <div className="h-7 rounded border border-sky-300 bg-sky-100" title="Scheduled" />
                      <div className="h-7 rounded border border-sky-300 bg-sky-100" title="Scheduled" />
                      <div className="h-7 rounded border border-sky-300 bg-sky-100" title="Scheduled" />
                      <div className="h-7 rounded border border-slate-200 bg-slate-100" title="Vacant" />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-emerald-700" /> Active
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-sky-200" /> Scheduled
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-slate-300" /> Owner Block (₹0)
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs">
                    <div>
                      <span className="text-slate-500">Property damage cap</span>
                      <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">₹8,00,000</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Per-claim deductible</span>
                      <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">₹0</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="workflow" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Workflow</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              From calendar sync to active coverage in minutes
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Built around your existing booking channels so you never enter guest dates manually.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="surface-card p-6">
              <span className="font-mono text-xs font-semibold text-emerald-700">01</span>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Register & add properties</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Add property details, contents valuation, high-value items, and select your preferred protection tier.
              </p>
            </div>
            <div className="surface-card p-6">
              <span className="font-mono text-xs font-semibold text-emerald-700">02</span>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Connect your .ics feed</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                StayShield encrypts your calendar URL with AES-256-GCM, filters out owner blocks, and schedules policies per stay.
              </p>
            </div>
            <div className="surface-card p-6">
              <span className="font-mono text-xs font-semibold text-emerald-700">03</span>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Activate, download & claim</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pay per stay via Razorpay, download official PDF certificates, and file photo-backed claims within 72 hours of checkout.
              </p>
            </div>
          </div>
        </section>

        {/* Coverage Tiers */}
        <section id="coverage" className="border-y border-slate-200/80 bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="section-eyebrow">Coverage tiers</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                Transparent base rates per occupied night
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Final nightly rates adjust automatically based on property type, stay duration, and declared contents value.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {COVERAGE_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-xl border p-6 ${
                    tier.recommended
                      ? 'border-emerald-700/60 bg-emerald-50/25 shadow-[0_1px_3px_rgba(4,120,87,0.08)]'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-900">{tier.name}</h3>
                      {tier.recommended && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          Most popular
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
                        {tier.rate}
                      </span>
                      <span className="text-xs text-slate-500">/ base night</span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{tier.summary}</p>

                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-200/80 py-3.5 text-xs">
                      <div>
                        <span className="text-slate-500">Damage cap</span>
                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">{tier.cap}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Deductible</span>
                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">{tier.deductible}</p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={
                      isLoggedIn
                        ? dashboardHref === '/dashboard'
                          ? `/dashboard/properties?tier=${encodeURIComponent(tier.name)}`
                          : dashboardHref
                        : '/register'
                    }
                    className={`mt-7 w-full ${tier.recommended ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {isLoggedIn && dashboardHref !== '/dashboard'
                      ? 'Go to Dashboard'
                      : `Select ${tier.name}`}
                  </Link>
                </div>
              ))}
            </div>

            <div id="calculator" className="mt-14 scroll-mt-24">
              <QuoteCalculator isLoggedIn={isLoggedIn} dashboardHref={dashboardHref} />
            </div>
          </div>
        </section>

        {/* Platform capabilities */}
        <section id="capabilities" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card p-5">
              <CalendarSync className="h-5 w-5 text-emerald-700" />
              <h4 className="mt-3 text-sm font-semibold text-slate-900">Hourly iCal reconciliation</h4>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Canceled bookings are automatically voided and multi-channel overlaps deduplicated.
              </p>
            </div>
            <div className="surface-card p-5">
              <Lock className="h-5 w-5 text-emerald-700" />
              <h4 className="mt-3 text-sm font-semibold text-slate-900">Encrypted feed storage</h4>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Private calendar export links are encrypted at rest with AES-256-GCM.
              </p>
            </div>
            <div className="surface-card p-5">
              <CreditCard className="h-5 w-5 text-emerald-700" />
              <h4 className="mt-3 text-sm font-semibold text-slate-900">Verified INR ledger</h4>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Razorpay signature verification and append-only transaction tracking for premiums and payouts.
              </p>
            </div>
            <div className="surface-card p-5">
              <Clock className="h-5 w-5 text-emerald-700" />
              <h4 className="mt-3 text-sm font-semibold text-slate-900">Streamlined claims</h4>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                Upload itemized repair quotes and evidence photos directly to your adjuster workbench.
              </p>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200 bg-slate-950 p-8 text-white sm:flex-row sm:items-center md:p-10">
            <div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Ready to protect your next guest booking?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                Connect your first property calendar in minutes and keep every stay covered.
              </p>
            </div>
            <Link
              href={isLoggedIn ? dashboardHref : '/register'}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
            >
              {isLoggedIn ? 'Go to Dashboard' : 'Get started free'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-emerald-700" />
            <span>© 2026 StayShield. Short-term rental protection.</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/coverage-terms" className="hover:text-slate-900">Coverage Terms</Link>
            <Link href="/terms" className="hover:text-slate-900">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-slate-900">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-slate-900">Refund Policy</Link>
            <Link href="/contact" className="hover:text-slate-900">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
