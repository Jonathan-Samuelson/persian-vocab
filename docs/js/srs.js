// Spaced repetition for the word cards: the classic Anki (SM-2) rules with Anki's default settings.
// Pure functions, no storage. A word's schedule is a small object kept with its progress:
//   { st, step, ivl, ease, due, last }
//   st    'learn' (new word, steps in minutes) | 'review' (interval in days) | 'relearn' (forgotten, one step in minutes)
//   ivl   interval in days        ease  multiplier for "knew it"
//   due   when it comes back (ms) last  when it was last answered (ms)
// Ratings: 1 = did not know, 2 = vaguely, 3 = knew, 4 = easily (Again, Hard, Good, Easy).
(function (root) {
  'use strict';
  const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
  const STEPS = [1, 10];            // minutes, for a new word
  const HARD_FIRST = 6;             // "vaguely" on the first step: between the two steps
  const RELEARN = 10;               // minutes, after forgetting a word that was already scheduled in days
  const GRADUATE = 1, EASY_DAYS = 4;
  const EASE = 2.5, MIN_EASE = 1.3, HARD = 1.2, EASY_BONUS = 1.3, MAX_DAYS = 36500;
  const ROLLOVER = 4;               // a new day starts at 04:00, so practising after midnight still counts as today

  // 04:00 of the study day that contains t, moved by n days.
  function dayStart(t, n) {
    const d = new Date(t - ROLLOVER * HOUR);
    d.setHours(ROLLOVER, 0, 0, 0); d.setDate(d.getDate() + (n || 0));
    return d.getTime();
  }
  const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);

  function next(s, r, now) {
    const minutes = (st, step, m, ivl, ease) => ({ st, step, ivl, ease, due: now + m * MIN, last: now });
    const days = (ivl, ease) => {
      ivl = Math.min(MAX_DAYS, Math.max(1, Math.round(ivl)));
      return { st: 'review', step: 0, ivl, ease: Math.max(MIN_EASE, Math.round(ease * 100) / 100), due: dayStart(now, ivl), last: now };
    };
    if (!s || s.st === 'learn') {
      const step = s ? s.step : 0, ease = s ? s.ease : EASE;
      if (r === 1) return minutes('learn', 0, STEPS[0], 0, ease);
      if (r === 2) return minutes('learn', step, step === 0 ? HARD_FIRST : STEPS[step], 0, ease);
      if (r === 3) return step + 1 < STEPS.length ? minutes('learn', step + 1, STEPS[step + 1], 0, ease) : days(GRADUATE, ease);
      return days(EASY_DAYS, ease);
    }
    if (s.st === 'relearn') {
      if (r === 1) return minutes('relearn', 0, RELEARN, s.ivl, s.ease);
      if (r === 2) return minutes('relearn', 0, RELEARN * 1.5, s.ivl, s.ease);
      return days(s.ivl + (r === 4 ? 1 : 0), s.ease);
    }
    if (r === 1) return minutes('relearn', 0, RELEARN, 1, Math.max(MIN_EASE, s.ease - 0.2));
    const passed = daysBetween(s.last, now), late = passed - s.ivl;
    if (late >= 0) {
      const hard = Math.max(Math.round(s.ivl * HARD), s.ivl + 1);
      const good = Math.max(Math.round((s.ivl + late / 2) * s.ease), hard + 1);
      const easy = Math.max(Math.round((s.ivl + late) * s.ease * EASY_BONUS), good + 1);
      return r === 2 ? days(hard, s.ease - 0.15) : r === 3 ? days(good, s.ease) : days(easy, s.ease + 0.15);
    }
    // Practised before its time: only the days that really passed count, so repeating a word today does not push it far away.
    const keep = Math.max(passed * s.ease, s.ivl), d = passed ? 0.15 : 0;
    return r === 2 ? days(Math.max(passed * HARD, s.ivl * HARD / 2), s.ease - d) : r === 3 ? days(keep, s.ease) : days(passed ? keep * (1 + (EASY_BONUS - 1) / 2) : keep, s.ease + d);
  }

  // Words still on a minutes step are always due: they have to be finished today.
  const isDue = (s, now) => !!s && (s.st !== 'review' || s.due <= now);

  const num = x => String(Math.round(x * 10) / 10);
  function daysText(n) {
    if (n < 30) return n === 1 ? 'יום' : n === 2 ? 'יומיים' : n + ' ימים';
    if (n < 365) { const m = num(n / 30); return m === '1' ? 'חודש' : m === '2' ? 'חודשיים' : m + ' חודשים'; }
    const y = num(n / 365); return y === '1' ? 'שנה' : y === '2' ? 'שנתיים' : y + ' שנים';
  }
  // How long until the word comes back, for the buttons and the summary.
  function label(s) {
    if (s.st === 'review') return daysText(s.ivl);
    const m = Math.max(1, Math.round((s.due - s.last) / MIN));
    return m === 1 ? 'דקה' : m + ' דק׳';
  }

  const SRS = { next, isDue, label, daysText, daysBetween, dayStart };
  if (typeof module !== 'undefined' && module.exports) module.exports = SRS; else root.SRS = SRS;
})(typeof window !== 'undefined' ? window : this);
