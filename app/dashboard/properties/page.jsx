'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Calendar,
  MapPin,
  Pencil,
  Pause,
  Play,
  Trash2,
  Archive,
} from 'lucide-react';
import api from '@/lib/api';
import AddPropertyModal from '@/components/AddPropertyModal';
import EditPropertyModal from '@/components/EditPropertyModal';
import AddCalendarFeedModal from '@/components/AddCalendarFeedModal';
import { CardGridSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/ToastProvider';
import { formatINR } from '@/lib/currency';

const VALID_TIERS = ['Essential', 'Standard', 'Premier'];

export default function PropertiesPage() {
  const { toast } = useToast();
  const [properties, setProperties] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [activePolicyTiers, setActivePolicyTiers] = useState({});
  const [syncingId, setSyncingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [confirmRemoveFeedId, setConfirmRemoveFeedId] = useState(null);
  const [removingFeedId, setRemovingFeedId] = useState(null);
  const [confirmArchivePropId, setConfirmArchivePropId] = useState(null);
  const [archivingPropId, setArchivingPropId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);
  const [propertyToEdit, setPropertyToEdit] = useState(null);
  const [propertyForFeed, setPropertyForFeed] = useState(null);
  const [error, setError] = useState('');

  const fetchProperties = useCallback(async (isActive = () => true) => {
    try {
      const [propRes, polRes] = await Promise.all([
        api.get('/properties'),
        api.get('/policies?status=Active'),
      ]);
      if (!isActive()) return;
      setProperties(propRes.data.data);
      const tierMap = {};
      for (const pol of polRes.data?.data?.policies || []) {
        const pid = pol.propertyId?._id || pol.propertyId;
        if (pid) tierMap[pid] = pol.coverageTier;
      }
      setActivePolicyTiers(tierMap);
      setError('');
    } catch (err) {
      if (isActive()) setError(err.response?.data?.message || 'Unable to load properties');
    } finally {
      if (isActive()) setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      fetchProperties(() => active);
      if (!active || typeof window === 'undefined') return;
      const tierParam = new URLSearchParams(window.location.search).get('tier');
      if (tierParam && VALID_TIERS.includes(tierParam)) {
        setSelectedTier(tierParam);
        setIsModalOpen(true);
        window.history.replaceState({}, '', '/dashboard/properties');
      }
    });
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
        toast({
          type: 'error',
          title: 'Calendar sync issue',
          message: failedFeed.lastErrorMessage || 'One or more calendar feeds could not be synchronized.',
        });
      } else {
        toast({
          type: 'success',
          title: 'Calendar synced',
          message: 'Reservations and owner blocks are up to date.',
        });
      }
    } catch (err) {
      toast({
        type: 'error',
        title: 'Sync failed',
        message: err.response?.data?.message || 'Unable to sync calendar feed.',
      });
    } finally {
      setSyncingId(null);
    }
  };

  const handleToggleMonitoring = async (prop) => {
    const nextStatus = prop.status === 'Active_Monitoring' ? 'Paused' : 'Active_Monitoring';
    setTogglingId(prop._id);
    try {
      await api.patch(`/properties/${prop._id}`, { status: nextStatus });
      await fetchProperties();
      toast({
        type: 'success',
        title: nextStatus === 'Active_Monitoring' ? 'Monitoring resumed' : 'Monitoring paused',
        message: `${prop.title} is now ${nextStatus.replace('_', ' ')}.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Status update failed',
        message: err.response?.data?.message || 'Unable to update property monitoring status.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleRemoveFeed = async (propertyId, feedId, platform) => {
    setRemovingFeedId(feedId);
    try {
      await api.delete(`/properties/${propertyId}/feeds/${feedId}`);
      setConfirmRemoveFeedId(null);
      await fetchProperties();
      toast({
        type: 'success',
        title: 'Calendar feed removed',
        message: `${platform} feed has been disconnected.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Failed to remove feed',
        message: err.response?.data?.message || 'Unable to disconnect calendar feed.',
      });
    } finally {
      setRemovingFeedId(null);
    }
  };

  const handleArchiveProperty = async (prop) => {
    setArchivingPropId(prop._id);
    try {
      await api.patch(`/properties/${prop._id}`, { status: 'Archived' });
      setConfirmArchivePropId(null);
      await fetchProperties();
      toast({
        type: 'success',
        title: 'Property archived',
        message: `${prop.title} has been removed from active monitoring.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Could not archive property',
        message: err.response?.data?.message || 'Unable to archive property.',
      });
    } finally {
      setArchivingPropId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="section-eyebrow">Portfolio</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Properties &amp; Calendar Feeds
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Manage connected Airbnb, Vrbo, Booking &amp; Direct .ics links and coverage tiers.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          Add Property
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loadingList ? (
        <CardGridSkeleton count={2} />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {properties.length === 0 && !error && (
            <div className="surface-card col-span-full border-dashed p-12 text-center">
              <p className="text-sm font-medium text-slate-900">No properties connected yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Add a rental property and connect its booking calendar to begin automated monitoring.
              </p>
              <button onClick={() => setIsModalOpen(true)} className="btn-primary mt-5">
                <Plus className="h-4 w-4" />
                Add your first property
              </button>
            </div>
          )}

          {properties.map((prop) => (
            <div
              key={prop._id}
              className="surface-card flex flex-col justify-between space-y-5 p-5 transition-colors hover:border-slate-300 sm:p-6"
            >
              <div className="space-y-4">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-lg font-semibold tracking-tight text-slate-950">
                        {prop.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          prop.status === 'Active_Monitoring'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : prop.status === 'Paused'
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            prop.status === 'Active_Monitoring'
                              ? 'bg-emerald-600'
                              : prop.status === 'Paused'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        {prop.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {prop.propertyType} · {prop.address?.city}, {prop.address?.country}
                      </span>
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums">
                    {prop.coverageTier} · {formatINR(prop.baseNightlyRate)}/nt
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="text-slate-500">Bedrooms</span>
                    <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">{prop.bedrooms}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Max Guests</span>
                    <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">{prop.maxGuests}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Contents Value</span>
                    <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                      {formatINR(prop.estimatedContentsValue)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPropertyToEdit(prop)}
                    className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleMonitoring(prop)}
                    disabled={togglingId === prop._id || (!prop.calendarFeeds?.length && prop.status !== 'Active_Monitoring')}
                    className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                  >
                    {prop.status === 'Active_Monitoring' ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-amber-600" />
                        {togglingId === prop._id ? 'Updating...' : 'Pause Monitoring'}
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-emerald-700" />
                        {togglingId === prop._id ? 'Updating...' : 'Resume Monitoring'}
                      </>
                    )}
                  </button>

                  {confirmArchivePropId === prop._id ? (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                      <span className="text-[11px] font-medium text-rose-800">Archive property?</span>
                      <button
                        type="button"
                        onClick={() => handleArchiveProperty(prop)}
                        disabled={archivingPropId === prop._id}
                        className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-700"
                      >
                        {archivingPropId === prop._id ? 'Archiving...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmArchivePropId(null)}
                        disabled={archivingPropId === prop._id}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmArchivePropId(prop._id)}
                      disabled={Boolean(activePolicyTiers[prop._id])}
                      title={
                        activePolicyTiers[prop._id]
                          ? 'Cannot archive while an Active paid policy is in progress'
                          : 'Archive property'
                      }
                      className="btn-secondary min-h-8 px-2.5 py-1 text-xs text-rose-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-slate-200/80 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Connected Feeds ({prop.calendarFeeds?.length || 0})
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setPropertyForFeed(prop)}
                      className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                    >
                      <Calendar className="h-3.5 w-3.5" /> Add Calendar
                    </button>
                    <button
                      onClick={() => handleSyncNow(prop._id)}
                      disabled={syncingId === prop._id || !prop.calendarFeeds?.length}
                      className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100/70 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${syncingId === prop._id ? 'animate-spin' : ''}`} />
                      {syncingId === prop._id ? 'Syncing...' : 'Sync Now'}
                    </button>
                  </div>
                </div>

                {prop.calendarFeeds?.length > 0 ? (
                  <div className="space-y-1.5">
                    {prop.calendarFeeds.map((feed) => (
                      <div
                        key={feed._id}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span className="font-medium text-slate-800">{feed.platform} Calendar</span>
                            {feed.lastSyncedAt && (
                              <span className="ml-2 text-[11px] text-slate-400 tabular-nums">
                                Synced {new Date(feed.lastSyncedAt).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                feed.syncStatus === 'Healthy' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {feed.syncStatus === 'Healthy' ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Healthy
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="h-3.5 w-3.5" /> {feed.syncStatus.replace('_', ' ')}
                                </>
                              )}
                            </span>

                            {confirmRemoveFeedId === feed._id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFeed(prop._id, feed._id, feed.platform)}
                                  disabled={removingFeedId === feed._id}
                                  className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-700"
                                >
                                  {removingFeedId === feed._id ? 'Removing...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveFeedId(null)}
                                  disabled={removingFeedId === feed._id}
                                  className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveFeedId(feed._id)}
                                aria-label={`Remove ${feed.platform} calendar feed`}
                                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {feed.syncStatus !== 'Healthy' && feed.lastErrorMessage && (
                          <p className="mt-1.5 rounded border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-[11px] text-rose-700">
                            {feed.lastErrorMessage}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-200 px-3 py-2.5 text-xs text-slate-500">
                    No calendar feed connected yet.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <AddPropertyModal
        key={selectedTier || 'default'}
        isOpen={isModalOpen}
        defaultTier={selectedTier || 'Standard'}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTier(null);
        }}
        onSuccess={fetchProperties}
      />
      <EditPropertyModal
        key={propertyToEdit?._id || 'edit-none'}
        property={propertyToEdit}
        hasActivePolicy={Boolean(propertyToEdit && activePolicyTiers[propertyToEdit._id])}
        activePolicyTier={propertyToEdit ? activePolicyTiers[propertyToEdit._id] : undefined}
        isOpen={Boolean(propertyToEdit)}
        onClose={() => setPropertyToEdit(null)}
        onSuccess={async () => {
          await fetchProperties();
          toast({
            type: 'success',
            title: 'Property updated',
            message: 'Listing details and scheduled policy pricing have been updated.',
          });
        }}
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
