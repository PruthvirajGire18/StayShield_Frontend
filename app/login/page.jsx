'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Eye, EyeOff, Lock, CalendarSync, FileCheck2 } from 'lucide-react';
import api from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      const { token, user } = res.data.data;

      localStorage.setItem('stayshield_token', token);
      localStorage.setItem('stayshield_user', JSON.stringify(user));

      if (user.role === 'super_admin' || user.role === 'adjuster') {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-4 py-8 sm:px-6 lg:px-8">
      <div className="surface-raised grid w-full max-w-5xl overflow-hidden lg:min-h-[600px] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden flex-col justify-between bg-slate-950 p-10 text-white lg:flex">
          <Link href="/" className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <span>StayShield</span>
          </Link>

          <div className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-400">
                Host &amp; Underwriting Portal
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white">
                Protection that follows every stay.
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Monitor connected rental calendars, activate policies per booking, and manage damage claims in one place.
              </p>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-6 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <CalendarSync className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Automated Airbnb, Vrbo &amp; Booking.com iCal sync</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>AES-256-GCM encrypted calendar feeds</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Instant PDF coverage certificates</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © 2026 StayShield
          </p>
        </aside>

        <section className="flex items-center justify-center bg-white px-6 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-sm">
            <Link href="/" className="mb-8 flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-900 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <span>StayShield</span>
            </Link>

            <div className="mb-7">
              <p className="section-eyebrow">Sign in</p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-950">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-600">
                Enter your account credentials to open your dashboard.
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Work or Host Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="field-control"
                  placeholder="rohan@example.com"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="field-control pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-2 w-full py-2.5"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
              New to StayShield?{' '}
              <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                Create host account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
