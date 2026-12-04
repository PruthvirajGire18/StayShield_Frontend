'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    const checkAuthentication = async () => {
      await Promise.resolve();
      const token = localStorage.getItem('stayshield_token');
      if (!active) return;
      if (token) router.replace('/dashboard');
      else setCheckingAuth(false);
    };
    checkAuthentication();
    return () => {
      active = false;
    };
  }, [router]);

  // Jab tak token check ho raha hai, aapka original spinner dikhega
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-24">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-10 w-40 animate-pulse rounded-lg bg-white" />
          <div className="h-16 max-w-2xl animate-pulse rounded-lg bg-white" />
          <div className="h-5 max-w-xl animate-pulse rounded-lg bg-white" />
        </div>
      </div>
    );
  }

  // Logged-out users ke liye Customer Onboarding Landing Page
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700">
              S
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              StayShield
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#onboarding" className="transition-colors hover:text-slate-900">
              Onboarding Flow
            </a>
            <a href="#features" className="transition-colors hover:text-slate-900">
              Features
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 text-left sm:px-6 lg:px-8 lg:pb-20 lg:pt-12">
          <div className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800">
            Property protection for every guest stay
          </div>

          <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Protect every stay. Make hosting simpler.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            Connect your rental calendar, keep coverage activity in view, and manage damage claims from one place.
          </p>

          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
            <Link
              href="/register"
              className="w-full rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700/30 sm:w-auto"
            >
              Start Free Onboarding →
            </Link>
            <Link
              href="/login"
              className="w-full rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
            >
              Sign in to Dashboard
            </Link>
          </div>
        </section>

        {/* 3-Step Customer Onboarding Section */}
        <section id="onboarding" className="border-y border-slate-200 bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                Onboard in 3 Simple Steps
              </h2>
              <p className="mt-3 text-slate-600">
                Go from signup to active 24/7 property monitoring in under 5 minutes.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="surface-card p-6 sm:p-7">
                <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 tabular-nums">
                  1
                </div>
                <h3 className="mb-2 text-lg font-semibold tracking-tight text-slate-900">
                  Create Host Account
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  Register your profile and add your rental properties with basic listing details in a guided setup.
                </p>
              </div>

              <div className="surface-card p-6 sm:p-7">
                <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 tabular-nums">
                  2
                </div>
                <h3 className="mb-2 text-lg font-semibold tracking-tight text-slate-900">
                  Sync Calendar & Policy
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  Connect your iCal booking feed so StayShield automatically tracks upcoming stays and activates coverage.
                </p>
              </div>

              <div className="surface-card p-6 sm:p-7">
                <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 tabular-nums">
                  3
                </div>
                <h3 className="mb-2 text-lg font-semibold tracking-tight text-slate-900">
                  Monitor & File Claims
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  View active policy windows on one timeline and file documented claims in a few clicks when needed.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features Grid */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="surface-card p-6">
              <h4 className="mb-2 text-base font-semibold tracking-tight text-slate-900">
                Automated iCal Sync
              </h4>
              <p className="text-sm leading-6 text-slate-600">
                Background synchronization keeps your property calendars and stay schedules updated automatically.
              </p>
            </div>
            <div className="surface-card p-6">
              <h4 className="mb-2 text-base font-semibold tracking-tight text-slate-900">
                Policy Timeline Tracking
              </h4>
              <p className="text-sm leading-6 text-slate-600">
                Real-time visibility into active, pending, and completed protection windows across your portfolio.
              </p>
            </div>
            <div className="surface-card p-6">
              <h4 className="mb-2 text-base font-semibold tracking-tight text-slate-900">
                Fast Claim Workflow
              </h4>
              <p className="text-sm leading-6 text-slate-600">
                Guided claim submission and transparent status tracking without scattered email threads.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center text-slate-900 md:p-12">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Ready to protect your properties?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
              Complete your onboarding in minutes and let StayShield handle the monitoring.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-flex rounded-lg bg-emerald-700 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
            >
              Create Your Account
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} StayShield. All rights reserved.
      </footer>
    </div>
  );
}