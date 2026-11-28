import React, { useState, useEffect, useCallback } from 'react';
import {
  GitCompareArrows,
  BookOpen,
  ClipboardCheck,
  SlidersHorizontal,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import TopBar from './components/TopBar';
import FeatureMenu from './components/FeatureMenu';
import AirQualityBanner from './components/AirQualityBanner';
import CityComparison from './components/CityComparison';
import AwarenessHub from './components/AwarenessHub';
import ProfileConfigurator from './components/ProfileConfigurator';
import ImpactTracker from './components/ImpactTracker';
import PlanWorkspace from './components/PlanWorkspace';
import AssistantChat from './components/AssistantChat';
import {
  PRESET_CITIES,
  fetchAirQualityForLocation,
  fetchCurrentLocation,
} from './services/airQualityService';
import { generateTailoredPlan } from './services/geminiService';

const DEFAULT_PROFILE = {
  household: ['School-Age Kids', 'Adults'],
  sensitivities: ['Asthma / Respiratory'],
  commute: 'Solo Car',
  homeType: 'Apartment',
  heatingType: 'Natural Gas',
  hasPurifier: false,
  communityRole: 'Parent',
};

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('clearair_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [selectedLocation, setSelectedLocation] = useState(PRESET_CITIES[0]);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [airQuality, setAirQuality] = useState(null);
  const [aqLoading, setAqLoading] = useState(true);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('clearair_profile');
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [apiKey, setApiKey] = useState(() => {
    return (
      localStorage.getItem('clearair_gemini_key') ||
      import.meta.env.VITE_GEMINI_API_KEY ||
      ''
    );
  });

  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [adoptedIds, setAdoptedIds] = useState(['r1', 'h1']);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [activeView, setActiveView] = useState('air-quality');
  const [compareCities, setCompareCities] = useState([
    PRESET_CITIES[0],
    PRESET_CITIES[2],
    PRESET_CITIES[4],
  ]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('clearair_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const loadAirQuality = useCallback(async () => {
    setAqLoading(true);
    const aq = await fetchAirQualityForLocation(selectedLocation, false);
    setAirQuality(aq);
    setAqLoading(false);
    return aq;
  }, [selectedLocation]);

  const handleGeneratePlan = useCallback(
    async (aqOverride = null, keyOverride = apiKey, profileOverride = profile) => {
      const targetAq = aqOverride || airQuality;
      if (!targetAq) return;
      setPlanLoading(true);
      setErrorMsg('');
      try {
        const result = await generateTailoredPlan(keyOverride, profileOverride, targetAq);
        setPlan(result);
      } catch (err) {
        setErrorMsg(
          `Gemini API error: ${err.message}. Falling back to local winter smog simulation.`
        );
        const fallback = await generateTailoredPlan('', profileOverride, targetAq);
        setPlan(fallback);
      } finally {
        setPlanLoading(false);
      }
    },
    [airQuality, apiKey, profile]
  );

  const handleUseCurrentLocation = useCallback(async (silent = false) => {
    setLocating(true);
    if (!silent) setLocationError('');
    try {
      const current = await fetchCurrentLocation();
      setSelectedLocation(current);
      setLocationError('');
    } catch (err) {
      if (!silent) {
        setLocationError(
          err?.code === 1
            ? 'Location permission denied. Please allow location access or search a city.'
            : err?.message || 'Unable to detect your current location.'
        );
      }
    } finally {
      setLocating(false);
    }
  }, []);

  // Attempt to detect current location once on initial load silently
  useEffect(() => {
    let active = true;
    fetchCurrentLocation()
      .then((current) => {
        if (active) setSelectedLocation(current);
      })
      .catch(() => {
        // Keep default preset city if geolocation is denied or unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const aq = await loadAirQuality();
      if (active) {
        await handleGeneratePlan(aq);
      }
    })();
    return () => {
      active = false;
    };
    // Only re-fetch when selected location changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocation]);

  function handleSaveApiKey(nextKey) {
    setApiKey(nextKey);
    if (nextKey) {
      localStorage.setItem('clearair_gemini_key', nextKey);
    } else {
      localStorage.removeItem('clearair_gemini_key');
    }
    handleGeneratePlan(airQuality, nextKey, profile);
  }

  function handleChangeProfile(nextProfile) {
    setProfile(nextProfile);
    localStorage.setItem('clearair_profile', JSON.stringify(nextProfile));
  }

  function handleToggleAdopt(id) {
    setAdoptedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <TopBar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => {
          setLocationError('');
          setSelectedLocation(loc);
        }}
        onUseCurrentLocation={() => handleUseCurrentLocation(false)}
        locating={locating}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        assistantOpen={assistantOpen}
        onToggleAssistant={() => setAssistantOpen((v) => !v)}
      />

      <FeatureMenu
        activeView={activeView}
        onSelectView={setActiveView}
        aqi={airQuality?.aqi}
        adoptedCount={adoptedIds.length}
        compareCount={compareCities.length}
      />

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        {(errorMsg || locationError) && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            <span>{locationError || errorMsg}</span>
            <button
              type="button"
              onClick={() => {
                setLocationError('');
                setErrorMsg('');
              }}
              className="font-medium underline-offset-2 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeView === 'air-quality' && (
          <div className="space-y-4">
            <AirQualityBanner
              airQuality={airQuality}
              loading={aqLoading}
              locating={locating}
              onRefresh={loadAirQuality}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <button
                type="button"
                onClick={() => setActiveView('compare')}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <GitCompareArrows className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Compare Cities
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Compare AQI across {compareCities.length} cities
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('awareness')}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Awareness &amp; Guide
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    AQI scale, pollutants &amp; mask guide
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('plan')}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Action Plan
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {adoptedIds.length} habits adopted · Daily routines &amp; swaps
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('profile')}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Family Profile
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {profile.household.length} household groups · {profile.commute}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('assistant')}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-500/[0.03] dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-500/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Ask ClearAir AI
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Get tailored smog &amp; indoor air answers
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {activeView === 'compare' && (
          <CityComparison
            selectedLocation={selectedLocation}
            onSelectAsPrimary={(city) => {
              setLocationError('');
              setSelectedLocation(city);
              setActiveView('air-quality');
            }}
            cities={compareCities}
            onChangeCities={setCompareCities}
          />
        )}

        {activeView === 'awareness' && (
          <AwarenessHub airQuality={airQuality} />
        )}

        {activeView === 'plan' && (
          <div className="space-y-4">
            <ImpactTracker
              plan={plan}
              adoptedIds={adoptedIds}
              onAdoptAll={setAdoptedIds}
              onResetAdopted={() => setAdoptedIds([])}
            />

            <PlanWorkspace
              plan={plan}
              airQuality={airQuality}
              adoptedIds={adoptedIds}
              onToggleAdopt={handleToggleAdopt}
              loading={planLoading}
            />
          </div>
        )}

        {activeView === 'profile' && (
          <div className="mx-auto max-w-2xl">
            <ProfileConfigurator
              profile={profile}
              onChangeProfile={handleChangeProfile}
              onGenerate={() => {
                handleGeneratePlan();
                setActiveView('plan');
              }}
              generating={planLoading}
            />
          </div>
        )}

        {activeView === 'assistant' && (
          <div className="mx-auto max-w-3xl">
            <AssistantChat
              apiKey={apiKey}
              profile={profile}
              airQuality={airQuality}
            />
          </div>
        )}
      </main>

      {/* On-demand Ask ClearAir Modal */}
      {assistantOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 p-4 backdrop-blur-sm sm:items-center dark:bg-zinc-950/80"
          onClick={() => setAssistantOpen(false)}
        >
          <div
            className="w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <AssistantChat
              apiKey={apiKey}
              profile={profile}
              airQuality={airQuality}
              onClose={() => setAssistantOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
