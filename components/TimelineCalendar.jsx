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
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h3 className="font-semibold tracking-tight text-slate-900">14-Day Property Protection Timeline</h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">Live sync from connected Airbnb / Vrbo calendars</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500"></span> Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-200"></span> Scheduled
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-300"></span> Owner Block (₹0)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse text-left">
          <thead>
            <tr className="table-head">
              <th className="min-w-[180px] px-4 py-3 font-semibold">Property</th>
              {days.map((d) => (
                <th key={d.toISOString()} className="min-w-[54px] px-2 py-2 text-center font-medium">
                  <div>{d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}</div>
                  <div className="font-semibold text-slate-800 tabular-nums">{d.getUTCDate()}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-sm">
            {properties.length === 0 ? (
              <tr>
                <td colSpan={days.length + 1 || 15} className="py-12 text-center text-slate-500">
                  No properties added yet. Click &quot;+ Add Property &amp; iCal&quot; to connect your calendar.
                </td>
              </tr>
            ) : (
              properties.map((prop) => (
                <tr key={prop._id} className="transition-colors duration-200 hover:bg-slate-50">
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    <div>{prop.title}</div>
                    <div className="mt-1 text-xs text-slate-500">{prop.coverageTier} Tier</div>
                  </td>
                  {days.map((d) => {
                    const cell = getDayStatus(prop._id, d);
                    let cellColor = 'bg-slate-100';
                    if (cell.type === 'Active') cellColor = 'bg-emerald-700';
                    else if (cell.type === 'Scheduled') cellColor = 'bg-sky-200';
                    else if (cell.type === 'Payment_Failed') cellColor = 'bg-rose-200';
                    else if (cell.type === 'OWNER_BLOCK') cellColor = 'bg-slate-300';

                    return (
                      <td key={d.toISOString()} className="p-1.5 text-center" title={cell.label}>
                        <div className={`h-6 rounded-md border border-slate-200 ${cellColor} transition-colors duration-200`} />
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

