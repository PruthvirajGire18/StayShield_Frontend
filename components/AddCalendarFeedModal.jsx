'use client';
import { useEffect, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import api from '@/lib/api';
import IcalHelpAccordion from '@/components/IcalHelpAccordion';

const PLATFORMS = ['Airbnb', 'Vrbo', 'Booking', 'Direct'];

export default function AddCalendarFeedModal({ property, isOpen, onClose, onSuccess }) {
  const [platform, setPlatform] = useState('Airbnb');
  const [icalUrl, setIcalUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !property) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) {
        setPlatform('Airbnb');
        setIcalUrl('');
        setError('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, property, loading, onClose]);

  if (!isOpen || !property) return null;

  const resetAndClose = () => {
    setPlatform('Airbnb');
    setIcalUrl('');
    setError('');
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(`/properties/${property._id}/feeds`, { platform, icalUrl: icalUrl.trim() });
      if (onSuccess) await onSuccess();
      resetAndClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not connect this calendar feed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
      onClick={() => {
        if (!loading) resetAndClose();
      }}
    >
      <div
        className="surface-raised w-full max-w-lg overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <p className="section-eyebrow">iCal Integration</p>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-slate-950">Connect a Calendar</h2>
            <p className="mt-0.5 text-xs text-slate-500">{property.title}</p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={loading}
            aria-label="Close calendar form"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Booking Platform</label>
              <select
                value={platform}
                onChange={(event) => setPlatform(event.target.value)}
                className="field-control"
              >
                {PLATFORMS.map((item) => (
                  <option key={item} value={item}>
                    {item === 'Direct' ? 'Direct / Google Calendar' : item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Calendar Export URL (.ics)</label>
              <input
                type="url"
                required
                value={icalUrl}
                onChange={(event) => setIcalUrl(event.target.value)}
                placeholder="https://... .ics URL"
                className="field-control"
              />
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                The calendar URL is encrypted at rest using AES-256-GCM.
              </p>
            </div>
            <IcalHelpAccordion platform={platform} />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={resetAndClose} disabled={loading} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Connecting Calendar...' : 'Connect & Sync'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
