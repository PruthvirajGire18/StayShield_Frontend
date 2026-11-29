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
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-slate-50 text-slate-700">
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-6 text-lg font-semibold tracking-tight text-slate-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
        </span>
        <span>StayShield</span>
      </div>

      <nav className="flex-1 space-y-1.5 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ease-out focus-visible:ring-2 focus-visible:ring-emerald-700/30 ${
                isActive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          onClick={handleLogout}
          className="flex min-h-10 w-full items-center gap-3 rounded-lg border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 ease-out hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
