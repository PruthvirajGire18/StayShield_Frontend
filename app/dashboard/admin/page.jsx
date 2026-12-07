'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  CheckCircle,
  XCircle,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Users,
  ShieldCheck,
  IndianRupee,
  AlertTriangle,
  Building2,
  RefreshCw,
  Search,
  History,
  BadgeCheck,
  Copy,
  Landmark,
  Smartphone,
} from 'lucide-react';
import api from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import { formatINR } from '@/lib/currency';

export default function AdminWorkbenchPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [claims, setClaims] = useState([]);
  const [overview, setOverview] = useState(null);
  const [properties, setProperties] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [activeTab, setActiveTab] = useState('claims');
  const [claimFilter, setClaimFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [approvedGross, setApprovedGross] = useState('');
  const [notes, setNotes] = useState('');
  const [payoutRefId, setPayoutRefId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [syncingId, setSyncingId] = useState(null);
  const [refundingPolicyId, setRefundingPolicyId] = useState(null);
  const [confirmRefundPolicy, setConfirmRefundPolicy] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [dataError, setDataError] = useState('');

  const fetchData = useCallback(async (role, initializeSelection = false, isActive = () => true) => {
    try {
      const claimsRes = await api.get('/claims/admin/all');
      const fetchedClaims = claimsRes.data.data || [];
      if (!isActive()) return;
      setClaims(fetchedClaims);
      setDataError('');

      if (initializeSelection && fetchedClaims.length > 0) {
        const first = fetchedClaims[0];
        setSelectedClaim(first);
        setApprovedGross(first.totalClaimedAmount);
        setNotes(first.adjusterNotes || '');
        setPayoutRefId(first.payoutReferenceId || '');
      }
    } catch (err) {
      if (isActive()) setDataError(err.response?.data?.message || 'Unable to load claims');
    }

    if (role === 'super_admin') {
      try {
        const [ovRes, propRes, polRes, auditRes] = await Promise.all([
          api.get('/admin/overview'),
          api.get('/admin/properties'),
          api.get('/admin/policies'),
          api.get('/admin/audit-logs'),
        ]);
        if (!isActive()) return;
        setOverview(ovRes.data.data);
        setProperties(propRes.data.data || []);
        setPolicies(polRes.data.data || []);
        setAuditLogs(auditRes.data.data || []);
      } catch (err) {
        if (isActive()) setDataError(err.response?.data?.message || 'Unable to load admin data');
      }
    } else {
      if (!isActive()) return;
      setOverview(null);
      setAuditLogs([]);
      setActiveTab('claims');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const authenticate = async () => {
      await Promise.resolve();
      const token = localStorage.getItem('stayshield_token');
      const saved = localStorage.getItem('stayshield_user');
      let parsed;
      try {
        parsed = saved ? JSON.parse(saved) : null;
      } catch {
        localStorage.removeItem('stayshield_user');
        localStorage.removeItem('stayshield_token');
      }

      if (!active) return;
      if (!token || !parsed) {
        router.replace('/login');
        return;
      }
      if (!['super_admin', 'adjuster'].includes(parsed.role)) {
        router.replace('/dashboard');
        return;
      }

      setCurrentUser(parsed);
      setAuthChecked(true);
      await fetchData(parsed.role, true, () => active);
    };
    authenticate();
    return () => {
      active = false;
    };
  }, [fetchData, router]);

  if (!authChecked) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-8 sm:px-6">
        <div className="h-8 w-64 animate-pulse rounded-md bg-slate-200/70" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  const handleAdjudicate = async (status) => {
    if (!selectedClaim) return;
    setSubmitting(true);
    try {
      const payload = {
        status,
        approvedGrossAmount: Number(approvedGross || selectedClaim.totalClaimedAmount),
        adjusterNotes: notes,
      };
      if (status === 'Paid') {
        payload.payoutReferenceId = payoutRefId.trim();
      }
      const res = await api.patch(`/claims/admin/${selectedClaim._id}/adjudicate`, payload);
      const updated = {
        ...res.data.data,
        hostPayoutDestination: selectedClaim.hostPayoutDestination,
        hostId: selectedClaim.hostId,
        propertyId: selectedClaim.propertyId,
        policyId: selectedClaim.policyId,
      };
      setSelectedClaim(updated);
      setPayoutRefId(updated.payoutReferenceId || '');
      await fetchData(currentUser?.role);
      toast({
        type: 'success',
        title: `Claim ${status}`,
        message: `${selectedClaim.claimNumber} status updated to ${status}.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Adjudication failed',
        message: err.response?.data?.message || 'Action failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast({ type: 'success', title: `${label} copied`, message: value });
    } catch {
      toast({ type: 'error', title: 'Copy failed', message: 'Could not access clipboard.' });
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      await fetchData(currentUser?.role);
      toast({
        type: 'success',
        title: 'Role updated',
        message: `User role changed to ${newRole}.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Role update failed',
        message: err.response?.data?.message || 'Failed to update role',
      });
    }
  };

  const handleAccountStatusChange = async (userId, nextStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { accountStatus: nextStatus });
      await fetchData(currentUser?.role);
      toast({
        type: 'success',
        title: 'Account status updated',
        message: `User status updated to ${nextStatus.replace('_', ' ')}.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Status update failed',
        message: err.response?.data?.message || 'Failed to update account status',
      });
    }
  };

  const handleRefundPolicy = async (policy) => {
    if (!policy) return;
    setRefundingPolicyId(policy._id);
    try {
      await api.post(`/admin/policies/${policy._id}/refund`, {
        reason: refundReason.trim() || undefined,
      });
      setConfirmRefundPolicy(null);
      setRefundReason('');
      await fetchData(currentUser?.role);
      toast({
        type: 'success',
        title: 'Policy refunded',
        message: `${policy.policyNumber} has been canceled and refunded via Razorpay.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Refund failed',
        message: err.response?.data?.message || 'Could not process Razorpay refund',
      });
    } finally {
      setRefundingPolicyId(null);
    }
  };

  const handlePropertyAction = async (propertyId, payload) => {
    setSyncingId(propertyId);
    try {
      await api.patch(`/admin/properties/${propertyId}`, payload);
      await fetchData(currentUser?.role);
      toast({
        type: 'success',
        title: payload.triggerSync ? 'iCal sync triggered' : 'Property updated',
        message: payload.triggerSync ? 'Calendar feed synchronization completed.' : `Status updated to ${payload.status}.`,
      });
    } catch (err) {
      toast({
        type: 'error',
        title: 'Property action failed',
        message: err.response?.data?.message || 'Property action failed',
      });
    } finally {
      setSyncingId(null);
    }
  };

  const isSuperAdmin = currentUser?.role === 'super_admin';

  const filteredClaims = claims.filter((c) => {
    const matchesStatus = claimFilter === 'ALL' || c.status === claimFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      c.claimNumber?.toLowerCase().includes(q) ||
      c.propertyId?.title?.toLowerCase().includes(q) ||
      c.hostId?.fullName?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const claimBadgeClass = (status) => {
    if (status === 'Approved' || status === 'Paid') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Rejected') return 'border-rose-200 bg-rose-50 text-rose-700';
    if (status === 'Withdrawn') return 'border-slate-200 bg-slate-100 text-slate-600';
    return 'border-amber-200 bg-amber-50 text-amber-800';
  };

  const claimBadgeDot = (status) => {
    if (status === 'Approved' || status === 'Paid') return 'bg-emerald-600';
    if (status === 'Rejected') return 'bg-rose-600';
    if (status === 'Withdrawn') return 'bg-slate-400';
    return 'bg-amber-500';
  };

  return (
    <div className="space-y-6">
      {dataError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {dataError}
        </div>
      )}

      {/* Header & Navigation Tabs */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 pb-5 xl:flex-row xl:items-center">
        <div>
          <p className="section-eyebrow">
            {isSuperAdmin ? 'Administration' : 'Adjudication'}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            {isSuperAdmin ? 'Super Admin & Underwriting Console' : 'Claims Adjudication Workbench'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isSuperAdmin
              ? 'Adjudicate damage claims, monitor iCal feeds, audit policies, and manage user roles.'
              : 'Review submitted guest damage claims, inspect evidence, and approve payouts.'}
          </p>
        </div>

        {isSuperAdmin && overview && (
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1">
            {[
              { id: 'claims', label: 'Claims', count: claims.length },
              { id: 'properties', label: 'Properties', count: properties.length },
              { id: 'policies', label: 'Policies', count: policies.length },
              { id: 'users', label: 'Users', count: overview.users.length },
              { id: 'audit-logs', label: 'Audit Logs', count: auditLogs.length, icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  <span>{tab.label}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Super Admin Platform KPIs */}
      {isSuperAdmin && overview && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="surface-card flex items-start justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Users</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
                {overview.stats.totalUsers}
              </p>
            </div>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="surface-card flex items-start justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Properties</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
                {overview.stats.totalProperties}
              </p>
            </div>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="surface-card flex items-start justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Policies</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
                {overview.stats.activePolicies}
                <span className="text-sm font-normal text-slate-400"> / {overview.stats.totalPolicies}</span>
              </p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="surface-card flex items-start justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Premium Volume</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
                {formatINR(overview.stats.totalPremiumVolume)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <div className="surface-card col-span-2 flex items-start justify-between p-4 lg:col-span-1">
            <div>
              <p className="text-xs font-medium text-slate-500">Approved Payouts</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
                {formatINR(overview.stats.totalApprovedPayouts)}
              </p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: CLAIMS ADJUDICATION */}
      {activeTab === 'claims' && (
        <div className="space-y-4">
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'Submitted', 'Under_Review', 'Approved', 'Paid', 'Rejected', 'Withdrawn'].map((st) => (
                <button
                  key={st}
                  onClick={() => setClaimFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    claimFilter === st
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search claim #, host, property..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field-control min-h-9 py-1.5 pl-9 pr-3 text-xs sm:w-64"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Claims Table */}
            <div className="table-shell lg:col-span-7">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="table-head">
                    <th className="px-4 py-3">Claim #</th>
                    <th className="px-4 py-3">Host &amp; Property</th>
                    <th className="px-4 py-3">Claimed</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClaims.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                        No matching claims found.
                      </td>
                    </tr>
                  ) : (
                    filteredClaims.map((clm) => (
                      <tr
                        key={clm._id}
                        onClick={() => {
                          setSelectedClaim(clm);
                          setApprovedGross(clm.totalClaimedAmount);
                          setNotes(clm.adjusterNotes || '');
                          setPayoutRefId(clm.payoutReferenceId || '');
                        }}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          selectedClaim?._id === clm._id ? 'bg-emerald-50/70 shadow-[inset_3px_0_0_#047857]' : ''
                        }`}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                          {clm.claimNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-900">{clm.propertyId?.title}</div>
                          <div className="mt-0.5 text-xs text-slate-500">{clm.hostId?.fullName}</div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 tabular-nums">
                          {formatINR(clm.totalClaimedAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${claimBadgeClass(
                              clm.status
                            )}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${claimBadgeDot(clm.status)}`} />
                            {clm.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right text-xs font-semibold text-emerald-700">
                          Inspect →
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Evidence & Payout Inspector */}
            <div className="surface-card space-y-4 p-5 lg:sticky lg:top-20 lg:col-span-5">
              {!selectedClaim ? (
                <p className="py-12 text-center text-sm text-slate-500">Select a claim to inspect.</p>
              ) : (
                <div className="space-y-4">
                  <div className="border-b border-slate-200/80 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {selectedClaim.claimNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${claimBadgeClass(
                          selectedClaim.status
                        )}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${claimBadgeDot(selectedClaim.status)}`} />
                        {selectedClaim.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
                      {selectedClaim.propertyId?.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 tabular-nums">
                      Policy Cap: {formatINR(selectedClaim.policyId?.coverageLimit)} · Remaining Cap:{' '}
                      {formatINR(selectedClaim.remainingCoverage ?? selectedClaim.policyId?.coverageLimit)} · Deductible:{' '}
                      {formatINR(selectedClaim.policyId?.deductibleAmount || 0)}
                    </p>
                    {selectedClaim.policyUtilizedPayout > 0 && (
                      <p className="mt-0.5 text-[11px] font-medium text-amber-700 tabular-nums">
                        Prior payouts on this policy: {formatINR(selectedClaim.policyUtilizedPayout)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-sm text-slate-700">
                    <p className="section-eyebrow mb-1">Incident Report</p>
                    <p className="text-xs leading-6 text-slate-700">{selectedClaim.description}</p>
                  </div>

                  <div>
                    <p className="section-eyebrow mb-2">Damaged Items</p>
                    <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200/80 text-xs">
                      {selectedClaim.damagedItems?.map((item, i) => (
                        <li key={i} className="flex items-center justify-between gap-4 px-3 py-2 text-slate-700">
                          <span>{item.itemName}</span>
                          <span className="font-semibold text-slate-950 tabular-nums">
                            {formatINR(item.estimatedCost)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Evidence Photos & Invoice */}
                  <div className="space-y-2.5 border-t border-slate-200/80 pt-4">
                    <p className="section-eyebrow">Submitted Evidence</p>
                    {selectedClaim.evidencePhotos?.length > 0 ? (
                      selectedClaim.evidencePhotos.map((url, idx) => (
                        <div key={idx} className="overflow-hidden rounded-lg border border-slate-200">
                          <Image
                            src={url}
                            alt="Damage evidence"
                            width={400}
                            height={144}
                            unoptimized
                            className="h-36 w-full object-cover"
                          />
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <span className="flex items-center gap-1.5">
                              <ImageIcon className="h-3.5 w-3.5 text-slate-500" /> Open Damage Photo #{idx + 1}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                          </a>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No photo attached.</p>
                    )}

                    {selectedClaim.repairInvoiceUrl && (
                      <a
                        href={selectedClaim.repairInvoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
                      >
                        <span className="flex items-center gap-2 text-rose-700">
                          <FileText className="h-4 w-4" /> View Repair Quote / Invoice PDF
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                      </a>
                    )}
                  </div>

                  {/* Host Payout Destination */}
                  {['Approved', 'Paid'].includes(selectedClaim.status) && (
                    <div className="space-y-2 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <p className="section-eyebrow">Host Payout Destination</p>
                        <span className="font-semibold text-emerald-700 tabular-nums">
                          Payable: {formatINR(selectedClaim.approvedPayoutAmount)}
                        </span>
                      </div>

                      {selectedClaim.hostPayoutDestination ? (
                        selectedClaim.hostPayoutDestination.methodType === 'UPI' ? (
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Smartphone className="h-4 w-4 text-emerald-700" />
                              <div>
                                <div className="font-mono font-semibold text-slate-900">
                                  {selectedClaim.hostPayoutDestination.upiId}
                                </div>
                                {selectedClaim.hostPayoutDestination.accountHolderName && (
                                  <div className="text-[11px] text-slate-500">
                                    {selectedClaim.hostPayoutDestination.accountHolderName}
                                  </div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText('UPI ID', selectedClaim.hostPayoutDestination.upiId)
                              }
                              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Copy className="h-3 w-3" /> Copy
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                                <Landmark className="h-3.5 w-3.5 text-emerald-700" />
                                {selectedClaim.hostPayoutDestination.bankName || 'Bank Account'}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {selectedClaim.hostPayoutDestination.accountHolderName}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">A/C:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-semibold text-slate-900">
                                  {selectedClaim.hostPayoutDestination.accountNumber ||
                                    `••••${selectedClaim.hostPayoutDestination.accountNumberLast4}`}
                                </span>
                                {selectedClaim.hostPayoutDestination.accountNumber && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        'Account Number',
                                        selectedClaim.hostPayoutDestination.accountNumber
                                      )
                                    }
                                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                    aria-label="Copy account number"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">IFSC:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-semibold text-slate-900">
                                  {selectedClaim.hostPayoutDestination.ifscCode}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyText('IFSC Code', selectedClaim.hostPayoutDestination.ifscCode)
                                  }
                                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                  aria-label="Copy IFSC code"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      ) : (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
                          Host has not added a UPI ID or Bank account yet.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Adjudication Controls */}
                  <div className="space-y-3 border-t border-slate-200/80 pt-4">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Approved Gross Amount (₹)
                      </label>
                      <input
                        type="number"
                        disabled={['Approved', 'Paid', 'Rejected', 'Withdrawn'].includes(selectedClaim.status)}
                        value={approvedGross}
                        onChange={(e) => setApprovedGross(e.target.value)}
                        className="field-control tabular-nums disabled:bg-slate-100 disabled:text-slate-500"
                      />
                      {['Submitted', 'Under_Review'].includes(selectedClaim.status) && (() => {
                        const grossVal = Math.max(0, Math.min(Number(approvedGross || 0), selectedClaim.totalClaimedAmount || 0));
                        const dedVal = selectedClaim.policyId?.deductibleAmount || 0;
                        const capVal = selectedClaim.remainingCoverage ?? selectedClaim.policyId?.coverageLimit ?? grossVal;
                        const estNet = Math.max(0, Math.min(grossVal - dedVal, capVal));
                        return (
                          <p className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                            <span>After {formatINR(dedVal)} deductible (rem. cap {formatINR(capVal)})</span>
                            <span className="font-semibold text-emerald-700">Est. Payout: {formatINR(estNet)}</span>
                          </p>
                        );
                      })()}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Adjuster Notes</label>
                      <textarea
                        rows={2}
                        disabled={['Paid', 'Rejected', 'Withdrawn'].includes(selectedClaim.status)}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="field-control disabled:bg-slate-100 disabled:text-slate-500"
                      />
                    </div>

                    {selectedClaim.status === 'Approved' ? (
                      <div className="space-y-3">
                        {selectedClaim.approvedPayoutAmount > 0 && (
                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-700">
                              Transfer Reference / UTR ID *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. UTR42918273645"
                              value={payoutRefId}
                              onChange={(e) => setPayoutRefId(e.target.value)}
                              className="field-control font-mono"
                            />
                          </div>
                        )}
                        <button
                          onClick={() => handleAdjudicate('Paid')}
                          disabled={
                            submitting ||
                            (selectedClaim.approvedPayoutAmount > 0 && payoutRefId.trim().length < 4)
                          }
                          className="btn-primary w-full px-3 py-2 text-xs"
                        >
                          <BadgeCheck className="h-4 w-4" />
                          {submitting ? 'Recording Payout...' : `Mark Paid (${formatINR(selectedClaim.approvedPayoutAmount)})`}
                        </button>
                      </div>
                    ) : selectedClaim.status === 'Paid' ? (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                        <div className="font-semibold">
                          Payout Settled: {formatINR(selectedClaim.approvedPayoutAmount)}
                        </div>
                        {selectedClaim.payoutReferenceId && (
                          <div className="mt-1 font-mono">Ref: {selectedClaim.payoutReferenceId}</div>
                        )}
                        {selectedClaim.payoutMethodSnapshot && (
                          <div className="mt-0.5 text-emerald-800">{selectedClaim.payoutMethodSnapshot}</div>
                        )}
                      </div>
                    ) : selectedClaim.status === 'Withdrawn' ? (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                        This claim was withdrawn by the host prior to adjudication.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          onClick={() => handleAdjudicate('Approved')}
                          disabled={submitting || selectedClaim.status === 'Rejected'}
                          className="btn-primary px-3 py-2 text-xs"
                        >
                          <CheckCircle className="h-4 w-4" /> Approve Payout
                        </button>
                        <button
                          onClick={() => handleAdjudicate('Rejected')}
                          disabled={submitting || selectedClaim.status === 'Rejected'}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" /> Reject Claim
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROPERTIES & ICAL MONITORING */}
      {isSuperAdmin && activeTab === 'properties' && (
        <div className="table-shell">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-4 py-3.5">Property</th>
                <th className="px-4 py-3.5">Host</th>
                <th className="px-4 py-3.5">Tier &amp; Rate</th>
                <th className="px-4 py-3.5">iCal Feeds</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                    No properties onboarded yet.
                  </td>
                </tr>
              ) : (
                properties.map((prop) => {
                  const primaryFeed = prop.calendarFeeds?.[0];
                  return (
                    <tr key={prop._id} className="table-row">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900">{prop.title}</div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {prop.propertyType} · {prop.address?.city}, {prop.address?.state}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{prop.hostId?.fullName || 'Unknown'}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{prop.hostId?.email}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-medium text-slate-800">{prop.coverageTier}</div>
                        <div className="mt-0.5 text-slate-500 tabular-nums">
                          {formatINR(prop.baseNightlyRate)}/night
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {primaryFeed ? (
                          <div>
                            <span
                              className={`font-semibold ${
                                primaryFeed.syncStatus === 'Healthy' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {primaryFeed.platform} ({primaryFeed.syncStatus})
                            </span>
                            <div className="mt-0.5 text-slate-500 tabular-nums">
                              {primaryFeed.lastSyncedAt
                                ? new Date(primaryFeed.lastSyncedAt).toLocaleString('en-IN')
                                : 'Pending sync'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-500">No feed linked</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            prop.status === 'Active_Monitoring'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              prop.status === 'Active_Monitoring' ? 'bg-emerald-600' : 'bg-amber-500'
                            }`}
                          />
                          {prop.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                        <button
                          onClick={() => handlePropertyAction(prop._id, { triggerSync: true })}
                          disabled={syncingId === prop._id}
                          className="btn-secondary min-h-8 px-2.5 py-1 text-xs"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${syncingId === prop._id ? 'animate-spin' : ''}`} />
                          Sync
                        </button>
                        <button
                          onClick={() =>
                            handlePropertyAction(prop._id, {
                              status: prop.status === 'Active_Monitoring' ? 'Paused' : 'Active_Monitoring',
                            })
                          }
                          className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-200"
                        >
                          {prop.status === 'Active_Monitoring' ? 'Pause' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: POLICIES LEDGER */}
      {isSuperAdmin && activeTab === 'policies' && (
        <div className="space-y-4">
          {confirmRefundPolicy && (
            <div className="surface-card flex flex-col gap-3 border-rose-200 bg-rose-50/70 p-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1 space-y-2">
                <p className="text-xs font-semibold text-rose-900">
                  Issue full Razorpay refund for {confirmRefundPolicy.policyNumber} ({formatINR(confirmRefundPolicy.totalPremium)})?
                </p>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Optional cancellation/refund reason..."
                  className="field-control bg-white text-xs"
                />
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRefundPolicy(null);
                    setRefundReason('');
                  }}
                  disabled={Boolean(refundingPolicyId)}
                  className="btn-secondary min-h-9 px-3 py-1.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleRefundPolicy(confirmRefundPolicy)}
                  disabled={refundingPolicyId === confirmRefundPolicy._id}
                  className="inline-flex min-h-9 items-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {refundingPolicyId === confirmRefundPolicy._id ? 'Refunding...' : 'Confirm Refund'}
                </button>
              </div>
            </div>
          )}

          <div className="table-shell">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="table-head">
                  <th className="px-4 py-3.5">Policy #</th>
                  <th className="px-4 py-3.5">Property &amp; Host</th>
                  <th className="px-4 py-3.5">Stay Window</th>
                  <th className="px-4 py-3.5">Tier &amp; Limit</th>
                  <th className="px-4 py-3.5">Premium</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {policies.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                      No policies issued yet.
                    </td>
                  </tr>
                ) : (
                  policies.map((pol) => (
                    <tr key={pol._id} className="table-row">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                        {pol.policyNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900">{pol.propertyId?.title}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{pol.hostId?.fullName}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 tabular-nums">
                        <div>
                          {new Date(pol.checkInDate).toLocaleDateString('en-IN')} →{' '}
                          {new Date(pol.checkOutDate).toLocaleDateString('en-IN')}
                        </div>
                        <div className="mt-0.5 text-slate-500">{pol.totalNights} nights</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-medium text-slate-800">{pol.coverageTier}</div>
                        <div className="mt-0.5 text-slate-500 tabular-nums">
                          Cap: {formatINR(pol.coverageLimit)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-950 tabular-nums">
                        {formatINR(pol.totalPremium)}{' '}
                        <span className="text-xs font-normal text-slate-500">{pol.currency}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            pol.status === 'Active'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : pol.status === 'Canceled_Refunded' || pol.status === 'Payment_Failed'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              pol.status === 'Active'
                                ? 'bg-emerald-600'
                                : pol.status === 'Canceled_Refunded' || pol.status === 'Payment_Failed'
                                ? 'bg-rose-600'
                                : 'bg-slate-400'
                            }`}
                          />
                          {pol.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {pol.status === 'Active' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmRefundPolicy(pol);
                              setRefundReason('');
                            }}
                            disabled={refundingPolicyId === pol._id}
                            className="inline-flex min-h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            Cancel &amp; Refund
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: USERS & ROLE MANAGEMENT */}
      {isSuperAdmin && activeTab === 'users' && overview && (
        <div className="table-shell">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-4 py-3.5">Current Role</th>
                <th className="px-4 py-3.5 text-right">Governance Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.users.map((u) => {
                const acctStatus = u.accountStatus || 'active';
                const isSelf = u._id === (currentUser?._id || currentUser?.id);
                return (
                  <tr key={u._id} className="table-row">
                    <td className="px-4 py-3.5 font-medium text-slate-900">{u.fullName}</td>
                    <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          acctStatus === 'suspended'
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : acctStatus === 'under_review'
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            acctStatus === 'suspended'
                              ? 'bg-rose-600'
                              : acctStatus === 'under_review'
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                        />
                        {acctStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium uppercase text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        aria-label={`Change role for ${u.fullName}`}
                        className="field-control inline-flex w-auto px-3 py-1.5 text-xs"
                      >
                        <option value="host">Host</option>
                        <option value="adjuster">Adjuster</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          handleAccountStatusChange(
                            u._id,
                            acctStatus === 'suspended' ? 'active' : 'suspended'
                          )
                        }
                        className={`inline-flex min-h-8 items-center rounded-lg border px-2.5 py-1 text-xs font-medium disabled:opacity-40 ${
                          acctStatus === 'suspended'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {acctStatus === 'suspended' ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: AUDIT LOGS */}
      {isSuperAdmin && activeTab === 'audit-logs' && (
        <div className="table-shell">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-4 py-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((entry) => (
                  <tr key={entry._id} className="table-row align-top">
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 tabular-nums">
                      {entry.createdAt ? new Date(entry.createdAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">
                        {entry.actorId?.fullName || entry.actorId?.name || entry.actorId?.email || 'Unknown actor'}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">{entry.actorRole}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {entry.targetLabel || entry.targetType}
                    </td>
                    <td className="max-w-md whitespace-normal px-4 py-3.5 text-xs text-slate-600">
                      {entry.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
