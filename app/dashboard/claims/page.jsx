'use client';
import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Upload, FileText, X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import api from '@/lib/api';
import { formatINR } from '@/lib/currency';

export default function ClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [eligiblePolicies, setEligiblePolicies] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingInvoice, setUploadingInvoice] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    policyId: '',
    incidentDate: '',
    guestReservationCode: '',
    description: '',
    repairInvoiceUrl: '',
    repairInvoiceName: '',
    evidencePhotos: [],
    damagedItems: [{ itemName: '', category: 'Furniture', estimatedCost: '' }],
  });

  const loadData = useCallback(async (isActive = () => true) => {
    try {
      const [claimsRes, polRes] = await Promise.all([api.get('/claims'), api.get('/policies')]);
      if (!isActive()) return;
      setClaims(claimsRes.data.data);
      const now = Date.now();
      const valid = polRes.data.data.policies.filter(
        (policy) =>
          ['Active', 'Completed'].includes(policy.status) &&
          now <= new Date(policy.coverageEndsAt || policy.checkOutDate).getTime() + 72 * 60 * 60 * 1000
      );
      setEligiblePolicies(valid);
      setForm((prev) =>
        valid.some((policy) => policy._id === prev.policyId)
          ? prev
          : { ...prev, policyId: valid[0]?._id || '' }
      );
      setLoadError('');
    } catch (err) {
      if (isActive()) setLoadError(err.response?.data?.message || 'Unable to load claims');
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => loadData(() => active));
    return () => {
      active = false;
    };
  }, [loadData]);

  const addItemRow = () => {
    setForm({
      ...form,
      damagedItems: [...form.damagedItems, { itemName: '', category: 'Furniture', estimatedCost: '' }],
    });
  };

  const removeItemRow = (idx) => {
    if (form.damagedItems.length === 1) return;
    setForm({
      ...form,
      damagedItems: form.damagedItems.filter((_, i) => i !== idx),
    });
  };

  const updateItem = (idx, field, value) => {
    const updated = [...form.damagedItems];
    updated[idx][field] = value;
    setForm({ ...form, damagedItems: updated });
  };

  // Upload multiple damage photos to Cloudinary
  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError('');
    setUploadingPhotos(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const uploadedUrls = (res.data.data || []).map((item) => item.url);
      setForm((prev) => ({
        ...prev,
        evidencePhotos: [...prev.evidencePhotos, ...uploadedUrls],
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload damage photos');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const removePhoto = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      evidencePhotos: prev.evidencePhotos.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  // Upload repair invoice PDF/image to Cloudinary
  const handleInvoiceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingInvoice(true);
    try {
      const formData = new FormData();
      formData.append('files', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const uploaded = res.data.data?.[0];
      if (uploaded) {
        setForm((prev) => ({
          ...prev,
          repairInvoiceUrl: uploaded.url,
          repairInvoiceName: uploaded.originalName || file.name,
        }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload repair invoice');
    } finally {
      setUploadingInvoice(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        policyId: form.policyId,
        incidentDate: form.incidentDate,
        guestReservationCode: form.guestReservationCode,
        description: form.description,
        repairInvoiceUrl: form.repairInvoiceUrl,
        evidencePhotos: form.evidencePhotos,
        damagedItems: form.damagedItems.map((i) => ({
          ...i,
          estimatedCost: Number(i.estimatedCost),
        })),
      };

      await api.post('/claims', payload);
      setShowForm(false);
      setForm({
        policyId: eligiblePolicies[0]?._id || '',
        incidentDate: '',
        guestReservationCode: '',
        description: '',
        repairInvoiceUrl: '',
        repairInvoiceName: '',
        evidencePhotos: [],
        damagedItems: [{ itemName: '', category: 'Furniture', estimatedCost: '' }],
      });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    if (status === 'Approved' || status === 'Paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Rejected') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-amber-50 text-amber-800 border-amber-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Damage Claims Center</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Submit accidental guest damage reports within 72 hours of check-out.
          </p>
        </div>

        {loadError && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {loadError}
          </div>
        )}

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Close Form' : 'File New Claim'}
        </button>
      </div>

      {/* Claim Submission Wizard */}
      {showForm && (
        <div className="surface-card p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold tracking-tight text-slate-900">New Damage Claim Report</h2>

          {eligiblePolicies.length === 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              You need an active or recently completed policy within its 72-hour claim window. Go to{' '}
              <strong>Policy Ledger</strong> and use &quot;Pay &amp; Activate&quot; on a scheduled stay first.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Select Active Policy</label>
                  <select
                    required
                    value={form.policyId}
                    onChange={(e) => setForm({ ...form, policyId: e.target.value })}
                    className="field-control"
                  >
                    {eligiblePolicies.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.policyNumber} · {p.propertyId?.title} ({formatINR(p.coverageLimit)} cap)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Incident Date</label>
                  <input
                    type="date"
                    required
                    value={form.incidentDate}
                    onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
                    className="field-control"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Booking Confirmation Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HM9X4K2P"
                    value={form.guestReservationCode}
                    onChange={(e) => setForm({ ...form, guestReservationCode: e.target.value })}
                    className="field-control"
                  />
                </div>
              </div>

              {/* Itemized Damaged Assets */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-800">Damaged Items & Repair Estimates</label>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-700 transition-all duration-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                  >
                    + Add Another Item
                  </button>
                </div>

                {form.damagedItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <input
                      type="text"
                      required
                      placeholder="Item name (e.g. 55-inch Smart TV)"
                      value={item.itemName}
                      onChange={(e) => updateItem(idx, 'itemName', e.target.value)}
                      className="field-control sm:col-span-6"
                    />
                    <select
                      value={item.category}
                      onChange={(e) => updateItem(idx, 'category', e.target.value)}
                      className="field-control sm:col-span-3"
                    >
                      <option value="Furniture">Furniture</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Appliances">Appliances</option>
                      <option value="Glass_Fixtures">Glass / Fixtures</option>
                      <option value="Linens_Decor">Linens / Decor</option>
                      <option value="Structural">Structural</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Cost (₹)"
                      value={item.estimatedCost}
                      onChange={(e) => updateItem(idx, 'estimatedCost', e.target.value)}
                      className="field-control tabular-nums sm:col-span-2"
                    />
                    <button
                      type="button"
                      onClick={() => removeItemRow(idx)}
                      className="flex min-h-10 items-center justify-center rounded-lg border border-transparent text-slate-600 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-emerald-700/30 sm:col-span-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Incident Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  placeholder="Describe how the accidental damage occurred during the guest's stay..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="field-control"
                />
              </div>

              {/* Direct Cloudinary File Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Damage Photos Upload */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Damage Photos (Evidence)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center transition-all duration-200 hover:border-emerald-300 hover:bg-slate-50">
                    {uploadingPhotos ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <Loader2 className="w-4 h-4 animate-spin" /> Uploading photos...
                      </div>
                    ) : (
                      <>
                        <Upload className="mb-1 h-5 w-5 text-slate-600" />
                        <span className="text-xs font-semibold text-slate-800">
                          Click to upload damage photos
                        </span>
                        <span className="mt-1 text-[11px] text-slate-500">
                          JPG, PNG, WEBP (Max 10MB each)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingPhotos}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {form.evidencePhotos.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {form.evidencePhotos.map((url, idx) => (
                        <div key={idx} className="group relative overflow-hidden rounded-lg border border-slate-200">
                          <Image
                            src={url}
                            alt={`Evidence ${idx + 1}`}
                            width={240}
                            height={80}
                            unoptimized
                            className="h-20 w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute right-1 top-1 rounded-full bg-white/95 p-1 text-white hover:bg-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Repair Invoice PDF Upload */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Repair Quote / Invoice (PDF or Image)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center transition-all duration-200 hover:border-emerald-300 hover:bg-slate-50">
                    {uploadingInvoice ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <Loader2 className="w-4 h-4 animate-spin" /> Uploading invoice...
                      </div>
                    ) : (
                      <>
                        <FileText className="mb-1 h-5 w-5 text-slate-600" />
                        <span className="text-xs font-semibold text-slate-800">
                          Click to upload repair invoice
                        </span>
                        <span className="mt-1 text-[11px] text-slate-500">
                          PDF, JPG, PNG (Max 10MB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/png,image/webp"
                      disabled={uploadingInvoice}
                      onChange={handleInvoiceUpload}
                      className="hidden"
                    />
                  </label>

                  {form.repairInvoiceUrl && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                      <a
                        href={form.repairInvoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 truncate font-semibold text-emerald-700"
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="truncate">{form.repairInvoiceName || 'Uploaded Invoice'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, repairInvoiceUrl: '', repairInvoiceName: '' })}
                        className="ml-2 text-slate-600 hover:text-rose-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || uploadingPhotos || uploadingInvoice}
                className="btn-primary min-h-11 px-6"
              >
                {loading ? 'Submitting Claim...' : 'Submit Claim for Review'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Host Claims History List */}
      <div className="table-shell">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="table-head">
              <th className="py-3.5 px-4">Claim #</th>
              <th className="py-3.5 px-4">Property / Policy</th>
              <th className="py-3.5 px-4">Items Damaged</th>
              <th className="py-3.5 px-4">Claimed</th>
              <th className="py-3.5 px-4">Approved Payout</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70">
            {claims.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                  No damage claims filed yet.
                </td>
              </tr>
            ) : (
              claims.map((clm) => (
                <tr key={clm._id} className="table-row">
                  <td className="px-4 py-4 font-mono font-medium text-slate-800">{clm.claimNumber}</td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-slate-900">{clm.propertyId?.title}</div>
                    <div className="mt-1 text-xs text-slate-500">{clm.policyId?.policyNumber}</div>
                  </td>
                  <td className="px-4 py-4 text-slate-700">
                    {clm.damagedItems?.map((i) => i.itemName).join(', ')}
                  </td>
                  <td className="px-4 py-4 font-medium text-slate-800 tabular-nums">{formatINR(clm.totalClaimedAmount)}</td>
                  <td className="px-4 py-4 font-semibold text-emerald-700 tabular-nums">
                    {clm.approvedPayoutAmount > 0 ? formatINR(clm.approvedPayoutAmount) : '—'}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusBadge(clm.status)}`}>
                      {clm.status}
                    </span>
                    {clm.adjusterNotes && (
                      <p className="mt-1 text-xs text-slate-600">Note: {clm.adjusterNotes}</p>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}