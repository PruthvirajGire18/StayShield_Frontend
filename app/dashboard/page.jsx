'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Plus, Shield, CalendarCheck, IndianRupee, Home, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import AddPropertyModal from '@/components/AddPropertyModal';
import TimelineCalendar from '@/components/TimelineCalendar';
import { KpiGridSkeleton } from '@/components/Skeletons';
import { formatINR } from '@/lib/currency';

export default function DashboardOverviewPage() {
  const [properties, setProperties] = useState([]);
  const [summary, setSummary] = useState({
    activeCount: 0,
    scheduledCount: 0,
    totalInsuredNights: 0,
    totalPremium: 0,
  });
  const [timeline, setTimeline] = useState({ policies: [], ownerBlocks: [] });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadDashboardData = useCallback(async (isActive = () => true) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('stayshield_token') : null;
    if (!token) {
      if (isActive()) setLoading(false);
      return;
    }

    try {
      const [propRes, polRes, timeRes] = await Promise.all([
        api.get('/properties'),
        api.get('/policies'),
        api.get('/policies/timeline'),
      ]);
      if (!isActive()) return;
      setProperties(propRes.data.data);
      setSummary(polRes.data.data.summary);
      setTimeline(timeRes.data.data);
      setLoadError('');
    } catch (err) {
      if (isActive() && !axios.isCancel(err) && err.response?.status !== 401) {
        setLoadError(err.response?.data?.message || 'Unable to load dashboard data');
      }
    } finally {
      if (isActive()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => loadDashboardData(() => active));
    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  const kpis = [
    {
      label: 'Monitored Properties',
      value: properties.length,
      sub: 'Active & draft listings',
      icon: Home,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Scheduled / Active Stays',
      value: summary.activeCount + summary.scheduledCount,
      sub: `${summary.activeCount} active · ${summary.scheduledCount} scheduled`,
      icon: Shield,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Total Insured Nights',
      value: summary.totalInsuredNights,
      sub: 'Excluding void & lapsed',
      icon: CalendarCheck,
      accent: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Projected / Total Spend',
      value: formatINR(summary.totalPremium),
      sub: 'Cumulative stay premiums',
      icon: IndianRupee,
      accent: 'text-slate-700 bg-slate-100',
    },
  ];

  return (
    <div className="space-y-6">
      {loadError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="section-eyebrow">Host Dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Protection Overview
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Automated per-night coverage synced directly with your booking calendars.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          Add Property
        </button>
      </div>

      {loading ? (
        <>
          <KpiGridSkeleton count={4} />
          <div className="surface-card h-64 animate-pulse bg-white" />
        </>
      ) : (
        <>
          {summary.scheduledCount > 0 && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900 sm:flex-row sm:items-center">
              <span>
                You have <strong className="tabular-nums">{summary.scheduledCount}</strong> scheduled{' '}
                {summary.scheduledCount === 1 ? 'stay' : 'stays'} awaiting payment activation.
              </span>
              <Link
                href="/dashboard/policies?status=Scheduled"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-sky-950 hover:underline"
              >
                Review &amp; Pay <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="surface-card flex flex-col justify-between p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">{item.label}</p>
                    <div className={`rounded-lg p-2 ${item.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <TimelineCalendar
            properties={properties}
            policies={timeline.policies}
            ownerBlocks={timeline.ownerBlocks}
          />
        </>
      )}

      <AddPropertyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadDashboardData}
      />
    </div>
  );
}
