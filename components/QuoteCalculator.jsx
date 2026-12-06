'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator } from 'lucide-react';
import { formatINR } from '@/lib/currency';

const TIER_CONFIG = {
  Essential: { baseRate: 400, coverageLimit: 400000, liabilityLimit: 0, deductible: 8000 },
  Standard: { baseRate: 750, coverageLimit: 800000, liabilityLimit: 0, deductible: 0 },
  Premier: { baseRate: 1150, coverageLimit: 2000000, liabilityLimit: 500000, deductible: 0 },
};

const PROPERTY_TYPES = ['Apartment', 'Studio', 'Townhouse', 'Cabin', 'House', 'Villa'];

function computeQuote({ coverageTier, propertyType, hasPoolOrJacuzzi, estimatedContentsValue, totalNights }) {
  const tier = TIER_CONFIG[coverageTier] || TIER_CONFIG.Standard;

  let propMultiplier = 1.0;
  if (propertyType === 'Townhouse' || propertyType === 'Cabin') propMultiplier = 1.1;
  else if (propertyType === 'Villa' || propertyType === 'House') propMultiplier = 1.2;
  if (hasPoolOrJacuzzi) propMultiplier = 1.3;

  let durationMultiplier = 1.0;
  if (totalNights <= 2) durationMultiplier = 1.15;
  else if (totalNights >= 8 && totalNights <= 20) durationMultiplier = 0.95;
  else if (totalNights >= 21) durationMultiplier = 0.85;

  let valuationMultiplier = 1.0;
  if (estimatedContentsValue > 2000000) valuationMultiplier = 1.25;
  else if (estimatedContentsValue > 800000) valuationMultiplier = 1.1;

  const multiplier = Number((propMultiplier * durationMultiplier * valuationMultiplier).toFixed(3));
  const effectiveNightlyRate = Number((tier.baseRate * multiplier).toFixed(2));
  const totalPremium = Number((effectiveNightlyRate * totalNights).toFixed(2));

  return {
    ...tier,
    multiplier,
    effectiveNightlyRate,
    totalPremium,
  };
}

export default function QuoteCalculator({ isLoggedIn = false, dashboardHref = '/dashboard' }) {
  const [coverageTier, setCoverageTier] = useState('Standard');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [totalNights, setTotalNights] = useState(4);
  const [estimatedContentsValue, setEstimatedContentsValue] = useState(600000);
  const [hasPoolOrJacuzzi, setHasPoolOrJacuzzi] = useState(false);

  const quote = computeQuote({
    coverageTier,
    propertyType,
    hasPoolOrJacuzzi,
    estimatedContentsValue,
    totalNights,
  });

  return (
    <div className="surface-raised overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-950">Instant Stay Quote Calculator</h3>
            <p className="text-xs text-slate-500">Live underwriting estimate using StayShield&apos;s per-night formula</p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
          ₹0 on vacant &amp; owner-blocked nights
        </span>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">Coverage Tier</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(TIER_CONFIG).map((tierKey) => (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setCoverageTier(tierKey)}
                  className={`rounded-lg border px-3 py-2 text-left transition-all ${
                    coverageTier === tierKey
                      ? 'border-emerald-700 bg-emerald-50/70 text-emerald-900 ring-1 ring-emerald-700/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-semibold">{tierKey}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {formatINR(TIER_CONFIG[tierKey].baseRate)}/nt base
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-prop-type" className="mb-1.5 block text-xs font-medium text-slate-700">
                Property Type
              </label>
              <select
                id="calc-prop-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="field-control"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-contents" className="mb-1.5 block text-xs font-medium text-slate-700">
                Declared Contents Value
              </label>
              <select
                id="calc-contents"
                value={estimatedContentsValue}
                onChange={(e) => setEstimatedContentsValue(Number(e.target.value))}
                className="field-control"
              >
                <option value={500000}>Up to ₹8,00,000 (1.0×)</option>
                <option value={1200000}>₹8,00,001 – ₹20,00,000 (1.1×)</option>
                <option value={2500000}>Above ₹20,00,000 (1.25×)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="calc-nights" className="font-medium text-slate-700">
                  Guest Stay Length
                </label>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {totalNights} {totalNights === 1 ? 'night' : 'nights'}
                </span>
              </div>
              <input
                id="calc-nights"
                type="range"
                min={1}
                max={30}
                value={totalNights}
                onChange={(e) => setTotalNights(Number(e.target.value))}
                className="w-full cursor-pointer accent-emerald-700"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400 tabular-nums">
                <span>1 nt (1.15×)</span>
                <span>3–7 nts (1.0×)</span>
                <span>8–20 (0.95×)</span>
                <span>21+ (0.85×)</span>
              </div>
            </div>

            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={hasPoolOrJacuzzi}
                onChange={(e) => setHasPoolOrJacuzzi(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
              />
              Includes Pool or Jacuzzi (1.3× risk factor)
            </label>
          </div>
        </div>

        {/* Result Summary */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/80 p-5 lg:col-span-5">
          <div className="space-y-4">
            <div>
              <p className="section-eyebrow">Estimated Stay Premium</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
                  {formatINR(quote.totalPremium)}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  for {totalNights} {totalNights === 1 ? 'night' : 'nights'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {formatINR(quote.effectiveNightlyRate)}/night · Multiplier ×{quote.multiplier}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 border-y border-slate-200/80 py-3 text-xs">
              <div>
                <span className="text-[11px] text-slate-500">Damage Cap</span>
                <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {formatINR(quote.coverageLimit)}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Liability</span>
                <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {formatINR(quote.liabilityLimit)}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Deductible</span>
                <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {formatINR(quote.deductible)}
                </p>
              </div>
            </div>
          </div>

          <Link
            href={
              isLoggedIn
                ? dashboardHref === '/dashboard'
                  ? `/dashboard/properties?tier=${encodeURIComponent(coverageTier)}`
                  : dashboardHref
                : '/register'
            }
            className="btn-primary mt-5 w-full"
          >
            {isLoggedIn
              ? dashboardHref === '/dashboard'
                ? `Continue with ${coverageTier}`
                : 'Go to Dashboard'
              : `Start with ${coverageTier}`}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
