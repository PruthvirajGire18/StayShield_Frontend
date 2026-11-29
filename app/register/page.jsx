'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    countryCode: 'IN',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('stayshield_token', res.data.data.token);
      localStorage.setItem('stayshield_user', JSON.stringify(res.data.data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-8 lg:px-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white lg:min-h-[700px] lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="hidden flex-col justify-between border-r border-slate-200 bg-slate-50 p-10 text-slate-900 lg:flex xl:p-14">
          <div className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <ShieldCheck className="h-10 w-10 rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700" />
            <span>StayShield</span>
          </div>
          <div className="max-w-md pb-4">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">A simpler way to host</p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 xl:text-5xl">
              Start with confidence. Host with care.
            </h1>
          </div>
        </aside>

        <section className="flex items-center justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 text-xl font-semibold tracking-tight text-slate-900 lg:hidden">
              <ShieldCheck className="h-10 w-10 rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700" />
              <span>StayShield</span>
            </div>
            <div className="mb-7">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Host account</p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Create your account</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Start protecting your vacation rentals only on nights guests stay.
              </p>
            </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm leading-5 text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="field-control"
              placeholder="Pruthviraj Gire"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="field-control"
              placeholder="pruthviraj@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone Number</label>
            <input
              type="text"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="field-control"
              placeholder="+91 9876543210"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="field-control"
              placeholder="Min 6 characters"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-emerald-700 transition-colors hover:text-emerald-700 hover:underline">
            Sign In
          </Link>
        </p>
          </div>
        </section>
      </div>
    </main>
  );
}
