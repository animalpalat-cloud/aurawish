// ─────────────────────────────────────────────────────────────────────────────
// Evergreen Countdown & Date Calculation Engine
// Supports:
//   1. Fixed annual Gregorian dates (e.g., Dec 25, Feb 14, Jan 1)
//   2. Rule-based annual dates (nth weekday of month, Western Easter, solstices/equinoxes)
//   3. Manually configured annual dates (lunar/moon-sighting holidays with provisional flags)
// Handles leap years, IANA timezones, DST transitions, and automatic next-year rollover.
// ─────────────────────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for Western Easter Sunday.
 * Valid for any Gregorian year.
 */
export function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { year, month, day };
}

/**
 * Nth weekday of a given month (1-indexed month 1..12, weekday 0=Sun..6=Sat, nth=1..5 or -1 for last).
 */
export function getNthWeekdayOfMonth(year, month, weekday, nth) {
  if (nth === -1) {
    // Last occurrence in the month
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const lastDow = new Date(Date.UTC(year, month - 1, lastDay)).getUTCDay();
    const diff = (lastDow - weekday + 7) % 7;
    return { year, month, day: lastDay - diff };
  }
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const offset = (weekday - firstDow + 7) % 7;
  const day = 1 + offset + (nth - 1) * 7;
  return { year, month, day };
}

/**
 * Astronomical JDE approximation (Meeus, Astronomical Algorithms, Ch. 27)
 * for March Equinox, June Solstice, September Equinox, and December Solstice.
 * Returns { year, month, day } in UTC.
 */
export function getSeasonDate(year, season) {
  const y = (year - 2000) / 1000;
  const y2 = y * y;
  const y3 = y2 * y;
  const y4 = y3 * y;

  let jde;
  if (season === 'spring-equinox') {
    jde = 2451623.80984 + 365242.37404 * y + 0.05169 * y2 - 0.00411 * y3 - 0.00057 * y4;
  } else if (season === 'summer-solstice') {
    jde = 2451716.56767 + 365241.62603 * y + 0.00325 * y2 + 0.00888 * y3 - 0.00030 * y4;
  } else if (season === 'autumn-equinox') {
    jde = 2451810.21715 + 365242.01767 * y - 0.11575 * y2 + 0.00337 * y3 + 0.00078 * y4;
  } else {
    // winter-solstice
    jde = 2451900.05952 + 365242.74049 * y - 0.06223 * y2 - 0.00823 * y3 + 0.00032 * y4;
  }

  // Convert Julian Ephemeris Day (JDE) to Unix ms (Unix epoch 1970-01-01 00:00 UTC = JD 2440587.5)
  const utcMs = (jde - 2440587.5) * 86400000;
  const dt = new Date(utcMs);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

/**
 * Resolve { year, month, day, isProvisional, note } for an event in a specific calendar year.
 * Returns null if a manual event has no configured date for that year.
 */
export function resolveEventDateForYear(event, year) {
  if (!event) return null;

  if (event.recurrenceType === 'fixed') {
    const { month, day } = event.dateRule;
    // Handle Feb 29 on non-leap years gracefully if ever configured
    const safeDay = month === 2 && day === 29 && !isLeapYear(year) ? 28 : day;
    return { year, month, day: safeDay, isProvisional: false, note: '' };
  }

  if (event.recurrenceType === 'rule') {
    const rule = event.dateRule || {};
    if (rule.kind === 'easter') {
      return { ...getEasterSunday(year), isProvisional: false, note: '' };
    }
    if (rule.kind === 'nth-weekday') {
      return {
        ...getNthWeekdayOfMonth(year, rule.month, rule.weekday, rule.nth),
        isProvisional: false,
        note: '',
      };
    }
    if (rule.kind === 'season') {
      return {
        ...getSeasonDate(year, rule.season),
        isProvisional: false,
        note: 'Calculated astronomically (UTC)',
      };
    }
  }

  if (event.recurrenceType === 'manual') {
    const entry = event.dateRule?.annualDates?.[String(year)];
    if (!entry) return null;
    const iso = typeof entry === 'string' ? entry : entry.date;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    const isProvisional = typeof entry === 'object' && entry.provisional !== undefined
      ? Boolean(entry.provisional)
      : Boolean(event.dateRule?.isProvisional);
    const note = (typeof entry === 'object' && entry.note) || event.dateRule?.confirmationNote || '';
    return { year: y, month: m, day: d, isProvisional, note };
  }

  return null;
}

/**
 * Computes the UTC timestamp (ms) corresponding to 00:00:00 on (year, month, day)
 * in the specified IANA timezone (or 'local' for the browser's local timezone).
 * Handles Daylight Saving Time transitions accurately using Intl.DateTimeFormat.
 */
export function getTargetTimestamp(year, month, day, timezone = 'local') {
  if (!timezone || timezone === 'local') {
    return new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
  }

  if (timezone === 'UTC') {
    return Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  }

  try {
    // Iterative offset refinement handles DST boundary days accurately
    let guess = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    for (let i = 0; i < 2; i++) {
      const parts = Object.fromEntries(fmt.formatToParts(new Date(guess)).map(p => [p.type, p.value]));
      const h = parts.hour === '24' ? 0 : Number(parts.hour);
      const zonedAsUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day),
        h,
        Number(parts.minute),
        Number(parts.second)
      );
      const desiredUtc = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
      const diff = desiredUtc - zonedAsUtc;
      if (diff === 0) break;
      guess += diff;
    }
    return guess;
  } catch {
    return new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
  }
}

export function formatEventDate({ year, month, day }) {
  const dt = new Date(Date.UTC(year, month - 1, day));
  const weekday = WEEKDAY_NAMES[dt.getUTCDay()];
  const monthName = MONTH_NAMES[month - 1];
  return `${weekday}, ${monthName} ${day}, ${year}`;
}

export function formatShortDate({ year, month, day }) {
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

/**
 * Finds the next upcoming occurrence of an event relative to nowMs.
 * Automatically rolls over to the next year once the event date has passed.
 */
export function getNextOccurrence(event, nowMs = Date.now()) {
  if (!event) return null;
  const nowDate = new Date(nowMs);
  const currentYear = nowDate.getUTCFullYear();

  if (event.recurrenceType === 'manual') {
    const years = Object.keys(event.dateRule?.annualDates || {})
      .map(Number)
      .filter(Boolean)
      .sort((a, b) => a - b);

    for (const yr of years) {
      const resolved = resolveEventDateForYear(event, yr);
      if (!resolved) continue;
      const ts = getTargetTimestamp(resolved.year, resolved.month, resolved.day, event.timezone);
      const endOfDayTs = ts + 86400000;
      if (nowMs < endOfDayTs) {
        return {
          ...resolved,
          timestamp: ts,
          isToday: nowMs >= ts && nowMs < endOfDayTs,
          formattedDate: formatEventDate(resolved),
          shortDate: formatShortDate(resolved),
        };
      }
    }

    // Fallback if all configured manual years have passed
    const lastYr = years[years.length - 1];
    if (lastYr) {
      const resolved = resolveEventDateForYear(event, lastYr);
      const ts = getTargetTimestamp(resolved.year, resolved.month, resolved.day, event.timezone);
      return {
        ...resolved,
        timestamp: ts,
        isToday: false,
        needsUpdate: true,
        formattedDate: formatEventDate(resolved),
        shortDate: formatShortDate(resolved),
      };
    }
    return null;
  }

  // Fixed or Rule-based recurring events: check currentYear - 1, currentYear, currentYear + 1
  for (let yr = currentYear - 1; yr <= currentYear + 2; yr++) {
    const resolved = resolveEventDateForYear(event, yr);
    if (!resolved) continue;
    const ts = getTargetTimestamp(resolved.year, resolved.month, resolved.day, event.timezone);
    const endOfDayTs = ts + 86400000;
    if (nowMs < endOfDayTs) {
      return {
        ...resolved,
        timestamp: ts,
        isToday: nowMs >= ts && nowMs < endOfDayTs,
        formattedDate: formatEventDate(resolved),
        shortDate: formatShortDate(resolved),
      };
    }
  }

  return null;
}

/**
 * Returns previous occurrence and next 3 upcoming occurrences for display on event detail pages.
 */
export function getPreviousAndNextOccurrences(event, nowMs = Date.now()) {
  const next = getNextOccurrence(event, nowMs);
  if (!next) return { previous: null, upcoming: [] };

  const prevResolved = resolveEventDateForYear(event, next.year - 1);
  const previous = prevResolved
    ? {
        ...prevResolved,
        formattedDate: formatEventDate(prevResolved),
        shortDate: formatShortDate(prevResolved),
      }
    : null;

  const upcoming = [];
  for (let offset = 0; offset < 3; offset++) {
    const resolved = resolveEventDateForYear(event, next.year + offset);
    if (resolved) {
      upcoming.push({
        ...resolved,
        formattedDate: formatEventDate(resolved),
        shortDate: formatShortDate(resolved),
      });
    }
  }

  return { previous, upcoming };
}

/**
 * Calculates remaining Days, Hours, Minutes, Seconds.
 * Clamped to >= 0 so negative countdown values never occur.
 */
export function calculateRemainingTime(targetTimestamp, nowMs = Date.now()) {
  const diff = Math.max(0, targetTimestamp - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isComplete: diff <= 0,
  };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Generates a Google Calendar "Add Event" URL (all-day event).
 */
export function generateGoogleCalendarUrl(event, occurrence) {
  if (!event || !occurrence) return '#';
  const startStr = `${occurrence.year}${pad2(occurrence.month)}${pad2(occurrence.day)}`;
  const nextDay = new Date(Date.UTC(occurrence.year, occurrence.month - 1, occurrence.day + 1));
  const endStr = `${nextDay.getUTCFullYear()}${pad2(nextDay.getUTCMonth() + 1)}${pad2(nextDay.getUTCDate())}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.name,
    dates: `${startStr}/${endStr}`,
    details: `${event.shortDescription}\n\nTrack live countdown: https://www.birthdaywishly.com/countdown/${event.slug}/`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates a valid RFC 5545 .ics calendar file string for download.
 */
export function generateIcsContent(event, occurrence) {
  if (!event || !occurrence) return '';
  const startStr = `${occurrence.year}${pad2(occurrence.month)}${pad2(occurrence.day)}`;
  const nextDay = new Date(Date.UTC(occurrence.year, occurrence.month - 1, occurrence.day + 1));
  const endStr = `${nextDay.getUTCFullYear()}${pad2(nextDay.getUTCMonth() + 1)}${pad2(nextDay.getUTCDate())}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const safeDesc = (event.shortDescription || '').replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BirthdayWishly//Evergreen Countdown//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.slug}-${occurrence.year}@birthdaywishly.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${startStr}`,
    `DTEND;VALUE=DATE:${endStr}`,
    `SUMMARY:${event.name}`,
    `DESCRIPTION:${safeDesc}`,
    `URL:https://www.birthdaywishly.com/countdown/${event.slug}/`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
