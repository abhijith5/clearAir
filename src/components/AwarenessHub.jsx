import React, { useState } from 'react';
import {
  ShieldAlert,
  BookOpen,
  Wind,
  HeartPulse,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Thermometer,
  Info,
  Sparkles,
} from 'lucide-react';
import { getAqiMeta } from '../services/airQualityService';

const AQI_TIERS = [
  {
    id: 'good',
    range: '0 – 50',
    min: 0,
    max: 50,
    label: 'Good',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-500',
    atRisk: 'Minimal risk for all groups.',
    healthEffects: 'Air quality is satisfactory and poses little or no respiratory or cardiovascular risk.',
    actions: 'Ideal for outdoor exercise, school sports, and natural cross-ventilation throughout the day.',
  },
  {
    id: 'moderate',
    range: '51 – 100',
    min: 51,
    max: 100,
    label: 'Moderate',
    color: 'text-amber-600 dark:text-amber-300',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    dot: 'bg-amber-400',
    atRisk: 'Unusually sensitive individuals (severe asthma, COPD).',
    healthEffects: 'Acceptable overall, though prolonged roadside exertion may cause mild airway irritation in sensitive people.',
    actions: 'Keep outdoor routines normal; sensitive groups should avoid busy traffic corridors during rush hour.',
  },
  {
    id: 'usg',
    range: '101 – 150',
    min: 101,
    max: 150,
    label: 'Unhealthy for Sensitive Groups',
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    dot: 'bg-orange-500',
    atRisk: 'Children, elderly, pregnant individuals, asthma & heart patients.',
    healthEffects: 'Increased likelihood of coughing, wheezing, and reduced lung function during sustained outdoor exertion.',
    actions: 'Shorten vigorous outdoor play for kids; wear a fitted KF94/N95 near heavy traffic; ventilate at midday.',
  },
  {
    id: 'unhealthy',
    range: '151 – 200',
    min: 151,
    max: 200,
    label: 'Unhealthy',
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    dot: 'bg-rose-500',
    atRisk: 'Everyone; severe effects for sensitive groups.',
    healthEffects: 'Fine particles penetrate deep into alveoli and bloodstream, triggering airway inflammation and elevated blood pressure.',
    actions: 'Move exercise indoors, seal morning/evening window drafts, run HEPA/MERV-13 filtration, and wear N95 outdoors.',
  },
  {
    id: 'very-unhealthy',
    range: '201 – 300',
    min: 201,
    max: 300,
    label: 'Very Unhealthy',
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    dot: 'bg-purple-500',
    atRisk: 'Health alert for the entire population.',
    healthEffects: 'Significant aggravation of heart and lung disease, increased asthma attacks, and systemic oxidative stress.',
    actions: 'Cancel outdoor sports/recess, maintain a sealed Clean-Air Safe Room, eliminate indoor smoke/frying.',
  },
  {
    id: 'hazardous',
    range: '301 – 500+',
    min: 301,
    max: 999,
    label: 'Hazardous Winter Smog',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
    atRisk: 'Emergency conditions affecting every resident.',
    healthEffects: 'Acute respiratory distress, chest tightness, eye irritation, and high cardiovascular strain even at rest.',
    actions: 'Stay indoors with continuous HEPA/DIY filtration, seal door/window gaps, N95 mandatory for essential travel.',
  },
];

const MASK_GUIDE = [
  {
    name: 'N95 / FFP2 / KF94 (Fitted)',
    efficiency: '94 – 99% PM2.5',
    badge: 'Recommended',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    notes: 'Electrostatic melt-blown layer captures ultrafine 0.3 µm particles. Ensure a tight nose-bridge seal.',
  },
  {
    name: 'Surgical / Medical Mask',
    efficiency: '40 – 60% PM2.5',
    badge: 'Partial',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    notes: 'Good filter media, but loose side gaps allow unfiltered smog air to bypass around the cheeks.',
  },
  {
    name: 'Cloth / Cotton Mask',
    efficiency: '10 – 25% PM2.5',
    badge: 'Not Effective',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    notes: 'Woven fabric pores are much larger than 2.5 µm particles; offers minimal protection against winter smog.',
  },
];

const FILTRATION_GUIDE = [
  {
    name: 'True HEPA (H13)',
    targets: 'PM2.5, PM10, Pollen, Smoke (99.97% at 0.3 µm)',
    tip: 'Place 1m from walls in the bedroom with doors closed for maximum Clean Air Delivery Rate (CADR).',
  },
  {
    name: 'DIY Corsi-Rosenthal Box (MERV-13)',
    targets: 'PM2.5 & Smog Particulates (~85–95% per pass)',
    tip: 'Tape 4 MERV-13 furnace filters to a 20" box fan. Delivers high CADR at a fraction of commercial cost.',
  },
  {
    name: 'Activated Carbon + Exhaust Hood',
    targets: 'NO₂, Cooking VOCs, Traffic Fumes (Gases)',
    tip: 'Standard particle filters do not trap NO₂ gas—use activated carbon pellets and vent stove hoods outside.',
  },
];

function getActivityAdvisories(aqi) {
  return [
    {
      activity: 'Outdoor Running / Cardio',
      status: aqi <= 50 ? 'Safe' : aqi <= 100 ? 'Caution' : aqi <= 150 ? 'Limit' : 'Avoid',
      detail: aqi <= 100 ? 'Normal pace OK' : 'Move workouts indoors (breathing rate 5–8× higher)',
    },
    {
      activity: 'Kids Outdoor Play & Recess',
      status: aqi <= 50 ? 'Safe' : aqi <= 100 ? 'Safe' : aqi <= 150 ? 'Caution' : 'Avoid',
      detail: aqi <= 150 ? 'Keep breaks under 30 mins' : 'Shift play indoors with filtered air',
    },
    {
      activity: 'Walk / Bike Commute',
      status: aqi <= 50 ? 'Safe' : aqi <= 150 ? 'Caution' : 'Mask Up',
      detail: aqi <= 100 ? 'Low exposure' : 'Use side streets & wear fitted N95/KF94',
    },
    {
      activity: 'Natural Window Ventilation',
      status: aqi <= 50 ? 'Open Freely' : aqi <= 150 ? 'Midday Only' : 'Brief Flush',
      detail: aqi <= 50 ? 'All-day cross breeze safe' : 'Open 10–15 mins at midday thermal break only',
    },
    {
      activity: 'Asthma / Elderly Outdoors',
      status: aqi <= 50 ? 'Safe' : aqi <= 100 ? 'Caution' : 'Stay Indoors',
      detail: aqi <= 100 ? 'Carry rescue inhaler' : 'Keep in clean-air room with HEPA/MERV-13',
    },
    {
      activity: 'Indoor Air Purifier',
      status: aqi <= 50 ? 'Optional' : aqi <= 150 ? 'Medium' : 'Continuous',
      detail: aqi <= 150 ? 'Run during evening/sleep' : 'Run 24/7 in main living & sleeping rooms',
    },
  ];
}

function StatusBadge({ status }) {
  if (status === 'Safe' || status === 'Open Freely' || status === 'Optional') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" /> {status}
      </span>
    );
  }
  if (status === 'Caution' || status === 'Midday Only' || status === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
        <AlertTriangle className="h-3 w-3" /> {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
      <XCircle className="h-3 w-3" /> {status}
    </span>
  );
}

export default function AwarenessHub({ airQuality }) {
  const currentAqi = airQuality?.aqi ?? 100;
  const currentTierIdx = AQI_TIERS.findIndex(
    (t) => currentAqi >= t.min && currentAqi <= t.max
  );
  const [selectedTierIdx, setSelectedTierIdx] = useState(
    currentTierIdx >= 0 ? currentTierIdx : 0
  );

  const activeTier = AQI_TIERS[selectedTierIdx] || AQI_TIERS[0];
  const meta = getAqiMeta(currentAqi);
  const advisories = getActivityAdvisories(currentAqi);

  const pollutants = [
    {
      name: 'PM2.5 (Fine Particles)',
      size: '≤ 2.5 µm (1/30th width of human hair)',
      value: airQuality?.pm25 ?? '--',
      whoLimit: 15,
      unit: 'µg/m³',
      sources: 'Vehicle exhaust, biomass/wood burning, power plants, secondary winter smog aerosols.',
      bodyImpact: 'Bypasses nasal hairs, penetrates deep into lung alveoli, and enters the bloodstream.',
      symptoms: 'Coughing, shortness of breath, asthma flare-ups, fatigue, cardiovascular strain.',
    },
    {
      name: 'PM10 (Coarse Particles)',
      size: '≤ 10 µm (Dust, pollen & road grit)',
      value: airQuality?.pm10 ?? '--',
      whoLimit: 45,
      unit: 'µg/m³',
      sources: 'Road dust resuspension, construction, brake/tire wear, agricultural burning.',
      bodyImpact: 'Trapped mainly in upper airways (nose, throat, bronchi) causing mucosal inflammation.',
      symptoms: 'Scratchy throat, watery eyes, sinus congestion, aggravated bronchitis.',
    },
    {
      name: 'NO₂ (Nitrogen Dioxide)',
      size: 'Reactive Gas (Traffic & Gas Stoves)',
      value: airQuality?.no2 ?? '--',
      whoLimit: 25,
      unit: 'µg/m³',
      sources: 'Diesel/petrol engines, unvented gas stoves, space heaters, urban traffic corridors.',
      bodyImpact: 'Inflames airway linings and lowers immunity to respiratory infections.',
      symptoms: 'Wheezing, chest tightness, heightened sensitivity to allergens in children.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                Air Quality Awareness &amp; Health Guide
              </h2>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Understand what your live readings mean, how pollutants affect your body, and which protections actually work.
            </p>
          </div>

          {airQuality && (
            <div className={`rounded-xl border px-3 py-2 text-right ${meta.border} ${meta.bg}`}>
              <p className="text-[10px] font-medium text-zinc-500 uppercase dark:text-zinc-400">
                {airQuality.city} Live Status
              </p>
              <p className={`text-sm font-bold ${meta.color}`}>
                AQI {airQuality.aqi} · {meta.label}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 1. Live Activity Safety Matrix */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-4 w-4 text-rose-500" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Live Activity &amp; Exposure Advisory
            </h3>
          </div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Based on current AQI {currentAqi}
          </span>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {advisories.map((item) => (
            <div
              key={item.activity}
              className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                  {item.activity}
                </span>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Interactive US AQI Scale Explorer */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Interactive US AQI Scale (0 – 500)
            </h3>
          </div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Click any level to inspect health risks
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {AQI_TIERS.map((tier, idx) => {
            const isSelected = selectedTierIdx === idx;
            const isCurrent = currentTierIdx === idx;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierIdx(idx)}
                className={`relative rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? `${tier.border} ${tier.bg} ring-1 ring-zinc-900/10 dark:ring-white/20`
                    : 'border-zinc-200/80 bg-zinc-50/60 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`h-2.5 w-2.5 rounded-full ${tier.dot}`} />
                  {isCurrent && (
                    <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 text-[9px] font-semibold text-white dark:bg-white dark:text-zinc-950">
                      Now
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs font-bold text-zinc-900 tabular-nums dark:text-white">
                  {tier.range}
                </p>
                <p className={`mt-0.5 line-clamp-1 text-[10px] font-medium ${tier.color}`}>
                  {tier.label}
                </p>
              </button>
            );
          })}
        </div>

        <div className={`mt-3 rounded-xl border p-4 ${activeTier.border} ${activeTier.bg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className={`text-sm font-bold ${activeTier.color}`}>
              AQI {activeTier.range} · {activeTier.label}
            </h4>
            <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
              At Risk: {activeTier.atRisk}
            </span>
          </div>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                Biological &amp; Health Impact
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                {activeTier.healthEffects}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                Recommended Protection
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                {activeTier.actions}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Pollutant Encyclopedia (Linked to Live Readings) */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-sky-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
            Pollutant Breakdown vs WHO Guidelines
          </h3>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {pollutants.map((p) => {
            const numericVal = typeof p.value === 'number' ? p.value : 0;
            const ratio = numericVal ? (numericVal / p.whoLimit).toFixed(1) : null;
            const overLimit = numericVal > p.whoLimit;

            return (
              <article
                key={p.name}
                className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{p.name}</h4>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{p.size}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-zinc-900 tabular-nums dark:text-white">
                        {p.value} <span className="text-[10px] font-normal text-zinc-400">{p.unit}</span>
                      </p>
                      {ratio && (
                        <span
                          className={`inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            overLimit
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {ratio}× WHO ({p.whoLimit} {p.unit})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                    <p>
                      <strong className="text-zinc-900 dark:text-zinc-100">Sources:</strong>{' '}
                      {p.sources}
                    </p>
                    <p>
                      <strong className="text-zinc-900 dark:text-zinc-100">In the body:</strong>{' '}
                      {p.bodyImpact}
                    </p>
                    <p>
                      <strong className="text-zinc-900 dark:text-zinc-100">Watch for:</strong>{' '}
                      {p.symptoms}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Winter Thermal Inversion + Mask & Filtration Guide */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Thermal Inversion Science */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Why Winter Smog Peaks: Thermal Inversion
              </h3>
            </div>
            {airQuality && (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                Risk: {airQuality.inversionRisk}
              </span>
            )}
          </div>

          <div className="mt-3 space-y-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
              <p className="font-semibold text-zinc-900 dark:text-white">
                1. Cold Air Traps Pollution Like a Lid
              </p>
              <p className="mt-1 text-[11px]">
                Normally, warm surface air rises and disperses smoke upward. On cold winter nights and mornings, a layer of warm air sits above cold ground-level air—trapping car exhaust, heating smoke, and PM2.5 in the breathing zone.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
              <p className="font-semibold text-zinc-900 dark:text-white">
                2. Low Wind = Slow Dispersion
              </p>
              <p className="mt-1 text-[11px]">
                {airQuality
                  ? `In ${airQuality.city}, current wind is ${airQuality.windKmh} km/h at ${airQuality.tempC}°C. Wind speeds under 8 km/h allow particulates to accumulate rapidly near roads.`
                  : 'Wind speeds under 8 km/h prevent horizontal mixing, allowing particulates to accumulate rapidly near roads.'}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5">
              <p className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                <Wind className="h-3.5 w-3.5" />
                3. Midday Thermal Break ({airQuality?.bestVentilationWindow || '12:30 PM – 3:30 PM'})
              </p>
              <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                Afternoon sunlight warms the ground and lifts the inversion lid briefly—making this the safest 15-minute window to cross-ventilate indoor CO₂.
              </p>
            </div>
          </div>
        </section>

        {/* Masks & Indoor Filtration Effectiveness */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Masks &amp; Indoor Filtration Effectiveness
            </h3>
          </div>

          <div className="mt-3 space-y-2.5">
            {MASK_GUIDE.map((m) => (
              <div
                key={m.name}
                className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                    {m.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-zinc-700 tabular-nums dark:text-zinc-200">
                      {m.efficiency}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${m.badgeClass}`}>
                      {m.badge}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{m.notes}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Indoor Air Cleaning Systems
            </p>
            <div className="space-y-2">
              {FILTRATION_GUIDE.map((f) => (
                <div key={f.name} className="text-[11px] text-zinc-600 dark:text-zinc-300">
                  <span className="font-semibold text-zinc-900 dark:text-white">{f.name}:</span>{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">{f.targets}</span> — {f.tip}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
