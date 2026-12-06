'use client';
import { useState } from 'react';
import { X, Calendar, CheckCircle2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import IcalHelpAccordion from '@/components/IcalHelpAccordion';

const createEmptyPropertyForm = (defaultTier = 'Standard') => ({
  title: '',
  propertyType: 'Apartment',
  bedrooms: '',
  bathrooms: '',
  maxGuests: '',
  hasPoolOrJacuzzi: false,
  timezone: 'Asia/Kolkata',
  estimatedContentsValue: '',
  highValueItems: [],
  coverageTier: defaultTier,
  address: {
    streetAddress: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'IN',
  },
});

export default function AddPropertyModal({
  isOpen,
  onClose,
  onSuccess,
  defaultTier = 'Standard',
}) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdPropertyId, setCreatedPropertyId] = useState(null);
  const [syncResult, setSyncResult] = useState(null);

  const [propForm, setPropForm] = useState(() => createEmptyPropertyForm(defaultTier));

  const [feedForm, setFeedForm] = useState({
    platform: 'Airbnb',
    icalUrl: '',
  });

  if (!isOpen) return null;

  const handleCreateProperty = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const highValueItems = propForm.highValueItems.map((item) => ({
        name: item.name.trim(),
        estimatedValue: Number(item.estimatedValue),
      }));
      const res = await api.post('/properties', {
        ...propForm,
        title: propForm.title.trim(),
        bedrooms: Number(propForm.bedrooms),
        bathrooms: Number(propForm.bathrooms),
        maxGuests: Number(propForm.maxGuests),
        timezone: propForm.timezone.trim() || 'Asia/Kolkata',
        estimatedContentsValue: Number(propForm.estimatedContentsValue),
        highValueItems,
        address: {
          streetAddress: propForm.address.streetAddress.trim(),
          city: propForm.address.city.trim(),
          state: propForm.address.state.trim(),
          postalCode: propForm.address.postalCode.trim(),
          country: propForm.address.country.trim().toUpperCase(),
        },
      });
      setCreatedPropertyId(res.data.data._id);
      if (onSuccess) onSuccess();
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectCalendar = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post(`/properties/${createdPropertyId}/feeds`, feedForm);
      setSyncResult(res.data.data.syncSummary);
      setStep(3);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sync .ics calendar');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setSyncResult(null);
    setError('');
    setCreatedPropertyId(null);
    setPropForm(createEmptyPropertyForm(defaultTier));
    setFeedForm({ platform: 'Airbnb', icalUrl: '' });
    onClose();
  };

  const updateAddress = (field, value) => {
    setPropForm((current) => ({
      ...current,
      address: { ...current.address, [field]: value },
    }));
  };

  const updateHighValueItem = (index, field, value) => {
    setPropForm((current) => ({
      ...current,
      highValueItems: current.highValueItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
      <div className="surface-raised max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto sm:max-h-[calc(100dvh-2rem)]">
        {/* Header & Step Progress */}
        <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-xs sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="section-eyebrow">Step {step} of 3</p>
              <h3 className="mt-0.5 text-lg font-semibold tracking-tight text-slate-950">
                {step === 1 && 'Add Rental Property'}
                {step === 2 && 'Connect Booking Calendar (.ics)'}
                {step === 3 && (syncResult?.syncStatus === 'Healthy' ? 'Calendar Synced' : 'Calendar Sync Issue')}
              </h3>
            </div>
            <button
              onClick={resetAndClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1 rounded-full transition-colors ${
                  step >= s ? 'bg-emerald-700' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {error && (
            <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleCreateProperty} className="space-y-6">
              {/* Section 1: Listing & Coverage */}
              <div className="space-y-4">
                <p className="section-eyebrow border-b border-slate-100 pb-1.5">Property &amp; Coverage</p>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Property Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="Sunset Cliff Villa - Lonavala"
                    value={propForm.title}
                    onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                    className="field-control"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Property Type *</label>
                    <select
                      value={propForm.propertyType}
                      onChange={(e) => setPropForm({ ...propForm, propertyType: e.target.value })}
                      className="field-control"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="House">House</option>
                      <option value="Cabin">Cabin</option>
                      <option value="Studio">Studio</option>
                      <option value="Townhouse">Townhouse</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Coverage Tier *</label>
                    <select
                      value={propForm.coverageTier}
                      onChange={(e) => setPropForm({ ...propForm, coverageTier: e.target.value })}
                      className="field-control"
                    >
                      <option value="Essential">Essential (₹400/night · ₹4,00,000 cap)</option>
                      <option value="Standard">Standard (₹750/night · ₹8,00,000 cap)</option>
                      <option value="Premier">Premier (₹1,150/night · ₹20,00,000 cap)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Capacity & Valuation */}
              <div className="space-y-4">
                <p className="section-eyebrow border-b border-slate-100 pb-1.5">Capacity &amp; Valuation</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Bedrooms *</label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="1"
                      required
                      value={propForm.bedrooms}
                      onChange={(e) => setPropForm({ ...propForm, bedrooms: e.target.value })}
                      className="field-control tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Bathrooms *</label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      required
                      value={propForm.bathrooms}
                      onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })}
                      className="field-control tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Maximum Guests *</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={propForm.maxGuests}
                      onChange={(e) => setPropForm({ ...propForm, maxGuests: e.target.value })}
                      className="field-control tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Contents Value (₹) *</label>
                    <input
                      type="number"
                      min={500}
                      step="1"
                      required
                      value={propForm.estimatedContentsValue}
                      onChange={(e) => setPropForm({ ...propForm, estimatedContentsValue: e.target.value })}
                      className="field-control tabular-nums"
                    />
                  </div>
                  <label className="flex min-h-10.5 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={propForm.hasPoolOrJacuzzi}
                      onChange={(e) => setPropForm({ ...propForm, hasPoolOrJacuzzi: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                    />
                    Has a pool or jacuzzi
                  </label>
                </div>
              </div>

              {/* Section 3: Address */}
              <div className="space-y-4">
                <p className="section-eyebrow border-b border-slate-100 pb-1.5">Location &amp; Timezone</p>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Street Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="Plot 42, Tungarli Hills"
                    value={propForm.address.streetAddress}
                    onChange={(e) => updateAddress('streetAddress', e.target.value)}
                    className="field-control"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">City *</label>
                    <input
                      type="text"
                      required
                      value={propForm.address.city}
                      onChange={(e) => updateAddress('city', e.target.value)}
                      className="field-control"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">State / Province *</label>
                    <input
                      type="text"
                      required
                      value={propForm.address.state}
                      onChange={(e) => updateAddress('state', e.target.value)}
                      className="field-control"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Postal Code *</label>
                    <input
                      type="text"
                      required
                      value={propForm.address.postalCode}
                      onChange={(e) => updateAddress('postalCode', e.target.value)}
                      className="field-control"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700">Country *</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        placeholder="IN"
                        value={propForm.address.country}
                        onChange={(e) => updateAddress('country', e.target.value)}
                        className="field-control uppercase"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700">Timezone *</label>
                      <input
                        type="text"
                        required
                        placeholder="Asia/Kolkata"
                        value={propForm.timezone}
                        onChange={(e) => setPropForm({ ...propForm, timezone: e.target.value })}
                        className="field-control"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 4: High Value Items */}
              <div className="space-y-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">High-Value Items</h4>
                    <p className="mt-0.5 text-xs text-slate-500">Optional. Declare electronics, art, or appliances.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPropForm((current) => ({
                      ...current,
                      highValueItems: [...current.highValueItems, { name: '', estimatedValue: '' }],
                    }))}
                    className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add item
                  </button>
                </div>

                {propForm.highValueItems.map((item, index) => (
                  <div key={`high-value-${index}`} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Item name</label>
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => updateHighValueItem(index, 'name', e.target.value)}
                        className="field-control"
                        placeholder="Television"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Estimated value (₹)</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={item.estimatedValue}
                        onChange={(e) => updateHighValueItem(index, 'estimatedValue', e.target.value)}
                        className="field-control tabular-nums"
                        placeholder="50000"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name || 'high-value item'}`}
                      onClick={() => setPropForm((current) => ({
                        ...current,
                        highValueItems: current.highValueItems.filter((_, itemIndex) => itemIndex !== index),
                      }))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Saving Property...' : 'Continue to Calendar Sync'}
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-slate-600">
                Calendar connection is optional. You can attach an export link now or later from Properties &amp; iCal.
              </p>
              <form onSubmit={handleConnectCalendar} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Booking Platform</label>
                  <select
                    value={feedForm.platform}
                    onChange={(e) => setFeedForm({ ...feedForm, platform: e.target.value })}
                    className="field-control"
                  >
                    <option value="Airbnb">Airbnb</option>
                    <option value="Vrbo">Vrbo</option>
                    <option value="Booking">Booking.com</option>
                    <option value="Direct">Direct / Google Calendar</option>
                  </select>
                </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Export Calendar (.ics) URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://www.airbnb.com/calendar/ical/123456.ics?s=..."
                  value={feedForm.icalUrl}
                  onChange={(e) => setFeedForm({ ...feedForm, icalUrl: e.target.value })}
                  className="field-control"
                />
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  Owner-blocked dates (&quot;Not available&quot;) are automatically ignored at ₹0 cost.
                </p>
              </div>

              <IcalHelpAccordion platform={feedForm.platform} />

                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                  {loading ? 'Fetching & Parsing Calendar...' : 'Connect & Sync Bookings'}
                </button>
              </form>
              <button
                type="button"
                onClick={resetAndClose}
                disabled={loading}
                className="btn-secondary w-full"
              >
                Skip for now
              </button>
            </div>
          )}

          {step === 3 && syncResult && (
            <div className="space-y-5 py-2 text-center">
              {syncResult.syncStatus === 'Healthy' ? (
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
              ) : (
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <AlertCircle className="h-7 w-7" />
                </div>
              )}

              <div>
                <h4 className="text-lg font-semibold tracking-tight text-slate-900">
                  {syncResult.syncStatus === 'Healthy' ? 'Sync Complete' : 'Feed Connected, Sync Failed'}
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Your calendar feed has been encrypted and linked to this property.
                </p>
              </div>

              {syncResult.syncError && (
                <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-left text-sm text-amber-800">
                  {syncResult.syncError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left text-sm">
                <div>
                  <p className="text-xs text-slate-500">Bookings Scheduled</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-700 tabular-nums">
                    {syncResult.policiesScheduled}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Owner Blocks Ignored</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800 tabular-nums">
                    {syncResult.ownerBlocksIgnored}
                  </p>
                </div>
              </div>

              <button onClick={resetAndClose} className="btn-primary w-full">
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
