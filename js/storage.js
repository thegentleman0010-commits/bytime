/* =========================================================
   byTime — storage.js
   All reads/writes go through ONE adapter with an async API:
     adapter.load() → Promise<string|null>
     adapter.save(text) → Promise
     adapter.clear() → Promise
   Today: localStorage. Later: Telegram CloudStorage (Store.useAdapter).
   ========================================================= */
var Store = (function () {
  'use strict';

  var localAdapter = {
    name: 'localStorage',
    load: function () {
      return new Promise(function (resolve) {
        try { resolve(window.localStorage.getItem(APP.STORAGE_KEY)); } catch (e) { resolve(null); }
      });
    },
    save: function (text) {
      return new Promise(function (resolve, reject) {
        try { window.localStorage.setItem(APP.STORAGE_KEY, text); resolve(); } catch (e) { reject(e); }
      });
    },
    clear: function () {
      return new Promise(function (resolve) {
        try { window.localStorage.removeItem(APP.STORAGE_KEY); } catch (e) { /* ignore */ }
        resolve();
      });
    }
  };
  var adapter = localAdapter, timer = 0, pending = null, errorHandler = function () {};

  function useAdapter(a) { adapter = a; }
  function onError(fn) { errorHandler = fn; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function num(v, min, max, fallback) { v = Number(v); return isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback; }

  function defaults() {
    return {
      schemaVersion: APP.SCHEMA_VERSION,
      createdAt: Date.now(), updatedAt: Date.now(),
      profile: { birthDate: null },
      horizon: { targetAge: DEFAULTS.targetAge },
      categories: DEFAULTS.categories.map(function (c) { return Object.assign({ custom: false }, clone(c)); }),
      work: clone(DEFAULTS.work),
      prefs: Object.assign({ lang: null }, clone(DEFAULTS.prefs)),
      goals: [],      /* phase 2 */
      checkins: {},   /* phase 2 */
      meta: { lastExport: 0, backupSnooze: 0, precisePrompt: true }
    };
  }

  function normCategory(c) {
    return {
      id: String(c.id || uid()), custom: !!c.custom, name: c.custom ? String(c.name || '').slice(0, 40) : undefined,
      emoji: String(c.emoji || '•').slice(0, 8), color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#8FA3A6',
      work: Math.round(num(c.work, 0, 1440, 0)), off: Math.round(num(c.off, 0, 1440, 0)), islamic: !!c.islamic
    };
  }

  /* fill gaps, clamp values — never trust stored or imported data */
  function normalize(d) {
    var base = defaults();
    d = d && typeof d === 'object' ? d : {};
    var out = Object.assign(base, {
      createdAt: Number(d.createdAt) || base.createdAt, updatedAt: Number(d.updatedAt) || base.updatedAt
    });
    var bd = d.profile && d.profile.birthDate;
    out.profile.birthDate = Calc.isValidISO(bd) ? bd : null;
    out.horizon.targetAge = Math.round(num(d.horizon && d.horizon.targetAge, 40, 100, DEFAULTS.targetAge));
    var stored = Array.isArray(d.categories) ? d.categories.filter(function (c) { return c && c.id; }) : [];
    out.categories = DEFAULTS.categories.map(function (def) {
      var s = stored.find(function (c) { return c.id === def.id; });
      return normCategory(Object.assign({}, def, s ? { work: s.work, off: s.off } : {}, { custom: false }));
    }).concat(stored.filter(function (c) { return c.custom; }).map(function (c) { return normCategory(Object.assign({}, c, { custom: true, islamic: false })); }));
    var w = d.work || {};
    out.work = {
      enabled: w.enabled === undefined ? DEFAULTS.work.enabled : !!w.enabled,
      hoursPerDay: num(w.hoursPerDay, 0, 16, DEFAULTS.work.hoursPerDay),
      weekdays: Array.isArray(w.weekdays) ? w.weekdays.map(Number).filter(function (x, i, a) { return x >= 0 && x <= 6 && a.indexOf(x) === i; }).sort() : DEFAULTS.work.weekdays.slice(),
      vacationWeeks: Math.round(num(w.vacationWeeks, 0, 20, DEFAULTS.work.vacationWeeks)),
      startAge: Math.round(num(w.startAge, 10, 80, DEFAULTS.work.startAge)),
      retireAge: Math.round(num(w.retireAge, 20, 100, DEFAULTS.work.retireAge))
    };
    if (out.work.retireAge <= out.work.startAge) out.work.retireAge = Math.min(100, out.work.startAge + 1);
    var p = d.prefs || {};
    out.prefs = {
      lang: p.lang === 'ru' || p.lang === 'en' ? p.lang : null,
      theme: ['system', 'light', 'dark'].indexOf(p.theme) >= 0 ? p.theme : 'system',
      calm: !!p.calm, islamic: p.islamic === undefined ? true : !!p.islamic,
      watermark: String(p.watermark || '').slice(0, 40)
    };
    out.goals = Array.isArray(d.goals) ? d.goals : [];
    out.checkins = d.checkins && typeof d.checkins === 'object' && !Array.isArray(d.checkins) ? d.checkins : {};
    var m = d.meta || {};
    out.meta = { lastExport: Number(m.lastExport) || 0, backupSnooze: Number(m.backupSnooze) || 0, precisePrompt: m.precisePrompt === undefined ? true : !!m.precisePrompt };
    return out;
  }

  /* versioned schema: each future version adds a step here */
  function migrate(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('not a byTime backup');
    var v = Number(raw.schemaVersion) || 0;
    if (v > APP.SCHEMA_VERSION) throw new Error('backup from a newer version');
    if (v < 1) raw.schemaVersion = 1;
    return normalize(raw);
  }

  function load() {
    return adapter.load().then(function (text) {
      if (!text) return null;
      try { return migrate(JSON.parse(text)); }
      catch (e) {
        try { window.localStorage.setItem(APP.STORAGE_KEY + '.corrupt.' + Date.now(), text); } catch (_) { /* ignore */ }
        return null;
      }
    });
  }
  function write(data) {
    data.updatedAt = Date.now();
    return adapter.save(JSON.stringify(data)).catch(function (e) { errorHandler(e); });
  }
  /* debounced save */
  function save(data) { pending = data; clearTimeout(timer); timer = setTimeout(flush, 300); }
  function flush() { clearTimeout(timer); timer = 0; if (pending) { var d = pending; pending = null; write(d); } }
  function clearAll() { pending = null; clearTimeout(timer); return adapter.clear(); }

  /* ---------- backup ---------- */
  function exportFile(data) {
    data.meta.lastExport = Date.now(); data.meta.backupSnooze = 0;
    var text = JSON.stringify(Object.assign({ app: APP.NAME, exportedAt: new Date().toString() }, data), null, 2);
    var name = APP.NAME.toLowerCase() + '-backup-' + Calc.toISO(new Date()) + '.json';
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    save(data);
  }
  function parseBackup(text) {
    var raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object' || !raw.profile || !Array.isArray(raw.categories)) throw new Error('not a byTime backup');
    return migrate(raw);
  }
  function persist() {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }); }
    catch (e) { /* not supported */ }
  }

  return {
    useAdapter: useAdapter, onError: onError, defaults: defaults, normalize: normalize, migrate: migrate,
    load: load, save: save, flush: flush, clearAll: clearAll, exportFile: exportFile, parseBackup: parseBackup, persist: persist, uid: uid
  };
})();
