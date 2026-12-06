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
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'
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
  var ROUTES = [{ id: 'life', icon: 'hourglass' }, { id: 'settings', icon: 'settings' }];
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
      (L.leftDays <= 0 ? '<div class="banner">' + ic('hourglass') + '<div class="grow">' + esc(t('life.over')) + '</div></div>' : '') + overflowWarn(A.loads);
    var hero = '<section class="card hero hov span-2"><div class="eyebrow">' + esc(t('free.title')) + '</div>' +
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
    return top + '<div class="grid dash stagger">' + hero + counter + progress + breakdownCard(L) + '</div>';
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
      '<div class="set-line"><div class="grow"><b>' + esc(t('set.islamic')) + '</b><small>' + esc(t('set.islamicHint')) + '</small></div>' + switchHTML('prefs.islamic', data.prefs.islamic, t('set.islamic')) + '</div></section>';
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
    v.innerHTML = route === 'settings' ? viewSettings() : viewLife();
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
  }
  function onInput(e) {
    var el = e.target;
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
    initCursorLight();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { get data() { return data; }, render: render };
})();
