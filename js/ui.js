/* =========================================================
   byTime — ui.js
   Screens, charts and interaction. Data only through Store,
   math only through Calc / Islamic, text only through I18n.
   ========================================================= */
var UI = (function () {
  'use strict';

  /* =========================================================
     1. HELPERS
     ========================================================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  var t = I18n.t;
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  function reduced() { return mqReduce.matches; }

  var data = null;          /* persisted state (via Store) */
  var route = 'life';       /* current screen */
  var bdTab = 'ahead';      /* breakdown tab: ahead | past */
  var numCache = {};        /* last shown numbers → count-ups continue from there */
  var ticker = 0, catForm = false, catColor = DEFAULTS.swatches[0], sheet = null;

  var ICONS = {
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 4.5 5 6 5 9s-5 4.5-5 9M17 3c0 4.5-5 6-5 9s5 4.5 5 9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z"/>',
    calm: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 21h14"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    weeks: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 17h.01M12 17h.01M16.5 17h.01"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.8 1.2 2.8 2.5 3-.5-2.5-.6-5 0-8z"/>',
    share: '<path d="M12 15V3.5M8 7.5l4-4 4 4"/><path d="M8 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2H16"/>'
  };
  function ic(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }

  function calcSettings() {
    return { birthDate: data.profile.birthDate, targetAge: data.horizon.targetAge, islamic: data.prefs.islamic, categories: data.categories, work: data.work };
  }
  function commit() { Store.save(data); }
  function catName(c) { return c.custom ? c.name : t('cat.' + c.id); }
  /* emoji, colour and name for a breakdown row id */
  function look(id) {
    if (id === 'work') return { emoji: DEFAULTS.workStyle.emoji, color: DEFAULTS.workStyle.color, name: t('cat.work') };
    if (id === 'free') return { emoji: DEFAULTS.freeStyle.emoji, color: DEFAULTS.freeStyle.color, name: t('cat.free') };
    if (id === 'other') return { emoji: '·', color: '#9DB0B3', name: t('bd.other') };
    var c = data.categories.find(function (x) { return x.id === id; }) || { emoji: '•', color: '#9DB0B3', id: id };
    return { emoji: c.emoji, color: c.color, name: catName(c) };
  }
  function yearsText(y, dec) { return I18n.num(y, dec, dec) + ' ' + I18n.unit(y, 'year'); }

  /* =========================================================
     2. THEME (animated circular reveal where supported)
     ========================================================= */
  function resolvedTheme() { var m = data.prefs.theme; return m === 'system' ? (mqDark.matches ? 'dark' : 'light') : m; }
  function applyTheme() {
    var th = resolvedTheme();
    document.documentElement.setAttribute('data-theme', th);
    var meta = $('#metaTheme'); if (meta) meta.setAttribute('content', th === 'dark' ? '#061A1C' : '#F4FBFA');
    $$('.theme-toggle').forEach(function (b) { b.setAttribute('aria-checked', String(th === 'dark')); });
  }
  function setTheme(mode, origin) {
    var before = resolvedTheme();
    var apply = function () { data.prefs.theme = mode; commit(); applyTheme(); if (route === 'settings') render(); };
    var after = mode === 'system' ? (mqDark.matches ? 'dark' : 'light') : mode;
    if (document.startViewTransition && !reduced() && after !== before && origin) {
      var r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      try {
        var vt = document.startViewTransition(apply);
        vt.ready.then(function () {
          document.documentElement.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
        }).catch(function () {});
      } catch (e) { apply(); }
    } else apply();
  }
  function themeToggle() {
    return '<button class="theme-toggle" data-act="theme" role="switch" aria-checked="' + (resolvedTheme() === 'dark') + '" aria-label="' + esc(t('theme.dark')) + '"><span class="knob">' + ic('sun', 'sun') + ic('moon', 'moon') + '</span></button>';
  }

  /* =========================================================
     3. CHROME — header, nav, footer
     ========================================================= */
  var ROUTES = [{ id: 'life', icon: 'hourglass' }, { id: 'weeks', icon: 'weeks' }, { id: 'goals', icon: 'target' }, { id: 'settings', icon: 'settings' }];
  function langSwitch() {
    var l = I18n.lang;
    return '<div class="langs" role="group" aria-label="' + esc(t('lang.label')) + '"><button data-act="lang" data-v="ru" aria-pressed="' + (l === 'ru') + '">RU</button><button data-act="lang" data-v="en" aria-pressed="' + (l === 'en') + '">EN</button></div>';
  }
  function renderChrome() {
    $('#header').innerHTML =
      '<a class="brand" href="#/life"><span class="brand-mark">' + ic('hourglass') + '</span><span class="brand-text"><span class="brand-name">' + esc(APP.NAME) + '</span><span class="brand-sub">' + esc(t('app.tagline')) + '</span></span></a>' +
      '<nav class="topnav" aria-label="' + esc(APP.NAME) + '">' + ROUTES.map(function (r) {
        return '<a href="#/' + r.id + '"' + (route === r.id ? ' aria-current="page"' : '') + '>' + ic(r.icon, 'sm') + esc(t('nav.' + r.id)) + '</a>';
      }).join('') + '</nav>' + langSwitch() +
      '<button class="icon-btn" data-act="calm" aria-pressed="' + data.prefs.calm + '" aria-label="' + esc(t('calm.toggle')) + '" title="' + esc(t('calm.toggle') + ' — ' + t('calm.hint')) + '">' + ic('calm') + '</button>' +
      themeToggle();
    $('#tabbar').innerHTML = ROUTES.map(function (r) {
      return '<a class="tab" href="#/' + r.id + '"' + (route === r.id ? ' aria-current="page"' : '') + '>' + ic(r.icon) + '<span>' + esc(t('nav.' + r.id)) + '</span></a>';
    }).join('');
    $('#tabbar').setAttribute('aria-label', APP.NAME);
    $('#foot').textContent = APP.NAME + ' ' + APP.VERSION + ' · ' + t('set.private');
    document.title = APP.NAME + ' · ' + t('nav.' + route);
  }

  /* =========================================================
     4. MOTION — count-ups, bars, donut arcs, stagger
     ========================================================= */
  function countUps(root) {
    $$('[data-count]', root).forEach(function (el) {
      var key = el.getAttribute('data-count'), to = Number(el.getAttribute('data-to')), dec = Number(el.getAttribute('data-dec') || 0);
      var from = key in numCache ? numCache[key] : 0;
      numCache[key] = to;
      if (reduced() || Math.abs(from - to) < Math.pow(10, -dec) / 2) { el.textContent = I18n.num(to, dec, dec); return; }
      var t0 = performance.now(), dur = 1200;
      var step = function (now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = I18n.num(from + (to - from) * e, dec, dec);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function growMarks(root) {
    var marks = $$('[data-p]', root), arcs = $$('.seg-arc', root);
    if (!marks.length && !arcs.length) return;
    void root.offsetWidth;
    requestAnimationFrame(function () {
      marks.forEach(function (el) {
        var key = el.getAttribute('data-pk'), to = el.getAttribute('data-p');
        el.style.setProperty('--p', to);
        if (key) numCache['p:' + key] = Number(to);
      });
      arcs.forEach(function (a) { a.setAttribute('stroke-dasharray', a.getAttribute('data-dash')); });
    });
  }
  function stagger(root) {
    if (reduced()) return;
    $$('.stagger', root).forEach(function (s) { Array.prototype.forEach.call(s.children, function (c, i) { c.style.setProperty('--i', i); }); });
  }
  function pStart(key) { return numCache['p:' + key] || 0; }

  /* =========================================================
     5. TOASTS & SHEETS
     ========================================================= */
  function toast(msg, opts) {
    opts = opts || {};
    var root = $('#toasts'), el = document.createElement('div');
    el.className = 'toast' + (opts.red ? ' red' : ''); el.setAttribute('role', 'status');
    el.innerHTML = '<div class="msg">' + esc(msg) + '</div>' + (opts.undo ? '<button class="btn sm" data-t="undo">' + esc(t('undo')) + '</button>' : '') +
      '<button class="icon-btn" data-t="x" aria-label="' + esc(t('close')) + '"><svg class="ic sm" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    var close = function () { if (el._c) return; el._c = 1; el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); };
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; if (b.getAttribute('data-t') === 'undo' && opts.undo) opts.undo(); close(); });
    root.appendChild(el);
    while (root.children.length > 3) root.firstElementChild.remove();
    setTimeout(close, opts.undo ? 6500 : 3200);
  }
  function openSheet(html, opts) {
    opts = opts || {};
    closeSheet(true);
    var layer = document.createElement('div');
    layer.className = 'layer ' + (opts.cls || '');
    layer.innerHTML = '<div class="scrim"' + (opts.dismiss === false ? '' : ' data-close') + '></div><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || '') + '" tabindex="-1">' + html + '</div>';
    $('#layers').appendChild(layer);
    sheet = { layer: layer, el: $('.sheet', layer), dismiss: opts.dismiss !== false, refresh: opts.refresh || null, onClose: opts.onClose || null };
    layer.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var f = $('[autofocus]', layer); if (f && mqFine.matches) f.focus(); else sheet && sheet.el.focus({ preventScroll: true }); }, 80);
    return sheet;
  }
  function closeSheet(instant) {
    if (!sheet) return;
    var s = sheet; sheet = null;
    document.documentElement.style.overflow = '';
    if (instant) { s.layer.remove(); return; }
    s.layer.classList.add('closing'); setTimeout(function () { s.layer.remove(); }, 240);
    if (s.onClose) s.onClose();
  }
  function confirmBox(title, text, ok, danger) {
    return new Promise(function (resolve) {
      var done = false;
      var s = openSheet('<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="sheet-foot"><button class="btn" data-close>' + esc(t('set.cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" data-ok>' + esc(ok) + '</button></div>',
        { label: title, onClose: function () { if (!done) resolve(false); } });
      $('[data-ok]', s.layer).addEventListener('click', function () { done = true; closeSheet(); resolve(true); });
    });
  }

  /* =========================================================
     6. DASHBOARD — "Your life in numbers"
     ========================================================= */
  var UNIT_KEY = { y: 'year', d: 'day', h: 'hour', m: 'min', s: 'sec' };
  function counterRow(kind) {
    var units = ['y', 'd', 'h', 'm'].concat(data.prefs.calm ? [] : ['s']);
    return '<div class="cd ' + kind + (data.prefs.calm ? ' calm' : '') + '" id="cd-' + kind + '">' + units.map(function (u) {
      return '<div class="cd-t' + (u === 's' ? ' sec' : '') + '" data-u="' + u + '"><b>0</b><small></small></div>';
    }).join('') + '</div>';
  }
  function paintRow(kind, c) {
    var row = document.getElementById('cd-' + kind); if (!row) return;
    $$('.cd-t', row).forEach(function (tile) {
      var u = tile.getAttribute('data-u'), v = c[u], b = tile.firstChild, txt = I18n.num(v);
      if (b.textContent !== txt) {
        b.textContent = txt;
        if (u === 's' && !reduced()) { tile.classList.remove('tick'); void tile.offsetWidth; tile.classList.add('tick'); }
      }
      var lab = I18n.unit(v, UNIT_KEY[u]); if (tile.lastChild.textContent !== lab) tile.lastChild.textContent = lab;
    });
  }
  function paintCounters() {
    if (route !== 'life' || !data || !data.profile.birthDate) return;
    var now = new Date(), s = calcSettings(), birth = Calc.parseISO(s.birthDate), target = Calc.targetDate(s);
    paintRow('lived', Calc.countdown(birth, now));
    paintRow('left', Calc.countdown(now, target));
  }
  function startTicker() {
    clearTimeout(ticker);
    var loop = function () {
      paintCounters();
      var ms = data && data.prefs.calm ? 60000 - (Date.now() % 60000) : 1000 - (Date.now() % 1000);
      ticker = setTimeout(loop, ms + 20);
    };
    loop();
  }
  function backupBanner() {
    var m = data.meta, now = Date.now(), DAY = 86400000;
    if (m.backupSnooze && now < m.backupSnooze) return '';
    var ref = m.lastExport || data.createdAt, days = Math.floor((now - ref) / DAY);
    if (days < 7) return '';
    return '<div class="banner">' + ic('shield') + '<div class="grow">' + esc(m.lastExport ? t('backup.old', { n: days }) : t('backup.never')) + '</div>' +
      '<button class="btn sm primary" data-act="export">' + ic('download', 'sm') + esc(t('backup.export')) + '</button><button class="btn sm ghost" data-act="backup-later">' + esc(t('backup.later')) + '</button></div>';
  }
  function overflowWarn(loads) {
    var out = '';
    if (loads.overWorkday) out += '<div class="warn">' + ic('alert', 'sm') + '<span>' + esc(t('warn.over', { day: t('day.work'), over: I18n.dur(loads.overWorkday) })) + '</span></div>';
    if (loads.overDayoff) out += '<div class="warn">' + ic('alert', 'sm') + '<span>' + esc(t('warn.over', { day: t('day.off'), over: I18n.dur(loads.overDayoff) })) + '</span></div>';
    return out;
  }
  function donut(segs, centerVal, centerLbl) {
    var R = 90, C = 2 * Math.PI * R, off = 0, gap = segs.length > 1 ? 2.5 : 0;
    var arcs = segs.map(function (sg) {
      var len = sg.share * C, dash = Math.max(0.01, len - gap);
      var h = '<circle class="seg-arc" r="' + R + '" cx="110" cy="110" stroke="' + esc(sg.color) + '" stroke-dasharray="0 ' + C.toFixed(2) + '" data-dash="' + dash.toFixed(2) + ' ' + (C - dash).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 110 110)" data-id="' + esc(sg.id) + '"><title>' + esc(sg.name + ' — ' + I18n.num(sg.share * 100, 1) + '%') + '</title></circle>';
      off += len;
      return h;
    }).join('');
    return '<div class="donut-wrap"><svg class="donut" viewBox="0 0 220 220" role="img" aria-label="' + esc(centerVal + ' ' + centerLbl) + '"><circle class="trk" r="' + R + '" cx="110" cy="110"/>' + arcs +
      '<g class="donut-center"><text class="v" x="110" y="114">' + esc(centerVal) + '</text><text class="s" x="110" y="136">' + esc(centerLbl) + '</text></g></svg></div>';
  }
  function breakdownCard(L) {
    var past = bdTab === 'past', B = past ? L.past : L.ahead;
    var rows = B.rows.filter(function (r) { return r.minutes > 0; }).map(function (r) { return Object.assign({}, r, look(r.id)); })
      .sort(function (a, b) { return b.minutes - a.minutes; });
    var free = Object.assign({ id: 'free' }, B.free, look('free'));
    var total = rows.reduce(function (s, r) { return s + r.minutes; }, 0) + free.minutes || 1;
    /* donut: free first, small slices folded into "Other" */
    var segs = [{ id: 'free', color: free.color, name: free.name, share: free.minutes / total }], other = 0;
    rows.forEach(function (r) { var sh = r.minutes / total; if (sh < 0.02) other += sh; else segs.push({ id: r.id, color: r.color, name: r.name, share: sh }); });
    if (other > 0) segs.push(Object.assign({ id: 'other', share: other }, look('other')));
    var years = (past ? L.livedDays : L.leftDays) / Calc.YEAR_DAYS;
    var row = function (r, cls) {
      var p = r.minutes / total, key = bdTab + ':' + r.id;
      return '<div class="bar-row ' + (cls || '') + '" data-id="' + esc(r.id) + '"><span class="em" aria-hidden="true">' + esc(r.emoji) + '</span><span class="nm">' + esc(r.name) + '</span>' +
        '<span class="val">' + esc(yearsText(r.years, 1)) + '</span><span class="track"><i style="background:' + esc(r.color) + ';--p:' + pStart(key) + '" data-p="' + p.toFixed(4) + '" data-pk="' + esc(key) + '"></i></span>' +
        '<span class="det">' + esc(t('bd.detail', { d: I18n.num(r.days), h: I18n.num(r.hours) })) + '</span></div>';
    };
    return '<section class="card span-2"><div class="card-head"><span class="card-title">' + esc(t('bd.title')) + '</span></div>' +
      '<div class="tabs" role="tablist"><button role="tab" data-act="bd" data-v="ahead" aria-selected="' + !past + '">' + esc(t('bd.ahead')) + '</button><button role="tab" data-act="bd" data-v="past" aria-selected="' + past + '">' + esc(t('bd.past')) + '</button></div>' +
      (past ? '<p class="note">' + esc(t('bd.pastNote', { age: data.work.startAge })) + '</p>' : '') +
      '<div class="bd-layout">' + donut(segs, I18n.num(years, 1, 1), I18n.unit(years, 'year')) +
      '<div class="bars">' + rows.map(function (r) { return row(r); }).join('') + row(free, 'free') + '</div></div></section>';
  }
  function viewLife() {
    if (!data.profile.birthDate) {
      return '<section class="card hero"><div class="eyebrow">' + esc(t('life.title')) + '</div><h1 class="display" style="font-size:34px;margin:10px 0 16px">' + esc(t('onb.title')) + '</h1>' +
        '<button class="btn primary" data-act="onboard">' + ic('hourglass', 'sm') + esc(t('onb.show')) + '</button></section>';
    }
    var now = new Date(), s = calcSettings(), L = Calc.life(s, now), A = L.ahead;
    var target = data.horizon.targetAge, leftPct = Math.max(0, 100 - L.livedPct), freeShare = A.free.shareOfTotal * 100;
    var top = backupBanner() + (data.meta.precisePrompt ?
      '<div class="banner">' + ic('sliders') + '<div class="grow"><b>' + esc(t('onb.precise.title')) + '</b><br><span class="muted">' + esc(t('onb.precise.text')) + '</span></div>' +
      '<button class="btn sm primary" data-act="precise-adjust">' + esc(t('onb.adjust')) + '</button><button class="btn sm ghost" data-act="precise-later">' + esc(t('onb.later')) + '</button></div>' : '') +
      (!data.meta.precisePrompt && data.meta.goalPrompt && !data.goals.length ? '<div class="banner">' + ic('target') + '<div class="grow"><b>' + esc(t('onb.goal.title')) + '</b><br><span class="muted">' + esc(t('onb.goal.text')) + '</span></div>' +
      '<button class="btn sm primary" data-act="goal-new">' + esc(t('onb.goal.add')) + '</button><button class="btn sm ghost" data-act="goal-later">' + esc(t('onb.later')) + '</button></div>' : '') +
      (L.leftDays <= 0 ? '<div class="banner">' + ic('hourglass') + '<div class="grow">' + esc(t('life.over')) + '</div></div>' : '') + overflowWarn(A.loads);
    var hero = '<section class="card hero hov span-2"><div class="hero-top"><div class="eyebrow">' + esc(t('free.title')) + '</div>' +
      '<button class="icon-btn share-btn" data-act="share" aria-label="' + esc(t('share.btn')) + '" title="' + esc(t('share.btn')) + '">' + ic('share') + '</button></div>' +
      '<div class="hero-num"><b data-count="free" data-to="' + A.free.years.toFixed(4) + '" data-dec="2">' + I18n.num(numCache.free || 0, 2, 2) + '</b><span>' + esc(I18n.unit(A.free.years, 'year')) + '</span></div>' +
      '<div class="per-day">' + esc(t('free.perDay', { h: I18n.dur(A.free.hoursPerDay * 60) })) + '</div>' +
      '<div class="sub">' + esc(t('free.sub')) + '</div>' +
      '<div class="hero-split" aria-hidden="true"><i style="flex:' + Math.max(0.5, freeShare).toFixed(2) + ';background:linear-gradient(90deg,var(--tiffany),var(--tiffany-deep))"></i><i style="flex:' + Math.max(0.5, 100 - freeShare).toFixed(2) + ';background:var(--track)"></i></div>' +
      '<div class="sub">' + esc(t('free.share', { p: I18n.num(freeShare, 1, 1), y: I18n.num(L.leftYears, 1, 1) })) + '</div></section>';
    var counter = '<section class="card counter"><div><div class="cd-label">' + esc(t('life.lived')) + ' <span class="faint">' + esc(I18n.date(L.birth)) + '</span></div>' + counterRow('lived') + '</div>' +
      '<div><div class="cd-label">' + esc(t('life.left', { age: target })) + ' <span class="faint">' + esc(I18n.date(L.target)) + '</span></div>' + counterRow('left') + '</div></section>';
    var progress = '<section class="card"><div class="card-head"><span class="card-title">' + esc(t('life.progress')) + '</span></div>' +
      '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(L.livedPct) + '"><i style="--p:' + pStart('life') + '" data-p="' + (L.livedPct / 100).toFixed(4) + '" data-pk="life"></i></div>' +
      '<div class="progress-legend"><span>' + esc(t('life.livedPct', { p: I18n.num(L.livedPct, 1, 1) })) + '</span><span class="left">' + esc(t('life.leftPct', { p: I18n.num(leftPct, 1, 1) })) + '</span></div>' +
      '<div class="horizon-line">' + esc(t('life.horizon', { age: target })) + ' · ' + esc(data.prefs.islamic ? t('horizon.islamic') : t('horizon.note')) +
      ' <a class="btn sm ghost" href="#/settings">' + esc(t('life.change')) + ic('right', 'sm') + '</a></div></section>';
    return top + '<div class="grid dash stagger">' + (data.prefs.islamic ? asrCard(L, now) : '') + hero + counter + progress +
      leftCard(s, L, now) + reminderCard(s, L, now) + breakdownCard(L) + whatIfCard(s, now) + '</div>';
  }

  /* =========================================================
     6b. GOALS
     ========================================================= */
  var pendingMins = {};     /* minutes typed before tapping "Done today" */
  function bigDur(min) { return min >= 6000 ? I18n.num(Math.round(min / 60)) + (I18n.lang === 'ru' ? ' ' : ' ') + t('short.h') : I18n.dur(min); }
  function daysText(n) { var r = Math.abs(n - Math.round(n)) < 0.05 ? Math.round(n) : Math.round(n * 10) / 10; return I18n.num(r, 1) + ' ' + I18n.unit(r, 'day'); }
  function goalLog(id) { return data.checkins[id] || (data.checkins[id] = {}); }
  function deadlineText(g, P) {
    var dl = I18n.date(P.end);
    return g.deadlineType === 'age' ? t('goal.byAge', { age: g.deadlineAge, date: dl }) : t('goal.by', { date: dl });
  }
  function daysLabel(g) {
    if (g.days === 'every') return t('goal.every');
    if (g.days === 'workdays') return t('goal.workdays');
    return [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return g.customDays.indexOf(d) >= 0; }).map(function (d) { return I18n.weekdayName(d); }).join(' · ');
  }
  function todayDefault(g, P) { return g.mode === 'total' ? Math.max(1, P.needed || 1) : g.minutesPerDay; }
  function heatmap(g, P, now) {
    var log = data.checkins[g.id] || {}, weeks = 12, step = 13, cell = 11;
    var today = Calc.startOfDay(now), ws = (today.getDay() + 6) % 7;      /* rows Monday → Sunday */
    var first = Calc.addDays(today, -ws - (weeks - 1) * 7), out = '';
    for (var i = 0; i < weeks * 7; i++) {
      var d = Calc.addDays(first, i), iso = Calc.toISO(d), col = Math.floor(i / 7), row = i % 7;
      if (d > today) continue;
      var planned = P.dows.indexOf(d.getDay()) >= 0, m = log[iso] || 0, before = iso < g.startDate, cls, op = 1;
      if (before) cls = 'hm-pre';
      else if (m > 0) { cls = 'hm-done'; op = Math.max(0.35, Math.min(1, m / Math.max(1, P.perDay || m))); }
      else if (planned && d < today) cls = 'hm-miss';
      else cls = 'hm-rest';
      out += '<rect class="' + cls + '" x="' + col * step + '" y="' + row * step + '" width="' + cell + '" height="' + cell + '" rx="3"' + (cls === 'hm-done' ? ' style="opacity:' + op.toFixed(2) + '"' : '') +
        '><title>' + esc(I18n.date(d, { day: 'numeric', month: 'short' }) + (m ? ' · ' + I18n.dur(m) : '')) + '</title></rect>';
    }
    return '<svg class="heat" viewBox="0 0 ' + (weeks * step - 2) + ' ' + (7 * step - 2) + '" role="img" aria-label="' + esc(t('goal.heat', { n: weeks })) + '">' + out + '</svg>';
  }
  function goalCard(g, now, s) {
    var log = goalLog(g.id), P = Calc.goalPlan(g, s, now, log), R = P.range;
    var todayISO = Calc.toISO(now), todayMin = log[todayISO] || pendingMins[g.id] || todayDefault(g, P);
    var plannedToday = P.dows.indexOf(now.getDay()) >= 0;
    var targetMin = g.mode === 'total' ? P.targetMinutes : P.targetMinutes;
    var pct = targetMin ? Math.min(100, P.invested / targetMin * 100) : 0;
    var plan = g.mode === 'total'
      ? t('goal.planTotal', { h: bigDur(g.targetHours * 60), m: I18n.dur(P.needed) })
      : t('goal.planDaily', { m: I18n.dur(g.minutesPerDay), days: daysLabel(g) });
    var behind = g.mode === 'daily' && P.missed > 0 && P.needed > g.minutesPerDay;
    var ahead = g.mode === 'daily' && P.invested > P.plannedToDate && P.needed < g.minutesPerDay;
    var note = P.passed ? '<div class="banner" style="margin:12px 0 0">' + ic('hourglass') + '<div class="grow">' + esc(t('goal.passed', { a: bigDur(P.invested) })) + '</div></div>'
      : behind ? '<div class="warn">' + ic('alert', 'sm') + '<span>' + esc(t('goal.missed', { n: P.missed, m: I18n.dur(P.needed) })) + '</span></div>'
      : ahead ? '<p class="goal-ok">' + esc(t('goal.ahead', { m: I18n.dur(P.needed) })) + '</p>' : '';
    var checkin = P.passed ? '' : '<div class="checkin">' +
      '<button class="btn ' + (P.doneToday ? 'done' : 'primary') + '" data-act="checkin" data-id="' + esc(g.id) + '" aria-pressed="' + P.doneToday + '">' + esc(P.doneToday ? t('goal.doneToday') : t('goal.markDone')) + '</button>' +
      '<label class="mins"><input class="input" type="number" inputmode="numeric" min="1" max="1440" value="' + todayMin + '" data-set="checkin-min" data-id="' + esc(g.id) + '" data-fk="ck:' + esc(g.id) + '" aria-label="' + esc(t('goal.actual')) + '"><span>' + esc(t('goal.min')) + '</span></label>' +
      (plannedToday ? '' : '<span class="faint rest">' + esc(t('goal.restDay')) + '</span>') + '</div>';
    return '<section class="card goal hov" data-goal="' + esc(g.id) + '">' +
      '<div class="goal-top"><span class="goal-em" aria-hidden="true">' + esc(g.emoji) + '</span><div class="grow"><h3>' + esc(g.title) + '</h3>' +
      '<div class="goal-dl">' + esc(deadlineText(g, P)) + (P.passed ? '' : ' · ' + esc(t('goal.left', { n: daysText(R.days) }))) + '</div></div>' +
      '<button class="icon-btn" data-act="goal-edit" data-id="' + esc(g.id) + '" aria-label="' + esc(t('goal.edit')) + '">' + ic('edit') + '</button></div>' +
      (P.passed ? '' : '<p class="goal-head">' + esc(t('goal.headline', { days: daysText(R.days), hours: I18n.num(R.calendarHours), free: bigDur(R.freeMinutes) })) + '</p>' +
        '<div class="goal-stats"><div><b>' + esc(bigDur(P.invest)) + '</b><small>' + esc(t('goal.invest')) + '</small></div>' +
        '<div><b>' + I18n.num(P.shareOfFree * 100, 1, 1) + '%</b><small>' + esc(t('goal.ofFree')) + '</small></div>' +
        '<div><b>' + esc(bigDur(P.freeAfter)) + '</b><small>' + esc(t('goal.freeAfter')) + '</small></div></div>') +
      '<div class="goal-plan">' + ic('target', 'sm') + '<span>' + esc(plan) + '</span></div>' + note + checkin +
      '<div class="goal-progress"><div class="progress thin"><i style="--p:' + pStart('g:' + g.id) + '" data-p="' + (pct / 100).toFixed(4) + '" data-pk="g:' + esc(g.id) + '"></i></div>' +
      '<div class="goal-meta"><span>' + esc(targetMin ? t('goal.investedOf', { a: bigDur(P.invested), p: bigDur(targetMin) }) : t('goal.investedOnly', { a: bigDur(P.invested) })) + '</span>' +
      '<span class="streak">' + ic('flame', 'sm') + esc(t('goal.streak')) + ' <b>' + P.streak.current + '</b> · ' + esc(t('goal.best')) + ' ' + P.streak.best + '</span></div></div>' +
      '<div class="goal-heat">' + heatmap(g, P, now) + '<span class="faint">' + esc(t('goal.heat', { n: 12 })) + '</span></div>' +
      '<div class="goal-actions"><button class="btn sm ghost" data-act="goal-achieve" data-id="' + esc(g.id) + '">' + ic('check', 'sm') + esc(t('goal.achieve')) + '</button>' +
      '<button class="btn sm ghost danger-text" data-act="goal-delete" data-id="' + esc(g.id) + '">' + ic('trash', 'sm') + esc(t('goal.delete')) + '</button></div></section>';
  }
  function viewGoals() {
    if (!data.profile.birthDate) return viewLife();
    var now = new Date(), s = calcSettings();
    var active = data.goals.filter(function (g) { return g.status === 'active'; });
    var plans = active.map(function (g) { return { g: g, end: Calc.goalDeadline(g, s), P: Calc.goalPlan(g, s, now, data.checkins[g.id] || {}) }; })
      .sort(function (a, b) { return a.end - b.end; });
    var perDay = plans.filter(function (x) { return !x.P.passed; }).reduce(function (sum, x) { return sum + (x.g.mode === 'total' ? x.P.needed : x.g.minutesPerDay); }, 0);
    var achieved = data.goals.filter(function (g) { return g.status === 'achieved'; }).sort(function (a, b) { return b.achievedAt - a.achievedAt; });
    var head = '<div class="page-head"><div><h1 class="section-title">' + esc(t('goals.title')) + '</h1>' +
      (active.length ? '<p class="note" style="margin:2px 0 0">' + esc(t('goals.summary', { n: active.length, goals: I18n.unit(active.length, 'goal'), m: I18n.dur(perDay) })) + '</p>' : '') +
      '</div><button class="btn primary" data-act="goal-new">' + ic('plus', 'sm') + esc(t('goals.new')) + '</button></div>';
    var list = plans.length ? '<div class="grid goals stagger">' + plans.map(function (x) { return goalCard(x.g, now, s); }).join('') + '</div>'
      : '<section class="card hero"><div class="eyebrow">' + esc(t('goals.title')) + '</div><h2 class="display" style="font-size:30px;margin:8px 0 6px">' + esc(t('goals.emptyT')) + '</h2>' +
        '<p class="muted" style="margin:0 0 14px">' + esc(t('goals.emptyX')) + '</p><button class="btn primary" data-act="goal-new">' + ic('plus', 'sm') + esc(t('gf.add')) + '</button></section>';
    var arch = achieved.length ? '<details class="card archive"><summary>' + esc(t('goal.archive', { n: achieved.length })) + '</summary>' + achieved.map(function (g) {
      var inv = Calc.sumLog(data.checkins[g.id] || {});
      return '<div class="arch-row"><span class="goal-em sm" aria-hidden="true">' + esc(g.emoji) + '</span><div class="grow"><b>' + esc(g.title) + '</b><small>' +
        esc(t('goal.achievedOn', { d: I18n.date(new Date(g.achievedAt || g.createdAt)) }) + ' · ' + t('goal.investedOnly', { a: bigDur(inv) })) + '</small></div>' +
        '<button class="btn sm ghost" data-act="goal-restore" data-id="' + esc(g.id) + '">' + esc(t('goal.restore')) + '</button>' +
        '<button class="icon-btn" data-act="goal-delete" data-id="' + esc(g.id) + '" aria-label="' + esc(t('goal.delete')) + '">' + ic('trash', 'sm') + '</button></div>';
    }).join('') + '</details>' : '';
    return head + list + arch;
  }

  /* ---------- goal form (add / edit) with a live preview ---------- */
  function draftFromForm(f, base) {
    var d = Object.assign({}, base);
    d.title = f.querySelector('#gfName').value.trim();
    d.emoji = (f.querySelector('#gfEmoji').value || '🎯').trim() || '🎯';
    d.deadlineType = f.getAttribute('data-dt');
    d.deadline = f.querySelector('#gfDate').value || null;
    d.deadlineAge = Number(f.querySelector('#gfAge').value);
    d.mode = f.getAttribute('data-mode');
    d.minutesPerDay = Number(f.querySelector('#gfPerDay').value);
    d.targetHours = Number(String(f.querySelector('#gfHours').value).replace(',', '.'));
    d.days = f.getAttribute('data-days');
    d.customDays = $$('[data-gday][aria-pressed="true"]', f).map(function (b) { return Number(b.getAttribute('data-gday')); }).sort();
    return d;
  }
  function draftError(d, s, now) {
    if (!d.title) return t('gf.errName');
    if (d.deadlineType === 'date' && !Calc.isValidISO(d.deadline)) return t('gf.errDeadline');
    if (Calc.goalDeadline(d, s) <= now) return t('gf.errDeadline');
    if (d.days === 'custom' && !d.customDays.length) return t('gf.errDays');
    if (d.mode === 'total' && !(d.targetHours > 0)) return t('gf.errHours');
    return '';
  }
  function goalPreview(d, s, now) {
    if (d.deadlineType === 'date' && !Calc.isValidISO(d.deadline)) return '';
    if (Calc.goalDeadline(d, s) <= now) return '';
    var P = Calc.goalPlan(Object.assign({}, d, { days: d.days === 'custom' && !d.customDays.length ? 'every' : d.days, startDate: Calc.toISO(now) }), s, now, {}), R = P.range;
    return '<div class="lbl" style="margin-bottom:6px">' + esc(t('gf.preview')) + '</div><p class="goal-head" style="margin:0 0 10px">' +
      esc(t('goal.headline', { days: daysText(R.days), hours: I18n.num(R.calendarHours), free: bigDur(R.freeMinutes) })) + '</p>' +
      '<div class="goal-stats"><div><b>' + esc(bigDur(P.invest)) + '</b><small>' + esc(t('goal.invest')) + '</small></div><div><b>' + I18n.num(P.shareOfFree * 100, 1, 1) + '%</b><small>' + esc(t('goal.ofFree')) + '</small></div>' +
      '<div><b>' + esc(I18n.dur(P.needed)) + '</b><small>' + esc(t('gf.perDay')) + '</small></div></div>';
  }
  function openGoalForm(id) {
    var src = id ? data.goals.find(function (g) { return g.id === id; }) : null;
    var now = new Date(), s = calcSettings(), today = Calc.startOfDay(now);
    var base = src ? JSON.parse(JSON.stringify(src)) : Store.normGoal({ title: '', emoji: '🎯', deadlineType: 'date', deadline: Calc.toISO(Calc.addDays(today, 30)), mode: 'daily', minutesPerDay: 20, targetHours: 100, days: 'every', customDays: [], startDate: Calc.toISO(today) });
    var ageNow = Calc.countdown(Calc.parseISO(s.birthDate), now).y;
    var minutes = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120, 150, 180, 240];
    if (minutes.indexOf(base.minutesPerDay) < 0) { minutes.push(base.minutesPerDay); minutes.sort(function (a, b) { return a - b; }); }
    var segBtn = function (attr, v, cur, label) { return '<button type="button" data-' + attr + '="' + v + '" aria-pressed="' + (v === cur) + '">' + esc(label) + '</button>'; };
    var html = '<h2>' + esc(src ? t('gf.titleEdit') : t('gf.titleNew')) + '</h2>' +
      '<form id="goalForm" novalidate data-dt="' + base.deadlineType + '" data-mode="' + base.mode + '" data-days="' + base.days + '">' +
      '<div class="cat-form" style="margin:0 0 14px;background:transparent;border:0;padding:0"><div class="two"><div class="field" style="margin:0"><label for="gfEmoji">' + esc(t('gf.emoji')) + '</label><input class="input" id="gfEmoji" maxlength="8" value="' + esc(base.emoji) + '" style="text-align:center;font-size:20px"></div>' +
      '<div class="field" style="margin:0"><label for="gfName">' + esc(t('gf.name')) + '</label><input class="input" id="gfName" maxlength="80" value="' + esc(base.title) + '" placeholder="' + esc(t('gf.namePh')) + '" autocomplete="off" autofocus></div></div></div>' +
      '<div class="field"><span class="lbl">' + esc(t('gf.deadline')) + '</span><div class="seg" data-seg="dt">' + segBtn('dt', 'date', base.deadlineType, t('gf.byDate')) + segBtn('dt', 'age', base.deadlineType, t('gf.byAge')) + '</div>' +
      '<input class="input dt-date" type="date" id="gfDate" min="' + Calc.toISO(Calc.addDays(today, 1)) + '" value="' + esc(base.deadline || '') + '" aria-label="' + esc(t('gf.byDate')) + '"' + (base.deadlineType === 'date' ? '' : ' hidden') + '>' +
      '<select class="input dt-age" id="gfAge" aria-label="' + esc(t('gf.age')) + '"' + (base.deadlineType === 'age' ? '' : ' hidden') + '>' + numOptions(ageNow + 1, 120, 1, Math.max(ageNow + 1, base.deadlineAge)) + '</select></div>' +
      '<div class="field"><span class="lbl">' + esc(t('gf.how')) + '</span><div class="seg" data-seg="mode">' + segBtn('mode', 'daily', base.mode, t('gf.daily')) + segBtn('mode', 'total', base.mode, t('gf.total')) + '</div>' +
      '<select class="input m-daily" id="gfPerDay" aria-label="' + esc(t('gf.perDay')) + '"' + (base.mode === 'daily' ? '' : ' hidden') + '>' + minutes.map(function (m) { return '<option value="' + m + '"' + (m === base.minutesPerDay ? ' selected' : '') + '>' + esc(I18n.dur(m)) + '</option>'; }).join('') + '</select>' +
      '<input class="input m-total" type="number" inputmode="decimal" min="0.5" step="0.5" id="gfHours" value="' + base.targetHours + '" aria-label="' + esc(t('gf.hours')) + '"' + (base.mode === 'total' ? '' : ' hidden') + '></div>' +
      '<div class="field"><span class="lbl">' + esc(t('gf.days')) + '</span><div class="seg" data-seg="days">' + segBtn('days', 'every', base.days, t('gf.every')) + segBtn('days', 'workdays', base.days, t('gf.workdays')) + segBtn('days', 'custom', base.days, t('gf.custom')) + '</div>' +
      '<div class="chips wd-chips g-custom" style="margin-top:8px"' + (base.days === 'custom' ? '' : ' hidden') + '>' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        return '<button type="button" class="chip" data-gday="' + d + '" aria-pressed="' + (base.customDays.indexOf(d) >= 0) + '">' + esc(I18n.weekdayName(d)) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="preview" id="gfPreview"></div><div class="err" id="gfErr" role="alert"></div>' +
      '<div class="sheet-foot"><button type="button" class="btn" data-close>' + esc(t('set.cancel')) + '</button><button type="submit" class="btn primary">' + esc(src ? t('gf.save') : t('gf.add')) + '</button></div></form>';
    var sh = openSheet(html, { label: src ? t('gf.titleEdit') : t('gf.titleNew') });
    var f = $('#goalForm', sh.layer);
    var update = function () { $('#gfPreview', f).innerHTML = goalPreview(draftFromForm(f, base), s, new Date()); $('#gfErr', f).textContent = ''; };
    f.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dt],[data-mode],[data-days],[data-gday]'); if (!b) return;
      if (b.hasAttribute('data-gday')) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); update(); return; }
      var key = b.hasAttribute('data-dt') ? 'dt' : b.hasAttribute('data-mode') ? 'mode' : 'days', v = b.getAttribute('data-' + key);
      f.setAttribute('data-' + key, v);
      $$('[data-' + key + ']', f).forEach(function (x) { if (x !== f) x.setAttribute('aria-pressed', String(x.getAttribute('data-' + key) === v)); });
      if (key === 'dt') { $('#gfDate', f).hidden = v !== 'date'; $('#gfAge', f).hidden = v !== 'age'; }
      if (key === 'mode') { $('#gfPerDay', f).hidden = v !== 'daily'; $('#gfHours', f).hidden = v !== 'total'; }
      if (key === 'days') $('.g-custom', f).hidden = v !== 'custom';
      update();
    });
    f.addEventListener('input', update); f.addEventListener('change', update);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = draftFromForm(f, base), err = draftError(d, s, new Date());
      if (err) { $('#gfErr', f).textContent = err; return; }
      var g = Store.normGoal(d);
      if (src) { var i = data.goals.findIndex(function (x) { return x.id === src.id; }); data.goals[i] = g; }
      else { g.startDate = Calc.toISO(new Date()); g.createdAt = Date.now(); data.goals.push(g); }
      data.meta.goalPrompt = false; commit(); closeSheet();
      if (route !== 'goals') location.hash = '#/goals'; else render();
      toast(t('toast.goalSaved'));
    });
    update();
  }

  /* =========================================================
     6c. LIFE IN WEEKS — 52 squares per row, one row per year
     ========================================================= */
  var WK = { cell: 10, step: 13, label: 26 };
  function weekOf(birth, date) {
    var age = Calc.countdown(birth, date).y, bday = Calc.startOfDay(Calc.addYears(birth, age));
    return { row: age, col: Math.min(51, Math.floor(Calc.dayDiff(bday, date) / 7)) };
  }
  function viewWeeks() {
    if (!data.profile.birthDate) return viewLife();
    var s = calcSettings(), now = new Date(), birth = Calc.parseISO(s.birthDate), L = Calc.life(s, now), rows = s.targetAge;
    var cur = weekOf(birth, now), dots = {}, rects = '', labels = '';
    data.goals.forEach(function (g) {
      if (g.status !== 'active') return;
      var end = Calc.goalDeadline(g, s); if (end <= now) return;
      var w = weekOf(birth, end); if (w.row >= rows) return;
      var k = w.row + ':' + w.col; (dots[k] = dots[k] || []).push(g.emoji + ' ' + g.title);
    });
    for (var r = 0; r < rows; r++) {
      if (r % 10 === 0) labels += '<text class="wk-lbl" x="0" y="' + (r * WK.step + 9) + '">' + r + '</text>';
      for (var c = 0; c < 52; c++) {
        var cls = r < cur.row || (r === cur.row && c < cur.col) ? 'l' : r === cur.row && c === cur.col ? 'n' : 'f';
        rects += '<rect class="' + cls + '" x="' + (WK.label + c * WK.step) + '" y="' + r * WK.step + '" width="10" height="10" rx="2.5"/>';
      }
    }
    var dotSvg = Object.keys(dots).map(function (k) {
      var p = k.split(':'); return '<circle class="wk-dot" cx="' + (WK.label + Number(p[1]) * WK.step + 5) + '" cy="' + (Number(p[0]) * WK.step + 5) + '" r="3.2"/>';
    }).join('');
    var W = WK.label + 52 * WK.step - 3, H = rows * WK.step - 3;
    var livedW = Math.floor(L.livedDays / 7), leftW = Math.floor(L.leftDays / 7);
    weeksDots = dots;
    return '<div class="page-head"><div><h1 class="section-title">' + esc(t('weeks.title')) + '</h1><p class="note" style="margin:2px 0 0">' + esc(t('weeks.note')) + '</p></div></div>' +
      '<section class="card weeks-card stagger-one">' +
      '<div class="wk-sum"><span><b>' + I18n.num(livedW) + '</b> ' + esc(t('weeks.sumLived', { n: '', w: I18n.unit(livedW, 'week') }).trim()) + '</span>' +
      '<span class="left"><b>' + I18n.num(leftW) + '</b> ' + esc(t('weeks.sumLeft', { n: '', w: I18n.unit(leftW, 'week'), age: rows }).trim()) + '</span></div>' +
      '<div class="wk-legend"><span><i class="l"></i>' + esc(t('weeks.lived')) + '</span><span><i class="n"></i>' + esc(t('weeks.now')) + '</span><span><i class="f"></i>' + esc(t('weeks.ahead')) + '</span><span><i class="d"></i>' + esc(t('weeks.goal')) + '</span></div>' +
      '<div class="wk-info" id="wkInfo" aria-live="polite">' + esc(t('weeks.hint')) + '</div>' +
      '<svg class="weeks" id="weeksSvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('weeks.title') + ': ' + I18n.num(livedW) + ' / ' + I18n.num(livedW + leftW)) + '">' +
      labels + rects + dotSvg + '<rect id="wkHl" class="wk-hl" x="-20" y="-20" width="12" height="12" rx="3"/></svg></section>';
  }
  var weeksDots = {};
  function weeksPointer(e) {
    var svg = e.target.closest && e.target.closest('#weeksSvg'); if (!svg) return;
    var s = calcSettings(), birth = Calc.parseISO(s.birthDate), box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    var x = (e.clientX - box.left) * vb.width / box.width - WK.label, y = (e.clientY - box.top) * vb.height / box.height;
    var c = Math.floor(x / WK.step), r = Math.floor(y / WK.step);
    if (c < 0 || c > 51 || r < 0 || r >= s.targetAge) return;
    var start = Calc.addDays(Calc.startOfDay(Calc.addYears(birth, r)), c * 7);
    var end = c === 51 ? Calc.addDays(Calc.startOfDay(Calc.addYears(birth, r + 1)), -1) : Calc.addDays(start, 6);
    var now = new Date(), cur = weekOf(birth, now);
    var st = r < cur.row || (r === cur.row && c < cur.col) ? 'lived' : r === cur.row && c === cur.col ? 'now' : 'ahead';
    var fmt = { day: 'numeric', month: 'short', year: 'numeric' };
    var info = t('weeks.info', { age: r, w: c + 1 }) + ' · ' + I18n.date(start, fmt) + ' – ' + I18n.date(end, fmt) + ' · ' + t('weeks.st.' + st);
    var g = weeksDots[r + ':' + c];
    $('#wkInfo').textContent = info + (g ? ' · ' + t('weeks.deadline', { t: g.join(', ') }) : '');
    var hl = $('#wkHl'); hl.setAttribute('x', WK.label + c * WK.step - 1); hl.setAttribute('y', r * WK.step - 1);
  }

  /* =========================================================
     6d. v0.3 — ISLAMIC LAYER, "WHAT'S LEFT", REMINDER, WHAT IF, SHARE
     ========================================================= */
  /* header: Surah Al-'Asr (verified text) + meaning + Hijri age */
  function asrCard(L, now) {
    var A = Islamic.ASR, lang = I18n.lang, age = Islamic.hijriAge(L.birth, now), ref = A.ref[lang] || A.ref.en;
    var ar = esc(A.ar).replace(/۝/g, '<span class="ayah" aria-hidden="true">۝</span>');
    return '<section class="card asr span-2" aria-label="' + esc(ref) + '"><p class="asr-ar" lang="ar" dir="rtl">' + ar + '</p>' +
      '<p class="asr-tr">' + esc(A[lang] || A.en) + '</p>' +
      '<div class="asr-foot"><span>' + esc(ref) + '</span><span class="pill">' + ic('moon', 'sm') + esc(t('asr.hijri', { n: I18n.num(age), u: I18n.unit(age, 'year') })) + '</span></div></section>';
  }

  /* Fridays · Ramadans · birthdays · days off · time until each goal */
  function leftCard(s, L, now) {
    var C = Calc.leftCounters(s, now, L), isl = data.prefs.islamic;
    var tiles = [{ k: 'fri', em: isl ? '🕌' : '📅', n: C.fridays, u: 'friday' }];
    if (isl) tiles.push({ k: 'ram', em: '🌙', n: Islamic.ramadansLeft(now, L.target), u: 'ramadan' });
    tiles.push({ k: 'bday', em: '🎂', n: C.birthdays, u: 'birthday' }, { k: 'off', em: '🌴', n: C.daysOff, u: 'dayoff' });
    var goals = data.goals.filter(function (g) { return g.status === 'active'; })
      .map(function (g) { return { g: g, end: Calc.goalDeadline(g, s) }; })
      .filter(function (x) { return x.end > now; })
      .sort(function (a, b) { return a.end - b.end; });
    var rows = goals.map(function (x) {
      var R = Calc.shortRange(s, now, x.end);
      return '<div class="lg-row"><span class="em" aria-hidden="true">' + esc(x.g.emoji) + '</span><span class="nm">' + esc(x.g.title) + '</span>' +
        '<span class="val">' + esc(daysText(R.days)) + '</span><span class="det">' + esc(t('left.goalFree', { free: bigDur(R.freeMinutes) })) + '</span></div>';
    }).join('');
    return '<section class="card left-card"><div class="card-head"><span class="card-title">' + esc(t('left.title')) + '</span><span class="spacer"></span>' +
      '<span class="faint head-note">' + esc(t('left.until', { age: s.targetAge })) + '</span></div>' +
      '<div class="left-tiles">' + tiles.map(function (x) {
        return '<div class="lt"><span class="em" aria-hidden="true">' + x.em + '</span><b data-count="left:' + x.k + '" data-to="' + x.n + '">' + I18n.num(numCache['left:' + x.k] || 0) + '</b>' +
          '<small>' + esc(I18n.unit(x.n, x.u)) + '</small></div>';
      }).join('') + '</div><p class="note" style="margin:10px 0 0">' + esc(t('left.note')) + '</p>' +
      '<div class="lg"><span class="lbl">' + esc(t('left.goals')) + '</span>' + (rows ||
        '<p class="note">' + esc(t('left.noGoals')) + '</p><button class="btn sm" data-act="goal-new">' + ic('plus', 'sm') + esc(t('gf.add')) + '</button>') + '</div></section>';
  }

  /* reminder of the day: ONLY the verified texts; with the Islamic layer off — a fact from your own numbers */
  var remShift = 0;
  function facts(s, L, now) {
    var C = Calc.leftCounters(s, now, L), A = L.ahead, age = s.targetAge, out = [];
    out.push({ big: I18n.num(C.fridays), text: t('fact.fridays', { u: I18n.unit(C.fridays, 'friday'), age: age }) });
    var ph = A.rows.find(function (r) { return r.id === 'phone'; });
    if (ph && ph.years >= 0.05) out.push({ big: yearsText(ph.years, 1), text: t('fact.phone') });
    out.push({ big: I18n.dur(A.free.hoursPerDay * 60), text: t('fact.free') });
    out.push({ big: I18n.num(C.birthdays), text: t('fact.bdays', { u: I18n.unit(C.birthdays, 'birthday'), age: age }) });
    var wl = Math.floor(L.livedDays / 7), wa = Math.floor(L.leftDays / 7);
    out.push({ big: I18n.num(wl), text: t('fact.weeks', { u: I18n.unit(wl, 'week'), m: I18n.num(wa) }) });
    out.push({ big: I18n.num(C.daysOff), text: t('fact.daysOff', { u: I18n.unit(C.daysOff, 'dayoff') }) });
    var cut = Calc.whatIf(s, now, { phone: 30 });
    if (cut.years >= 0.05) out.push({ big: '+' + yearsText(cut.years, 1), text: t('fact.cut') });
    return out;
  }
  function reminderCard(s, L, now) {
    var head = function (title) {
      return '<div class="card-head"><span class="card-title">' + esc(title) + '</span><span class="spacer"></span><button class="icon-btn" data-act="rem-next" aria-label="' + esc(t('rem.next')) + '" title="' + esc(t('rem.next')) + '">' + ic('right') + '</button></div>';
    };
    if (data.prefs.islamic) {
      var R = Islamic.reminderFor(now, remShift), lang = I18n.lang;
      return '<section class="card rem">' + head(t('rem.title')) + '<p class="rem-ar" lang="ar" dir="rtl">' + esc(R.ar) + '</p>' +
        '<p class="rem-tr">' + esc(R[lang] || R.en) + '</p><div class="rem-ref">' + esc(R.ref[lang] || R.ref.en) + '</div></section>';
    }
    var F = facts(s, L, now), f = F[((Calc.dayNumber(now) + remShift) % F.length + F.length) % F.length];
    return '<section class="card rem fact">' + head(t('fact.title')) + '<div class="fact-big">' + esc(f.big) + '</div><p class="fact-tx">' + esc(f.text) + '</p></section>';
  }

  /* "what if" simulator — sliders change a copy of the settings, never the real ones (until "Apply") */
  var wi = { phone: 0, sleep: 0, commute: 0, retire: null };
  function wiSpec(s, now) {
    var get = function (id) { return data.categories.find(function (c) { return c.id === id; }) || { work: 0, off: 0 }; };
    var ph = get('phone'), co = get('commute'), w = data.work;
    var spec = [
      { k: 'phone', em: '📱', min: 0, max: Math.max(60, Math.ceil(Math.max(ph.work, ph.off) / 15) * 15), step: 5, zero: 0 },
      { k: 'sleep', em: '🛏️', min: -180, max: 180, step: 15, zero: 0 },
      { k: 'commute', em: '🚗', min: -Math.max(30, Math.ceil(Math.max(co.work, co.off) / 10) * 10), max: 120, step: 5, zero: 0 }
    ];
    if (w.enabled) {
      var ageNow = Calc.countdown(Calc.parseISO(s.birthDate), now).y;
      var lo = Math.max(w.startAge + 1, ageNow + 1), hi = Math.max(lo, Math.min(100, Math.max(w.retireAge + 10, 70)));
      spec.push({ k: 'retire', em: DEFAULTS.workStyle.emoji, min: lo, max: hi, step: 1, zero: Math.min(hi, Math.max(lo, w.retireAge)) });
    }
    return spec;
  }
  function wiValue(sp) { return sp.k === 'retire' ? (wi.retire == null ? sp.zero : wi.retire) : wi[sp.k]; }
  function wiNeg(sp, v) { return sp.k === 'phone' ? false : sp.k === 'retire' ? wi.retire != null && v > data.work.retireAge : v > 0; }
  function wiLabel(sp, v) {
    if (sp.k === 'retire') {
      if (wi.retire == null) return t('wi.retireAt', { n: data.work.retireAge, u: I18n.unit(data.work.retireAge, 'year') }) + ' · ' + t('wi.asNow');
      var d = v - data.work.retireAge, n = Math.abs(d);
      return t('wi.retireAt', { n: v, u: I18n.unit(v, 'year') }) + ' · ' + (d ? t(d < 0 ? 'wi.earlier' : 'wi.later', { n: n, u: I18n.unit(n, 'year') }) : t('wi.asNow'));
    }
    if (!v) return t('wi.none');
    return t('wi.perDay', { d: (sp.k === 'phone' || v < 0 ? '−' : '+') + I18n.dur(Math.abs(v)) });
  }
  function wiFill(sp, v) {
    var span = sp.max - sp.min || 1, pz = (sp.zero - sp.min) / span * 100, pv = (v - sp.min) / span * 100;
    return '--a:' + Math.min(pz, pv).toFixed(1) + '%;--b:' + Math.max(pz, pv).toFixed(1) + '%';
  }
  function wiActive() { return !!(wi.phone || wi.sleep || wi.commute || (wi.retire != null && wi.retire !== data.work.retireAge)); }
  function wiChanges() { return { phone: wi.phone, sleep: wi.sleep, commute: wi.commute, retireAge: wi.retire }; }
  function wiResult(s, now) {
    var on = wiActive(), r = on ? Calc.whatIf(s, now, wiChanges()) : null;
    var y = r ? r.years : 0, abs = Math.abs(y), neg = y < 0 && abs >= 0.005, sign = abs < 0.005 ? '' : neg ? '−' : '+';
    var eq = r ? Calc.equivalents(r.hours, DEFAULTS.equiv) : null, chips = '';
    if (eq && eq.languages) chips += '<span>🗣️ ' + esc(eq.languages === 1 ? t('wi.lang1') : t('wi.langs', { n: I18n.num(eq.languages), u: I18n.unit(eq.languages, 'lang') })) + '</span>';
    if (eq && eq.books) chips += '<span>📚 ' + esc(t('wi.books', { n: I18n.num(eq.books), u: I18n.unit(eq.books, 'book') })) + '</span>';
    var body = on
      ? '<div class="wi-sub">' + esc(t('wi.hours', { h: I18n.num(Math.round(Math.abs(r.hours))), d: (r.perDay < 0 ? '−' : '+') + I18n.dur(Math.abs(r.perDay)) })) + '</div>' +
        (chips ? '<div class="wi-eq">' + chips + '</div>' : '') + '<p class="note wi-assume">' + esc(t('wi.assume')) + '</p>'
      : '<div class="wi-sub muted">' + esc(t('wi.idle')) + '</div>';
    return '<div class="wi-in' + (neg ? ' neg' : '') + '"><div class="wi-big"><b>' + sign + I18n.num(abs, 2, 2) + '</b><span>' + esc(t('wi.free', { u: I18n.unit(abs, 'year') })) + '</span></div>' + body +
      '<div class="row wi-actions"><button class="btn sm ghost" data-act="wi-reset"' + (on ? '' : ' disabled') + '>' + esc(t('wi.reset')) + '</button>' +
      '<button class="btn sm primary" data-act="wi-apply"' + (on ? '' : ' disabled') + '>' + esc(t('wi.apply')) + '</button></div></div>';
  }
  function whatIfCard(s, now) {
    var rows = wiSpec(s, now).map(function (sp) {
      var v = wiValue(sp), neg = wiNeg(sp, v);
      return '<div class="wi-row"><div class="wi-top"><span class="em" aria-hidden="true">' + sp.em + '</span><span class="grow"><b>' + esc(t('wi.' + sp.k)) + '</b>' +
        (sp.k === 'commute' ? '<small>' + esc(t('wi.commuteHint')) + '</small>' : '') + '</span>' +
        '<output id="wiOut-' + sp.k + '"' + (neg ? ' class="neg"' : '') + '>' + esc(wiLabel(sp, v)) + '</output></div>' +
        '<input class="range mid' + (neg ? ' neg' : '') + '" type="range" min="' + sp.min + '" max="' + sp.max + '" step="' + sp.step + '" value="' + v + '" data-wi="' + sp.k + '" data-fk="wi:' + sp.k + '"' +
        ' aria-label="' + esc(t('wi.' + sp.k)) + '" style="' + wiFill(sp, v) + '"></div>';
    }).join('');
    return '<section class="card whatif span-2"><div class="card-head"><span class="card-title">' + esc(t('wi.title')) + '</span></div><p class="note">' + esc(t('wi.note')) + '</p>' +
      '<div class="wi-layout"><div class="wi-rows">' + rows + '</div><div class="wi-res" id="wiRes" aria-live="polite">' + wiResult(s, now) + '</div></div></section>';
  }
  function onWhatIfInput(el) {
    var k = el.getAttribute('data-wi'), v = Number(el.value), s = calcSettings(), now = new Date();
    var sp = wiSpec(s, now).find(function (x) { return x.k === k; }); if (!sp) return;
    if (k === 'retire') wi.retire = v === data.work.retireAge ? null : v; else wi[k] = v;
    var neg = wiNeg(sp, v), out = $('#wiOut-' + k);
    if (out) { out.textContent = wiLabel(sp, v); out.classList.toggle('neg', neg); }
    el.classList.toggle('neg', neg); el.setAttribute('style', wiFill(sp, v));
    var res = $('#wiRes'); if (res) res.innerHTML = wiResult(s, now);
  }
  function applyWhatIf() {
    if (!wiActive()) return;
    var r = Calc.whatIf(calcSettings(), new Date(), wiChanges());
    var before = { cats: JSON.parse(JSON.stringify(data.categories)), retire: data.work.retireAge, wi: Object.assign({}, wi) };
    r.settings.categories.forEach(function (c) {
      if (['phone', 'sleep', 'commute'].indexOf(c.id) < 0) return;
      var d = data.categories.find(function (x) { return x.id === c.id; }); if (d) { d.work = c.work; d.off = c.off; }
    });
    if (wi.retire != null && data.work.enabled) data.work.retireAge = r.settings.work.retireAge;
    wi = { phone: 0, sleep: 0, commute: 0, retire: null };
    commit(); render();
    toast(t('toast.wiApplied'), { undo: function () { data.categories = before.cats; data.work.retireAge = before.retire; wi = before.wi; commit(); render(); } });
  }

  /* Share to Stories — preview, then Web Share (phones) or download (desktop) */
  function phoneShare() { return !!(navigator.canShare && window.matchMedia('(pointer: coarse)').matches); }
  function canShareFile(file) {
    try { return !!(file && phoneShare() && navigator.canShare({ files: [file] })); } catch (e) { return false; }
  }
  function downloadStory(r) {
    var a = document.createElement('a'); a.href = r.url; a.download = r.name;
    document.body.appendChild(a); a.click(); a.remove();
    toast(t('toast.downloaded'));
  }
  function openShare() {
    var mobile = phoneShare(), cur = null, gen = 0, timer = 0;
    var html = '<h2>' + esc(t('share.title')) + '</h2><p>' + esc(t('share.text')) + '</p>' +
      '<div class="story-prev"><span class="story-wait">' + esc(t('share.making')) + '</span><img id="storyImg" alt="' + esc(t('share.title')) + '" hidden></div>' +
      '<div class="field" style="margin:14px 0 0"><label for="shWm">' + esc(t('share.wm')) + '</label><input class="input" id="shWm" maxlength="40" placeholder="@username" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(data.prefs.watermark) + '"></div>' +
      '<div class="sheet-foot"><button class="btn" data-close>' + esc(t('close')) + '</button><button class="btn primary" id="shGo" disabled>' + ic(mobile ? 'share' : 'download', 'sm') + esc(mobile ? t('share.share') : t('share.download')) + '</button></div>';
    var sh = openSheet(html, { label: t('share.title'), onClose: function () { gen++; clearTimeout(timer); if (cur) { var u = cur.url; setTimeout(function () { URL.revokeObjectURL(u); }, 4000); } } });
    var img = $('#storyImg', sh.layer), go = $('#shGo', sh.layer), wm = $('#shWm', sh.layer), wait = $('.story-wait', sh.layer);
    var build = function () {
      var my = ++gen; go.disabled = true;
      Share.create(data, resolvedTheme(), new Date()).then(function (r) {
        if (my !== gen) { URL.revokeObjectURL(r.url); return; }
        if (cur) URL.revokeObjectURL(cur.url);
        cur = r; img.src = r.url; img.hidden = false; wait.hidden = true; go.disabled = false;
      }).catch(function () { if (my === gen) toast(t('share.fail'), { red: true }); });
    };
    wm.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { data.prefs.watermark = wm.value.trim().slice(0, 40); commit(); build(); }, 450);
    });
    go.addEventListener('click', function () {
      if (!cur) return;
      if (canShareFile(cur.file)) navigator.share({ files: [cur.file], title: APP.NAME }).catch(function (e) { if (!e || e.name !== 'AbortError') downloadStory(cur); });
      else downloadStory(cur);
    });
    build();
  }

  /* =========================================================
     7. SETTINGS
     ========================================================= */
  function durOptions(cur, max) {
    var vals = [], v;
    for (v = 0; v <= 60; v += 5) vals.push(v);
    for (v = 75; v <= 240; v += 15) vals.push(v);
    for (v = 270; v <= max; v += 30) vals.push(v);
    if (vals.indexOf(cur) < 0) { vals.push(cur); vals.sort(function (a, b) { return a - b; }); }
    return vals.map(function (x) { return '<option value="' + x + '"' + (x === cur ? ' selected' : '') + '>' + (x ? esc(I18n.dur(x)) : '—') + '</option>'; }).join('');
  }
  function numOptions(from, to, step, cur, fmt) {
    var out = '';
    for (var v = from; v <= to + 1e-9; v += step) { var x = Math.round(v * 100) / 100; out += '<option value="' + x + '"' + (x === cur ? ' selected' : '') + '>' + esc(fmt ? fmt(x) : I18n.num(x, 1)) + '</option>'; }
    return out;
  }
  function visibleCats() { return data.categories.filter(function (c) { return !(c.islamic && !data.prefs.islamic); }); }
  function habitRow(c) {
    var name = catName(c), hint = c.custom ? '' : t('hint.' + c.id);
    if (hint === 'hint.' + c.id) hint = '';
    return '<div class="habit"><div class="nm"><span class="em" aria-hidden="true">' + esc(c.emoji) + '</span><span class="grow"><b>' + esc(name) + '</b>' + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</span>' +
      (c.custom ? '<button class="icon-btn del" data-act="delcat" data-id="' + esc(c.id) + '" aria-label="' + esc(t('set.delete') + ' ' + name) + '">' + ic('trash', 'sm') + '</button>' : '') + '</div>' +
      '<select class="input" data-set="cat" data-id="' + esc(c.id) + '" data-k="work" data-fk="cat:' + esc(c.id) + ':work" aria-label="' + esc(name + ' — ' + t('day.work')) + '">' + durOptions(c.work, 960) + '</select>' +
      '<select class="input" data-set="cat" data-id="' + esc(c.id) + '" data-k="off" data-fk="cat:' + esc(c.id) + ':off" aria-label="' + esc(name + ' — ' + t('day.off')) + '">' + durOptions(c.off, 960) + '</select></div>';
  }
  function habitsTable(cats) {
    var L = Calc.dayLoads(calcSettings());
    var cell = function (free, over) { return over ? '<span class="over">+' + esc(I18n.dur(over)) + '</span>' : '<span class="free">' + esc(I18n.dur(free)) + '</span>'; };
    return '<div class="habit-head"><span></span><span>' + esc(t('day.work')) + '</span><span>' + esc(t('day.off')) + '</span></div>' +
      cats.map(habitRow).join('') +
      (data.work.enabled ? '<div class="habit work-row"><div class="nm"><span class="em" aria-hidden="true">' + DEFAULTS.workStyle.emoji + '</span><b>' + esc(t('cat.work')) + '</b></div><span class="tabular" style="text-align:center;font-weight:800">' + esc(I18n.dur(data.work.hoursPerDay * 60)) + '</span><span style="text-align:center" class="faint">—</span></div>' : '') +
      '<div class="totals"><span>' + esc(t('set.free')) + '</span>' + cell(L.freeWorkday, L.overWorkday) + cell(L.freeDayoff, L.overDayoff) + '</div>' + overflowWarn(L);
  }
  function catFormHTML() {
    return '<div class="cat-form"><div class="lbl">' + esc(t('set.newCat')) + '</div>' +
      '<div class="two"><div class="field" style="margin:0"><label for="cfEmoji">' + esc(t('set.catEmoji')) + '</label><input class="input" id="cfEmoji" maxlength="8" value="📖" style="text-align:center;font-size:20px"></div>' +
      '<div class="field" style="margin:0"><label for="cfName">' + esc(t('set.catName')) + '</label><input class="input" id="cfName" maxlength="40" autocomplete="off"></div></div>' +
      '<div class="two2"><div class="field" style="margin:0"><label for="cfWork">' + esc(t('day.work')) + '</label><select class="input" id="cfWork">' + durOptions(30, 960) + '</select></div>' +
      '<div class="field" style="margin:0"><label for="cfOff">' + esc(t('day.off')) + '</label><select class="input" id="cfOff">' + durOptions(30, 960) + '</select></div></div>' +
      '<div><div class="lbl" style="margin-bottom:6px">' + esc(t('set.catColor')) + '</div><div class="swatches">' + DEFAULTS.swatches.map(function (c) {
        return '<button class="swatch" style="--c:' + c + '" data-act="swatch" data-v="' + c + '" aria-pressed="' + (c === catColor) + '" aria-label="' + c + '"></button>';
      }).join('') + '</div></div>' +
      '<div class="row"><button class="btn ghost" data-act="catcancel">' + esc(t('set.cancel')) + '</button><span class="grow"></span><button class="btn primary" data-act="catsave">' + ic('plus', 'sm') + esc(t('set.add')) + '</button></div></div>';
  }
  function weekdayChips() {
    return '<div class="chips wd-chips">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<button class="chip" data-act="wd" data-v="' + d + '" aria-pressed="' + (data.work.weekdays.indexOf(d) >= 0) + '">' + esc(I18n.weekdayName(d)) + '</button>';
    }).join('') + '</div>';
  }
  function switchHTML(key, on, label) { return '<button class="switch" role="switch" data-act="toggle" data-k="' + key + '" aria-checked="' + !!on + '" aria-label="' + esc(label) + '"></button>'; }
  function workFields() {
    var w = data.work;
    return '<div class="field"><label for="wHours">' + esc(t('set.hoursPerDay')) + '</label><select class="input" id="wHours" data-set="work" data-k="hoursPerDay" data-fk="work:h">' + numOptions(0.5, 16, 0.5, w.hoursPerDay, function (x) { return I18n.dur(x * 60); }) + '</select></div>' +
      '<div class="field"><span class="lbl">' + esc(t('set.weekdays')) + '</span>' + weekdayChips() + '</div>';
  }
  function viewSettings() {
    var age = data.horizon.targetAge, w = data.work, today = Calc.toISO(new Date());
    var fill = ((age - 40) / 60 * 100).toFixed(1) + '%';
    var you = '<section class="card set-sec"><h2>' + esc(t('set.you')) + '</h2>' +
      '<div class="field" style="margin:0"><label for="sDob">' + esc(t('onb.dob')) + '</label><input class="input" type="date" id="sDob" data-set="dob" data-fk="dob" min="1900-01-01" max="' + today + '" value="' + esc(data.profile.birthDate || '') + '"></div></section>';
    var horizon = '<section class="card set-sec"><h2>' + esc(t('set.horizon')) + '</h2><p class="note">' + esc(data.prefs.islamic ? t('horizon.islamic') : t('horizon.note')) + '</p>' +
      '<div class="age-out"><b id="ageOut">' + age + '</b><span class="muted">' + esc(t('set.targetAge')) + '</span></div>' +
      '<input class="range" type="range" min="40" max="100" step="1" value="' + age + '" data-set="age" data-fk="age" aria-label="' + esc(t('set.targetAge')) + '" style="--fill:' + fill + '">' +
      '<div class="chips" style="margin-top:8px">' + DEFAULTS.ageChips.map(function (a) { return '<button class="chip" data-act="age" data-v="' + a + '" aria-pressed="' + (a === age) + '">' + a + '</button>'; }).join('') + '</div>' +
      '<ul class="age-hints"><li>' + esc(t('hint.age.63')) + '</li><li>' + esc(t('hint.age.60_70')) + '</li><li>' + esc(t('hint.age.72')) + '</li><li>' + esc(t('hint.age.79')) + '</li></ul></section>';
    var habits = '<section class="card set-sec span-2"><h2>' + esc(t('set.habits')) + '</h2><p class="note">' + esc(t('set.habitsNote')) + '</p>' + habitsTable(visibleCats()) +
      (catForm ? catFormHTML() : '<button class="btn sm" data-act="addcat" style="margin-top:14px">' + ic('plus', 'sm') + esc(t('set.addCat')) + '</button>') + '</section>';
    var work = '<section class="card set-sec"><h2>' + esc(t('set.work')) + '</h2>' +
      '<div class="set-line"><div class="grow"><b>' + esc(t('set.iWork')) + '</b></div>' + switchHTML('work.enabled', w.enabled, t('set.iWork')) + '</div>' +
      (w.enabled ? workFields() +
        '<div class="num-row"><div class="field"><label for="wVac">' + esc(t('set.vacation')) + '</label><select class="input" id="wVac" data-set="work" data-k="vacationWeeks" data-fk="work:v">' + numOptions(0, 12, 1, w.vacationWeeks) + '</select></div>' +
        '<div class="field"><label for="wStart">' + esc(t('set.startAge')) + '</label><select class="input" id="wStart" data-set="work" data-k="startAge" data-fk="work:s">' + numOptions(14, 45, 1, w.startAge) + '</select></div></div>' +
        '<div class="field"><label for="wRet">' + esc(t('set.retireAge')) + '</label><select class="input" id="wRet" data-set="work" data-k="retireAge" data-fk="work:r">' + numOptions(40, 80, 1, w.retireAge) + '</select></div>' +
        '<p class="note" style="margin:0">' + esc(t('set.workNote')) + '</p>' : '') + '</section>';
    var look_ = '<section class="card set-sec"><h2>' + esc(t('set.display')) + '</h2>' +
      '<div class="field"><span class="lbl">' + esc(t('lang.label')) + '</span><div class="seg"><button data-act="lang" data-v="ru" aria-pressed="' + (I18n.lang === 'ru') + '">Русский</button><button data-act="lang" data-v="en" aria-pressed="' + (I18n.lang === 'en') + '">English</button></div></div>' +
      '<div class="field"><span class="lbl">' + esc(t('set.theme')) + '</span><div class="seg">' + ['system', 'light', 'dark'].map(function (m) {
        return '<button data-act="theme-set" data-v="' + m + '" aria-pressed="' + (data.prefs.theme === m) + '">' + esc(t(m === 'dark' ? 'theme.darkOpt' : 'theme.' + m)) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="set-line"><div class="grow"><b>' + esc(t('calm.toggle')) + '</b><small>' + esc(t('calm.hint')) + '</small></div>' + switchHTML('prefs.calm', data.prefs.calm, t('calm.toggle')) + '</div>' +
      '<div class="set-line"><div class="grow"><b>' + esc(t('set.islamic')) + '</b><small>' + esc(t('set.islamicHint')) + '</small></div>' + switchHTML('prefs.islamic', data.prefs.islamic, t('set.islamic')) + '</div>' +
      '<div class="field" style="margin:10px 0 0"><label for="sWm">' + esc(t('set.wm')) + '</label><input class="input" id="sWm" maxlength="40" placeholder="@username" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(data.prefs.watermark) + '" data-set="wm" data-fk="wm">' +
      '<span class="hint">' + esc(t('set.wmHint')) + '</span></div></section>';
    var priv = '<section class="card set-sec"><h2>' + esc(t('set.data')) + '</h2><div class="banner" style="margin-bottom:12px">' + ic('shield') + '<div class="grow">' + esc(t('set.private')) + '</div></div>' +
      '<div class="row wrap"><button class="btn primary" data-act="export">' + ic('download', 'sm') + esc(t('set.export')) + '</button><button class="btn" data-act="import">' + ic('upload', 'sm') + esc(t('set.import')) + '</button></div>' +
      '<p class="note" style="margin:10px 0 14px">' + esc(t('set.lastBackup', { d: data.meta.lastExport ? I18n.date(new Date(data.meta.lastExport)) : t('set.never') })) + '</p>' +
      '<button class="btn danger" data-act="erase">' + ic('trash', 'sm') + esc(t('set.reset')) + '</button>' +
      '<p class="note" style="margin:14px 0 0">' + esc(t('set.version', { name: APP.NAME, v: APP.VERSION, s: APP.SCHEMA_VERSION })) + '</p></section>';
    return '<div class="grid settings stagger">' + you + horizon + habits + work + look_ + priv + '</div>';
  }

  /* =========================================================
     8. ONBOARDING (≤ 30 seconds) + "your typical day" sheet
     ========================================================= */
  function openOnboarding() {
    var today = Calc.toISO(new Date());
    var s = openSheet('<div class="brand-mark" style="width:52px;height:52px;border-radius:16px">' + ic('hourglass', 'lg') + '</div>' +
      '<h1>' + esc(t('onb.title')) + '</h1><p>' + esc(t('onb.text')) + '</p>' +
      '<form id="onbForm" novalidate><div class="field"><label for="onbDob">' + esc(t('onb.dob')) + '</label><input class="input" type="date" id="onbDob" min="1900-01-01" max="' + today + '" value="' + esc(data.profile.birthDate || '') + '" autofocus required></div>' +
      '<div class="err" id="onbErr" role="alert"></div><button class="btn primary wide" type="submit">' + ic('hourglass', 'sm') + esc(t('onb.show')) + '</button></form>' +
      '<div class="row" style="justify-content:center;margin-top:14px">' + langSwitch() + '</div>',
      { cls: 'onb', dismiss: false, label: t('onb.title') });
    $('#onbForm', s.layer).addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#onbDob', s.layer).value;
      if (!validDob(v)) { $('#onbErr', s.layer).textContent = t('onb.invalid'); return; }
      data.profile.birthDate = v; data.meta.precisePrompt = true;
      commit(); closeSheet(); numCache = {};
      location.hash = '#/life'; route = 'life'; render(true);
    });
  }
  function validDob(v) {
    if (!Calc.isValidISO(v)) return false;
    var d = Calc.parseISO(v), now = new Date();
    return d < now && d.getFullYear() >= 1900 && now.getFullYear() - d.getFullYear() <= 120;
  }
  function daySheetHTML() {
    var pick = ['sleep', 'phone', 'commute'].map(function (id) { return data.categories.find(function (c) { return c.id === id; }); });
    return '<h2>' + esc(t('onb.day.title')) + '</h2><p>' + esc(t('onb.day.text')) + '</p>' +
      '<div class="habit-head"><span></span><span>' + esc(t('day.work')) + '</span><span>' + esc(t('day.off')) + '</span></div>' + pick.map(habitRow).join('') +
      '<div class="set-line" style="margin-top:8px"><div class="grow"><b>' + esc(t('set.iWork')) + '</b></div>' + switchHTML('work.enabled', data.work.enabled, t('set.iWork')) + '</div>' +
      (data.work.enabled ? workFields() : '') +
      '<div class="sheet-foot"><button class="btn primary" data-act="day-done">' + esc(t('onb.done')) + '</button></div>';
  }
  function openDaySheet() {
    openSheet(daySheetHTML(), {
      label: t('onb.day.title'),
      refresh: function (s) { var top = s.el.scrollTop; s.el.innerHTML = daySheetHTML(); s.el.scrollTop = top; },
      onClose: function () { data.meta.precisePrompt = false; commit(); render(); }
    });
  }

  /* =========================================================
     9. RENDER + ROUTER
     ========================================================= */
  function routeFromHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    return ROUTES.some(function (r) { return r.id === h; }) ? h : 'life';
  }
  function render(animate) {
    if (!data) return;
    var fk = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-fk');
    renderChrome();
    var v = $('#view');
    v.innerHTML = route === 'settings' ? viewSettings() : route === 'goals' ? viewGoals() : route === 'weeks' ? viewWeeks() : viewLife();
    if (animate) stagger(v); else $$('.stagger', v).forEach(function (s) { s.classList.remove('stagger'); });
    countUps(v); growMarks(v); paintCounters();
    if (animate && !reduced()) v.animate([{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
    if (fk) { var el = $('[data-fk="' + fk + '"]'); if (el) el.focus({ preventScroll: true }); }
    if (sheet && sheet.refresh) { sheet.refresh(sheet); growMarks(sheet.el); }
  }

  /* =========================================================
     10. EVENTS (delegated)
     ========================================================= */
  function setPath(path, value) { var p = path.split('.'); data[p[0]][p[1]] = value; }
  function getPath(path) { var p = path.split('.'); return data[p[0]][p[1]]; }
  function onClick(e) {
    if (route === 'weeks') weeksPointer(e);
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.getAttribute('data-act'), v = el.getAttribute('data-v');
    switch (act) {
      case 'lang':
        I18n.setLang(v); data.prefs.lang = v; commit(); render();
        if (sheet && $('#onbForm', sheet.layer)) { var dob = $('#onbDob', sheet.layer).value; closeSheet(true); openOnboarding(); $('#onbDob').value = dob; }
        break;
      case 'calm': data.prefs.calm = !data.prefs.calm; commit(); render(); startTicker(); break;
      case 'theme': setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark', el); break;
      case 'theme-set': setTheme(v, el); break;
      case 'toggle':
        setPath(el.getAttribute('data-k'), !getPath(el.getAttribute('data-k'))); commit(); render();
        if (el.getAttribute('data-k') === 'prefs.calm') startTicker();
        break;
      case 'age': data.horizon.targetAge = Number(v); commit(); render(); break;
      case 'wd': {
        var d = Number(v), list = data.work.weekdays, i = list.indexOf(d);
        if (i >= 0) list.splice(i, 1); else list.push(d);
        list.sort(); commit(); render(); break;
      }
      case 'bd': bdTab = v; render(); break;
      case 'addcat': catForm = true; render(); var n = $('#cfName'); if (n) n.focus(); break;
      case 'catcancel': catForm = false; render(); break;
      case 'swatch': catColor = v; $$('.swatch').forEach(function (s) { s.setAttribute('aria-pressed', String(s.getAttribute('data-v') === v)); }); break;
      case 'catsave': {
        var name = ($('#cfName').value || '').trim();
        if (!name) { $('#cfName').focus(); $('#cfName').style.borderColor = 'var(--red)'; return; }
        data.categories.push({ id: 'c' + Store.uid(), custom: true, name: name.slice(0, 40), emoji: ($('#cfEmoji').value || '•').trim().slice(0, 8) || '•', color: catColor,
          work: Number($('#cfWork').value), off: Number($('#cfOff').value), islamic: false });
        catForm = false; commit(); render(); toast(t('toast.catAdded')); break;
      }
      case 'delcat': {
        var idx = data.categories.findIndex(function (c) { return c.id === el.getAttribute('data-id'); });
        if (idx < 0) return;
        var removed = data.categories.splice(idx, 1)[0]; commit(); render();
        toast(t('toast.catDeleted'), { undo: function () { data.categories.splice(idx, 0, removed); commit(); render(); } });
        break;
      }
      case 'export': Store.exportFile(data); toast(t('toast.exported')); render(); break;
      case 'import': $('#importFile').click(); break;
      case 'erase':
        confirmBox(t('set.resetTitle'), t('set.resetText'), t('set.erase'), true).then(function (ok) {
          if (!ok) return;
          Store.clearAll().then(function () {
            var lang = data.prefs.lang; data = Store.defaults(); data.prefs.lang = lang; numCache = {};
            applyTheme(); location.hash = '#/life'; route = 'life'; render(true); toast(t('toast.erased')); openOnboarding();
          });
        });
        break;
      case 'onboard': openOnboarding(); break;
      case 'precise-adjust': openDaySheet(); break;
      case 'precise-later': data.meta.precisePrompt = false; commit(); render(); break;
      case 'day-done': closeSheet(); break;
      case 'backup-later': data.meta.backupSnooze = Date.now() + 3 * 86400000; commit(); render(); break;
      case 'goal-new': openGoalForm(null); break;
      case 'goal-edit': openGoalForm(el.getAttribute('data-id')); break;
      case 'goal-later': data.meta.goalPrompt = false; commit(); render(); break;
      case 'share': openShare(); break;
      case 'rem-next': {
        remShift++;
        var card = el.closest('.rem'); if (!card) { render(); break; }
        var rn = new Date(), rs = calcSettings();
        card.outerHTML = reminderCard(rs, Calc.life(rs, rn), rn);
        var fresh = $('.rem'); if (fresh) { fresh.classList.add('swap'); var nb = $('[data-act="rem-next"]', fresh); if (nb) nb.focus({ preventScroll: true }); }
        break;
      }
      case 'wi-reset': wi = { phone: 0, sleep: 0, commute: 0, retire: null }; render(); break;
      case 'wi-apply': applyWhatIf(); break;
      case 'checkin': {
        var gid = el.getAttribute('data-id'), goal = data.goals.find(function (x) { return x.id === gid; }); if (!goal) return;
        var glog = goalLog(gid), iso = Calc.toISO(new Date());
        if (glog[iso]) delete glog[iso];
        else {
          var inp = document.querySelector('[data-set="checkin-min"][data-id="' + gid + '"]'), mins = Math.round(Number(inp && inp.value));
          if (!(mins > 0)) mins = todayDefault(goal, Calc.goalPlan(goal, calcSettings(), new Date(), glog));
          glog[iso] = Math.min(1440, mins); toast(t('toast.checkin'));
        }
        delete pendingMins[gid]; commit(); render(); break;
      }
      case 'goal-achieve': case 'goal-restore': {
        var ga = data.goals.find(function (x) { return x.id === el.getAttribute('data-id'); }); if (!ga) return;
        var was = { status: ga.status, achievedAt: ga.achievedAt };
        ga.status = act === 'goal-achieve' ? 'achieved' : 'active'; ga.achievedAt = act === 'goal-achieve' ? Date.now() : 0; commit(); render();
        if (act === 'goal-achieve') toast(t('toast.goalAchieved'), { undo: function () { ga.status = was.status; ga.achievedAt = was.achievedAt; commit(); render(); } });
        break;
      }
      case 'goal-delete': {
        var gd = el.getAttribute('data-id');
        confirmBox(t('goal.delTitle'), t('goal.delText'), t('goal.delete'), true).then(function (ok) {
          if (!ok) return;
          var gi = data.goals.findIndex(function (x) { return x.id === gd; }); if (gi < 0) return;
          var removed = data.goals.splice(gi, 1)[0], rlog = data.checkins[gd]; delete data.checkins[gd]; commit(); render();
          toast(t('toast.goalDeleted'), { undo: function () { data.goals.splice(gi, 0, removed); if (rlog) data.checkins[gd] = rlog; commit(); render(); } });
        });
        break;
      }
    }
  }
  function onChange(e) {
    var el = e.target, set = el.getAttribute && el.getAttribute('data-set'); if (!set) return;
    if (set === 'dob') {
      if (validDob(el.value)) { data.profile.birthDate = el.value; numCache = {}; commit(); render(); }
      else { el.style.borderColor = 'var(--red)'; toast(t('onb.invalid'), { red: true }); }
    } else if (set === 'cat') {
      var c = data.categories.find(function (x) { return x.id === el.getAttribute('data-id'); });
      if (c) { c[el.getAttribute('data-k')] = Number(el.value); commit(); render(); }
    } else if (set === 'work') {
      var k = el.getAttribute('data-k'); data.work[k] = Number(el.value);
      if (k === 'startAge' && data.work.retireAge <= data.work.startAge) data.work.retireAge = data.work.startAge + 1;
      if (k === 'retireAge' && data.work.retireAge <= data.work.startAge) data.work.startAge = data.work.retireAge - 1;
      commit(); render();
    } else if (set === 'age') { data.horizon.targetAge = Number(el.value); commit(); render(); }
    else if (set === 'wm') { data.prefs.watermark = String(el.value || '').trim().slice(0, 40); el.value = data.prefs.watermark; commit(); }
    else if (set === 'checkin-min') {
      var id = el.getAttribute('data-id'), v = Math.max(1, Math.min(1440, Math.round(Number(el.value)) || 0)), lg = goalLog(id), today = Calc.toISO(new Date());
      if (!(Number(el.value) > 0)) return;
      if (lg[today]) { lg[today] = v; commit(); render(); } else pendingMins[id] = v;
    }
  }
  function onInput(e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-wi')) { onWhatIfInput(el); return; }
    if (el.getAttribute && el.getAttribute('data-set') === 'age') {
      var v = Number(el.value), out = $('#ageOut');
      if (out) out.textContent = v;
      el.style.setProperty('--fill', ((v - 40) / 60 * 100).toFixed(1) + '%');
      $$('.chip[data-act="age"]').forEach(function (c) { c.setAttribute('aria-pressed', String(Number(c.getAttribute('data-v')) === v)); });
    }
  }
  function onImport(e) {
    var f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var d;
      try { d = Store.parseBackup(String(r.result)); }
      catch (err) { toast(t('toast.badFile', { name: APP.NAME }), { red: true }); return; }
      confirmBox(t('set.importTitle'), t('set.importText', { d: I18n.date(new Date(d.updatedAt)) }), t('set.replace'), true).then(function (ok) {
        if (!ok) return;
        data = d; Store.save(data); Store.flush(); numCache = {};
        I18n.setLang(data.prefs.lang || I18n.detect()); applyTheme(); render(true); toast(t('toast.imported'));
      });
    };
    r.readAsText(f);
  }
  function initCursorLight() {
    var raf = 0, last = null, ev = null;
    document.addEventListener('pointermove', function (e) {
      if (!mqFine.matches || e.pointerType !== 'mouse') return;
      ev = e; if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var card = ev.target && ev.target.closest ? ev.target.closest('.card') : null;
        if (last && last !== card) last.classList.remove('lit');
        if (card) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); card.style.setProperty('--my', (ev.clientY - r.top) + 'px'); card.classList.add('lit'); }
        last = card;
      });
    }, { passive: true });
  }

  /* =========================================================
     11. INIT
     ========================================================= */
  function init() {
    var am = $('meta[name="apple-mobile-web-app-title"]'); if (am) am.setAttribute('content', APP.NAME);
    Store.onError(function () { toast(t('toast.storage'), { red: true }); });
    Store.load().then(function (d) {
      data = d || Store.defaults();
      I18n.setLang(data.prefs.lang || I18n.detect());
      applyTheme();
      route = routeFromHash();
      render(true);
      if (!data.profile.birthDate) openOnboarding();
      startTicker();
      Store.persist();
    });
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet && sheet.dismiss) closeSheet(); });
    $('#importFile').addEventListener('change', onImport);
    window.addEventListener('hashchange', function () { var r = routeFromHash(); if (r !== route) { route = r; catForm = false; render(true); window.scrollTo(0, 0); } });
    document.addEventListener('visibilitychange', function () {
      document.body.classList.toggle('paused', document.hidden);
      if (document.hidden) { Store.flush(); clearTimeout(ticker); } else if (data) { startTicker(); }
    });
    window.addEventListener('pagehide', function () { Store.flush(); });
    mqDark.addEventListener('change', function () { if (data && data.prefs.theme === 'system') applyTheme(); });
    document.addEventListener('pointermove', function (e) { if (route === 'weeks' && e.pointerType === 'mouse') weeksPointer(e); }, { passive: true });
    initCursorLight();
    /* PWA: offline + installable — registered only on https (GitHub Pages), never on file:// */
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      var reg = function () { navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode is optional */ }); };
      if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { get data() { return data; }, render: render };
})();
