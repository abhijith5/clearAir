import React, { useState } from 'react';

function GeometricRing({ percentage, colorClass, strokeColor, label, valueText, subtitle, active, onSelect }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const offset = circumference * (1 - clamped / 100);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition ${
        active
          ? 'border-zinc-400 bg-zinc-100/80 dark:border-zinc-600 dark:bg-zinc-900'
          : 'border-zinc-200/80 bg-zinc-50/70 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
      }`}
    >
      <div className="relative h-14 w-14 shrink-0">
        <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90">
          {/* Outer geometric hexagon frame */}
          <polygon
            points="30,3 53,16.5 53,43.5 30,57 7,43.5 7,16.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-zinc-200 dark:text-zinc-800"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            className="text-zinc-200 dark:text-zinc-800"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-[11px] font-bold ${colorClass}`}>{Math.round(clamped)}%</span>
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</p>
        <p className={`mt-0.5 text-sm font-bold ${colorClass}`}>{valueText}</p>
        <p className="mt-0.5 truncate text-[10px] text-zinc-400 dark:text-zinc-500">{subtitle}</p>
      </div>
    </button>
  );
}

export default function ImpactTracker({ plan, adoptedIds, onAdoptAll, onResetAdopted }) {
  const [focusedMetric, setFocusedMetric] = useState(null);

  if (!plan) return null;

  const allItems = [
    ...(plan.dailyRoutines || []),
    ...(plan.indoorHacks || []),
    ...(plan.sustainableAlternatives || []),
  ];

  const adoptedItems = allItems.filter((item) => adoptedIds.includes(item.id));

  const rawExposureReduction = adoptedItems.reduce(
    (sum, item) => sum + (item.exposureReductionPct || 0),
    0
  );
  const exposureReduction = Math.min(85, rawExposureReduction);

  const co2Saved = adoptedItems
    .reduce((sum, item) => sum + (item.co2SavedKg || 0), 0)
    .toFixed(1);

  const co2Pct = Math.min(100, Math.round((Number(co2Saved) / 14) * 100));
  const habitsPct = allItems.length ? Math.round((adoptedItems.length / allItems.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Today&apos;s Impact
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {plan.mode === 'gemini' ? 'Gemini AI' : 'Smart Engine'}
            </span>
          </div>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {plan.summary}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {adoptedIds.length < allItems.length ? (
            <button
              type="button"
              onClick={() => onAdoptAll(allItems.map((i) => i.id))}
              className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/15 dark:text-emerald-300"
            >
              Adopt All ({allItems.length})
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetAdopted}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <GeometricRing
          percentage={exposureReduction}
          colorClass="text-emerald-600 dark:text-emerald-400"
          strokeColor="#10b981"
          label="PM2.5 Exposure Cut"
          valueText={`${exposureReduction}%`}
          subtitle={`${adoptedItems.length} active shields`}
          active={focusedMetric === 'exposure'}
          onSelect={() => setFocusedMetric(focusedMetric === 'exposure' ? null : 'exposure')}
        />

        <GeometricRing
          percentage={co2Pct}
          colorClass="text-sky-600 dark:text-sky-400"
          strokeColor="#0ea5e9"
          label="Emissions Avoided"
          valueText={`${co2Saved} kg CO₂e`}
          subtitle="Daily local NOx cut"
          active={focusedMetric === 'co2'}
          onSelect={() => setFocusedMetric(focusedMetric === 'co2' ? null : 'co2')}
        />

        <GeometricRing
          percentage={habitsPct}
          colorClass="text-amber-600 dark:text-amber-400"
          strokeColor="#f59e0b"
          label="Habits Adopted"
          valueText={`${adoptedItems.length} / ${allItems.length}`}
          subtitle="Tap cards below to toggle"
          active={focusedMetric === 'habits'}
          onSelect={() => setFocusedMetric(focusedMetric === 'habits' ? null : 'habits')}
        />
      </div>

      {focusedMetric && (
        <div className="mt-3 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300">
          {focusedMetric === 'exposure' &&
            `Your ${adoptedItems.length} adopted actions lower indoor and commute PM2.5 inhalation by ${exposureReduction}% today (capped at 85% realistic filtration).`}
          {focusedMetric === 'co2' &&
            `Avoiding ${co2Saved} kg CO₂e today reduces local nitrogen oxides and winter inversion trapping in your neighborhood.`}
          {focusedMetric === 'habits' &&
            `${adoptedItems.length} of ${allItems.length} recommended actions active. Toggle individual cards below to customize your routine.`}
        </div>
      )}
    </div>
  );
}
