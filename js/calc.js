/* =========================================================
   byTime — calc.js
   Pure time math. No DOM, no storage. Every function that
   depends on the current moment takes `now` as a parameter.

   Settings shape (s):
   { birthDate:'YYYY-MM-DD', targetAge, islamic:bool,
     categories:[{id, work, off, islamic?}],          // minutes/day
     work:{enabled, hoursPerDay, weekdays:[0..6], vacationWeeks, startAge, retireAge} }
   ========================================================= */
var Calc = (function () {
  'use strict';
  var DAY_MS = 86400000;
  var YEAR_DAYS = 365.2425;
  var HOURS_PER_YEAR = 24 * YEAR_DAYS;
  var MIN_PER_DAY = 1440;

  /* ---------- dates (local time zone, real calendar) ---------- */
  function parseISO(s) {
    var p = String(s || '').split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  }
  function isValidISO(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false;
    var d = parseISO(s);
    return !isNaN(d) && toISO(d) === s;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  /* add whole years, keeping the time of day; 29 Feb → 28 Feb in non-leap years */
  function addYears(d, n) {
    var y = d.getFullYear() + n, m = d.getMonth();
    var last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(d.getDate(), last), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());
  }
  /* whole calendar days between two local dates (DST-safe) */
  function dayDiff(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY_MS);
  }
  /* share of the local day that has passed, 0..1 */
  function fracOfDay(d) {
    return (d.getHours() * 3600000 + d.getMinutes() * 60000 + d.getSeconds() * 1000 + d.getMilliseconds()) / DAY_MS;
  }
  /* fractional days between two instants, measured on the local clock (DST-safe) */
  function daysBetween(a, b) { return dayDiff(a, b) + fracOfDay(b) - fracOfDay(a); }

  /* ---------- settings helpers ---------- */
  function activeCategories(s) {
    return s.categories.filter(function (c) { return !(c.islamic && !s.islamic); });
  }
  function workMinutes(s) { return s.work && s.work.enabled ? s.work.hoursPerDay * 60 : 0; }
  /* minutes used per day type; free time never goes below 0 */
  function dayLoads(s) {
    var w = 0, o = 0;
    activeCategories(s).forEach(function (c) { w += c.work; o += c.off; });
    w += workMinutes(s);
    return {
      workday: w, dayoff: o,
      freeWorkday: Math.max(0, MIN_PER_DAY - w), freeDayoff: Math.max(0, MIN_PER_DAY - o),
      overWorkday: Math.max(0, w - MIN_PER_DAY), overDayoff: Math.max(0, o - MIN_PER_DAY)
    };
  }
  /* long range: share of days that are workdays inside the working period */
  function workdayShare(work) {
    var n = (work.weekdays || []).length;
    return Math.max(0, Math.min(1, n * (52 - work.vacationWeeks) / YEAR_DAYS));
  }
  function targetDate(s) { return addYears(parseISO(s.birthDate), s.targetAge); }
  function workPeriod(s) {
    var birth = parseISO(s.birthDate);
    return { start: addYears(birth, s.work.startAge), end: addYears(birth, s.work.retireAge) };
  }

  /* ---------- long range (life): split [from, to) into workdays / days off ---------- */
  function splitLong(s, from, to) {
    var total = Math.max(0, daysBetween(from, to)), workdays = 0;
    if (s.work && s.work.enabled && s.work.weekdays.length && total > 0) {
      var p = workPeriod(s);
      var a = from > p.start ? from : p.start, b = to < p.end ? to : p.end;
      if (b > a) workdays = daysBetween(a, b) * workdayShare(s.work);
    }
    return { total: total, workdays: workdays, daysOff: total - workdays };
  }
  function withUnits(minutes) {
    var h = minutes / 60;
    return { minutes: minutes, hours: h, days: minutes / MIN_PER_DAY, years: h / HOURS_PER_YEAR };
  }
  /* category totals for a range: Σ minutes(day type) × days of that type */
  function breakdown(s, from, to) {
    var span = splitLong(s, from, to), loads = dayLoads(s), rows = [];
    activeCategories(s).forEach(function (c) {
      var r = withUnits(c.work * span.workdays + c.off * span.daysOff); r.id = c.id; rows.push(r);
    });
    if (s.work && s.work.enabled) { var w = withUnits(workMinutes(s) * span.workdays); w.id = 'work'; rows.push(w); }
    var free = withUnits(loads.freeWorkday * span.workdays + loads.freeDayoff * span.daysOff);
    free.hoursPerDay = span.total ? free.hours / span.total : 0;
    free.shareOfTotal = span.total ? free.minutes / (span.total * MIN_PER_DAY) : 0;
    return { span: span, rows: rows, free: free, loads: loads };
  }

  /* ---------- life summary ---------- */
  function life(s, now) {
    var birth = parseISO(s.birthDate), target = targetDate(s);
    var lived = Math.max(0, daysBetween(birth, now));
    var left = now < target ? daysBetween(now, target) : 0;
    var total = lived + left;
    return {
      birth: birth, target: target,
      livedDays: lived, leftDays: left, leftYears: left / YEAR_DAYS, livedYears: lived / YEAR_DAYS,
      livedPct: total ? (lived / total) * 100 : 100,
      ahead: breakdown(s, now < target ? now : target, target),
      past: breakdown(s, birth, now)
    };
  }

  /* calendar countdown: years · days · hours · minutes · seconds between two instants */
  function countdown(from, to) {
    if (!(to > from)) return { y: 0, d: 0, h: 0, m: 0, s: 0 };
    var y = to.getFullYear() - from.getFullYear(), anchor = addYears(from, y);
    if (anchor > to) { y--; anchor = addYears(from, y); }
    var d = dayDiff(anchor, to);
    var mid = addDays(anchor, d); mid.setHours(anchor.getHours(), anchor.getMinutes(), anchor.getSeconds(), anchor.getMilliseconds());
    if (mid > to) { d--; mid = addDays(anchor, d); mid.setHours(anchor.getHours(), anchor.getMinutes(), anchor.getSeconds(), anchor.getMilliseconds()); }
    var ms = Math.max(0, to - mid);
    var h = Math.floor(ms / 3600000); ms -= h * 3600000;
    var m = Math.floor(ms / 60000); ms -= m * 60000;
    return { y: y, d: d, h: h, m: m, s: Math.floor(ms / 1000) };
  }

  /* how many times a weekday (0 = Sun … 6 = Sat) occurs from today (inclusive) to `to` (exclusive) */
  function countWeekday(now, to, dow) {
    var a = startOfDay(now), n = dayDiff(a, to);
    if (n <= 0) return 0;
    var first = (dow - a.getDay() + 7) % 7;
    return first >= n ? 0 : Math.floor((n - 1 - first) / 7) + 1;
  }

  /* =========================================================
     SHORT RANGE (goals): REAL calendar days, chosen working weekdays,
     no vacation. Today counts by the share of the day that is left.
     ========================================================= */
  function isWorkday(s, day) {
    if (!s.work || !s.work.enabled || s.work.weekdays.indexOf(day.getDay()) < 0) return false;
    var p = workPeriod(s), d = startOfDay(day);
    return d >= startOfDay(p.start) && d < startOfDay(p.end);
  }
  function shortRange(s, now, end) {
    var loads = dayLoads(s), out = { days: 0, workdays: 0, daysOff: 0, freeMinutes: 0, calendarHours: 0 };
    var d = startOfDay(now), first = true, guard = 0;
    while (d < end && guard++ < 50000) {
      var w = first ? 1 - fracOfDay(now) : 1, wd = isWorkday(s, d);
      out.days += w;
      if (wd) out.workdays += w; else out.daysOff += w;
      out.freeMinutes += w * (wd ? loads.freeWorkday : loads.freeDayoff);
      d = addDays(d, 1); first = false;
    }
    out.calendarHours = out.days * 24;
    return out;
  }
  /* whole days in [from's date, end) whose weekday is in `dows` */
  function countDays(from, end, dows) {
    var a = startOfDay(from), n = dayDiff(a, end), total = 0;
    if (n <= 0 || !dows.length) return 0;
    for (var i = 0; i < dows.length; i++) {
      var first = (dows[i] - a.getDay() + 7) % 7;
      if (first < n) total += Math.floor((n - 1 - first) / 7) + 1;
    }
    return total;
  }

  /* ---------- goals ---------- */
  function goalDeadline(goal, s) {
    return goal.deadlineType === 'age' ? startOfDay(addYears(parseISO(s.birthDate), goal.deadlineAge)) : parseISO(goal.deadline);
  }
  function goalDows(goal, s) {
    if (goal.days === 'workdays') return s.work && s.work.enabled && s.work.weekdays.length ? s.work.weekdays.slice() : [0, 1, 2, 3, 4, 5, 6];
    if (goal.days === 'custom') return goal.customDays && goal.customDays.length ? goal.customDays.slice() : [0, 1, 2, 3, 4, 5, 6];
    return [0, 1, 2, 3, 4, 5, 6];
  }
  function sumLog(log, fromISO, toISO_) {
    var m = 0;
    for (var k in log) if (log[k] > 0 && (!fromISO || k >= fromISO) && (!toISO_ || k <= toISO_)) m += log[k];
    return m;
  }
  /* streak of planned days with a check-in, counting back from today (an open today does not break it) */
  function streaks(log, dows, startISO, now) {
    var today = startOfDay(now), d = today, cur = 0, run = 0, best = 0, guard = 0, broken = false;
    while (toISO(d) >= startISO && guard++ < 20000) {
      if (dows.indexOf(d.getDay()) >= 0) {
        var done = log[toISO(d)] > 0;
        if (done) { if (!broken) cur++; }
        else if (d < today) broken = true;
      }
      d = addDays(d, -1);
    }
    d = parseISO(startISO); guard = 0;
    while (d <= today && guard++ < 20000) {
      if (dows.indexOf(d.getDay()) >= 0) { if (log[toISO(d)] > 0) { run++; if (run > best) best = run; } else if (d < today) run = 0; }
      d = addDays(d, 1);
    }
    return { current: cur, best: best };
  }
  /* everything a goal card needs */
  function goalPlan(goal, s, now, log) {
    log = log || {};
    var end = goalDeadline(goal, s), today = startOfDay(now), todayISO = toISO(today);
    var start = parseISO(goal.startDate || todayISO); if (start > today) start = today;
    var dows = goalDows(goal, s), range = shortRange(s, now, end > now ? end : now);
    var doneToday = log[todayISO] > 0, invested = sumLog(log, toISO(start));
    var plannedFromToday = countDays(today, end, dows);
    var remainingDays = Math.max(0, plannedFromToday - (doneToday && dows.indexOf(today.getDay()) >= 0 ? 1 : 0));
    var plannedTotal = countDays(start, end, dows);
    var missed = 0, d = start, guard = 0;
    while (d < today && guard++ < 50000) { if (dows.indexOf(d.getDay()) >= 0 && !(log[toISO(d)] > 0)) missed++; d = addDays(d, 1); }
    var targetMin, perDay, needed;
    if (goal.mode === 'total') {
      targetMin = goal.targetHours * 60;
      needed = remainingDays ? Math.ceil(Math.max(0, targetMin - invested) / remainingDays) : 0;
      perDay = needed;
    } else {
      perDay = goal.minutesPerDay;
      targetMin = perDay * plannedTotal;
      needed = remainingDays ? Math.ceil(Math.max(0, targetMin - invested) / remainingDays) : 0;
    }
    var investAhead = goal.mode === 'total' ? Math.max(0, targetMin - invested) : perDay * plannedFromToday;
    var plannedToDate = goal.mode === 'total' ? 0 : perDay * countDays(start, addDays(today, 1), dows);
    return {
      end: end, passed: end <= now, dows: dows, range: range,
      plannedDays: plannedFromToday, remainingDays: remainingDays, plannedTotal: plannedTotal, missed: missed,
      perDay: perDay, needed: needed, targetMinutes: targetMin, invested: invested, plannedToDate: plannedToDate,
      invest: investAhead, shareOfFree: range.freeMinutes ? investAhead / range.freeMinutes : 0,
      freeAfter: Math.max(0, range.freeMinutes - investAhead), doneToday: doneToday,
      streak: streaks(log, dows, toISO(start), now)
    };
  }

  /* =========================================================
     "WHAT'S LEFT" counters
     ========================================================= */
  /* birthdays still ahead until the horizon (the horizon birthday itself counts) */
  function birthdaysLeft(s, now) {
    var birth = parseISO(s.birthDate);
    if (!(now > birth)) return s.targetAge;
    return Math.max(0, s.targetAge - countdown(birth, now).y);
  }
  /* L = life(s, now) when the caller already has it */
  function leftCounters(s, now, L) {
    L = L || life(s, now);
    return {
      fridays: countWeekday(now, L.target, 5),
      birthdays: birthdaysLeft(s, now),
      daysOff: Math.round(L.ahead.span.daysOff),       /* weekends + vacations + after retirement (long-range model) */
      workdays: Math.round(L.ahead.span.workdays)
    };
  }
  /* local calendar day number — same value all day, used for daily rotations */
  function dayNumber(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS); }

  /* =========================================================
     "WHAT IF" simulator
     ch = { phone: minutes cut (≥ 0), sleep: ± minutes, commute: ± minutes, retireAge: age | null }
     Daily changes apply to both day types and never go below 0.
     Commute changes apply to the day types you already travel on
     (if you travel on none: workdays when you work, otherwise days off).
     ========================================================= */
  function clampDay(v) { return Math.max(0, Math.min(MIN_PER_DAY, Math.round(v))); }
  function applyWhatIf(s, ch) {
    var t = JSON.parse(JSON.stringify(s)), working = !!(t.work && t.work.enabled);
    ch = ch || {};
    t.categories.forEach(function (c) {
      var d = c.id === 'phone' ? -(ch.phone || 0) : c.id === 'sleep' ? (ch.sleep || 0) : c.id === 'commute' ? (ch.commute || 0) : 0;
      if (!d) return;
      var onW = true, onO = true;
      if (c.id === 'commute') {
        var any = c.work > 0 || c.off > 0;
        onW = any ? c.work > 0 : working;
        onO = any ? c.off > 0 : !working;
      }
      if (onW) c.work = clampDay(c.work + d);
      if (onO) c.off = clampDay(c.off + d);
    });
    if (ch.retireAge && working) t.work.retireAge = Math.max(t.work.startAge + 1, Math.min(100, Math.round(ch.retireAge)));
    return t;
  }
  /* change in truly free time for the rest of the horizon */
  function whatIf(s, now, ch) {
    var t = applyWhatIf(s, ch), a = life(s, now).ahead.free, b = life(t, now).ahead.free, dMin = b.minutes - a.minutes;
    return { settings: t, minutes: dMin, hours: dMin / 60, years: dMin / 60 / HOURS_PER_YEAR, perDay: (b.hoursPerDay - a.hoursPerDay) * 60 };
  }
  /* what a number of hours equals (whole units only) */
  function equivalents(hours, eq) {
    var h = Math.abs(hours);
    return { hours: h, books: Math.floor(h / eq.bookHours), languages: Math.floor(h / eq.languageHours) };
  }

  return {
    birthdaysLeft: birthdaysLeft, leftCounters: leftCounters, dayNumber: dayNumber, applyWhatIf: applyWhatIf, whatIf: whatIf, equivalents: equivalents,
    DAY_MS: DAY_MS, YEAR_DAYS: YEAR_DAYS, HOURS_PER_YEAR: HOURS_PER_YEAR, MIN_PER_DAY: MIN_PER_DAY,
    isWorkday: isWorkday, shortRange: shortRange, countDays: countDays, goalDeadline: goalDeadline, goalDows: goalDows, goalPlan: goalPlan, sumLog: sumLog,
    parseISO: parseISO, isValidISO: isValidISO, toISO: toISO, startOfDay: startOfDay, addDays: addDays, addYears: addYears,
    dayDiff: dayDiff, daysBetween: daysBetween, fracOfDay: fracOfDay,
    activeCategories: activeCategories, dayLoads: dayLoads, workdayShare: workdayShare, targetDate: targetDate,
    splitLong: splitLong, breakdown: breakdown, life: life, countdown: countdown, countWeekday: countWeekday
  };
})();
