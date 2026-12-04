'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import api from '@/lib/api';
import AddPropertyModal from '@/components/AddPropertyModal';
import AddCalendarFeedModal from '@/components/AddCalendarFeedModal';
import { formatINR } from '@/lib/currency';

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [syncingId, setSyncingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyForFeed, setPropertyForFeed] = useState(null);
  const [error, setError] = useState('');

  const fetchProperties = useCallback(async (isActive = () => true) => {
    try {
      const res = await api.get('/properties');
      if (!isActive()) return;
      setProperties(res.data.data);
      setError('');
    } catch (err) {
      if (isActive()) setError(err.response?.data?.message || 'Unable to load properties');
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => fetchProperties(() => active));
    return () => {
      active = false;
    };
  }, [fetchProperties]);

  const handleSyncNow = async (propertyId) => {
    setSyncingId(propertyId);
    try {
      const response = await api.post(`/properties/${propertyId}/sync-now`);
      await fetchProperties();
      const failedFeed = response.data.data.calendarFeeds?.find((feed) => feed.syncStatus !== 'Healthy');
      if (failedFeed) {
        alert(failedFeed.lastErrorMessage || 'One or more calendar feeds could not be synchronized.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Sync failed');
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Properties & Calendar Feeds</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Manage connected Airbnb/Vrbo .ics links and coverage tiers.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {properties.length === 0 && !error && (
          <p className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            No properties yet. Add a property and connect its booking calendar to start monitoring stays.
          </p>
        )}
        {properties.map((prop) => (
          <div key={prop._id} className="surface-card space-y-4 p-5 transition-all duration-200 hover:border-slate-300 sm:p-6">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
              <div className="min-w-0">
                <h3 className="break-words text-lg font-semibold tracking-tight text-slate-900">{prop.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600">
                  {prop.propertyType} · {prop.address?.city}, {prop.address?.country}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums">
                {prop.coverageTier} ({formatINR(prop.baseNightlyRate)}/nt)
              </span>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-700">
                <span>Connected Feeds ({prop.calendarFeeds?.length || 0})</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setPropertyForFeed(prop)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                  >
                    <Calendar className="h-3.5 w-3.5" /> Add Calendar
                  </button>
                  <button
                    onClick={() => handleSyncNow(prop._id)}
                    disabled={syncingId === prop._id || !prop.calendarFeeds?.length}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-emerald-700 transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingId === prop._id ? 'animate-spin' : ''}`} />
                    {syncingId === prop._id ? 'Syncing...' : 'Sync Now'}
                  </button>
                </div>
              </div>

              {prop.calendarFeeds?.map((feed) => (
                <div
                  key={feed._id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-800">{feed.platform} Calendar</span>
                  <span className={`flex items-center gap-1 font-medium ${
                    feed.syncStatus === 'Healthy' ? 'text-emerald-700' : 'text-rose-700'
                  }`}>
                    {feed.syncStatus === 'Healthy' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Healthy
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" /> Failing
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <AddPropertyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchProperties}
      />
      <AddCalendarFeedModal
        property={propertyForFeed}
        isOpen={Boolean(propertyForFeed)}
        onClose={() => setPropertyForFeed(null)}
        onSuccess={fetchProperties}
      />
    </div>
  );
}
