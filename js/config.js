/* =========================================================
   byTime — config.js
   The ONE place for the app name and the default settings.
   Rename the app by changing APP.NAME.
   ========================================================= */
var APP = {
  NAME: 'byTime',
  VERSION: '0.3.0',
  STORAGE_KEY: 'bytime.data',
  SCHEMA_VERSION: 1
};

var DEFAULTS = {
  targetAge: 80,
  ageChips: [60, 63, 70, 72, 79, 80],
  /* minutes per day as the MAIN activity — work = workday, off = day off */
  categories: [
    { id: 'sleep', emoji: '🛏️', color: '#3B5BDB', work: 480, off: 480 },
    { id: 'eating', emoji: '🍽️', color: '#2F9A57', work: 75, off: 75 },
    { id: 'toilet', emoji: '🚻', color: '#8FA3A6', work: 20, off: 20 },
    { id: 'shower', emoji: '🚿', color: '#5FA8D3', work: 30, off: 30 },
    { id: 'prayer', emoji: '🕌', color: '#7FB77E', work: 60, off: 60, islamic: true },
    { id: 'chores', emoji: '🫧', color: '#C77DE8', work: 60, off: 120 },
    { id: 'phone', emoji: '📱', color: '#E86A9F', work: 120, off: 240 },
    { id: 'commute', emoji: '🚗', color: '#5C4BC4', work: 60, off: 0 }
  ],
  work: { enabled: true, hoursPerDay: 8, weekdays: [0, 1, 2, 3, 4], vacationWeeks: 4, startAge: 22, retireAge: 60 },
  workStyle: { emoji: '💼', color: '#1C6FA8' },
  freeStyle: { emoji: '🕊️', color: '#0ABAB5' },
  /* colours offered for custom categories (no orange, light red is reserved for warnings) */
  swatches: ['#0ABAB5', '#3B5BDB', '#C77DE8', '#2F9A57', '#E86A9F', '#1C6FA8', '#5C4BC4', '#7FB77E', '#5FA8D3', '#8FA3A6'],
  /* "what if" equivalents: hours per book (≈ 8 h of reading), hours per new language
     (US Foreign Service Institute: ≈ 2,200 class hours for Arabic, Chinese, Japanese, Korean) */
  equiv: { bookHours: 8, languageHours: 2200 },
  prefs: { theme: 'system', calm: false, islamic: true, watermark: '' }
};
