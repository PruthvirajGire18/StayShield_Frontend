'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import api from '@/lib/api';

const buildFormFromProperty = (property) => ({
  title: property?.title || '',
  propertyType: property?.propertyType || 'Apartment',
  bedrooms: property?.bedrooms ?? 1,
  bathrooms: property?.bathrooms ?? 1,
  maxGuests: property?.maxGuests ?? 2,
  hasPoolOrJacuzzi: Boolean(property?.hasPoolOrJacuzzi),
  timezone: property?.timezone || 'Asia/Kolkata',
  estimatedContentsValue: property?.estimatedContentsValue ?? 500,
  highValueItems: Array.isArray(property?.highValueItems)
    ? property.highValueItems.map((item) => ({
        name: item.name || '',
        estimatedValue: item.estimatedValue ?? '',
      }))
    : [],
  coverageTier: property?.coverageTier || 'Standard',
  address: {
    streetAddress: property?.address?.streetAddress || '',
    city: property?.address?.city || '',
    state: property?.address?.state || '',
    postalCode: property?.address?.postalCode || '',
    country: property?.address?.country || 'IN',
  },
});

export default function EditPropertyModal({ property, hasActivePolicy = false, activePolicyTier, isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState(() => buildFormFromProperty(property));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !property) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, property, loading, onClose]);

  if (!isOpen || !property) return null;

  const canRevertTier = Boolean(
    hasActivePolicy && activePolicyTier && property.coverageTier !== activePolicyTier
  );

  const updateAddress = (field, value) => {
    setForm((current) => ({
      ...current,
      address: { ...current.address, [field]: value },
    }));
  };

  const updateHighValueItem = (index, field, value) => {
    setForm((current) => ({
      ...current,
      highValueItems: current.highValueItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        maxGuests: Number(form.maxGuests),
        timezone: form.timezone.trim() || 'Asia/Kolkata',
        highValueItems: form.highValueItems.map((item) => ({
          name: item.name.trim(),
          estimatedValue: Number(item.estimatedValue),
        })),
        address: {
          streetAddress: form.address.streetAddress.trim(),
          city: form.address.city.trim(),
          state: form.address.state.trim(),
          postalCode: form.address.postalCode.trim(),
          country: form.address.country.trim().toUpperCase(),
        },
      };

      if (!hasActivePolicy) {
        payload.propertyType = form.propertyType;
        payload.hasPoolOrJacuzzi = Boolean(form.hasPoolOrJacuzzi);
        payload.estimatedContentsValue = Number(form.estimatedContentsValue);
        payload.coverageTier = form.coverageTier;
      } else if (canRevertTier && form.coverageTier === activePolicyTier) {
        payload.coverageTier = form.coverageTier;
      }

      await api.patch(`/properties/${property._id}`, payload);
      if (onSuccess) await onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        className="surface-raised max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto sm:max-h-[calc(100dvh-2rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-xs sm:px-7">
          <div>
            <p className="section-eyebrow">Edit Listing</p>
            <h3 className="mt-0.5 text-lg font-semibold tracking-tight text-slate-950">
              {property.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close edit modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          {hasActivePolicy && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-900">
              This property has an <strong>Active paid policy</strong>. Coverage tier and pricing fields are locked until the current stay completes.
            </div>
          )}

          <div className="space-y-4">
            <p className="section-eyebrow border-b border-slate-100 pb-1.5">Property &amp; Coverage</p>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Property Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="field-control"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Property Type *</label>
                <select
                  value={form.propertyType}
                  disabled={hasActivePolicy}
                  onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                  className="field-control disabled:bg-slate-100 disabled:text-slate-500"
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
                  value={form.coverageTier}
                  disabled={hasActivePolicy && !canRevertTier}
                  onChange={(e) => setForm({ ...form, coverageTier: e.target.value })}
                  className="field-control disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="Essential" disabled={canRevertTier && activePolicyTier !== 'Essential' && property.coverageTier !== 'Essential'}>
                    Essential (₹400/night · ₹4,00,000 cap)
                  </option>
                  <option value="Standard" disabled={canRevertTier && activePolicyTier !== 'Standard' && property.coverageTier !== 'Standard'}>
                    Standard (₹750/night · ₹8,00,000 cap)
                  </option>
                  <option value="Premier" disabled={canRevertTier && activePolicyTier !== 'Premier' && property.coverageTier !== 'Premier'}>
                    Premier (₹1,150/night · ₹20,00,000 cap)
                  </option>
                </select>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              {hasActivePolicy
                ? 'Active paid policies keep their locked-in coverage tier and cap.'
                : 'Updating tier, property type, pool, or contents value automatically recalculates unbilled Scheduled policies.'}
            </p>
          </div>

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
                  value={form.bedrooms}
                  onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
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
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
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
                  value={form.maxGuests}
                  onChange={(e) => setForm({ ...form, maxGuests: e.target.value })}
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
                  disabled={hasActivePolicy}
                  value={form.estimatedContentsValue}
                  onChange={(e) => setForm({ ...form, estimatedContentsValue: e.target.value })}
                  className="field-control tabular-nums disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>
              <label className={`flex min-h-10.5 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-medium ${hasActivePolicy ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer text-slate-700'}`}>
                <input
                  type="checkbox"
                  disabled={hasActivePolicy}
                  checked={form.hasPoolOrJacuzzi}
                  onChange={(e) => setForm({ ...form, hasPoolOrJacuzzi: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                />
                Has a pool or jacuzzi
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <p className="section-eyebrow border-b border-slate-100 pb-1.5">Location &amp; Timezone</p>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Street Address *</label>
              <input
                type="text"
                required
                value={form.address.streetAddress}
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
                  value={form.address.city}
                  onChange={(e) => updateAddress('city', e.target.value)}
                  className="field-control"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">State / Province *</label>
                <input
                  type="text"
                  required
                  value={form.address.state}
                  onChange={(e) => updateAddress('state', e.target.value)}
                  className="field-control"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Postal Code *</label>
                <input
                  type="text"
                  required
                  value={form.address.postalCode}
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
                    value={form.address.country}
                    onChange={(e) => updateAddress('country', e.target.value)}
                    className="field-control uppercase"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Timezone *</label>
                  <input
                    type="text"
                    required
                    value={form.timezone}
                    onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                    className="field-control"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">High-Value Items</h4>
                <p className="mt-0.5 text-xs text-slate-500">Optional. Declare electronics, art, or appliances.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    highValueItems: [...current.highValueItems, { name: '', estimatedValue: '' }],
                  }))
                }
                className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add item
              </button>
            </div>

            {form.highValueItems.map((item, index) => (
              <div key={`edit-hv-${index}`} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Item name</label>
                  <input
                    type="text"
                    required
                    value={item.name}
                    onChange={(e) => updateHighValueItem(index, 'name', e.target.value)}
                    className="field-control"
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
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.name || 'high-value item'}`}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      highValueItems: current.highValueItems.filter((_, itemIndex) => itemIndex !== index),
                    }))
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} disabled={loading} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
