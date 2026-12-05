'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Home, FileCheck2, LogOut, ShieldCheck } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Properties & iCal', href: '/dashboard/properties', icon: Home },
    { name: 'Policy Ledger', href: '/dashboard/policies', icon: FileCheck2 },
  ];

  const handleLogout = () => {
    localStorage.removeItem('stayshield_token');
    localStorage.removeItem('stayshield_user');
    router.push('/login');
  };

  return (
    <aside className="flex min-h-screen w-60 flex-col border-r border-slate-200/90 bg-white text-slate-700">
      <div className="flex h-14 items-center gap-2.5 border-b border-slate-200/80 px-4 text-base font-semibold tracking-tight text-slate-900">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <span>StayShield</span>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200/80'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 p-3">
        <button
          onClick={handleLogout}
          className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
