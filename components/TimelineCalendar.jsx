'use client';
import { useEffect, useState } from 'react';
import { formatINR } from '@/lib/currency';

export default function TimelineCalendar({ properties, policies, ownerBlocks }) {
  const [days, setDays] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      const generatedDays = Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setUTCHours(0, 0, 0, 0);
        d.setUTCDate(d.getUTCDate() + i);
        return d;
      });
      if (active) setDays(generatedDays);
    });
    return () => {
      active = false;
    };
  }, []);

  const getDayStatus = (propertyId, dayDate) => {
    const t = dayDate.getTime();

    const matchedPolicy = policies.find((p) => {
      const pid = p.propertyId?._id || p.propertyId;
      const start = new Date(p.checkInDate).getTime();
      const end = new Date(p.checkOutDate).getTime();
      return pid === propertyId && t >= start && t < end;
    });

    if (matchedPolicy) {
      return {
        type: matchedPolicy.status,
        label: `${matchedPolicy.policyNumber} (${formatINR(matchedPolicy.totalPremium)})`,
      };
    }

    const matchedBlock = ownerBlocks.find((b) => {
      const pid = b.propertyId?._id || b.propertyId;
      const start = new Date(b.startDate).getTime();
      const end = new Date(b.endDate).getTime();
      return pid === propertyId && t >= start && t < end;
    });

    if (matchedBlock) {
      return { type: 'OWNER_BLOCK', label: 'Owner Block (₹0)' };
    }

    return { type: 'VACANT', label: 'Vacant (₹0)' };
  };

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            14-Day Property Protection Timeline
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Live sync from connected Airbnb, Vrbo, Booking &amp; Direct calendars
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-700" /> Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm border border-sky-300 bg-sky-200" /> Scheduled
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm border border-rose-300 bg-rose-200" /> Payment Failed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-300" /> Owner Block (₹0)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse text-left">
          <thead>
            <tr className="table-head">
              <th className="sticky left-0 z-10 min-w-[200px] border-r border-slate-200/80 bg-slate-50/95 px-5 py-3 font-semibold backdrop-blur-xs">
                Property
              </th>
              {days.map((d, idx) => (
                <th
                  key={d.toISOString()}
                  className={`min-w-[52px] px-1.5 py-2.5 text-center font-medium ${
                    idx === 0 ? 'bg-emerald-50/60 text-emerald-800' : ''
                  }`}
                >
                  <div className="text-[10px] uppercase">
                    {d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-800 tabular-nums">
                    {d.getUTCDate()}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {properties.length === 0 ? (
              <tr>
                <td colSpan={days.length + 1 || 15} className="px-6 py-14 text-center text-sm text-slate-500">
                  No properties added yet. Click &quot;Add Property&quot; above to connect your first calendar.
                </td>
              </tr>
            ) : (
              properties.map((prop) => (
                <tr key={prop._id} className="group transition-colors hover:bg-slate-50/70">
                  <td className="sticky left-0 z-10 border-r border-slate-200/80 bg-white px-5 py-3.5 group-hover:bg-slate-50/95">
                    <div className="truncate font-medium text-slate-900">{prop.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{prop.coverageTier} Tier</div>
                  </td>
                  {days.map((d, idx) => {
                    const cell = getDayStatus(prop._id, d);
                    let cellClasses = 'border-slate-200/80 bg-slate-100/80';
                    if (cell.type === 'Active') cellClasses = 'border-emerald-700 bg-emerald-700';
                    else if (cell.type === 'Scheduled') cellClasses = 'border-sky-300 bg-sky-200';
                    else if (cell.type === 'Payment_Failed') cellClasses = 'border-rose-300 bg-rose-200';
                    else if (cell.type === 'OWNER_BLOCK') cellClasses = 'border-slate-300 bg-slate-300';

                    return (
                      <td
                        key={d.toISOString()}
                        className={`p-1.5 text-center ${idx === 0 ? 'bg-emerald-50/20' : ''}`}
                        title={cell.label}
                      >
                        <div
                          className={`h-7 rounded-md border ${cellClasses} transition-transform duration-150 hover:scale-[1.06]`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
