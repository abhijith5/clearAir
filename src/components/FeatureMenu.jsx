import React from 'react';
import {
  Wind,
  GitCompareArrows,
  BookOpen,
  ClipboardCheck,
  SlidersHorizontal,
  MessageSquare,
} from 'lucide-react';

const MENU_ITEMS = [
  {
    id: 'air-quality',
    label: 'Air Quality',
    description: 'Live AQI & hourly forecast',
    icon: Wind,
  },
  {
    id: 'compare',
    label: 'Compare Cities',
    description: 'Side-by-side city AQI',
    icon: GitCompareArrows,
  },
  {
    id: 'awareness',
    label: 'Awareness & Guide',
    description: 'Health risks, pollutants & masks',
    icon: BookOpen,
  },
  {
    id: 'plan',
    label: 'Action Plan',
    description: 'Daily routines & swaps',
    icon: ClipboardCheck,
  },
  {
    id: 'profile',
    label: 'Family Profile',
    description: 'Household & sensitivities',
    icon: SlidersHorizontal,
  },
  {
    id: 'assistant',
    label: 'Ask ClearAir',
    description: 'AI smog & health advice',
    icon: MessageSquare,
  },
];

export default function FeatureMenu({
  activeView,
  onSelectView,
  aqi,
  adoptedCount,
  compareCount,
}) {
  return (
    <nav
      aria-label="Feature menu"
      className="border-b border-zinc-200/80 bg-white/70 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/70"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            let badge = null;
            if (item.id === 'air-quality' && typeof aqi === 'number' && aqi > 0) {
              badge = `AQI ${aqi}`;
            } else if (item.id === 'compare' && compareCount > 0) {
              badge = `${compareCount}`;
            } else if (item.id === 'plan' && adoptedCount > 0) {
              badge = `${adoptedCount}`;
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 transition ${
                    isActive
                      ? 'text-emerald-400 dark:text-zinc-950'
                      : 'text-zinc-400 group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-200'
                  }`}
                />
                <span>{item.label}</span>
                {badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-white/15 text-white dark:bg-zinc-950/20 dark:text-zinc-950'
                        : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
