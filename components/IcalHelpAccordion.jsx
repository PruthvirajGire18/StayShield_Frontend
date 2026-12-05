'use client';
import { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

const PLATFORM_GUIDES = {
  Airbnb: [
    'Open your Airbnb Host Dashboard and select your listing.',
    'Go to Calendar → Availability (or Pricing & availability) → Calendar sync.',
    'Click Export calendar and copy the .ics link.',
  ],
  Vrbo: [
    'Open your Vrbo Owner Dashboard and choose the property.',
    'Go to Calendar → Import/Export → Export Calendar.',
    'Copy the iCalendar (.ics) URL provided.',
  ],
  Booking: [
    'Log into the Booking.com Extranet for your property.',
    'Navigate to Rates & Availability → Calendar sync (or Sync calendars).',
    'Select Export calendar and copy the generated .ics URL.',
  ],
  Direct: [
    'Open Google Calendar on desktop and click Settings (gear icon) next to your booking calendar.',
    'Scroll to Integrate calendar and copy the "Secret address in iCal format" (.ics URL).',
    'Tip: For all-day Google Calendar events, end date is exclusive (e.g., Dec 4–7 all-day = 4 nights Dec 4→8).',
  ],
};

export default function IcalHelpAccordion({ platform = 'Airbnb' }) {
  const [open, setOpen] = useState(false);
  const steps = PLATFORM_GUIDES[platform] || PLATFORM_GUIDES.Airbnb;
  const label = platform === 'Direct' ? 'Direct / Google Calendar' : platform;

  return (
    <div className="rounded-lg border border-slate-200/90 bg-slate-50/70">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:text-slate-950"
      >
        <span className="flex items-center gap-1.5">
          <HelpCircle className="h-3.5 w-3.5 text-emerald-700" />
          Where do I find my {label} .ics link?
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ol className="space-y-1.5 border-t border-slate-200/80 px-3 py-2.5 text-[11px] leading-5 text-slate-600">
          {steps.map((step, index) => (
            <li key={index} className="flex gap-2">
              <span className="font-mono font-semibold text-emerald-700">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
