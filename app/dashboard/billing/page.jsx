'use client';
import { useEffect, useMemo, useState } from 'react';
import { CreditCard, IndianRupee, ShieldCheck } from 'lucide-react';
import api from '@/lib/api';
import { formatINR } from '@/lib/currency';

export default function BillingPage() {
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [gatewayStatus, setGatewayStatus] = useState('Checking');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get('/billing/transactions');
        setTransactions(response.data.data || []);
        setGatewayStatus(response.data.gatewayStatus || 'Unavailable');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load transaction ledger');
        setGatewayStatus('Unavailable');
      }
    };

    fetchTransactions();
  }, []);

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
    {
      label: 'Razorpay Gateway Status',
      value: gatewayStatus,
      icon: ShieldCheck,
    },
  ];

  const statusClass = (status) => {
    if (status === 'Success') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    if (status === 'Pending') return 'border-amber-200 bg-amber-50 text-amber-800';
    return 'border-rose-200 bg-rose-50 text-rose-700';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Billing & Ledger</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Review premium payments and claim payouts recorded for your account.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="surface-card flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{card.value}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="table-shell">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="table-head">
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5">Razorpay Payment ID</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                  No transactions recorded yet.
                </td>
              </tr>
            ) : transactions.map((transaction) => (
              <tr key={transaction._id} className="table-row">
                <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                  {new Date(transaction.createdAt).toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-4 font-semibold text-slate-800">{transaction.type}</td>
                <td className="px-4 py-4 text-slate-700">
                  {transaction.description}
                  {transaction.policyId?.policyNumber && (
                    <div className="mt-1 text-xs text-slate-500">{transaction.policyId.policyNumber}</div>
                  )}
                </td>
                <td className="px-4 py-4 font-mono text-xs text-slate-600">
                  {transaction.razorpayPaymentId || '—'}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClass(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right font-semibold text-slate-900 tabular-nums">
                  {formatINR(transaction.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
