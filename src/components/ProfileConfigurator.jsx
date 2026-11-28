import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

const HOUSEHOLD_OPTIONS = [
  'Infants / Toddlers',
  'School-Age Kids',
  'Adults',
  'Elderly',
  'Pets',
];

const SENSITIVITY_OPTIONS = [
  'Asthma / Respiratory',
  'Heart / Cardiovascular',
  'Allergies',
  'None',
];

const COMMUTE_OPTIONS = [
  'Solo Car',
  'Carpool / EV',
  'Public Transit (Metro/Bus)',
  'Walk / Bike',
  'Work From Home',
];

const HOME_TYPES = ['Apartment', 'Independent House', 'Townhome'];
const HEATING_TYPES = ['Electric / Heat Pump', 'Natural Gas', 'Wood / Solid Fuel', 'Central District'];
const COMMUNITY_ROLES = [
  'Parent',
  'Neighborhood Organizer',
  'School Coordinator',
  'Daily Commuter',
];

export default function ProfileConfigurator({
  profile,
  onChangeProfile,
  onGenerate,
  generating,
}) {
  function toggleArrayItem(field, value) {
    const current = profile[field];
    if (value === 'None') {
      onChangeProfile({ ...profile, [field]: ['None'] });
      return;
    }
    const filtered = current.filter((item) => item !== 'None');
    const exists = filtered.includes(value);
    const next = exists ? filtered.filter((item) => item !== value) : [...filtered, value];
    onChangeProfile({ ...profile, [field]: next });
  }

  return (
    <aside className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Profile</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Tailors your daily plan &amp; impact
          </p>
        </div>

        {/* Geometric active-state cluster */}
        <div className="flex items-center gap-1" aria-hidden="true">
          <span
            className={`h-2 w-2 rounded-full transition ${
              profile.household.length > 0 ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          />
          <span
            className={`h-2 w-2 rotate-45 transition ${
              profile.sensitivities.length > 0 && !profile.sensitivities.includes('None')
                ? 'bg-rose-500'
                : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          />
          <span
            className={`h-2 w-2 rounded-[2px] transition ${
              profile.hasPurifier ? 'bg-sky-500' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          />
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {/* Household */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Household
          </label>
          <div className="flex flex-wrap gap-1.5">
            {HOUSEHOLD_OPTIONS.map((opt) => {
              const active = profile.household.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleArrayItem('household', opt)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition active:scale-[0.97] ${
                    active
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition ${
                      active ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  />
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sensitivities */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Health Sensitivities
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SENSITIVITY_OPTIONS.map((opt) => {
              const active = profile.sensitivities.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleArrayItem('sensitivities', opt)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition active:scale-[0.97] ${
                    active
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rotate-45 transition ${
                      active ? 'bg-rose-500' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  />
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Commute */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Primary Commute
          </label>
          <select
            value={profile.commute}
            onChange={(e) => onChangeProfile({ ...profile, commute: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            {COMMUTE_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Home & Heating */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Home
            </label>
            <select
              value={profile.homeType}
              onChange={(e) => onChangeProfile({ ...profile, homeType: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              {HOME_TYPES.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Heating
            </label>
            <select
              value={profile.heatingType}
              onChange={(e) => onChangeProfile({ ...profile, heatingType: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              {HEATING_TYPES.map((ht) => (
                <option key={ht} value={ht}>
                  {ht}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Community Role */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Community Role
          </label>
          <select
            value={profile.communityRole}
            onChange={(e) => onChangeProfile({ ...profile, communityRole: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            {COMMUNITY_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {/* Air Purifier */}
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700">
          <span className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            HEPA Air Purifier
          </span>
          <input
            type="checkbox"
            checked={profile.hasPurifier}
            onChange={(e) => onChangeProfile({ ...profile, hasPurifier: e.target.checked })}
            className="h-4 w-4 accent-emerald-600 dark:accent-emerald-500"
          />
        </label>

        {/* Generate CTA */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={generating}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          <Sparkles className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
          <span>{generating ? 'Generating Plan...' : 'Update Action Plan'}</span>
        </button>
      </div>
    </aside>
  );
}
