import React, { useState } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import { getAqiMeta } from '../services/airQualityService';

const HOURS_LABELS = ['12a', '3a', '6a', '9a', '12p', '2p', '4p', '6p', '8p', '10p'];

function getStrokeColor(aqi) {
  if (aqi <= 50) return '#10b981';
  if (aqi <= 100) return '#f59e0b';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#f43f5e';
  if (aqi <= 300) return '#a855f7';
  return '#ef4444';
}

export default function AirQualityBanner({ airQuality, loading, locating, onRefresh }) {
  const [selectedHourIdx, setSelectedHourIdx] = useState(null);
  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  );

  if (!airQuality && !locating) return null;

  const isDetecting = Boolean(locating);
  const safeAq = airQuality || {
    city: 'Detecting location',
    country: '',
    aqi: 0,
    pm25: 0,
    windKmh: 0,
    inversionRisk: '...',
    no2: 0,
    bestVentilationWindow: '--',
    source: 'Locating',
    hourlyAqi: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };

  const hourly = safeAq.hourlyAqi || [];
  const activeAqi =
    selectedHourIdx !== null && hourly[selectedHourIdx] !== undefined
      ? hourly[selectedHourIdx]
      : safeAq.aqi;
  const meta = getAqiMeta(activeAqi);
  const maxHourly = Math.max(...hourly, 150);

  // Geometric SVG arc math (240-degree open gauge)
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 240 / 360;
  const arcLength = circumference * arcFraction;
  const ratio = Math.min(1, Math.max(0.04, activeAqi / 400));
  const dashOffset = arcLength * (1 - ratio);
  const strokeColor = getStrokeColor(activeAqi);

  // 12 geometric tick marks around the 240-degree arc
  const ticks = Array.from({ length: 13 }, (_, i) => {
    const angleDeg = 150 + (i / 12) * 240;
    const rad = (angleDeg * Math.PI) / 180;
    const inner = 39;
    const outer = 43;
    return {
      x1: 60 + inner * Math.cos(rad),
      y1: 60 + inner * Math.sin(rad),
      x2: 60 + outer * Math.cos(rad),
      y2: 60 + outer * Math.sin(rad),
    };
  });

  return (
    <section className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* Subtle geometric background grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035] dark:opacity-[0.05]"
      >
        <defs>
          <pattern id="geo-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="0" cy="0" r="1.2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#geo-grid)" />
      </svg>

      {/* Geometric Air-Radar Overlay while fetching current location */}
      {isDetecting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/85 backdrop-blur-xs dark:bg-zinc-950/85">
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-500/30 bg-white/95 px-5 py-3.5 shadow-sm dark:bg-zinc-900/95">
            <div className="relative flex h-12 w-12 items-center justify-center">
              {/* Expanding geometric radar rings */}
              <span className="absolute inset-0 animate-ping rounded-full border border-emerald-500/40" />
              <svg viewBox="0 0 48 48" className="h-12 w-12">
                <polygon
                  points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  className="text-emerald-500/35"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="18 10"
                  className="origin-center animate-spin text-emerald-500"
                  style={{ animationDuration: '3s' }}
                />
                {/* Drifting wind-stream lines */}
                <line
                  x1="14"
                  y1="20"
                  x2="28"
                  y2="20"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="animate-wind-sweep text-emerald-500"
                />
                <line
                  x1="18"
                  y1="25"
                  x2="32"
                  y2="25"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="animate-wind-sweep text-teal-500"
                  style={{ animationDelay: '0.4s' }}
                />
                <circle cx="24" cy="24" r="2.5" className="fill-emerald-500" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                Detecting your location
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Syncing local AQI, PM2.5 &amp; wind telemetry...
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="relative grid gap-5 sm:gap-6 lg:grid-cols-12 lg:items-center">
        {/* Mobile Current-Date AQI Widget (< 640px) */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                {todayLabel}
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {safeAq.city}
                {safeAq.country ? `, ${safeAq.country}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading || isDetecting}
              className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[10px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/70">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full">
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    transform="rotate(150 60 60)"
                    className="text-zinc-200 dark:text-zinc-800"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    transform="rotate(150 60 60)"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
                  <span className={`text-lg font-bold leading-none ${meta.color}`}>
                    {activeAqi}
                  </span>
                  <span className="mt-0.5 text-[8px] font-medium text-zinc-400 uppercase">
                    AQI
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <span
                  className={`inline-block rounded-full border ${meta.border} ${meta.bg} px-2 py-0.5 text-[10px] font-semibold ${meta.color}`}
                >
                  {meta.label}
                </span>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-600 dark:text-zinc-300">
                  {meta.advice}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop/Tablet: Interactive Geometric AQI Dial (>= 640px) */}
        <div className="hidden sm:block lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              {todayLabel} • {safeAq.city}
              {safeAq.country ? `, ${safeAq.country}` : ''}
            </span>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading || isDetecting}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{safeAq.source}</span>
            </button>
          </div>

          <div className="mt-3 flex items-center gap-4">
            {/* Geometric Radial Gauge */}
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full">
                {/* Tick marks */}
                {ticks.map((t, idx) => (
                  <line
                    key={idx}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke="currentColor"
                    strokeWidth="1.25"
                    className="text-zinc-300 dark:text-zinc-700"
                  />
                ))}
                {/* Track arc */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  transform="rotate(150 60 60)"
                  className="text-zinc-100 dark:text-zinc-800"
                />
                {/* Active AQI arc */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(150 60 60)"
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
                <span className={`text-3xl font-bold tracking-tight ${meta.color}`}>
                  {activeAqi}
                </span>
                <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
                  {selectedHourIdx !== null ? HOURS_LABELS[selectedHourIdx] : 'Live AQI'}
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-block rounded-full border ${meta.border} ${meta.bg} px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}
                >
                  {meta.label}
                </span>
                {selectedHourIdx !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedHourIdx(null)}
                    className="text-[11px] font-medium text-zinc-500 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    Reset
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {meta.advice}
              </p>
            </div>
          </div>
        </div>

        {/* Middle: Geometric Telemetry Tiles (2x2 matrix) */}
        <div className="grid grid-cols-2 gap-2.5 lg:col-span-4">
          {[
            { label: 'PM2.5', value: safeAq.pm25, unit: 'µg/m³', shape: 'circle' },
            { label: 'Wind', value: safeAq.windKmh, unit: 'km/h', shape: 'diamond' },
            { label: 'Inversion', value: safeAq.inversionRisk, unit: '', shape: 'triangle' },
            { label: 'NO₂', value: safeAq.no2, unit: 'µg/m³', shape: 'square' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="group min-w-0 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </span>
                <svg
                  viewBox="0 0 12 12"
                  className="h-2.5 w-2.5 shrink-0 text-zinc-400 transition group-hover:text-emerald-500"
                >
                  {stat.shape === 'circle' && <circle cx="6" cy="6" r="4" fill="currentColor" />}
                  {stat.shape === 'diamond' && (
                    <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
                  )}
                  {stat.shape === 'triangle' && (
                    <polygon points="6,1.5 11,10.5 1,10.5" fill="currentColor" />
                  )}
                  {stat.shape === 'square' && (
                    <rect x="2" y="2" width="8" height="8" rx="1.5" fill="currentColor" />
                  )}
                </svg>
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-zinc-900 sm:text-base dark:text-white">
                {stat.value}{' '}
                {stat.unit && (
                  <span className="text-[11px] font-normal text-zinc-400">{stat.unit}</span>
                )}
              </p>
            </div>
          ))}
        </div>

        {/* Right: Interactive 24h Geometric Bar Inspector */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60 lg:col-span-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">
              {selectedHourIdx !== null
                ? `${HOURS_LABELS[selectedHourIdx]} • AQI ${hourly[selectedHourIdx]}`
                : '24h Curve (tap bar)'}
            </span>
            <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <Clock className="h-3 w-3" />
              {safeAq.bestVentilationWindow}
            </span>
          </div>

          <div className="mt-3 flex h-14 items-end gap-1.5">
            {hourly.map((val, idx) => {
              const heightPct = Math.max(20, Math.round((val / maxHourly) * 100));
              const isSelected = selectedHourIdx === idx;
              const barColor =
                val > 250
                  ? 'bg-red-500'
                  : val > 150
                  ? 'bg-amber-400'
                  : 'bg-emerald-500';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedHourIdx(isSelected ? null : idx)}
                  onMouseEnter={() => setSelectedHourIdx(idx)}
                  onMouseLeave={() => setSelectedHourIdx(null)}
                  title={`${HOURS_LABELS[idx] || ''}: AQI ${val}`}
                  className="group flex flex-1 flex-col items-center gap-1 focus:outline-none"
                >
                  <div className="flex h-10 w-full items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-sm transition-all duration-200 ${barColor} ${
                        isSelected
                          ? 'opacity-100 ring-2 ring-zinc-900/20 dark:ring-white/30'
                          : 'opacity-70 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[9px] transition ${
                      isSelected
                        ? 'font-bold text-zinc-900 dark:text-white'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {HOURS_LABELS[idx]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
