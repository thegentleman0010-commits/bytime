/* =========================================================
   byTime — share.js
   "Share to Stories": a 1080 × 1920 PNG drawn on a canvas.
   Share.model() decides WHAT goes on the image (no DOM, testable):
   free time left, top 3 categories, life progress, app name and the
   optional watermark — never the birth date.
   Share.create() draws it and resolves to { blob, url, file, name }.
   ========================================================= */
var Share = (function () {
  'use strict';
  var W = 1080, H = 1920;
  var F_UI = 'Manrope, "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';
  var F_DISPLAY = '"Cormorant Garamond", Cormorant, Georgia, "Times New Roman", serif';
  var F_AR = 'Amiri, "Noto Naskh Arabic", "Geeza Pro", "Traditional Arabic", serif';
  var F_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  var HOURGLASS = 'M6 3h12M6 21h12M7 3c0 4.5 5 6 5 9s-5 4.5-5 9M17 3c0 4.5-5 6-5 9s5 4.5 5 9';

  /* same colours as styles.css (rgb triplets for blobs so they fade cleanly) */
  var PAL = {
    light: { bg1: '#E3F5F2', bg2: '#F4FBFA', blobs: [[129, 216, 208, 0.62], [10, 186, 181, 0.24], [196, 238, 234, 0.95]],
      text: '#0B3B3C', text2: '#3E6667', text3: '#527677', ink: '#067A76', card: 'rgba(255,255,255,0.64)', line: 'rgba(255,255,255,0.95)',
      shadow: 'rgba(10,186,181,0.20)', track: 'rgba(11,59,60,0.09)' },
    dark: { bg1: '#052A2C', bg2: '#061A1C', blobs: [[10, 186, 181, 0.34], [129, 216, 208, 0.14], [4, 96, 100, 0.6]],
      text: '#E6F7F5', text2: '#A9CFCB', text3: '#86AEAA', ink: '#81D8D0', card: 'rgba(14,46,49,0.62)', line: 'rgba(129,216,208,0.22)',
      shadow: 'rgba(0,0,0,0.45)', track: 'rgba(129,216,208,0.14)' }
  };

  function look(data, id) {
    if (id === 'work') return { emoji: DEFAULTS.workStyle.emoji, color: DEFAULTS.workStyle.color, name: I18n.t('cat.work') };
    var c = data.categories.find(function (x) { return x.id === id; }) || { emoji: '•', color: '#8FA3A6' };
    return { emoji: c.emoji, color: c.color, name: c.custom ? c.name : I18n.t('cat.' + id) };
  }

  /* ---------- WHAT goes on the image (pure) ---------- */
  function model(data, now) {
    var t = I18n.t, p = data.prefs;
    var s = { birthDate: data.profile.birthDate, targetAge: data.horizon.targetAge, islamic: p.islamic, categories: data.categories, work: data.work };
    var L = Calc.life(s, now), A = L.ahead, leftPct = Math.max(0, 100 - L.livedPct);
    var top = A.rows.filter(function (r) { return r.minutes > 0; }).sort(function (a, b) { return b.minutes - a.minutes; }).slice(0, 3).map(function (r) {
      var k = look(data, r.id);
      return { emoji: k.emoji, name: k.name, color: k.color, value: I18n.num(r.years, 1, 1) + ' ' + I18n.unit(r.years, 'year'), share: L.leftYears ? Math.min(1, r.years / L.leftYears) : 0 };
    });
    return {
      app: APP.NAME, tagline: t('app.tagline'), arabic: p.islamic ? Islamic.asrOpening() : '',
      eyebrow: t('free.title'), big: I18n.num(A.free.years, 2, 2), unit: I18n.unit(A.free.years, 'year'),
      perDay: t('free.perDay', { h: I18n.dur(A.free.hoursPerDay * 60) }),
      freeShare: A.free.shareOfTotal,
      shareText: t('free.share', { p: I18n.num(A.free.shareOfTotal * 100, 1, 1), y: I18n.num(L.leftYears, 1, 1) }),
      progressTitle: t('life.progress'), lived: L.livedPct / 100,
      livedText: t('life.livedPct', { p: I18n.num(L.livedPct, 1, 1) }), leftText: t('life.leftPct', { p: I18n.num(leftPct, 1, 1) }),
      horizon: t('share.horizon', { age: data.horizon.targetAge }),
      topTitle: t('share.top'), top: top,
      watermark: String(p.watermark || '').trim().slice(0, 40)
    };
  }

  /* ---------- drawing helpers ---------- */
  function setFont(x, weight, size, fam) { x.font = weight + ' ' + size + 'px ' + fam; }
  function spacing(x, px) { if ('letterSpacing' in x) x.letterSpacing = px + 'px'; }
  /* shrink the font until the text fits maxW */
  function fit(x, text, maxW, weight, size, fam, min) {
    setFont(x, weight, size, fam);
    while (size > (min || 14) && x.measureText(text).width > maxW) { size -= 2; setFont(x, weight, size, fam); }
    return size;
  }
  function clip(x, text, maxW) {
    if (x.measureText(text).width <= maxW) return text;
    var s = text;
    while (s.length > 1 && x.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function rrect(x, X, Y, w, h, r) {
    r = Math.max(0, Math.min(r, h / 2, w / 2));
    x.beginPath(); x.moveTo(X + r, Y);
    x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  function blob(x, cx, cy, r, c) {
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + c[3] + ')');
    g.addColorStop(0.72, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  function card(x, X, Y, w, h, P) {
    x.save(); x.shadowColor = P.shadow; x.shadowBlur = 70; x.shadowOffsetY = 22;
    rrect(x, X, Y, w, h, 56); x.fillStyle = P.card; x.fill(); x.restore();
    rrect(x, X + 1, Y + 1, w - 2, h - 2, 55); x.lineWidth = 2; x.strokeStyle = P.line; x.stroke();
  }
  function bar(x, X, Y, w, h, p, P, from, to) {
    rrect(x, X, Y, w, h, h / 2); x.fillStyle = P.track; x.fill();
    if (!(p > 0)) return;
    var fw = Math.max(h, w * Math.min(1, p)), g = x.createLinearGradient(X, 0, X + fw, 0);
    g.addColorStop(0, from); g.addColorStop(1, to || from);
    rrect(x, X, Y, fw, h, h / 2); x.fillStyle = g; x.fill();
  }
  function mark(x, X, Y, size) {
    var g = x.createLinearGradient(X, Y, X + size, Y + size); g.addColorStop(0, '#81D8D0'); g.addColorStop(1, '#0ABAB5');
    rrect(x, X, Y, size, size, size * 0.3); x.fillStyle = g; x.fill();
    x.save(); x.translate(X + size * 0.2, Y + size * 0.2); x.scale(size * 0.6 / 24, size * 0.6 / 24);
    x.strokeStyle = '#0B3B3C'; x.lineWidth = 1.9; x.lineCap = 'round'; x.lineJoin = 'round';
    x.stroke(new Path2D(HOURGLASS)); x.restore();
  }
  function caps(x, text, X, Y, maxW, color, align) {
    spacing(x, 5); x.textAlign = align || 'left'; x.fillStyle = color;
    fit(x, text.toUpperCase(), maxW, '800', 30, F_UI, 18); x.fillText(text.toUpperCase(), X, Y); spacing(x, 0);
  }

  /* ---------- the image: 1080 × 1920, key content inside the Stories safe zone ---------- */
  function draw(m, theme) {
    var P = PAL[theme === 'dark' ? 'dark' : 'light'], c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d'), cx = 72, cw = W - 144, inner = cw - 120;
    var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, P.bg1); bg.addColorStop(1, P.bg2);
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    blob(x, 140, 260, 820, P.blobs[0]); blob(x, 1000, 1000, 760, P.blobs[1]); blob(x, 300, 1780, 860, P.blobs[2]);
    x.textBaseline = 'alphabetic'; x.textAlign = 'center';

    /* top: "وَالْعَصْرِ" when the Islamic layer is on, then the tagline
       (Amiri 108px reaches ~115px above / ~55px below its baseline: kept clear of the tagline) */
    if (m.arabic) {
      x.direction = 'rtl'; x.fillStyle = P.ink; fit(x, m.arabic, 900, '700', 108, F_AR, 60);
      x.fillText(m.arabic, W / 2, 276); x.direction = 'ltr';
    }
    x.fillStyle = P.text; fit(x, m.tagline, 900, '600', m.arabic ? 58 : 88, F_DISPLAY, 30);
    x.fillText(m.tagline, W / 2, m.arabic ? 396 : 350);

    /* card 1 — truly free time left */
    card(x, cx, 440, cw, 630, P);
    caps(x, m.eyebrow, W / 2, 528, inner, P.ink, 'center');
    var big = 270, uSize = 58;
    setFont(x, '800', uSize, F_UI); var uw = x.measureText(m.unit).width;
    setFont(x, '800', big, F_UI); spacing(x, -8); var bw = x.measureText(m.big).width;
    while (bw + 26 + uw > inner && big > 120) { big -= 10; setFont(x, '800', big, F_UI); bw = x.measureText(m.big).width; }
    var sx = (W - (bw + 26 + uw)) / 2, by = 800;
    var grad = x.createLinearGradient(sx, by - big, sx + bw, by); grad.addColorStop(0.25, P.text); grad.addColorStop(1, P.ink);
    x.textAlign = 'left'; x.fillStyle = grad; x.fillText(m.big, sx, by); spacing(x, 0);
    x.fillStyle = P.text2; setFont(x, '800', uSize, F_UI); x.fillText(m.unit, sx + bw + 26, by);
    x.textAlign = 'center'; x.fillStyle = P.text; fit(x, m.perDay, inner, '800', 46, F_UI, 24); x.fillText(m.perDay, W / 2, 896);
    var fs = Math.max(0.02, Math.min(0.98, m.freeShare)), barX = 150, barW = W - 300;
    bar(x, barX, 944, barW * fs - 6, 18, 1, P, '#81D8D0', '#0ABAB5');
    rrect(x, barX + barW * fs + 6, 944, barW * (1 - fs) - 6, 18, 9); x.fillStyle = P.track; x.fill();
    x.fillStyle = P.text2; fit(x, m.shareText, inner, '600', 32, F_UI, 18); x.fillText(m.shareText, W / 2, 1020);

    /* card 2 — life progress */
    card(x, cx, 1100, cw, 222, P);
    setFont(x, '700', 27, F_UI); var hw = x.measureText(m.horizon).width;
    caps(x, m.progressTitle, cx + 60, 1170, inner - hw - 30, P.text2);
    x.textAlign = 'right'; x.fillStyle = P.text3; setFont(x, '700', 27, F_UI); x.fillText(m.horizon, cx + cw - 60, 1170);
    bar(x, cx + 60, 1196, inner, 30, m.lived, P, '#81D8D0', '#0ABAB5');
    x.textAlign = 'left'; x.fillStyle = P.text; setFont(x, '800', 34, F_UI); x.fillText(m.livedText, cx + 60, 1284);
    x.textAlign = 'right'; x.fillStyle = P.ink; x.fillText(m.leftText, cx + cw - 60, 1284);

    /* card 3 — where the rest goes (top 3) */
    card(x, cx, 1352, cw, 320, P);
    caps(x, m.topTitle, cx + 60, 1422, inner, P.text2);
    m.top.forEach(function (r, i) {
      var ry = 1492 + i * 64;
      x.textAlign = 'left'; setFont(x, '400', 40, F_EMOJI); x.fillStyle = P.text; x.fillText(r.emoji, cx + 56, ry + 4);
      setFont(x, '800', 36, F_UI); x.textAlign = 'right'; var vw = x.measureText(r.value).width; x.fillText(r.value, cx + cw - 60, ry);
      x.textAlign = 'left'; setFont(x, '700', 36, F_UI); x.fillText(clip(x, r.name, cw - 180 - vw - 30), cx + 120, ry);
      bar(x, cx + 120, ry + 16, cw - 180, 9, r.share, P, r.color);
    });

    /* bottom: app mark + name (+ watermark) */
    var wm = m.watermark ? '  ·  ' + m.watermark : '';
    setFont(x, '700', 62, F_DISPLAY); var nw = x.measureText(m.app).width;
    var wSize = 36; if (wm) wSize = fit(x, wm, W - 140 - (82 + nw), '700', 36, F_UI, 20);
    setFont(x, '700', wSize, F_UI); var ww = wm ? x.measureText(wm).width : 0;
    var bx = (W - (64 + 18 + nw + ww)) / 2, base = 1762;
    mark(x, bx, base - 50, 64);
    x.textAlign = 'left'; x.fillStyle = P.text; setFont(x, '700', 62, F_DISPLAY); x.fillText(m.app, bx + 82, base);
    if (wm) { x.fillStyle = P.text2; setFont(x, '700', wSize, F_UI); x.fillText(wm, bx + 82 + nw, base - 4); }
    return c;
  }

  /* wait for the web fonts (max 3 s — offline they fall back to system fonts) */
  function fontsReady(m) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = [m.eyebrow, m.big, m.unit, m.perDay, m.shareText, m.progressTitle, m.livedText, m.leftText, m.topTitle, m.horizon, m.watermark]
      .concat(m.top.map(function (r) { return r.name + ' ' + r.value; })).join(' ');
    var jobs = ['800 60px Manrope', '700 60px Manrope', '600 60px Manrope'].map(function (f) { return document.fonts.load(f, sample); });
    jobs.push(document.fonts.load('600 60px "Cormorant Garamond"', m.tagline), document.fonts.load('700 60px "Cormorant Garamond"', m.app));
    if (m.arabic) jobs.push(document.fonts.load('700 60px Amiri', m.arabic));
    return Promise.race([Promise.all(jobs).catch(function () {}), new Promise(function (r) { setTimeout(r, 3000); })]);
  }
  function create(data, theme, now) {
    var m = model(data, now || new Date());
    return fontsReady(m).then(function () {
      var c = draw(m, theme);
      return new Promise(function (resolve, reject) {
        c.toBlob(function (b) {
          if (!b) { reject(new Error('toBlob failed')); return; }
          var name = APP.NAME.toLowerCase() + '-story-' + Calc.toISO(new Date()) + '.png', file = null;
          try { file = new File([b], name, { type: 'image/png' }); } catch (e) { /* very old browsers: download only */ }
          resolve({ blob: b, url: URL.createObjectURL(b), file: file, name: name });
        }, 'image/png');
      });
    });
  }

  return { W: W, H: H, model: model, draw: draw, create: create };
})();
