'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  Home,
  Building2,
  FileCheck2,
  AlertTriangle,
  LogOut,
  ReceiptText,
  Menu,
  X,
  Settings,
} from 'lucide-react';

export default function Navbar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminOrAdjuster = user?.role === 'super_admin' || user?.role === 'adjuster';

  const navLinks = isAdminOrAdjuster
    ? [
        { name: 'Home', href: '/', icon: Home },
        {
          name: user?.role === 'adjuster' ? 'Claims Workbench' : 'Admin Command Center',
          href: '/dashboard/admin',
          icon: ShieldCheck,
        },
        { name: 'Account Settings', href: '/dashboard/settings', icon: Settings },
      ]
    : [
        { name: 'Home', href: '/', icon: Home },
        { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Properties & iCal', href: '/dashboard/properties', icon: Building2 },
        { name: 'Policy Ledger', href: '/dashboard/policies', icon: FileCheck2 },
        { name: 'Claims', href: '/dashboard/claims', icon: AlertTriangle },
        { name: 'Billing & Ledger', href: '/dashboard/billing', icon: ReceiptText },
        { name: 'Account Settings', href: '/dashboard/settings', icon: Settings },
      ];

  const currentSection = navLinks.find((item) => item.href === pathname)?.name || 'Workspace';

  const handleLogout = () => {
    localStorage.removeItem('stayshield_token');
    localStorage.removeItem('stayshield_user');
    router.push('/login');
  };

  const renderNavItems = (onNavigate) => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
        {isAdminOrAdjuster ? 'Operations' : 'Workspace'}
      </p>
      {navLinks.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200/80'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive ? 'text-emerald-700' : 'text-slate-400 group-hover:text-slate-700'
              }`}
            />
            <span className="truncate">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  const userFooter = (
    <div className="border-t border-slate-200/80 p-3">
      <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-slate-50/90 px-2.5 py-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {user?.fullName?.charAt(0).toUpperCase() || 'S'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-900">{user?.fullName || 'Account'}</p>
          <p className="truncate text-[11px] text-slate-500">
            {isAdminOrAdjuster ? user?.role?.replace('_', ' ') : user?.email || 'Host account'}
          </p>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      >
        <LogOut className="h-3.5 w-3.5 text-slate-400" />
        <span>Sign out</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-slate-200/90 lg:bg-white">
        <div className="flex h-14 items-center justify-between border-b border-slate-200/80 px-4">
          <Link
            href={isAdminOrAdjuster ? '/dashboard/admin' : '/dashboard'}
            className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-[15px]">StayShield</span>
          </Link>
          {isAdminOrAdjuster && (
            <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
              {user.role === 'super_admin' ? 'Admin' : 'Adjuster'}
            </span>
          )}
        </div>

        {renderNavItems()}
        {userFooter}
      </aside>

      {/* Top Bar (Mobile menu trigger + Desktop context bar) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md lg:pl-60">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              href={isAdminOrAdjuster ? '/dashboard/admin' : '/dashboard'}
              className="flex items-center gap-2 font-semibold tracking-tight text-slate-900 lg:hidden"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-sm">StayShield</span>
            </Link>

            <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
              <span>StayShield</span>
              <span>/</span>
              <span className="font-medium text-slate-900">{currentSection}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdminOrAdjuster && (
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium capitalize text-emerald-800 sm:inline-flex">
                {user.role.replace('_', ' ')}
              </span>
            )}
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                {user?.fullName?.charAt(0).toUpperCase() || 'S'}
              </div>
              <button
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
            <div className="hidden items-center gap-2 text-xs text-slate-600 lg:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>API Connected</span>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <div className="flex items-center gap-2.5 font-semibold text-slate-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="text-[15px]">StayShield</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavItems(() => setMobileOpen(false))}
            {userFooter}
          </div>
        </div>
      )}
    </>
  );
}
