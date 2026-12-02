'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldCheck, LayoutDashboard, Home, FileCheck2, AlertTriangle, LogOut, ReceiptText } from 'lucide-react';

export default function Navbar({ user }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAdminOrAdjuster = user?.role === 'super_admin' || user?.role === 'adjuster';

  const navLinks = isAdminOrAdjuster
    ? [
        {
          name: user?.role === 'adjuster' ? 'Claims Workbench' : 'Admin Command Center',
          href: '/dashboard/admin',
          icon: ShieldCheck,
        },
      ]
    : [
        { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Properties & iCal', href: '/dashboard/properties', icon: Home },
        { name: 'Policy Ledger', href: '/dashboard/policies', icon: FileCheck2 },
        { name: 'Claims', href: '/dashboard/claims', icon: AlertTriangle },
        { name: 'Billing & Ledger', href: '/dashboard/billing', icon: ReceiptText },
      ];

  const handleLogout = () => {
    localStorage.removeItem('stayshield_token');
    localStorage.removeItem('stayshield_user');
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={isAdminOrAdjuster ? '/dashboard/admin' : '/dashboard'}
          className="flex shrink-0 items-center gap-2.5 rounded-md font-semibold tracking-tight text-slate-900 focus-visible:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
          </span>
          <span className="text-lg">StayShield</span>
          {isAdminOrAdjuster && (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-emerald-700">
              {user.role.replace('_', ' ')}
            </span>
          )}
        </Link>

        <nav className="flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-1 sm:gap-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-out focus-visible:ring-2 focus-visible:ring-emerald-700/30 sm:px-3.5 sm:text-sm ${
                  isActive
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 md:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-800">
              {user?.fullName?.charAt(0).toUpperCase() || 'A'}
            </div>
            <span className="max-w-36 truncate text-sm font-medium text-slate-700">{user?.fullName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700/30 sm:px-3"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}