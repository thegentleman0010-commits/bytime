/* =========================================================
   byTime — islamic.js
   Hijri calendar helpers (pure, take `now`) + the verified texts.
   Do NOT add other hadith or quotes here — these sources are verified.
   ========================================================= */
var Islamic = (function () {
  'use strict';

  var ASR = {
    ref: { en: "Surah Al-'Asr 103:1–3", ru: 'Сура аль-Аср 103:1–3' },
    ar: 'وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
    en: 'By Time! Surely mankind is in loss — except those who believe, do good deeds, and urge one another to the truth and to patience.',
    ru: 'Клянусь временем! Поистине, человек в убытке — кроме тех, кто уверовал, совершал благие дела, призывал друг друга к истине и призывал друг друга к терпению.'
  };

  var REMINDERS = [
    {
      ref: { en: 'Sahih al-Bukhari 6412', ru: 'Сахих аль-Бухари 6412' },
      ar: 'نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ: الصِّحَّةُ وَالْفَرَاغُ',
      en: 'There are two blessings in which many people are at a loss: health and free time.',
      ru: 'Есть две милости, в которых многие люди терпят убыток: здоровье и свободное время.'
    },
    {
      ref: { en: 'Al-Hakim, al-Mustadrak (graded authentic by al-Hakim, al-Dhahabi agreed)', ru: 'Аль-Хаким, аль-Мустадрак (достоверный по оценке аль-Хакима, аз-Захаби согласился)' },
      ar: 'اغْتَنِمْ خَمْسًا قَبْلَ خَمْسٍ: شَبَابَكَ قَبْلَ هَرَمِكَ، وَصِحَّتَكَ قَبْلَ سَقَمِكَ، وَغِنَاكَ قَبْلَ فَقْرِكَ، وَفَرَاغَكَ قَبْلَ شُغْلِكَ، وَحَيَاتَكَ قَبْلَ مَوْتِكَ',
      en: 'Take advantage of five before five: your youth before old age, your health before sickness, your wealth before poverty, your free time before you get busy, and your life before death.',
      ru: 'Воспользуйся пятью до пяти: молодостью до старости, здоровьем до болезни, богатством до бедности, свободным временем до занятости и жизнью до смерти.'
    },
    {
      ref: { en: "Jami' at-Tirmidhi 3550, Sunan Ibn Majah 4236 (hasan)", ru: 'Джами ат-Тирмизи 3550, Сунан Ибн Маджа 4236 (хасан)' },
      ar: 'أَعْمَارُ أُمَّتِي مَا بَيْنَ السِّتِّينَ إِلَى السَّبْعِينَ، وَأَقَلُّهُمْ مَنْ يَجُوزُ ذَلِكَ',
      en: 'The lifespans of my Ummah are between sixty and seventy, and few of them go beyond that.',
      ru: 'Жизнь моей уммы — от шестидесяти до семидесяти лет, и немногие проживут дольше.'
    },
    {
      ref: { en: 'Sahih al-Bukhari 6416', ru: 'Сахих аль-Бухари 6416' },
      ar: 'كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ',
      en: 'The Prophet ﷺ said: "Be in this world as if you were a stranger or a traveler." Ibn \'Umar used to say: "In the evening, don\'t wait for the morning; in the morning, don\'t wait for the evening. Take from your health for your sickness, and from your life for your death."',
      ru: 'Пророк ﷺ сказал: «Будь в этом мире как чужестранец или путник». Ибн Умар говорил: «Вечером не жди утра, а утром не жди вечера. Бери от здоровья для болезни и от жизни — для смерти».'
    }
  ];

  /* ---------- calendars ---------- */
  var fmtCache = {};
  function formatter(cal) {
    if (!fmtCache[cal]) fmtCache[cal] = new Intl.DateTimeFormat('en-u-ca-' + cal + '-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' });
    return fmtCache[cal];
  }
  var umalquraOK = (function () {
    try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura').resolvedOptions().calendar === 'islamic-umalqura'; }
    catch (e) { return false; }
  })();
  /* Umm al-Qura tables cover 1300–1600 AH (≈ 1882–2174 CE); outside that use the civil calendar */
  function calendarFor(date) {
    var y = date.getFullYear();
    return umalquraOK && y >= 1883 && y <= 2173 ? 'islamic-umalqura' : 'islamic-civil';
  }
  function hijri(date) {
    var parts = formatter(calendarFor(date)).formatToParts(date), out = {};
    parts.forEach(function (p) { if (p.type === 'year' || p.type === 'month' || p.type === 'day') out[p.type] = parseInt(p.value, 10); });
    return { y: out.year, m: out.month, d: out.day };
  }
  /* full Hijri years lived */
  function hijriAge(birth, now) {
    var b = hijri(birth), n = hijri(now);
    var age = n.y - b.y;
    if (n.m < b.m || (n.m === b.m && n.d < b.d)) age--;
    return Math.max(0, age);
  }
  /* Ramadan months that START between now and target (the current Ramadan counts if we are in it) */
  var ramCache = {};
  function ramadansLeft(now, target) {
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var key = start.getTime() + ':' + target.getTime();
    if (key in ramCache) return ramCache[key];
    var count = 0, prev = null, d = start, guard = 0;
    while (d < target && guard++ < 100000) {
      var m = hijri(d).m;
      if (m === 9 && prev !== 9) count++;
      prev = m;
      /* months last 29–30 days: a 20-day jump can never skip the start of Ramadan unless we are in Sha'ban (8) */
      var step = m === 8 ? 1 : 20;
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + step);
    }
    ramCache[key] = count;
    return count;
  }

  /* daily reminder: one of the verified texts above, rotating by calendar day (offset = "next" taps) */
  function reminderFor(now, offset) {
    var n = REMINDERS.length, i = ((Calc.dayNumber(now) + (offset || 0)) % n + n) % n;
    return REMINDERS[i];
  }
  /* the opening words "وَالْعَصْرِ" (By Time), taken from the verified text itself */
  function asrOpening() { return ASR.ar.split('۝')[0].trim(); }

  return { ASR: ASR, REMINDERS: REMINDERS, hijri: hijri, hijriAge: hijriAge, ramadansLeft: ramadansLeft, calendarFor: calendarFor, reminderFor: reminderFor, asrOpening: asrOpening };
})();
