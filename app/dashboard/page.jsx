'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Shield, CalendarCheck, IndianRupee, Home } from 'lucide-react';
import api from '@/lib/api';
import AddPropertyModal from '@/components/AddPropertyModal';
import TimelineCalendar from '@/components/TimelineCalendar';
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadDashboardData = useCallback(async (isActive = () => true) => {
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
      console.error('Failed to load dashboard:', err);
      if (isActive()) setLoadError(err.response?.data?.message || 'Unable to load dashboard data');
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
      icon: Home,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Scheduled / Active Stays',
      value: summary.activeCount + summary.scheduledCount,
      icon: Shield,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Total Insured Nights',
      value: summary.totalInsuredNights,
      icon: CalendarCheck,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Projected / Total Spend',
      value: formatINR(summary.totalPremium),
      icon: IndianRupee,
      color: 'text-slate-700 bg-slate-100',
    },
  ];

  return (
    <div className="space-y-7">
      {loadError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          {loadError}
        </div>
      )}
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Protection Overview</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Automated per-night coverage synced directly with your booking calendars.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Property & iCal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="surface-card flex items-center justify-between p-5 transition-all duration-200 ease-out hover:border-slate-300 hover:bg-slate-100/70"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{item.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Occupancy & Policy Timeline */}
      <TimelineCalendar
        properties={properties}
        policies={timeline.policies}
        ownerBlocks={timeline.ownerBlocks}
      />

      <AddPropertyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadDashboardData}
      />
    </div>
  );
}
