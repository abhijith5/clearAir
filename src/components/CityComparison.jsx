import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  X,
  RefreshCw,
  ArrowUpDown,
  MapPin,
  Wind,
  Thermometer,
  Droplets,
  Check,
  Award,
  AlertTriangle,
} from 'lucide-react';
import {
  PRESET_CITIES,
  searchLocations,
  fetchAirQualityForLocation,
  getAqiMeta,
} from '../services/airQualityService';

const METRICS = [
  { id: 'aqi', label: 'US AQI', unit: '', max: 400 },
  { id: 'pm25', label: 'PM2.5', unit: 'µg/m³', max: 250 },
  { id: 'pm10', label: 'PM10', unit: 'µg/m³', max: 350 },
  { id: 'no2', label: 'NO₂', unit: 'µg/m³', max: 100 },
  { id: 'windKmh', label: 'Wind Speed', unit: 'km/h', max: 25 },
];

const HOURS_LABELS = ['12a', '3a', '6a', '9a', '12p', '2p', '4p', '6p', '8p', '10p'];

function getBarColor(metricId, value, aqi) {
  if (metricId === 'windKmh') return 'bg-sky-500';
  if (metricId === 'aqi') return getAqiMeta(value).bar;
  return getAqiMeta(aqi).bar;
}

export default function CityComparison({
  selectedLocation,
  onSelectAsPrimary,
  cities,
  onChangeCities,
}) {
  const [cityData, setCityData] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeMetric, setActiveMetric] = useState('aqi');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' (cleanest first) | 'desc' (highest first)

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const loadCitiesData = useCallback(async (targetCities) => {
    setRefreshing(true);
    try {
      const entries = await Promise.all(
        targetCities.map(async (city) => {
          const aq = await fetchAirQualityForLocation(city, false);
          return [city.id, aq];
        })
      );

      setCityData((prev) => {
        const updated = { ...prev };
        entries.forEach(([id, aq]) => {
          updated[id] = aq;
        });
        return updated;
      });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const missing = cities.filter((c) => !cityData[c.id]);
    if (missing.length === 0) return;

    let active = true;
    Promise.all(
      missing.map(async (city) => {
        const aq = await fetchAirQualityForLocation(city, false);
        return [city.id, aq];
      })
    ).then((entries) => {
      if (!active) return;
      setCityData((prev) => {
        const updated = { ...prev };
        entries.forEach(([id, aq]) => {
          updated[id] = aq;
        });
        return updated;
      });
    });

    return () => {
      active = false;
    };
  }, [cities, cityData]);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim() || query.trim().length < 2) return;
    setSearching(true);
    setSearchError('');
    try {
      const found = await searchLocations(query);
      setSearchResults(found);
      if (found.length === 0) {
        setSearchError('No matching cities found.');
      }
    } catch {
      setSearchError('City search unavailable right now.');
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  function handleAddCity(city) {
    if (cities.some((c) => c.id === city.id || c.name.toLowerCase() === city.name.toLowerCase())) {
      return;
    }
    if (cities.length >= 6) {
      setSearchError('You can compare up to 6 cities at once. Remove one to add another.');
      return;
    }
    onChangeCities([...cities, city]);
    setQuery('');
    setSearchResults([]);
    setSearchError('');
  }

  function handleRemoveCity(cityId) {
    if (cities.length <= 1) return;
    onChangeCities(cities.filter((c) => c.id !== cityId));
  }

  const loadedEntries = cities
    .map((city) => ({ city, aq: cityData[city.id] }))
    .filter((item) => item.aq);

  const sortedForChart = [...loadedEntries].sort((a, b) => {
    const valA = a.aq[activeMetric] ?? 0;
    const valB = b.aq[activeMetric] ?? 0;
    return sortOrder === 'asc' ? valA - valB : valB - valA;
  });

  const sortedByAqi = [...loadedEntries].sort((a, b) => a.aq.aqi - b.aq.aqi);
  const cleanest = sortedByAqi[0];
  const mostPolluted = sortedByAqi[sortedByAqi.length - 1];
  const aqiSpread =
    cleanest && mostPolluted ? Math.max(0, mostPolluted.aq.aqi - cleanest.aq.aqi) : 0;

  const currentMetricMeta = METRICS.find((m) => m.id === activeMetric) || METRICS[0];
  const maxChartVal = Math.max(
    currentMetricMeta.max * 0.5,
    ...loadedEntries.map((item) => item.aq[activeMetric] ?? 0)
  );

  const isAnyLoading = refreshing || cities.some((c) => !cityData[c.id]);

  return (
    <div className="space-y-4">
      {/* Header & City Adder */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Compare Air Quality Index Between Cities
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Select up to 6 cities to compare live AQI, PM2.5, PM10, NO₂, and ventilation windows side by side.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadCitiesData(cities)}
            disabled={isAnyLoading}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isAnyLoading ? 'animate-spin' : ''}`} />
            <span>Refresh All</span>
          </button>
        </div>

        {/* Search & Preset City Selector */}
        <div className="mt-4 grid gap-3 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <form onSubmit={handleSearch} className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (searchError) setSearchError('');
                  }}
                  placeholder="Add any city (e.g. Tokyo, Paris, Mumbai)..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-3 pl-9 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>
              <button
                type="submit"
                disabled={searching || query.trim().length < 2}
                className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                {searching ? '...' : 'Search'}
              </button>
            </form>

            {searchError && (
              <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">{searchError}</p>
            )}

            {searchResults.length > 0 && (
              <div className="mt-2 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50/80 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
                {searchResults.map((res) => {
                  const alreadyAdded = cities.some(
                    (c) => c.id === res.id || c.name.toLowerCase() === res.name.toLowerCase()
                  );
                  return (
                    <button
                      key={res.id}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAddCity(res)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
                    >
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {res.name}
                        {res.country ? (
                          <span className="ml-1.5 font-normal text-zinc-400">{res.country}</span>
                        ) : null}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {alreadyAdded ? (
                          <>
                            <Check className="h-3 w-3" /> Added
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" /> Add
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick-Add Presets & Active Chips */}
          <div className="space-y-2 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Quick add:
              </span>
              {PRESET_CITIES.map((preset) => {
                const isAdded = cities.some((c) => c.id === preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      isAdded ? handleRemoveCity(preset.id) : handleAddCity(preset)
                    }
                    disabled={isAdded && cities.length <= 1}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      isAdded
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {isAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                    <span>{preset.name}</span>
                  </button>
                );
              })}
              {selectedLocation && !cities.some((c) => c.id === selectedLocation.id) && (
                <button
                  type="button"
                  onClick={() => handleAddCity(selectedLocation)}
                  className="flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-700 transition hover:bg-sky-500/15 dark:text-sky-300"
                >
                  <MapPin className="h-3 w-3" />
                  <span>+ {selectedLocation.name}</span>
                </button>
              )}
            </div>

            {/* Active compared cities pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Comparing ({cities.length}/6):
              </span>
              {cities.map((city) => (
                <span
                  key={city.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <span>{city.name}</span>
                  {cities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(city.id)}
                      aria-label={`Remove ${city.name}`}
                      className="rounded-full p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Highlight Summary Strip */}
      {loadedEntries.length >= 2 && cleanest && mostPolluted && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <Award className="h-4 w-4" />
              <span>Cleanest Air</span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                {cleanest.city.name}
              </span>
              <span className="text-lg font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                AQI {cleanest.aq.aqi}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {getAqiMeta(cleanest.aq.aqi).label} · PM2.5 {cleanest.aq.pm25} µg/m³
            </p>
          </div>

          <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              <span>Highest Pollution</span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                {mostPolluted.city.name}
              </span>
              <span className="text-lg font-extrabold text-rose-600 tabular-nums dark:text-rose-400">
                AQI {mostPolluted.aq.aqi}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {getAqiMeta(mostPolluted.aq.aqi).label} · PM2.5 {mostPolluted.aq.pm25} µg/m³
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <ArrowUpDown className="h-4 w-4 text-zinc-400" />
              <span>Air Quality Gap</span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                {aqiSpread} AQI pts
              </span>
              <span className="text-xs font-semibold text-zinc-500 tabular-nums dark:text-zinc-400">
                {cleanest.aq.pm25 > 0
                  ? `${(mostPolluted.aq.pm25 / cleanest.aq.pm25).toFixed(1)}× PM2.5`
                  : '--'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Difference between {mostPolluted.city.name} and {cleanest.city.name}
            </p>
          </div>
        </div>
      )}

      {/* Visual Comparison Bar Chart */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex flex-wrap gap-1">
            {METRICS.map((metric) => {
              const active = activeMetric === metric.id;
              return (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => setActiveMetric(metric.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {metric.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[11px] font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>{sortOrder === 'asc' ? 'Lowest first' : 'Highest first'}</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {sortedForChart.map(({ city, aq }) => {
            const val = aq[activeMetric] ?? 0;
            const pct = Math.max(4, Math.min(100, (val / maxChartVal) * 100));
            const meta = getAqiMeta(aq.aqi);
            const barClass = getBarColor(activeMetric, val, aq.aqi);

            return (
              <div key={city.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-white">{city.name}</span>
                    <span className="text-[11px] text-zinc-400">{city.country}</span>
                    {selectedLocation?.id === city.id && (
                      <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-medium ${meta.color}`}>{meta.label}</span>
                    <span className="font-bold text-zinc-900 tabular-nums dark:text-white">
                      {val}
                      {currentMetricMeta.unit ? ` ${currentMetricMeta.unit}` : ''}
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Side-by-Side City Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => {
          const aq = cityData[city.id];
          const isPrimary = selectedLocation?.id === city.id;

          if (!aq) {
            return (
              <div
                key={city.id}
                className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
              />
            );
          }

          const meta = getAqiMeta(aq.aqi);
          const hourly = aq.hourlyAqi || [];
          const maxHourly = Math.max(...hourly, 150);

          return (
            <article
              key={city.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition dark:bg-zinc-900/50 ${
                isPrimary
                  ? 'border-emerald-500/40 ring-1 ring-emerald-500/20'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                        {city.name}
                      </h3>
                      {isPrimary && (
                        <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          My City
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                      {city.country} · {aq.source?.includes('Live') ? 'Live' : 'Baseline'}
                    </p>
                  </div>

                  {cities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(city.id)}
                      aria-label={`Remove ${city.name}`}
                      className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* AQI Score Box */}
                <div className={`mt-3 flex items-center justify-between rounded-xl border p-3 ${meta.border} ${meta.bg}`}>
                  <div>
                    <p className="text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                      US AQI
                    </p>
                    <p className={`text-2xl font-extrabold tabular-nums ${meta.color}`}>
                      {aq.aqi}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.color}`}>
                      {meta.label}
                    </span>
                    <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                      Inversion: {aq.inversionRisk}
                    </p>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-950/60">
                    <p className="text-[10px] text-zinc-400">PM2.5</p>
                    <p className="text-xs font-bold text-zinc-800 tabular-nums dark:text-zinc-200">
                      {aq.pm25}
                    </p>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-950/60">
                    <p className="text-[10px] text-zinc-400">PM10</p>
                    <p className="text-xs font-bold text-zinc-800 tabular-nums dark:text-zinc-200">
                      {aq.pm10}
                    </p>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-950/60">
                    <p className="text-[10px] text-zinc-400">NO₂</p>
                    <p className="text-xs font-bold text-zinc-800 tabular-nums dark:text-zinc-200">
                      {aq.no2}
                    </p>
                  </div>
                </div>

                {/* Weather Row */}
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Thermometer className="h-3 w-3" /> {aq.tempC}°C
                  </span>
                  <span className="flex items-center gap-1">
                    <Wind className="h-3 w-3" /> {aq.windKmh} km/h
                  </span>
                  <span className="flex items-center gap-1">
                    <Droplets className="h-3 w-3" /> {aq.humidity}%
                  </span>
                </div>

                {/* Mini 24h Sparkline */}
                {hourly.length > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <span>Today&apos;s AQI trend</span>
                      <span>Best: {aq.bestVentilationWindow}</span>
                    </div>
                    <div className="mt-1.5 flex h-10 items-end gap-1">
                      {hourly.map((val, idx) => {
                        const hPct = Math.max(12, Math.round((val / maxHourly) * 100));
                        const hMeta = getAqiMeta(val);
                        return (
                          <div
                            key={idx}
                            title={`${HOURS_LABELS[idx] || ''}: AQI ${val}`}
                            className="flex flex-1 flex-col items-center justify-end h-full"
                          >
                            <div
                              className={`w-full rounded-t-sm ${hMeta.bar}`}
                              style={{ height: `${hPct}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Action */}
              <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                {isPrimary ? (
                  <div className="flex items-center justify-center gap-1.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    <span>Selected for your Action Plan</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectAsPrimary(city)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:text-emerald-300"
                  >
                    Set as My City
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
