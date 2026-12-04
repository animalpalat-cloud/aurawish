import React, { useState, useEffect } from 'react';
import { getNextOccurrence, calculateRemainingTime } from '../../utils/countdownEngine';

function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Reusable Live Countdown Timer
 * Updates every second, automatically rolls over to the next year's occurrence,
 * clamps to >= 0, and cleans up intervals properly.
 */
export const LiveCountdownTimer = ({ event }) => {
  const [state, setState] = useState(() => {
    const occ = getNextOccurrence(event);
    const rem = occ ? calculateRemainingTime(occ.timestamp) : { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false };
    return { occurrence: occ, remaining: rem };
  });

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const occ = getNextOccurrence(event, now);
      const rem = occ ? calculateRemainingTime(occ.timestamp, now) : { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false };
      setState({ occurrence: occ, remaining: rem });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [event]);

  const { occurrence, remaining } = state;
  if (!occurrence) return null;

  if (occurrence.isToday) {
    return (
      <div
        role="timer"
        aria-live="polite"
        className="rounded-2xl bg-gradient-to-r from-brand-600/20 via-amber-500/15 to-brand-600/20 border border-amber-400/30 p-6 sm:p-8 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-amber-300 mb-2">
          Happening Today
        </p>
        <p className="text-2xl sm:text-4xl font-display font-extrabold text-white">
          Happy {event.name}!
        </p>
        <p className="text-sm text-slate-300 mt-2">
          Today is {occurrence.formattedDate}. The countdown will automatically reset for {occurrence.year + 1} tomorrow.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: String(remaining.days) },
    { label: 'Hours', value: pad2(remaining.hours) },
    { label: 'Minutes', value: pad2(remaining.minutes) },
    { label: 'Seconds', value: pad2(remaining.seconds) },
  ];

  return (
    <div role="timer" aria-live="polite" aria-label={`Countdown to ${event.name}`} className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl bg-[#11141e] border border-slate-800/90 p-4 sm:p-6 text-center shadow-lg"
          >
            <div className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight text-white tabular-nums">
              {u.value}
            </div>
            <div className="mt-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-amber-300/90">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Compact live preview badge for cards on /countdown/
 * Updates once per second when mounted.
 */
export const MiniCountdownPreview = ({ targetTimestamp }) => {
  const [rem, setRem] = useState(() => calculateRemainingTime(targetTimestamp));

  useEffect(() => {
    const tick = () => setRem(calculateRemainingTime(targetTimestamp));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetTimestamp]);

  if (rem.isComplete) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
        Happening Today
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-200 tabular-nums">
      <span className="px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700/70">
        {rem.days}d
      </span>
      <span className="px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700/70">
        {pad2(rem.hours)}h
      </span>
      <span className="px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700/70">
        {pad2(rem.minutes)}m
      </span>
      <span className="px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700/70 text-amber-300">
        {pad2(rem.seconds)}s
      </span>
    </div>
  );
};

export default LiveCountdownTimer;
