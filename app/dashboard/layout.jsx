'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    const loadAuthentication = async () => {
      await Promise.resolve();
      const token = localStorage.getItem('stayshield_token');
      const savedUser = localStorage.getItem('stayshield_user');

      if (!token) {
        router.replace('/login');
        return;
      }

      if (!savedUser) {
        localStorage.removeItem('stayshield_token');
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
      if (!active) return;
      setUser(parsedUser);

      if (
        (parsedUser.role === 'super_admin' || parsedUser.role === 'adjuster') &&
        pathname === '/dashboard'
      ) {
        router.replace('/dashboard/admin');
      }
    };
    loadAuthentication();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}