'use client';
import { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import api from '@/lib/api';

const PLATFORMS = ['Airbnb', 'Vrbo', 'Booking', 'Direct'];

export default function AddCalendarFeedModal({ property, isOpen, onClose, onSuccess }) {
  const [platform, setPlatform] = useState('Airbnb');
  const [icalUrl, setIcalUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Connect a Calendar</h2>
            <p className="mt-1 text-sm text-slate-600">{property.title}</p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={loading}
            aria-label="Close calendar form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Booking Platform</label>
            <select
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
              className="field-control"
            >
              {PLATFORMS.map((item) => (
                <option key={item} value={item}>{item === 'Direct' ? 'Direct / Google Calendar' : item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Calendar Export URL (.ics)</label>
            <input
              type="url"
              required
              value={icalUrl}
              onChange={(event) => setIcalUrl(event.target.value)}
              placeholder="https://... .ics URL"
              className="field-control"
            />
            <p className="mt-2 flex items-center gap-1.5 text-xs leading-5 text-slate-600">
              <Calendar className="h-3.5 w-3.5" />
              The calendar URL is stored encrypted.
            </p>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Connecting Calendar...' : 'Connect & Sync'}
          </button>
        </form>
      </div>
    </div>
  );
}
