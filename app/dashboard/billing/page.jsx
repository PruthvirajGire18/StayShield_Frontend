'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreditCard, IndianRupee, ShieldCheck, Landmark, Smartphone, Pencil, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import { KpiGridSkeleton, TableSkeleton } from '@/components/Skeletons';
import { useToast } from '@/components/ToastProvider';
import { formatINR } from '@/lib/currency';

export default function BillingPage() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState('');
  const [gatewayStatus, setGatewayStatus] = useState('Checking');

  const [payoutMethod, setPayoutMethod] = useState({ configured: false });
  const [editingPayout, setEditingPayout] = useState(false);
  const [savingPayout, setSavingPayout] = useState(false);
  const [payoutError, setPayoutError] = useState('');
  const [payoutForm, setPayoutForm] = useState({
    methodType: 'UPI',
    upiId: '',
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
  });

  const loadBillingData = useCallback(async (isActive = () => true) => {
    try {
      const [txRes, payoutRes] = await Promise.all([
        api.get('/billing/transactions'),
        api.get('/billing/payout-method'),
      ]);
      if (!isActive()) return;
      setTransactions(txRes.data.data || []);
      setGatewayStatus(txRes.data.gatewayStatus || 'Unavailable');

      const pm = payoutRes.data?.data || { configured: false };
      setPayoutMethod(pm);
      if (pm.configured) {
        setPayoutForm({
          methodType: pm.methodType || 'UPI',
          upiId: pm.upiId || '',
          accountHolderName: pm.accountHolderName || '',
          bankName: pm.bankName || '',
          accountNumber: '',
          ifscCode: pm.ifscCode || '',
        });
      }
      setError('');
    } catch (err) {
      if (!isActive()) return;
      setError(err.response?.data?.message || 'Unable to load transaction ledger');
      setGatewayStatus('Unavailable');
    } finally {
      if (isActive()) setLoadingPage(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => loadBillingData(() => active));
    return () => {
      active = false;
    };
  }, [loadBillingData]);

  const handleSavePayoutMethod = async (e) => {
    e.preventDefault();
    setPayoutError('');
    setSavingPayout(true);
    try {
      const payload =
        payoutForm.methodType === 'UPI'
          ? {
              methodType: 'UPI',
              upiId: payoutForm.upiId.trim(),
              accountHolderName: payoutForm.accountHolderName.trim(),
            }
          : {
              methodType: 'Bank',
              accountHolderName: payoutForm.accountHolderName.trim(),
              bankName: payoutForm.bankName.trim(),
              accountNumber: payoutForm.accountNumber.trim(),
              ifscCode: payoutForm.ifscCode.trim().toUpperCase(),
            };

      const res = await api.put('/billing/payout-method', payload);
      const saved = res.data.data;
      setPayoutMethod(saved);
      setPayoutForm((prev) => ({ ...prev, accountNumber: '' }));
      setEditingPayout(false);
      toast({
        type: 'success',
        title: 'Payout method saved',
        message: 'Approved claim payouts will be transferred to this account.',
      });
    } catch (err) {
      setPayoutError(err.response?.data?.message || 'Could not save payout method');
    } finally {
      setSavingPayout(false);
    }
  };

  const totals = useMemo(() => transactions.reduce(
    (result, transaction) => {
      if (transaction.status === 'Success' && transaction.type === 'CHARGE') {
        result.premiums += transaction.amount;
      }
      if (transaction.status === 'Success' && transaction.type === 'REFUND') {
        result.premiums -= transaction.amount;
      }
      if (transaction.status === 'Success' && transaction.type === 'PAYOUT') {
        result.payouts += transaction.amount;
      }
      return result;
    },
    { premiums: 0, payouts: 0 }
  ), [transactions]);

  const summaryCards = [
    { label: 'Total Premium Paid', value: formatINR(totals.premiums), icon: CreditCard },
    { label: 'Claim Payouts Received', value: formatINR(totals.payouts), icon: IndianRupee },
    { label: 'Razorpay Gateway Status', value: gatewayStatus, icon: ShieldCheck, isGateway: true },
  ];

  const statusClass = (status) => {
    if (status === 'Success') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Pending') return 'border-amber-200 bg-amber-50 text-amber-800';
    return 'border-rose-200 bg-rose-50 text-rose-700';
  };

  const statusDot = (status) => {
    if (status === 'Success') return 'bg-emerald-600';
    if (status === 'Pending') return 'bg-amber-500';
    return 'bg-rose-600';
  };

  const typeClass = (type) => {
    if (type === 'PAYOUT') return 'border-emerald-200 bg-emerald-50/70 text-emerald-800';
    if (type === 'REFUND') return 'border-sky-200 bg-sky-50 text-sky-800';
    return 'border-slate-200 bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200/80 pb-5">
        <p className="section-eyebrow">Financials</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Billing &amp; Ledger
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Manage your payout destination for approved claims and review verified INR transactions.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loadingPage ? (
        <>
          <KpiGridSkeleton count={3} colsClass="sm:grid-cols-3" />
          <TableSkeleton rows={4} cols={6} />
        </>
      ) : (
        <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="surface-card flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <div className="mt-2 flex items-center gap-2">
                  {card.isGateway && (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        gatewayStatus === 'Configured'
                          ? 'bg-emerald-600'
                          : gatewayStatus === 'Checking'
                          ? 'bg-amber-500'
                          : 'bg-rose-600'
                      }`}
                    />
                  )}
                  <p className="text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                    {card.value}
                  </p>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Host Payout Method Card */}
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-slate-950">
                Claim Payout Destination
              </h2>
              {payoutMethod.configured ? (
                <span className="status-positive">
                  <CheckCircle2 className="h-3 w-3" /> Saved
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  Not configured
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Adjusters transfer approved damage claim payouts directly to this UPI ID or Bank account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPayoutError('');
              setEditingPayout((prev) => !prev);
            }}
            className={editingPayout ? 'btn-secondary' : 'btn-primary'}
          >
            <Pencil className="h-3.5 w-3.5" />
            {editingPayout ? 'Cancel' : payoutMethod.configured ? 'Update Payout Method' : 'Add Bank / UPI'}
          </button>
        </div>

        {!editingPayout && payoutMethod.configured && (
          <div className="mt-4 flex flex-wrap items-center gap-6 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              {payoutMethod.methodType === 'UPI' ? (
                <Smartphone className="h-4 w-4 text-emerald-700" />
              ) : (
                <Landmark className="h-4 w-4 text-emerald-700" />
              )}
              <span>{payoutMethod.methodType === 'UPI' ? 'UPI Transfer' : 'Bank Account (NEFT / IMPS)'}</span>
            </div>

            {payoutMethod.methodType === 'UPI' ? (
              <div>
                <span className="text-slate-500">UPI ID: </span>
                <span className="font-mono font-semibold text-slate-900">{payoutMethod.upiId}</span>
              </div>
            ) : (
              <>
                <div>
                  <span className="text-slate-500">Holder: </span>
                  <span className="font-medium text-slate-900">{payoutMethod.accountHolderName}</span>
                </div>
                {payoutMethod.bankName && (
                  <div>
                    <span className="text-slate-500">Bank: </span>
                    <span className="font-medium text-slate-900">{payoutMethod.bankName}</span>
                  </div>
                )}
                <div>
                  <span className="text-slate-500">Account: </span>
                  <span className="font-mono font-semibold text-slate-900">
                    ••••{payoutMethod.accountNumberLast4}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">IFSC: </span>
                  <span className="font-mono font-semibold text-slate-900">{payoutMethod.ifscCode}</span>
                </div>
              </>
            )}
          </div>
        )}

        {editingPayout && (
          <form onSubmit={handleSavePayoutMethod} className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            {payoutError && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {payoutError}
              </div>
            )}

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
              {[
                { id: 'UPI', label: 'UPI ID', icon: Smartphone },
                { id: 'Bank', label: 'Bank Account', icon: Landmark },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = payoutForm.methodType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPayoutForm((prev) => ({ ...prev, methodType: opt.id }))}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {payoutForm.methodType === 'UPI' ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">UPI ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="rohan@okicici"
                    value={payoutForm.upiId}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, upiId: e.target.value }))}
                    className="field-control font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Beneficiary Name</label>
                  <input
                    type="text"
                    placeholder="Rohan Sharma"
                    value={payoutForm.accountHolderName}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, accountHolderName: e.target.value }))}
                    className="field-control"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Account Holder Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Rohan Sharma"
                    value={payoutForm.accountHolderName}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, accountHolderName: e.target.value }))}
                    className="field-control"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Bank Name</label>
                  <input
                    type="text"
                    placeholder="HDFC Bank"
                    value={payoutForm.bankName}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, bankName: e.target.value }))}
                    className="field-control"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Bank Account Number *</label>
                  <input
                    type="text"
                    required
                    placeholder={
                      payoutMethod.accountNumberLast4
                        ? `Re-enter full account number (ending ${payoutMethod.accountNumberLast4})`
                        : '6 to 20 digit account number'
                    }
                    value={payoutForm.accountNumber}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, accountNumber: e.target.value }))}
                    className="field-control font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">IFSC Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={11}
                    placeholder="HDFC0001234"
                    value={payoutForm.ifscCode}
                    onChange={(e) => setPayoutForm((prev) => ({ ...prev, ifscCode: e.target.value.toUpperCase() }))}
                    className="field-control font-mono uppercase"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button type="submit" disabled={savingPayout} className="btn-primary">
                {savingPayout ? 'Saving...' : 'Save Payout Method'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="table-shell">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="table-head">
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5">Reference / Payment ID</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center text-sm text-slate-500">
                  No transactions recorded yet.
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => (
                <tr key={transaction._id} className="table-row">
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                    {new Date(transaction.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${typeClass(
                        transaction.type
                      )}`}
                    >
                      {transaction.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    <div>{transaction.description}</div>
                    {transaction.policyId?.policyNumber && (
                      <div className="mt-0.5 font-mono text-xs text-slate-500">
                        {transaction.policyId.policyNumber}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                    {transaction.payoutReferenceId || transaction.razorpayPaymentId || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass(
                        transaction.status
                      )}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot(transaction.status)}`} />
                      {transaction.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-950 tabular-nums">
                    {formatINR(transaction.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
        </>
      )}
    </div>
  );
}
