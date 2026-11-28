import React, { useState } from 'react';
import {
  Wind,
  MapPin,
  Search,
  KeyRound,
  Sparkles,
  X,
  CheckCircle2,
  Sun,
  Moon,
  LocateFixed,
  MessageSquare,
} from 'lucide-react';
import { PRESET_CITIES, searchLocations } from '../services/airQualityService';

export default function TopBar({
  theme,
  onToggleTheme,
  selectedLocation,
  onSelectLocation,
  onUseCurrentLocation,
  locating,
  apiKey,
  onSaveApiKey,
  assistantOpen,
  onToggleAssistant,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [draftKey, setDraftKey] = useState(apiKey || '');

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const found = await searchLocations(query);
      setResults(found);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  function handlePickLocation(loc) {
    onSelectLocation(loc);
    setSearchOpen(false);
    setQuery('');
    setResults([]);
  }

  function handleSaveKey(e) {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    setKeyModalOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white dark:text-zinc-950">
              <Wind className="h-4 w-4" />
            </div>
            <h1 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              ClearAir
            </h1>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Location Dropdown + Current Location */}
            <div className="relative flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="max-w-[115px] truncate sm:max-w-[160px]">
                  {selectedLocation.name}
                  {selectedLocation.country ? `, ${selectedLocation.country}` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={onUseCurrentLocation}
                disabled={locating}
                title="Use my current location"
                aria-label="Use my current location"
                className={`relative flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-70 ${
                  locating
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-emerald-400'
                }`}
              >
                {locating && (
                  <span className="absolute inset-0 animate-ping rounded-lg bg-emerald-500/25" />
                )}
                <LocateFixed className={`relative h-3.5 w-3.5 ${locating ? 'animate-pulse' : ''}`} />
              </button>

              {searchOpen && (
                <div className="absolute top-full right-0 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onUseCurrentLocation();
                    }}
                    disabled={locating}
                    className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/15 disabled:opacity-50 dark:text-emerald-300"
                  >
                    <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
                    <span>{locating ? 'Detecting location...' : 'Use Current Location'}</span>
                  </button>

                  <form onSubmit={handleSearch} className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-zinc-400" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search city..."
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pr-2 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={searching}
                      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                    >
                      {searching ? '...' : 'Go'}
                    </button>
                  </form>

                  {results.length > 0 && (
                    <div className="mt-2.5 space-y-1 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                      <p className="px-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                        Results
                      </p>
                      {results.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handlePickLocation(r)}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                          <span>{r.name}</span>
                          <span className="text-[11px] text-zinc-400">{r.country}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-2.5 space-y-1 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                    <p className="px-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Presets
                    </p>
                    {PRESET_CITIES.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => handlePickLocation(city)}
                        className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition ${
                          selectedLocation.id === city.id
                            ? 'bg-emerald-500/10 font-medium text-emerald-700 dark:text-emerald-300'
                            : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <span>{city.name}</span>
                        <span className="text-[11px] text-zinc-400">{city.country}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Gemini API Key Status */}
            <button
              type="button"
              onClick={() => {
                setDraftKey(apiKey || '');
                setKeyModalOpen(true);
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                apiKey
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              {apiKey ? <Sparkles className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{apiKey ? 'Gemini AI' : 'API Key'}</span>
            </button>

            {/* Ask ClearAir Instant Trigger */}
            <button
              type="button"
              onClick={onToggleAssistant}
              title="Ask ClearAir AI"
              aria-label="Ask ClearAir AI"
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                assistantOpen
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* API Key Modal */}
      {keyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm dark:bg-zinc-950/80">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                  Connect Gemini AI
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Enter your Gemini API key to generate live tailored routines with{' '}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 text-emerald-700 dark:bg-zinc-800 dark:text-emerald-300">
                    gemini-4-hydrogen
                  </code>
                  . Stored locally in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveKey} className="mt-4 space-y-3">
              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIza..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500"
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                {apiKey ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveApiKey('');
                      setKeyModalOpen(false);
                    }}
                    className="rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Use Built-in Engine
                  </button>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    Built-in guidance works without a key
                  </span>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
