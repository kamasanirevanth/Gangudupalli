import { useCallback, useEffect, useState } from 'react';
import { NetworkQuality } from '../types/panchayat';

interface PingState {
  pingMs: number | null;
  quality: NetworkQuality;
  recommendedFactIntervalMs: number;
  progressStepIntervalMs: number;
  measurePing: () => Promise<number | null>;
}

export function useNetworkPing(probeUrl = '/data/funds_2025_2026.json'): PingState {
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [quality, setQuality] = useState<NetworkQuality>(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'moderate'
  );

  const classify = (ms: number | null): NetworkQuality => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
    if (ms === null) return 'moderate';
    if (ms <= 120) return 'fast';
    if (ms <= 350) return 'moderate';
    return 'slow';
  };

  const measurePing = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPingMs(null);
      setQuality('offline');
      return null;
    }

    const start = performance.now();
    try {
      await fetch(`${probeUrl}?ping=${Date.now()}`, {
        method: 'HEAD',
        cache: 'no-store'
      });
      const rtt = Math.max(12, Math.round(performance.now() - start));
      setPingMs(rtt);
      setQuality(classify(rtt));
      return rtt;
    } catch {
      // Fallback to Network Information API (supported on Android Chrome / Edge)
      const conn = (navigator as Navigator & { connection?: { rtt?: number } }).connection;
      const fallbackRtt = conn?.rtt && conn.rtt > 0 ? conn.rtt : 420;
      setPingMs(fallbackRtt);
      setQuality(classify(fallbackRtt));
      return fallbackRtt;
    }
  }, [probeUrl]);

  useEffect(() => {
    measurePing();
    const onOnline = () => measurePing();
    const onOffline = () => {
      setPingMs(null);
      setQuality('offline');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [measurePing]);

  // Adaptive timing based on ping
  const progressStepIntervalMs =
    quality === 'fast' ? 35 : quality === 'moderate' ? 75 : 140;

  // Give users comfortable reading time when ping is slower
  const recommendedFactIntervalMs =
    quality === 'fast' ? 4500 : quality === 'moderate' ? 5500 : 6500;

  return {
    pingMs,
    quality,
    recommendedFactIntervalMs,
    progressStepIntervalMs,
    measurePing
  };
}