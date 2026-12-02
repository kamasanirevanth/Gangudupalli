import React, { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { PANCHAYAT_RAJ_FACTS } from '../data/panchayatFactsTe';
import { useNetworkPing } from '../hooks/useNetworkPing';
import { Language } from '../types/panchayat';

interface TeluguPingLoaderProps {
  isLoading: boolean;
  language: Language;
  labelTe?: string;
  labelEn?: string;
}

export const TeluguPingLoader: React.FC<TeluguPingLoaderProps> = ({
  isLoading,
  language,
  labelTe = 'గ్రామ పంచాయతీ సమాచారం లోడ్ అవుతోంది...',
  labelEn = 'Loading Gram Panchayat data...'
}) => {
  const { pingMs, quality, recommendedFactIntervalMs, progressStepIntervalMs } =
    useNetworkPing();

  const [progress, setProgress] = useState(8);
  const [factIndex, setFactIndex] = useState(() =>
    Math.floor(Math.random() * PANCHAYAT_RAJ_FACTS.length)
  );
  const [visible, setVisible] = useState(isLoading);

  // Smooth ping-aware progress progression
  useEffect(() => {
    if (isLoading) {
      setVisible(true);
      setProgress(10);
      const timer = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 92) return prev;
          const step = quality === 'fast' ? 7 : quality === 'moderate' ? 4 : 2;
          return Math.min(92, prev + step);
        });
      }, progressStepIntervalMs);
      return () => clearInterval(timer);
    } else {
      setProgress(100);
      const hideTimer = window.setTimeout(() => setVisible(false), 450);
      return () => clearTimeout(hideTimer);
    }
  }, [isLoading, quality, progressStepIntervalMs]);

  // Auto-rotate Panchayat Raj Act facts while loading
  useEffect(() => {
    if (!visible) return;
    const factTimer = window.setInterval(() => {
      setFactIndex((prev) => (prev + 1) % PANCHAYAT_RAJ_FACTS.length);
    }, recommendedFactIntervalMs);
    return () => clearInterval(factTimer);
  }, [visible, recommendedFactIntervalMs]);

  if (!visible) return null;

  const currentFact = PANCHAYAT_RAJ_FACTS[factIndex];

  const qualityBadge = {
    fast: {
      te: 'వేగవంతమైన నెట్‌వర్క్',
      en: 'Fast Connection',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    moderate: {
      te: 'సాధారణ వేగం',
      en: 'Moderate Speed',
      color: 'bg-amber-100 text-amber-900 border-amber-300'
    },
    slow: {
      te: 'నెమ్మది నెట్‌వర్క్ • సమాచారం సిద్ధమవుతోంది',
      en: 'Slow Network • Optimizing',
      color: 'bg-orange-100 text-orange-900 border-orange-300'
    },
    offline: {
      te: 'ఆఫ్‌లైన్ మోడ్ • కాష్ నుండి లోడ్',
      en: 'Offline • Loading Cache',
      color: 'bg-rose-100 text-rose-800 border-rose-300'
    }
  }[quality];

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto my-6 max-w-2xl overflow-hidden rounded-2xl border-2 border-amber-300/80 bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7]/40 to-[#FFF7ED] p-5 shadow-lg dark:border-amber-800/60 dark:from-[#1D231E] dark:to-[#1A1613]"
    >
      {/* Top Row: Status + Live Ping Pill */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-amber-950 dark:text-amber-100">
          {language === 'te' ? labelTe : labelEn}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${qualityBadge.color}`}
        >
          {quality === 'offline' ? (
            <WifiOff className="h-3.5 w-3.5" />
          ) : (
            <Wifi className="h-3.5 w-3.5" />
          )}
          {pingMs !== null ? `${pingMs} ms • ` : ''}
          {language === 'te' ? qualityBadge.te : qualityBadge.en}
        </span>
      </div>

      {/* Heritage Gradient Progress Bar */}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-amber-200/70 dark:bg-stone-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#15803D] via-[#D97706] to-[#B91C1C] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-xs font-medium text-amber-900/80 dark:text-amber-200/70 tabular-nums">
        <span>{progress}%</span>
        <span>
          {language === 'te'
            ? 'మీకు తెలుసా? (పంచాయతీ రాజ్ చట్టం)'
            : 'Did you know? (Panchayati Raj Act)'}
        </span>
      </div>

      {/* Telugu Panchayat Raj Act Fact Card */}
      <div className="mt-4 rounded-xl border border-amber-300/60 bg-white/90 p-4 shadow-sm dark:border-amber-900/50 dark:bg-stone-900/80">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            {currentFact.categoryTe}
            {language === 'en' ? ` • ${currentFact.categoryEn}` : ''}
          </span>
          <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
            {currentFact.reference}
          </span>
        </div>

        {/* Always show Telugu fact prominently as requested, with optional English helper */}
        <p className="text-sm leading-relaxed font-medium text-stone-800 dark:text-stone-100">
          {currentFact.factTe}
        </p>
        {language === 'en' && (
          <p className="mt-2 border-t border-amber-100 pt-2 text-xs leading-relaxed text-stone-600 dark:border-stone-800 dark:text-stone-300">
            {currentFact.factEn}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-1">
            {PANCHAYAT_RAJ_FACTS.map((f, idx) => (
              <span
                key={f.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === factIndex ? 'w-5 bg-amber-600' : 'w-1.5 bg-amber-300/80'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setFactIndex((prev) => (prev + 1) % PANCHAYAT_RAJ_FACTS.length)
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 active:scale-95 dark:bg-amber-950/60 dark:text-amber-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {language === 'te' ? 'మరో విషయం చదవండి' : 'Next Fact'}
          </button>
        </div>
      </div>
    </div>
  );
};