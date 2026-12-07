'use client';
import { useCallback, useEffect, useState } from 'react';
import { FileDown, Zap, X, Eye, Search } from 'lucide-react';
import api from '@/lib/api';
import { TableSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/ToastProvider';
import { formatINR } from '@/lib/currency';

export default function PoliciesPage() {
  const { toast } = useToast();
  const [policies, setPolicies] = useState([]);
  const [summary, setSummary] = useState({
    activeCount: 0,
    scheduledCount: 0,
    totalInsuredNights: 0,
    totalPremium: 0,
  });
  const [loadingList, setLoadingList] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingId, setLoadingId] = useState(null);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPolicies = useCallback(async (isActive = () => true) => {
    try {
      const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await api.get(`/policies${query}`);
      if (!isActive()) return;
      setPolicies(res.data.data.policies);
      if (res.data.data.summary) setSummary(res.data.data.summary);
      setError('');
    } catch (err) {
      if (isActive()) setError(err.response?.data?.message || 'Unable to load policies');
    } finally {
      if (isActive()) setLoadingList(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => fetchPolicies(() => active));
    return () => {
      active = false;
    };
  }, [fetchPolicies]);

  useEffect(() => {
    if (!selectedPolicy) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedPolicy(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPolicy]);

  const handleViewDetails = async (policyId) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/policies/${policyId}`);
      setSelectedPolicy(res.data.data);
    } catch (err) {
      toast({
        type: 'error',
        title: 'Unable to load policy details',
        message: err.response?.data?.message || 'Please try again.',
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const handlePayment = async (policy) => {
    setLoadingId(policy._id);
    try {
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout is still loading. Please try again.');
      }

      const { data } = await api.post(`/billing/create-order/${policy._id}`);
      const order = data.data;
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'StayShield',
        description: `Premium payment for ${order.policyNumber}`,
        order_id: order.orderId,
        theme: { color: '#047857' },
        handler: async (paymentResponse) => {
          try {
            await api.post('/billing/verify-payment', paymentResponse);
            await fetchPolicies();
            toast({
              type: 'success',
              title: 'Policy activated',
              message: `${order.policyNumber} payment verified and coverage is now active.`,
            });
          } catch (err) {
            toast({
              type: 'error',
              title: 'Payment verification failed',
              message: err.response?.data?.message || 'Contact support before retrying.',
            });
          } finally {
            setLoadingId(null);
          }
        },
        modal: {
          ondismiss: () => setLoadingId(null),
        },
      });
      checkout.open();
    } catch (err) {
      setLoadingId(null);
      toast({
        type: 'error',
        title: 'Payment failed to start',
        message: err.response?.data?.message || err.message || 'Unable to start payment',
      });
    }
  };

  const handleDownloadPdf = async (policy) => {
    try {
      const res = await api.get(`/policies/${policy._id}/certificate`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${policy.policyNumber}_Certificate.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast({
        type: 'error',
        title: 'Certificate download failed',
        message: 'Could not generate PDF certificate. Please try again.',
      });
    }
  };

  const filteredPolicies = policies.filter((pol) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      pol.policyNumber?.toLowerCase().includes(q) ||
      pol.propertyId?.title?.toLowerCase().includes(q)
    );
  });

  const badgeStyle = (status) => {
    if (status === 'Active') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Scheduled') return 'border-sky-200 bg-sky-50 text-sky-800';
    if (status === 'Completed' || status === 'Void') return 'border-slate-200 bg-slate-100 text-slate-700';
    return 'border-rose-200 bg-rose-50 text-rose-700';
  };

  const badgeDot = (status) => {
    if (status === 'Active') return 'bg-emerald-600';
    if (status === 'Scheduled') return 'bg-sky-600';
    if (status === 'Completed' || status === 'Void') return 'bg-slate-400';
    return 'bg-rose-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="section-eyebrow">Underwriting</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Policy Ledger
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Activate scheduled stay coverage, inspect pricing breakdowns, and download official PDF certificates.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search policy # or property..."
              className="field-control py-2 pl-9 pr-3 text-xs sm:text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter policies by status"
            className="field-control w-full py-2 sm:w-44"
          >
            <option value="">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Payment_Failed">Payment Failed</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Lapsed_Unpaid">Lapsed Unpaid</option>
            <option value="Canceled_Refunded">Canceled Refunded</option>
            <option value="Void">Void (Canceled)</option>
          </select>
        </div>
      </div>

      {/* Compact Ledger Summary Strip */}
      {!loadingList && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="surface-card px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Active Policies</p>
            <p className="mt-1 text-lg font-semibold text-emerald-700 tabular-nums">{summary.activeCount}</p>
          </div>
          <div className="surface-card px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Scheduled</p>
            <p className="mt-1 text-lg font-semibold text-sky-700 tabular-nums">{summary.scheduledCount}</p>
          </div>
          <div className="surface-card px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Insured Nights</p>
            <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{summary.totalInsuredNights}</p>
          </div>
          <div className="surface-card px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Total Premium</p>
            <p className="mt-1 text-lg font-semibold text-slate-950 tabular-nums">{formatINR(summary.totalPremium)}</p>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loadingList ? (
        <TableSkeleton rows={4} cols={7} />
      ) : (
        <div className="table-shell">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-4 py-3.5">Policy #</th>
                <th className="px-4 py-3.5">Property</th>
                <th className="px-4 py-3.5">Check-In → Check-Out</th>
                <th className="px-4 py-3.5">Nights</th>
                <th className="px-4 py-3.5">Coverage Cap</th>
                <th className="px-4 py-3.5">Premium</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPolicies.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center text-sm text-slate-500">
                    No policies found for this filter.
                  </td>
                </tr>
              ) : (
                filteredPolicies.map((pol) => (
                  <tr key={pol._id} className="table-row">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {pol.policyNumber}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {pol.propertyId?.title || 'Property'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {new Date(pol.checkInDate).toLocaleDateString('en-IN')} →{' '}
                      {new Date(pol.checkOutDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800 tabular-nums">
                      {pol.totalNights}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                      <div>{formatINR(pol.coverageLimit)}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-slate-500">{pol.coverageTier} Tier</div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-950 tabular-nums">
                      {formatINR(pol.totalPremium)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle(
                          pol.status
                        )}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badgeDot(pol.status)}`} />
                        {pol.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(pol._id)}
                        disabled={detailLoading}
                        className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Breakdown
                      </button>
                      {['Scheduled', 'Payment_Failed'].includes(pol.status) && (
                        <button
                          onClick={() => handlePayment(pol)}
                          disabled={loadingId === pol._id}
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                        >
                          <Zap className="h-3.5 w-3.5" />
                          {loadingId === pol._id ? 'Processing...' : pol.status === 'Payment_Failed' ? 'Retry Payment' : 'Pay & Activate'}
                        </button>
                      )}
                      {pol.status !== 'Void' && (
                        <button
                          onClick={() => handleDownloadPdf(pol)}
                          className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Policy Pricing & Coverage Breakdown Modal */}
      {selectedPolicy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPolicy(null)}
        >
          <div
            className="surface-raised w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="section-eyebrow">Policy Breakdown</p>
                <h2 className="mt-0.5 font-mono text-base font-semibold text-slate-950">
                  {selectedPolicy.policyNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPolicy(null)}
                aria-label="Close breakdown"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="font-semibold text-slate-900">{selectedPolicy.propertyId?.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedPolicy.propertyId?.propertyType} · {selectedPolicy.propertyId?.address?.city}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyle(
                    selectedPolicy.status
                  )}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${badgeDot(selectedPolicy.status)}`} />
                  {selectedPolicy.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                <div>
                  <span className="text-slate-500">Coverage Starts</span>
                  <p className="mt-0.5 font-medium text-slate-900 tabular-nums">
                    {new Date(selectedPolicy.coverageStartsAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Coverage Ends</span>
                  <p className="mt-0.5 font-medium text-slate-900 tabular-nums">
                    {new Date(selectedPolicy.coverageEndsAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Coverage Tier</span>
                  <p className="mt-0.5 font-medium text-slate-900">{selectedPolicy.coverageTier}</p>
                </div>
                <div>
                  <span className="text-slate-500">Covered Nights</span>
                  <p className="mt-0.5 font-medium text-slate-900 tabular-nums">{selectedPolicy.totalNights}</p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200/80 p-4 text-xs">
                <p className="section-eyebrow mb-2">Underwriting Rate Calculation</p>
                <div className="flex justify-between text-slate-600">
                  <span>Base Nightly Rate</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {formatINR(selectedPolicy.baseRateSnapshot)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Risk Multiplier Applied</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    ×{selectedPolicy.multiplierApplied}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Effective Nightly Rate</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {formatINR(selectedPolicy.effectiveNightlyRate)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-semibold text-slate-950">
                  <span>Total Premium ({selectedPolicy.totalNights} nights)</span>
                  <span className="tabular-nums">{formatINR(selectedPolicy.totalPremium)}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="rounded-lg border border-slate-200/80 p-2.5">
                  <p className="text-slate-500">Damage Cap</p>
                  <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                    {formatINR(selectedPolicy.coverageLimit)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 p-2.5">
                  <p className="text-slate-500">Liability</p>
                  <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                    {formatINR(selectedPolicy.liabilityLimit)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 p-2.5">
                  <p className="text-slate-500">Deductible</p>
                  <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                    {formatINR(selectedPolicy.deductibleAmount)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
