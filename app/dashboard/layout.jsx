'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAuthentication = async () => {
      await Promise.resolve();
      const token = localStorage.getItem('stayshield_token');
      const savedUser = localStorage.getItem('stayshield_user');

      if (!token || !savedUser) {
        localStorage.removeItem('stayshield_token');
        localStorage.removeItem('stayshield_user');
        router.replace('/login');
        return;
      }

      let parsedUser;
      try {
        parsedUser = JSON.parse(savedUser);
      } catch {
        localStorage.removeItem('stayshield_user');
        localStorage.removeItem('stayshield_token');
        router.replace('/login');
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (!active) return;
        const freshUser = res.data?.data || parsedUser;
        localStorage.setItem('stayshield_user', JSON.stringify(freshUser));
        setUser(freshUser);

        if (
          (freshUser.role === 'super_admin' || freshUser.role === 'adjuster') &&
          pathname === '/dashboard'
        ) {
          router.replace('/dashboard/admin');
          return;
        }
        setAuthReady(true);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('stayshield_token');
          localStorage.removeItem('stayshield_user');
          router.replace('/login');
          return;
        }
        setUser(parsedUser);
        if (
          (parsedUser.role === 'super_admin' || parsedUser.role === 'adjuster') &&
          pathname === '/dashboard'
        ) {
          router.replace('/dashboard/admin');
          return;
        }
        setAuthReady(true);
      }
    };
    loadAuthentication();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-slate-900">
      <Navbar user={user} />
      <div className="flex-1 lg:pl-60">
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {!authReady && (
            <div className="space-y-6">
              <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200/70" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="surface-card h-28 animate-pulse bg-white" />
                ))}
              </div>
            </div>
          )}
          <div className={authReady ? 'block' : 'hidden'}>{children}</div>
        </main>
      </div>
    </div>
  );
}
