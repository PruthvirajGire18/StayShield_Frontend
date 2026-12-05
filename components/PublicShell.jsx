'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, FileCheck2 } from 'lucide-react';

export default function PublicShell({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dashboardHref, setDashboardHref] = useState('/dashboard');

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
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
    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-slate-900">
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
            <Link href="/#coverage" className="hover:text-slate-900">
              Pricing
            </Link>
            <Link href="/coverage-terms" className="hover:text-slate-900">
              Coverage Terms
            </Link>
            <Link href="/contact" className="hover:text-slate-900">
              Support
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

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-emerald-700" />
            <span>© 2026 StayShield. Short-term rental property protection.</span>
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
