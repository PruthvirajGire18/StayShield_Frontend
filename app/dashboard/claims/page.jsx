'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, Upload, FileText, X, Loader2, Eye, ExternalLink, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import api from '@/lib/api';
import { TableSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/ToastProvider';
import { formatINR } from '@/lib/currency';

export default function ClaimsPage() {
  const { toast } = useToast();
  const [claims, setClaims] = useState([]);
  const [eligiblePolicies, setEligiblePolicies] = useState([]);
  const [payoutConfigured, setPayoutConfigured] = useState(true);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingInvoice, setUploadingInvoice] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [confirmWithdrawId, setConfirmWithdrawId] = useState(null);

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
      const [claimsRes, polRes, payoutRes] = await Promise.all([
        api.get('/claims'),
        api.get('/policies'),
        api.get('/billing/payout-method'),
      ]);
      if (!isActive()) return;
      setClaims(claimsRes.data.data);
      setPayoutConfigured(Boolean(payoutRes.data?.data?.configured));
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
    } finally {
      if (isActive()) setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => loadData(() => active));
    return () => {
      active = false;
    };
  }, [loadData]);

  useEffect(() => {
    if (!selectedClaim) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedClaim(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedClaim]);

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
      toast({
        type: 'success',
        title: 'Claim submitted',
        message: 'Your damage report has been sent to the adjuster workbench.',
      });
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

  const handleWithdrawClaim = async (claim) => {
    setWithdrawingId(claim._id);
    try {
      const res = await api.patch(`/claims/${claim._id}/withdraw`);
      const updated = res.data?.data;
      setConfirmWithdrawId(null);
      if (selectedClaim?._id === claim._id && updated) {
        setSelectedClaim((prev) => (prev ? { ...prev, status: updated.status } : null));
      }
      await loadData();
      toast({
        type: 'success',
        title: 'Claim withdrawn',
        message: `${claim.claimNumber} has been withdrawn.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Withdraw failed',
        message: err.response?.data?.message || 'Unable to withdraw claim',
      });
    } finally {
      setWithdrawingId(null);
    }
  };

  const statusBadge = (status) => {
    if (status === 'Approved' || status === 'Paid') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Rejected') return 'border-rose-200 bg-rose-50 text-rose-700';
    if (status === 'Withdrawn') return 'border-slate-200 bg-slate-100 text-slate-600';
    return 'border-amber-200 bg-amber-50 text-amber-800';
  };

  const statusDot = (status) => {
    if (status === 'Approved' || status === 'Paid') return 'bg-emerald-600';
    if (status === 'Rejected') return 'bg-rose-600';
    if (status === 'Withdrawn') return 'bg-slate-400';
    return 'bg-amber-500';
  };

  const claimedTotalPreview = form.damagedItems.reduce(
    (sum, item) => sum + (Number(item.estimatedCost) || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="section-eyebrow">Incident Reporting</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Damage Claims Center
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Submit accidental guest damage reports within 72 hours of check-out.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className={showForm ? 'btn-secondary shrink-0' : 'btn-primary shrink-0'}
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              File New Claim
            </>
          )}
        </button>
      </div>

      {loadError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      )}

      {!payoutConfigured && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center">
          <span>
            Add your <strong>UPI ID or Bank account</strong> so adjusters can transfer approved claim payouts.
          </span>
          <Link href="/dashboard/billing" className="shrink-0 font-semibold text-amber-950 underline hover:no-underline">
            Configure in Billing &amp; Ledger →
          </Link>
        </div>
      )}

      {showForm && (
        <div className="surface-card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-950">
                New Damage Claim Report
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Provide itemized repair estimates and photo evidence for adjuster review.
              </p>
            </div>
            {eligiblePolicies.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                <span className="text-slate-500">Estimated Total: </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatINR(claimedTotalPreview)}
                </span>
              </div>
            )}
          </div>

          {eligiblePolicies.length === 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              You need an active or recently completed policy within its 72-hour claim window. Go to{' '}
              <strong>Policy Ledger</strong> and use &quot;Pay &amp; Activate&quot; on a scheduled stay first.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Select Eligible Policy</label>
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
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Incident Date</label>
                  <input
                    type="date"
                    required
                    value={form.incidentDate}
                    onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
                    className="field-control"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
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

              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Damaged Items &amp; Repair Estimates
                  </label>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Item
                  </button>
                </div>

                {form.damagedItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 items-center gap-2.5 sm:grid-cols-12">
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
                      aria-label="Remove item"
                      className="flex min-h-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Incident Description</label>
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

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Damage Photos (Evidence)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center transition-colors hover:border-emerald-600/50 hover:bg-emerald-50/30">
                    {uploadingPhotos ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <Loader2 className="h-4 w-4 animate-spin" /> Uploading photos...
                      </div>
                    ) : (
                      <>
                        <Upload className="mb-1.5 h-5 w-5 text-slate-500" />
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
                            aria-label={`Remove evidence photo ${idx + 1}`}
                            className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/80 p-1 text-white hover:bg-rose-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Repair Quote / Invoice (PDF or Image)
                  </label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center transition-colors hover:border-emerald-600/50 hover:bg-emerald-50/30">
                    {uploadingInvoice ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <Loader2 className="h-4 w-4 animate-spin" /> Uploading invoice...
                      </div>
                    ) : (
                      <>
                        <FileText className="mb-1.5 h-5 w-5 text-slate-500" />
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
                        className="flex items-center gap-1.5 truncate font-semibold text-emerald-800"
                      >
                        <FileText className="h-4 w-4 shrink-0" />
                        <span className="truncate">{form.repairInvoiceName || 'Uploaded Invoice'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, repairInvoiceUrl: '', repairInvoiceName: '' })}
                        aria-label="Remove invoice"
                        className="ml-2 text-slate-500 hover:text-rose-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={loading || uploadingPhotos || uploadingInvoice}
                  className="btn-primary px-6"
                >
                  {loading ? 'Submitting Claim...' : 'Submit Claim for Review'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {loadingList ? (
        <TableSkeleton rows={3} cols={6} />
      ) : (
        <div className="table-shell">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-4 py-3.5">Claim #</th>
                <th className="px-4 py-3.5">Property / Policy</th>
                <th className="px-4 py-3.5">Items Damaged</th>
                <th className="px-4 py-3.5">Claimed</th>
                <th className="px-4 py-3.5">Approved Payout</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {claims.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-14 text-center text-sm text-slate-500">
                    No damage claims filed yet.
                  </td>
                </tr>
              ) : (
                claims.map((clm) => (
                  <tr key={clm._id} className="table-row">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {clm.claimNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">{clm.propertyId?.title}</div>
                      <div className="mt-0.5 font-mono text-xs text-slate-500">{clm.policyId?.policyNumber}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {clm.damagedItems?.map((i) => i.itemName).join(', ')}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800 tabular-nums">
                      {formatINR(clm.totalClaimedAmount)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-emerald-700 tabular-nums">
                      <div>{clm.approvedPayoutAmount > 0 ? formatINR(clm.approvedPayoutAmount) : '—'}</div>
                      {clm.payoutReferenceId && (
                        <div className="mt-0.5 font-mono text-[11px] font-normal text-slate-500">
                          Ref: {clm.payoutReferenceId}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                          clm.status
                        )}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusDot(clm.status)}`} />
                        {clm.status.replace('_', ' ')}
                      </span>
                      {clm.adjusterNotes && (
                        <p className="mt-1 text-xs text-slate-500">Note: {clm.adjusterNotes}</p>
                      )}
                    </td>
                    <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                      {clm.status === 'Submitted' && (
                        confirmWithdrawId === clm._id ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                            <button
                              type="button"
                              onClick={() => handleWithdrawClaim(clm)}
                              disabled={withdrawingId === clm._id}
                              className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-700"
                            >
                              {withdrawingId === clm._id ? 'Withdrawing...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmWithdrawId(null)}
                              disabled={withdrawingId === clm._id}
                              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmWithdrawId(clm._id)}
                            className="inline-flex min-h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                          >
                            Withdraw
                          </button>
                        )
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedClaim(clm)}
                        className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Host Claim Details Modal */}
      {selectedClaim && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedClaim(null)}
        >
          <div
            className="surface-raised max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
              <div>
                <p className="section-eyebrow">Claim Record</p>
                <h2 className="mt-0.5 font-mono text-base font-semibold text-slate-950">
                  {selectedClaim.claimNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClaim(null)}
                aria-label="Close claim details"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="font-semibold text-slate-900">{selectedClaim.propertyId?.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Policy {selectedClaim.policyId?.policyNumber} · Incident{' '}
                    {new Date(selectedClaim.incidentDate).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                    selectedClaim.status
                  )}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusDot(selectedClaim.status)}`} />
                  {selectedClaim.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs">
                <div>
                  <span className="text-slate-500">Claimed</span>
                  <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {formatINR(selectedClaim.totalClaimedAmount)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Deductible</span>
                  <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {formatINR(selectedClaim.deductibleApplied || 0)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Approved Payout</span>
                  <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums">
                    {selectedClaim.approvedPayoutAmount > 0
                      ? formatINR(selectedClaim.approvedPayoutAmount)
                      : '—'}
                  </p>
                </div>
              </div>

              {selectedClaim.payoutReferenceId && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                  <span className="font-semibold">Payout Settled</span> · Ref:{' '}
                  <span className="font-mono">{selectedClaim.payoutReferenceId}</span>
                  {selectedClaim.payoutMethodSnapshot && (
                    <span className="ml-2 text-emerald-800">({selectedClaim.payoutMethodSnapshot})</span>
                  )}
                </div>
              )}

              <div>
                <p className="section-eyebrow mb-1.5">Description</p>
                <p className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 text-xs leading-6 text-slate-700">
                  {selectedClaim.description}
                </p>
              </div>

              <div>
                <p className="section-eyebrow mb-1.5">Damaged Items</p>
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 text-xs">
                  {selectedClaim.damagedItems?.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between px-3 py-2">
                      <span className="text-slate-800">
                        {item.itemName}{' '}
                        <span className="text-slate-400">({item.category?.replace('_', ' ')})</span>
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatINR(item.estimatedCost)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedClaim.adjusterNotes && (
                <div>
                  <p className="section-eyebrow mb-1.5">Adjuster Notes</p>
                  <p className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                    {selectedClaim.adjusterNotes}
                  </p>
                </div>
              )}

              {(selectedClaim.evidencePhotos?.length > 0 || selectedClaim.repairInvoiceUrl) && (
                <div className="space-y-2.5 border-t border-slate-100 pt-3">
                  <p className="section-eyebrow">Submitted Evidence</p>
                  {selectedClaim.evidencePhotos?.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {selectedClaim.evidencePhotos.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group overflow-hidden rounded-lg border border-slate-200"
                        >
                          <Image
                            src={url}
                            alt={`Evidence ${idx + 1}`}
                            width={240}
                            height={112}
                            unoptimized
                            className="h-28 w-full object-cover transition-transform group-hover:scale-105"
                          />
                          <div className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                            <span className="flex items-center gap-1">
                              <ImageIcon className="h-3 w-3" /> Photo #{idx + 1}
                            </span>
                            <ExternalLink className="h-3 w-3 text-slate-400" />
                          </div>
                        </a>
                      ))}
                    </div>
                  )}

                  {selectedClaim.repairInvoiceUrl && (
                    <a
                      href={selectedClaim.repairInvoiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2 text-rose-700">
                        <FileText className="h-4 w-4" /> View Repair Quote / Invoice
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                  )}
                </div>
              )}

              {selectedClaim.status === 'Submitted' && (
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">Submitted in error? Withdraw before adjuster review begins.</p>
                  <button
                    type="button"
                    onClick={() => handleWithdrawClaim(selectedClaim)}
                    disabled={withdrawingId === selectedClaim._id}
                    className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    {withdrawingId === selectedClaim._id ? 'Withdrawing...' : 'Withdraw Claim'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
