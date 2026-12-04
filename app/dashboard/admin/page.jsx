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
} from 'lucide-react';
import api from '@/lib/api';
import { formatINR } from '@/lib/currency';

export default function AdminWorkbenchPage() {
  const router = useRouter();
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
  const [submitting, setSubmitting] = useState(false);
  const [syncingId, setSyncingId] = useState(null);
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
        <div className="h-8 w-64 animate-pulse rounded-md bg-white" />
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
      const res = await api.patch(`/claims/admin/${selectedClaim._id}/adjudicate`, {
        status,
        approvedGrossAmount: Number(approvedGross || selectedClaim.totalClaimedAmount),
        adjusterNotes: notes,
      });
      setSelectedClaim(res.data.data);
      await fetchData(currentUser?.role);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      await fetchData(currentUser?.role);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handlePropertyAction = async (propertyId, payload) => {
    setSyncingId(propertyId);
    try {
      await api.patch(`/admin/properties/${propertyId}`, payload);
      await fetchData(currentUser?.role);
    } catch (err) {
      alert(err.response?.data?.message || 'Property action failed');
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

  return (
    <div className="space-y-6">
      {dataError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          {dataError}
        </div>
      )}
      {/* Header & Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {isSuperAdmin ? 'Super Admin & Underwriting Console' : 'Claims Adjudication Workbench'}
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {isSuperAdmin
              ? 'Adjudicate damage claims, monitor iCal feeds, audit policies, and manage user roles.'
              : 'Review submitted guest damage claims, inspect evidence, and approve payouts.'}
          </p>
        </div>

        {isSuperAdmin && overview && (
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
            <button
              onClick={() => setActiveTab('claims')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                activeTab === 'claims' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Claims</span> <span className="tabular-nums">{claims.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('properties')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                activeTab === 'properties' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Properties</span> <span className="tabular-nums">{properties.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('policies')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                activeTab === 'policies' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Policies</span> <span className="tabular-nums">{policies.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                activeTab === 'users' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Users</span> <span className="tabular-nums">{overview.users.length}</span>
            </button>
            <button
              onClick={() => setActiveTab('audit-logs')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                activeTab === 'audit-logs' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Audit Logs</span> <span className="tabular-nums">{auditLogs.length}</span>
            </button>
          </div>
        )}
      </div>

      {/* Super Admin Platform KPIs */}
      {isSuperAdmin && overview && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="surface-card flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Total Users</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">{overview.stats.totalUsers}</p>
            </div>
            <Users className="h-6 w-6 text-slate-600" />
          </div>
          <div className="surface-card flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Properties</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">{overview.stats.totalProperties}</p>
            </div>
            <Building2 className="h-6 w-6 text-slate-600" />
          </div>
          <div className="surface-card flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Active Policies</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                {overview.stats.activePolicies} / {overview.stats.totalPolicies}
              </p>
            </div>
            <ShieldCheck className="h-6 w-6 text-emerald-700" />
          </div>
          <div className="surface-card flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Premium Volume</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">{formatINR(overview.stats.totalPremiumVolume)}</p>
            </div>
            <IndianRupee className="h-6 w-6 text-slate-600" />
          </div>
          <div className="surface-card flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Approved Payouts</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">{formatINR(overview.stats.totalApprovedPayouts)}</p>
            </div>
            <AlertTriangle className="h-6 w-6 text-slate-600" />
          </div>
        </div>
      )}

      {/* TAB 1: CLAIMS ADJUDICATION */}
      {activeTab === 'claims' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'Submitted', 'Under_Review', 'Approved', 'Rejected'].map((st) => (
                <button
                  key={st}
                  onClick={() => setClaimFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    claimFilter === st
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-600 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search claim #, host, property..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field-control min-h-9 pl-9 pr-3 py-1.5 text-xs sm:w-64"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Claims Table */}
            <div className="table-shell lg:col-span-7">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="table-head">
                    <th className="py-3 px-4">Claim #</th>
                    <th className="py-3 px-4">Host & Property</th>
                    <th className="py-3 px-4">Claimed</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {filteredClaims.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-sm text-slate-500">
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
                        }}
                        className={`cursor-pointer transition-colors duration-200 hover:bg-slate-100/70 ${
                          selectedClaim?._id === clm._id ? 'bg-emerald-50' : ''
                        }`}
                      >
                        <td className="px-4 py-4 font-mono font-medium text-slate-800">{clm.claimNumber}</td>
                        <td className="px-4 py-4">
                          <div className="font-medium text-slate-900">{clm.propertyId?.title}</div>
                          <div className="mt-1 text-xs text-slate-500">{clm.hostId?.fullName}</div>
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-800 tabular-nums">{formatINR(clm.totalClaimedAmount)}</td>
                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            {clm.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right text-xs font-semibold text-emerald-700">
                          Inspect →
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Evidence & Payout Inspector */}
            <div className="surface-card space-y-4 p-5 lg:col-span-5">
              {!selectedClaim ? (
                <p className="py-12 text-center text-sm text-slate-500">Select a claim to inspect.</p>
              ) : (
                <div className="space-y-4">
                  <div className="border-b border-slate-200 pb-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-600">{selectedClaim.claimNumber}</span>
                      <span className="status-positive">
                        {selectedClaim.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">{selectedClaim.propertyId?.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 tabular-nums">
                      Policy Cap: {formatINR(selectedClaim.policyId?.coverageLimit)} · Deductible:{' '}
                      {formatINR(selectedClaim.policyId?.deductibleAmount || 0)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-600">Incident Report</p>
                    <p className="leading-6">{selectedClaim.description}</p>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">Damaged Items</p>
                    <ul className="space-y-1 text-sm">
                      {selectedClaim.damagedItems?.map((item, i) => (
                        <li key={i} className="flex justify-between gap-4 text-slate-700">
                          <span>{item.itemName}</span>
                          <span className="font-semibold text-slate-900 tabular-nums">{formatINR(item.estimatedCost)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Evidence Photos & Invoice */}
                  <div className="space-y-2.5 border-t border-slate-200 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Submitted Evidence</p>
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
                            className="flex items-center justify-between bg-slate-100/80 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                          >
                            <span className="flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5" /> Open Damage Photo #{idx + 1}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5" />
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
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100/70"
                      >
                        <span className="flex items-center gap-2 text-rose-700">
                          <FileText className="w-4 h-4" /> View Repair Quote / Invoice PDF
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-600" />
                      </a>
                    )}
                  </div>

                  {/* Adjudication Controls */}
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Approved Gross Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={approvedGross}
                        onChange={(e) => setApprovedGross(e.target.value)}
                        className="field-control tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Adjuster Notes</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="field-control"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAdjudicate('Approved')}
                        disabled={submitting}
                        className="btn-primary min-h-10 px-2 py-2 text-xs"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve Payout
                      </button>
                      <button
                        onClick={() => handleAdjudicate('Rejected')}
                        disabled={submitting}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-2 text-xs font-semibold text-rose-700 transition-all duration-200 hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                      >
                        <XCircle className="w-4 h-4" /> Reject Claim
                      </button>
                    </div>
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
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="table-head">
                <th className="py-3.5 px-4">Property</th>
                <th className="py-3.5 px-4">Host</th>
                <th className="py-3.5 px-4">Tier & Rate</th>
                <th className="py-3.5 px-4">iCal Feeds</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {properties.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                    No properties onboarded yet.
                  </td>
                </tr>
              ) : (
                properties.map((prop) => {
                  const primaryFeed = prop.calendarFeeds?.[0];
                  return (
                    <tr key={prop._id} className="table-row">
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">{prop.title}</div>
                        <div className="mt-1 text-xs text-slate-600">
                          {prop.propertyType} · {prop.address?.city}, {prop.address?.state}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-800">{prop.hostId?.fullName || 'Unknown'}</div>
                        <div className="mt-1 text-xs text-slate-500">{prop.hostId?.email}</div>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <div className="font-medium text-slate-800">{prop.coverageTier}</div>
                        <div className="mt-1 text-slate-600 tabular-nums">{formatINR(prop.baseNightlyRate)}/night</div>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        {primaryFeed ? (
                          <div>
                            <span
                              className={`font-semibold ${
                                primaryFeed.syncStatus === 'Healthy' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {primaryFeed.platform} ({primaryFeed.syncStatus})
                            </span>
                            <div className="mt-1 text-slate-500 tabular-nums">
                              {primaryFeed.lastSyncedAt
                                ? new Date(primaryFeed.lastSyncedAt).toLocaleString()
                                : 'Pending sync'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-500">No feed linked</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                            prop.status === 'Active_Monitoring'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {prop.status}
                        </span>
                      </td>
                      <td className="space-x-2 px-4 py-4 text-right">
                        <button
                          onClick={() => handlePropertyAction(prop._id, { triggerSync: true })}
                          disabled={syncingId === prop._id}
                          className="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-700/30"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${syncingId === prop._id ? 'animate-spin' : ''}`} />
                          Sync
                        </button>
                        <button
                          onClick={() =>
                            handlePropertyAction(prop._id, {
                              status: prop.status === 'Active_Monitoring' ? 'Paused' : 'Active_Monitoring',
                            })
                          }
                          className="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-900 transition-all duration-200 hover:bg-slate-200"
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
        <div className="table-shell">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="table-head">
                <th className="py-3.5 px-4">Policy #</th>
                <th className="py-3.5 px-4">Property & Host</th>
                <th className="py-3.5 px-4">Stay Window</th>
                <th className="py-3.5 px-4">Tier & Limit</th>
                <th className="py-3.5 px-4">Premium</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {policies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                    No policies issued yet.
                  </td>
                </tr>
              ) : (
                policies.map((pol) => (
                  <tr key={pol._id} className="table-row">
                    <td className="px-4 py-4 font-mono font-medium text-slate-800">{pol.policyNumber}</td>
                    <td className="px-4 py-4">
                      <div className="font-medium text-slate-900">{pol.propertyId?.title}</div>
                      <div className="mt-1 text-xs text-slate-600">{pol.hostId?.fullName}</div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-700 tabular-nums">
                      <div>
                        {new Date(pol.checkInDate).toLocaleDateString()} →{' '}
                        {new Date(pol.checkOutDate).toLocaleDateString()}
                      </div>
                      <div className="mt-1 text-slate-500">{pol.totalNights} nights</div>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <div className="font-medium text-slate-800">{pol.coverageTier}</div>
                      <div className="mt-1 text-slate-600 tabular-nums">Cap: {formatINR(pol.coverageLimit)}</div>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-900 tabular-nums">
                      {formatINR(pol.totalPremium)} <span className="text-xs font-normal text-slate-600">{pol.currency}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                          pol.status === 'Active'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {pol.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: USERS & ROLE MANAGEMENT */}
      {isSuperAdmin && activeTab === 'users' && overview && (
        <div className="table-shell">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="table-head">
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Current Role</th>
                <th className="py-3.5 px-4 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {overview.users.map((u) => (
                <tr key={u._id} className="table-row">
                  <td className="px-4 py-4 font-medium text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-4 text-slate-600">{u.email}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium uppercase text-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="field-control inline-flex w-auto px-3 py-1.5 text-xs"
                    >
                      <option value="host">Host</option>
                      <option value="adjuster">Adjuster</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isSuperAdmin && activeTab === 'audit-logs' && (
        <div className="table-shell">
          <table className="w-full min-w-[760px] text-left border-collapse text-sm">
            <thead>
              <tr className="table-head">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Target</th>
                <th className="py-3.5 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-slate-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((entry) => (
                  <tr key={entry._id} className="table-row align-top">
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600 tabular-nums">
                      {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium text-slate-900">
                        {entry.actorId?.fullName || entry.actorId?.name || entry.actorId?.email || 'Unknown actor'}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{entry.actorRole}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {entry.targetLabel || entry.targetType}
                    </td>
                    <td className="max-w-md whitespace-normal px-4 py-4 text-slate-600">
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
