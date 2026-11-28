import React, { useState } from 'react';
import {
  Clock,
  Home,
  Sprout,
  Activity,
  ArrowRight,
  Wind,
  Thermometer,
  Droplets,
} from 'lucide-react';
import { getAqiMeta } from '../services/airQualityService';

const TABS = [
  { id: 'routines', label: 'Daily Routine', icon: Clock },
  { id: 'hacks', label: 'Indoor Air', icon: Home },
  { id: 'alternatives', label: 'Sustainable Swaps', icon: Sprout },
  { id: 'summary', label: 'Air Quality Summary', icon: Activity },
];

function GeometricAdoptBadge({ adopted }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
        adopted
          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          : 'bg-zinc-200/60 text-zinc-600 group-hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-zinc-700'
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
        <polygon
          points="8,1.5 14,5 14,11 8,14.5 2,11 2,5"
          fill={adopted ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
          className="transition-all duration-200"
        />
        {adopted && (
          <path
            d="M5.5 8.2L7.2 9.8L10.6 6.4"
            fill="none"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-zinc-950"
          />
        )}
      </svg>
      <span>{adopted ? 'Adopted' : 'Adopt'}</span>
    </span>
  );
}

export default function PlanWorkspace({ plan, airQuality, adoptedIds, onToggleAdopt, loading }) {
  const [activeTab, setActiveTab] = useState('routines');

  if (loading) {
    return (
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="grid gap-3 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* Minimal Segmented Tabs (horizontally scrollable on mobile) */}
      <div className="flex gap-1 overflow-x-auto border-b border-zinc-200 pb-3 dark:border-zinc-800">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Daily Routines */}
      {activeTab === 'routines' && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(plan.dailyRoutines || []).map((item) => {
            const adopted = adoptedIds.includes(item.id);
            return (
              <article
                key={item.id}
                onClick={() => onToggleAdopt(item.id)}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 transition active:scale-[0.99] ${
                  adopted
                    ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
                    : 'border-zinc-200/80 bg-zinc-50/50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {item.timeSlot}
                    </span>
                    <GeometricAdoptBadge adopted={adopted} />
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {item.action}
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-zinc-200/70 pt-3 text-[11px] dark:border-zinc-800">
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Health:</span>{' '}
                    {item.healthImpact}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Emission:</span>{' '}
                    {item.emissionImpact}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      -{item.exposureReductionPct}% PM2.5
                    </span>
                    <span className="text-sky-600 dark:text-sky-400">
                      -{item.co2SavedKg} kg CO₂e
                    </span>
                    <span>Effort: {item.effort}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab 2: Indoor Air Quality Hacks */}
      {activeTab === 'hacks' && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(plan.indoorHacks || []).map((hack) => {
            const adopted = adoptedIds.includes(hack.id);
            return (
              <article
                key={hack.id}
                onClick={() => onToggleAdopt(hack.id)}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 transition active:scale-[0.99] ${
                  adopted
                    ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
                    : 'border-zinc-200/80 bg-zinc-50/50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {hack.category}
                      </span>
                      <span className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                        {hack.costTier}
                      </span>
                    </div>

                    <GeometricAdoptBadge adopted={adopted} />
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
                    {hack.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {hack.steps}
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-zinc-200/70 pt-3 text-[11px] dark:border-zinc-800">
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Indoor:</span>{' '}
                    {hack.healthImpact}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Efficiency:</span>{' '}
                    {hack.emissionImpact}
                  </p>
                  <div className="pt-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    -{hack.exposureReductionPct}% Indoor Particle Load
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab 3: Sustainable Alternatives */}
      {activeTab === 'alternatives' && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(plan.sustainableAlternatives || []).map((alt) => {
            const adopted = adoptedIds.includes(alt.id);
            return (
              <article
                key={alt.id}
                onClick={() => onToggleAdopt(alt.id)}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 transition active:scale-[0.99] ${
                  adopted
                    ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
                    : 'border-zinc-200/80 bg-zinc-50/50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {alt.scope}
                    </span>

                    <GeometricAdoptBadge adopted={adopted} />
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
                    {alt.title}
                  </h3>

                  <div className="mt-2.5 space-y-1.5 rounded-lg border border-zinc-200/80 bg-white p-2.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-900/70">
                    <p className="text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-rose-600 dark:text-rose-300">
                        Instead of:
                      </span>{' '}
                      {alt.insteadOf}
                    </p>
                    <p className="flex items-start gap-1.5 text-zinc-700 dark:text-zinc-200">
                      <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-medium text-emerald-700 dark:text-emerald-300">
                          Switch to:
                        </strong>{' '}
                        {alt.switchTo}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-zinc-200/70 pt-3 text-[11px] dark:border-zinc-800">
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Impact:</span>{' '}
                    {alt.directImpact}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      Community:
                    </span>{' '}
                    {alt.communityRipple}
                  </p>
                  <div className="pt-1 text-[10px] font-medium text-sky-600 dark:text-sky-400">
                    -{alt.co2SavedKg} kg CO₂e / day per household
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {/* Tab 4: Air Quality Summary */}
      {activeTab === 'summary' && airQuality && (() => {
        const meta = getAqiMeta(airQuality.aqi);
        const hourly = airQuality.hourlyAqi || [airQuality.aqi];
        const peakAqi = Math.max(...hourly);
        const minAqi = Math.min(...hourly);
        const avgAqi = Math.round(hourly.reduce((s, v) => s + v, 0) / hourly.length);

        const pollutants = [
          {
            label: 'PM2.5',
            value: airQuality.pm25,
            unit: 'µg/m³',
            guide: 'WHO 24h guideline: 15 µg/m³',
            pct: Math.min(100, Math.round((airQuality.pm25 / 250) * 100)),
            barColor: 'bg-rose-500',
          },
          {
            label: 'PM10',
            value: airQuality.pm10,
            unit: 'µg/m³',
            guide: 'WHO 24h guideline: 45 µg/m³',
            pct: Math.min(100, Math.round((airQuality.pm10 / 350) * 100)),
            barColor: 'bg-amber-500',
          },
          {
            label: 'NO₂',
            value: airQuality.no2,
            unit: 'µg/m³',
            guide: 'WHO 24h guideline: 25 µg/m³',
            pct: Math.min(100, Math.round((airQuality.no2 / 100) * 100)),
            barColor: 'bg-sky-500',
          },
        ];

        return (
          <div className="mt-4 space-y-4">
            {/* Snapshot Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div>
                <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  {airQuality.city}
                  {airQuality.country ? `, ${airQuality.country}` : ''} • {airQuality.source}
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <span className={`text-2xl font-bold ${meta.color}`}>AQI {airQuality.aqi}</span>
                  <span
                    className={`rounded-full border ${meta.border} ${meta.bg} px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-300">{meta.advice}</p>
              </div>
            </div>

            {/* Pollutant Breakdown */}
            <div className="grid gap-3 md:grid-cols-3">
              {pollutants.map((p) => (
                <div
                  key={p.label}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {p.label}
                    </span>
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">
                      {p.value}{' '}
                      <span className="text-[10px] font-normal text-zinc-400">{p.unit}</span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${p.barColor}`}
                      style={{ width: `${Math.max(6, p.pct)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400">{p.guide}</p>
                </div>
              ))}
            </div>

            {/* Weather & 24h Outlook */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">
                  Atmospheric Conditions
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Thermometer className="h-3 w-3" /> Temp
                    </span>
                    <p className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                      {airQuality.tempC}°C
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Wind className="h-3 w-3" /> Wind
                    </span>
                    <p className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                      {airQuality.windKmh} km/h
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Droplets className="h-3 w-3" /> Humidity
                    </span>
                    <p className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                      {airQuality.humidity}%
                    </p>
                  </div>
                </div>
                <p className="mt-3 border-t border-zinc-200/70 pt-2.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                  Inversion Risk:{' '}
                  <strong className="text-zinc-900 dark:text-white">
                    {airQuality.inversionRisk}
                  </strong>
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">
                  24-Hour Outlook
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Lowest</span>
                    <p className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      {minAqi}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Average</span>
                    <p className="mt-0.5 font-semibold text-zinc-900 dark:text-white">{avgAqi}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Peak</span>
                    <p className="mt-0.5 font-semibold text-rose-600 dark:text-rose-400">
                      {peakAqi}
                    </p>
                  </div>
                </div>
                <p className="mt-3 border-t border-zinc-200/70 pt-2.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                  Best Ventilation:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {airQuality.bestVentilationWindow}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
