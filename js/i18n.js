/* =========================================================
   byTime — i18n.js
   Every UI string lives here (RU + EN; Tajik can be added as another key).
   Numbers and dates are formatted with Intl for the chosen language.
   ========================================================= */
var I18n = (function () {
  'use strict';

  var DICT = {
    en: {
      'app.tagline': 'By Time',
      'nav.life': 'Life', 'nav.settings': 'Settings',
      'theme.dark': 'Dark mode', 'calm.toggle': 'Calm mode', 'calm.hint': 'Hides the ticking seconds',
      'lang.label': 'Language',

      'onb.title': 'How much time do you really have?',
      'onb.text': 'Enter your date of birth — the numbers appear instantly. Everything stays on this device.',
      'onb.dob': 'Date of birth', 'onb.show': 'Show my time', 'onb.invalid': 'Please enter a real date in the past.',
      'onb.precise.title': 'These numbers use average habits',
      'onb.precise.text': 'Adjust sleep, phone, road and work in 20 seconds to make them yours.',
      'onb.adjust': 'Adjust', 'onb.later': 'Later', 'onb.day.title': 'Your typical day', 'onb.day.text': 'Time spent as the main activity. You can fine-tune everything later in Settings.',
      'onb.done': 'Done',

      'life.title': 'Your life in numbers', 'life.lived': 'Lived', 'life.left': 'Left until {age}',
      'life.progress': 'Life progress', 'life.livedPct': '{p}% lived', 'life.leftPct': '{p}% left',
      'life.horizon': 'Planning horizon: age {age}', 'life.change': 'Change',
      'life.over': 'You have passed your planning horizon. Raise the target age in Settings to keep planning.',
      'free.title': 'Truly free time left', 'free.years': 'years',
      'free.perDay': '≈ {h} per day on average',
      'free.sub': 'after sleep, work, eating, phone, road and everything else',
      'free.share': '{p}% of the {y} years you have left',
      'bd.title': 'Where the rest of your life goes', 'bd.ahead': 'Ahead', 'bd.past': 'Already lived',
      'bd.pastNote': 'A simple estimate: your current habits applied to the years you have lived (work counted from age {age}).',
      'bd.total': '{y} years', 'bd.other': 'Other',
      'bd.detail': '{d} days · {h} hours',

      'cat.sleep': 'Sleep', 'cat.eating': 'Eating', 'cat.toilet': 'Toilet', 'cat.shower': 'Shower & grooming',
      'cat.prayer': 'Prayer + wudu', 'cat.chores': 'Household chores', 'cat.phone': 'Phone & social media',
      'cat.commute': 'Commute / road', 'cat.work': 'Work', 'cat.free': 'Truly free',

      'hint.sleep': 'US average ≈ 9 h (ATUS 2024)', 'hint.eating': 'ATUS 2024 ≈ 1.2 h', 'hint.toilet': 'studies: 15–30 min a day',
      'hint.prayer': 'shown because the Islamic layer is on', 'hint.chores': 'ATUS 2024 ≈ 2 h on average',
      'hint.phone': 'global average ≈ 3 h 46 m (DataReportal 2025) — that includes the phone on the toilet, on the road and at work',

      'horizon.note': 'A planning horizon — not a prediction.',
      'horizon.islamic': 'Only Allah knows the appointed time (ajal). This is a planning horizon.',
      'hint.age.60_70': '60–70 — lifespan of the Ummah (Tirmidhi 3550)', 'hint.age.63': '63 — the age of the Prophet ﷺ',
      'hint.age.72': '≈ 72 — Tajikistan average', 'hint.age.79': '≈ 79 — Saudi Arabia average (UN data)',

      'day.work': 'Workday', 'day.off': 'Day off',
      'warn.over': '{day}: {over} over 24 h — free time is counted as 0.',

      'set.title': 'Settings', 'set.you': 'You', 'set.horizon': 'Life horizon', 'set.targetAge': 'Target age',
      'set.habits': 'Daily habits', 'set.habitsNote': 'Time spent on it as the MAIN activity, per day.',
      'set.free': 'Free', 'set.used': 'Used', 'set.addCat': 'Add category', 'set.catName': 'Name', 'set.catEmoji': 'Emoji',
      'set.catColor': 'Colour', 'set.delete': 'Delete', 'set.add': 'Add', 'set.cancel': 'Cancel', 'set.newCat': 'New category',
      'set.work': 'Work', 'set.iWork': 'I work', 'set.hoursPerDay': 'Hours per workday', 'set.weekdays': 'Working days',
      'set.vacation': 'Vacation weeks per year', 'set.startAge': 'Work from age', 'set.retireAge': 'Retirement age',
      'set.workNote': 'If you are older than the start age, work is counted from today.',
      'set.display': 'Language & look', 'set.theme': 'Theme', 'theme.system': 'System', 'theme.light': 'Light', 'theme.darkOpt': 'Dark',
      'set.islamic': 'Islamic layer', 'set.islamicHint': "Surah Al-'Asr, Hijri age, Ramadans, daily reminder, prayer time in daily habits",
      'set.data': 'Data & privacy', 'set.private': 'All your data stays on this device. Nothing is sent anywhere.',
      'set.export': 'Export backup', 'set.import': 'Import backup', 'set.lastBackup': 'Last backup: {d}', 'set.never': 'never',
      'set.reset': 'Erase all data', 'set.resetTitle': 'Erase everything?',
      'set.resetText': 'Your birth date, habits and settings will be permanently deleted from this device. Export a backup first if you want to keep them.',
      'set.importTitle': 'Replace your data?', 'set.importText': 'This backup from {d} will replace everything on this device.',
      'set.replace': 'Replace', 'set.erase': 'Erase',
      'set.version': '{name} {v} · data schema {s}',

      'backup.never': 'No backup yet. iPhone can clear website data — keep a copy.',
      'backup.old': 'Last backup was {n} days ago. iPhone can clear website data — keep a fresh copy.',
      'backup.export': 'Export', 'backup.later': 'Later',

      'toast.exported': 'Backup saved', 'toast.imported': 'Backup restored', 'toast.badFile': 'That file isn’t a {name} backup.',
      'toast.storage': 'Couldn’t save — browser storage is full or blocked.', 'toast.erased': 'All data erased',
      'toast.catAdded': 'Category added', 'toast.catDeleted': 'Category deleted', 'undo': 'Undo', 'close': 'Close',

      'u.year.one': 'year', 'u.year.other': 'years', 'u.day.one': 'day', 'u.day.other': 'days',
      'u.hour.one': 'hour', 'u.hour.other': 'hours', 'u.min.one': 'minute', 'u.min.other': 'minutes',
      'u.sec.one': 'second', 'u.sec.other': 'seconds',
      'short.h': 'h', 'short.m': 'm',
      'u.week.one': 'week', 'u.week.other': 'weeks', 'u.goal.one': 'active goal', 'u.goal.other': 'active goals',

      'nav.weeks': 'Weeks', 'nav.goals': 'Goals',
      'weeks.title': 'Life in weeks', 'weeks.note': '52 squares per row, one row per year of your life.',
      'weeks.lived': 'Lived', 'weeks.now': 'This week', 'weeks.ahead': 'Ahead', 'weeks.goal': 'Goal deadline',
      'weeks.sumLived': '{n} {w} lived', 'weeks.sumLeft': '{n} {w} left until {age}',
      'weeks.hint': 'Tap or hover over any week', 'weeks.info': 'Age {age} · week {w} of 52',
      'weeks.st.lived': 'lived', 'weeks.st.now': 'you are here', 'weeks.st.ahead': 'ahead', 'weeks.deadline': 'Deadline: {t}',

      'goals.title': 'Goals', 'goals.new': 'New goal', 'goals.summary': '{n} {goals} · {m} a day planned',
      'goals.emptyT': 'Give your time a direction', 'goals.emptyX': 'Add a goal and see how much REAL free time you have until its deadline.',
      'goal.by': 'by {date}', 'goal.byAge': 'by age {age} · {date}', 'goal.left': '{n} left',
      'goal.headline': 'Calendar: {days} ({hours} h) → really free: ≈ {free}',
      'goal.invest': 'You’ll invest', 'goal.ofFree': 'of your free time', 'goal.freeAfter': 'Free left after',
      'goal.planDaily': '{m} a day · {days}', 'goal.planTotal': '{h} in total → {m} a day', 'goal.every': 'every day', 'goal.workdays': 'workdays',
      'goal.missed': 'Missed {n} planned days → now {m} a day to still hit the target',
      'goal.ahead': 'Ahead of plan — {m} a day is enough now',
      'goal.markDone': 'Done today', 'goal.doneToday': 'Done today ✓', 'goal.restDay': 'Not planned today', 'goal.min': 'min', 'goal.actual': 'Minutes today',
      'goal.streak': 'Streak', 'goal.best': 'Best', 'goal.investedOf': 'Invested {a} of {p}', 'goal.investedOnly': 'Invested {a}',
      'goal.passed': 'Deadline reached · invested {a}', 'goal.heat': 'Last {n} weeks',
      'goal.edit': 'Edit', 'goal.achieve': 'Achieved', 'goal.delete': 'Delete', 'goal.restore': 'Back to active',
      'goal.archive': 'Achieved · {n}', 'goal.achievedOn': 'achieved {d}',
      'goal.delTitle': 'Delete this goal?', 'goal.delText': 'The goal and its check-ins will be removed. You can undo right after.',

      'gf.titleNew': 'New goal', 'gf.titleEdit': 'Edit goal', 'gf.name': 'Goal', 'gf.namePh': 'e.g. Learn the basics of Arabic', 'gf.emoji': 'Emoji',
      'gf.deadline': 'Deadline', 'gf.byDate': 'Date', 'gf.byAge': 'By age', 'gf.age': 'Age',
      'gf.how': 'Plan', 'gf.daily': 'Minutes a day', 'gf.total': 'Total hours', 'gf.perDay': 'Minutes per day', 'gf.hours': 'Target hours',
      'gf.days': 'Which days', 'gf.every': 'Every day', 'gf.workdays': 'Workdays', 'gf.custom': 'Custom',
      'gf.save': 'Save', 'gf.add': 'Add goal', 'gf.preview': 'Until the deadline',
      'gf.errName': 'Name your goal.', 'gf.errDeadline': 'Pick a deadline in the future.', 'gf.errDays': 'Pick at least one day.', 'gf.errHours': 'Enter the target hours.',

      'onb.goal.title': 'Add your first goal', 'onb.goal.text': 'See how much REAL free time you have until its deadline.', 'onb.goal.add': 'Add goal',
      'toast.goalSaved': 'Goal saved', 'toast.goalDeleted': 'Goal deleted', 'toast.goalAchieved': 'Goal achieved — well done!', 'toast.checkin': 'Checked in ✓',

      /* v0.3 — Islamic layer, what's left, what if, share */
      'asr.hijri': 'Hijri age: {n} {u}',
      'rem.title': 'Reminder of the day', 'rem.next': 'Next', 'fact.title': 'Your number of the day',
      'fact.fridays': '{u} left until {age}', 'fact.phone': 'your phone will take from the time ahead',
      'fact.free': 'truly free a day, on average', 'fact.bdays': '{u} left until {age}',
      'fact.weeks': '{u} already lived — {m} ahead', 'fact.daysOff': '{u} left — weekends, vacations and after retirement',
      'fact.cut': 'of free time back if you cut your phone by 30 min a day',
      'left.title': 'What’s left', 'left.until': 'until {age}', 'left.note': 'Days off include weekends, vacations and the years after retirement.',
      'left.goals': 'Until your goals', 'left.goalFree': '≈ {free} truly free', 'left.noGoals': 'Add a goal to see how much time is left until it.',
      'u.friday.one': 'Friday', 'u.friday.other': 'Fridays', 'u.ramadan.one': 'Ramadan', 'u.ramadan.other': 'Ramadans',
      'u.birthday.one': 'birthday', 'u.birthday.other': 'birthdays', 'u.dayoff.one': 'day off', 'u.dayoff.other': 'days off',
      'u.book.one': 'book', 'u.book.other': 'books', 'u.lang.one': 'new language', 'u.lang.other': 'new languages',
      'wi.title': 'What if…', 'wi.note': 'Move a slider — see how much free time you win back or lose.',
      'wi.phone': 'Cut phone', 'wi.sleep': 'Sleep', 'wi.commute': 'Commute', 'wi.commuteHint': 'on the days you travel',
      'wi.retire': 'Retirement', 'wi.retireAt': 'at {n}', 'wi.perDay': '{d} a day', 'wi.none': 'no change', 'wi.asNow': 'as now',
      'wi.earlier': '{n} {u} earlier', 'wi.later': '{n} {u} later',
      'wi.free': '{u} of free time', 'wi.idle': 'Move a slider to see the difference.',
      'wi.hours': '≈ {h} hours · {d} a day on average', 'wi.lang1': 'enough to learn a new language', 'wi.langs': 'enough to learn ≈ {n} {u}', 'wi.books': '≈ {n} {u}',
      'wi.assume': 'A book ≈ 8 h · a new language ≈ 2,200 h (US Foreign Service Institute estimate for Arabic).',
      'wi.reset': 'Reset', 'wi.apply': 'Apply to my settings', 'toast.wiApplied': 'Applied to your settings',
      'share.btn': 'Share to Stories', 'share.title': 'Share to Stories', 'share.text': 'A 1080 × 1920 image for Stories. Your birth date is never on it.',
      'share.wm': 'Watermark (optional)', 'share.share': 'Share', 'share.download': 'Download PNG', 'share.making': 'Drawing your image…',
      'share.top': 'Where the rest goes', 'share.horizon': 'Planning horizon: age {age}', 'share.fail': 'Couldn’t create the image.', 'toast.downloaded': 'Image downloaded',
      'set.wm': 'Stories watermark', 'set.wmHint': 'Optional — shown at the bottom of your Stories image, e.g. @username.'
    },
    ru: {
      'app.tagline': 'Клянусь временем',
      'nav.life': 'Жизнь', 'nav.settings': 'Настройки',
      'theme.dark': 'Тёмная тема', 'calm.toggle': 'Спокойный режим', 'calm.hint': 'Скрывает бегущие секунды',
      'lang.label': 'Язык',

      'onb.title': 'Сколько времени у тебя на самом деле?',
      'onb.text': 'Укажи дату рождения — цифры появятся сразу. Всё хранится только на этом устройстве.',
      'onb.dob': 'Дата рождения', 'onb.show': 'Показать моё время', 'onb.invalid': 'Укажи реальную дату в прошлом.',
      'onb.precise.title': 'Сейчас это средние привычки',
      'onb.precise.text': 'Настрой сон, телефон, дорогу и работу за 20 секунд — и цифры станут твоими.',
      'onb.adjust': 'Настроить', 'onb.later': 'Позже', 'onb.day.title': 'Твой обычный день', 'onb.day.text': 'Время, когда это — основное занятие. Всё можно уточнить позже в настройках.',
      'onb.done': 'Готово',

      'life.title': 'Твоя жизнь в цифрах', 'life.lived': 'Прожито', 'life.left': 'Осталось до {age}',
      'life.progress': 'Прогресс жизни', 'life.livedPct': '{p}% прожито', 'life.leftPct': '{p}% впереди',
      'life.horizon': 'Горизонт планирования: {age}', 'life.change': 'Изменить',
      'life.over': 'Ты прошёл свой горизонт планирования. Увеличь целевой возраст в настройках, чтобы планировать дальше.',
      'free.title': 'Действительно свободного времени', 'free.years': 'лет',
      'free.perDay': '≈ {h} в день в среднем',
      'free.sub': 'после сна, работы, еды, телефона, дороги и всего остального',
      'free.share': '{p}% от {y} лет, которые у тебя впереди',
      'bd.title': 'На что уйдёт оставшаяся жизнь', 'bd.ahead': 'Впереди', 'bd.past': 'Уже прожито',
      'bd.pastNote': 'Простая оценка: твои нынешние привычки, применённые к прожитым годам (работа — с {age} лет).',
      'bd.total': '{y} лет', 'bd.other': 'Другое',
      'bd.detail': '{d} дн. · {h} ч',

      'cat.sleep': 'Сон', 'cat.eating': 'Еда', 'cat.toilet': 'Туалет', 'cat.shower': 'Душ и уход',
      'cat.prayer': 'Намаз и омовение', 'cat.chores': 'Домашние дела', 'cat.phone': 'Телефон и соцсети',
      'cat.commute': 'Дорога', 'cat.work': 'Работа', 'cat.free': 'Свободное время',

      'hint.sleep': 'в США в среднем ≈ 9 ч (ATUS 2024)', 'hint.eating': 'ATUS 2024 ≈ 1,2 ч', 'hint.toilet': 'исследования: 15–30 мин в день',
      'hint.prayer': 'видно, потому что включён исламский слой', 'hint.chores': 'ATUS 2024 ≈ 2 ч в среднем',
      'hint.phone': 'в мире в среднем ≈ 3 ч 46 мин (DataReportal 2025) — включая телефон в туалете, в дороге и на работе',

      'horizon.note': 'Это горизонт планирования, а не прогноз.',
      'horizon.islamic': 'Только Аллах знает назначенный срок (аджаль). Это горизонт планирования.',
      'hint.age.60_70': '60–70 — жизнь уммы (ат-Тирмизи 3550)', 'hint.age.63': '63 — возраст Пророка ﷺ',
      'hint.age.72': '≈ 72 — в среднем в Таджикистане', 'hint.age.79': '≈ 79 — в среднем в Саудовской Аравии (данные ООН)',

      'day.work': 'Рабочий день', 'day.off': 'Выходной',
      'warn.over': '{day}: на {over} больше 24 ч — свободное время считается как 0.',

      'set.title': 'Настройки', 'set.you': 'Ты', 'set.horizon': 'Горизонт жизни', 'set.targetAge': 'Целевой возраст',
      'set.habits': 'Ежедневные привычки', 'set.habitsNote': 'Время, когда это ОСНОВНОЕ занятие, в день.',
      'set.free': 'Свободно', 'set.used': 'Занято', 'set.addCat': 'Добавить категорию', 'set.catName': 'Название', 'set.catEmoji': 'Эмодзи',
      'set.catColor': 'Цвет', 'set.delete': 'Удалить', 'set.add': 'Добавить', 'set.cancel': 'Отмена', 'set.newCat': 'Новая категория',
      'set.work': 'Работа', 'set.iWork': 'Я работаю', 'set.hoursPerDay': 'Часов в рабочий день', 'set.weekdays': 'Рабочие дни',
      'set.vacation': 'Недель отпуска в год', 'set.startAge': 'Работаю с возраста', 'set.retireAge': 'Пенсия в возрасте',
      'set.workNote': 'Если ты старше возраста начала, работа считается с сегодняшнего дня.',
      'set.display': 'Язык и вид', 'set.theme': 'Тема', 'theme.system': 'Системная', 'theme.light': 'Светлая', 'theme.darkOpt': 'Тёмная',
      'set.islamic': 'Исламский слой', 'set.islamicHint': 'Сура аль-Аср, возраст по хиджре, Рамаданы, напоминание дня, намаз в привычках',
      'set.data': 'Данные и приватность', 'set.private': 'Все данные хранятся только на этом устройстве. Ничего никуда не отправляется.',
      'set.export': 'Сохранить копию', 'set.import': 'Загрузить копию', 'set.lastBackup': 'Последняя копия: {d}', 'set.never': 'никогда',
      'set.reset': 'Стереть все данные', 'set.resetTitle': 'Стереть всё?',
      'set.resetText': 'Дата рождения, привычки и настройки будут навсегда удалены с этого устройства. Сначала сохрани копию, если хочешь их оставить.',
      'set.importTitle': 'Заменить данные?', 'set.importText': 'Эта копия от {d} заменит всё на этом устройстве.',
      'set.replace': 'Заменить', 'set.erase': 'Стереть',
      'set.version': '{name} {v} · схема данных {s}',

      'backup.never': 'Копии ещё нет. iPhone может очистить данные сайта — сохрани копию.',
      'backup.old': 'Последняя копия была {n} дн. назад. iPhone может очистить данные сайта — сохрани свежую.',
      'backup.export': 'Сохранить', 'backup.later': 'Позже',

      'toast.exported': 'Копия сохранена', 'toast.imported': 'Копия восстановлена', 'toast.badFile': 'Это не файл копии {name}.',
      'toast.storage': 'Не удалось сохранить — хранилище браузера заполнено или заблокировано.', 'toast.erased': 'Все данные стёрты',
      'toast.catAdded': 'Категория добавлена', 'toast.catDeleted': 'Категория удалена', 'undo': 'Вернуть', 'close': 'Закрыть',

      'u.year.one': 'год', 'u.year.few': 'года', 'u.year.many': 'лет', 'u.year.other': 'года',
      'u.day.one': 'день', 'u.day.few': 'дня', 'u.day.many': 'дней', 'u.day.other': 'дня',
      'u.hour.one': 'час', 'u.hour.few': 'часа', 'u.hour.many': 'часов', 'u.hour.other': 'часа',
      'u.min.one': 'минута', 'u.min.few': 'минуты', 'u.min.many': 'минут', 'u.min.other': 'минуты',
      'u.sec.one': 'секунда', 'u.sec.few': 'секунды', 'u.sec.many': 'секунд', 'u.sec.other': 'секунды',
      'short.h': 'ч', 'short.m': 'мин',
      'u.week.one': 'неделя', 'u.week.few': 'недели', 'u.week.many': 'недель', 'u.week.other': 'недели',
      'u.goal.one': 'активная цель', 'u.goal.few': 'активные цели', 'u.goal.many': 'активных целей', 'u.goal.other': 'активные цели',

      'nav.weeks': 'Недели', 'nav.goals': 'Цели',
      'weeks.title': 'Жизнь в неделях', 'weeks.note': '52 клетки в ряду, один ряд — один год жизни.',
      'weeks.lived': 'Прожито', 'weeks.now': 'Эта неделя', 'weeks.ahead': 'Впереди', 'weeks.goal': 'Срок цели',
      'weeks.sumLived': '{n} {w} прожито', 'weeks.sumLeft': '{n} {w} впереди до {age}',
      'weeks.hint': 'Нажми на любую неделю', 'weeks.info': 'Возраст {age} · неделя {w} из 52',
      'weeks.st.lived': 'прожита', 'weeks.st.now': 'ты здесь', 'weeks.st.ahead': 'впереди', 'weeks.deadline': 'Срок: {t}',

      'goals.title': 'Цели', 'goals.new': 'Новая цель', 'goals.summary': '{n} {goals} · {m} в день по плану',
      'goals.emptyT': 'Дай своему времени направление', 'goals.emptyX': 'Добавь цель — и увидишь, сколько РЕАЛЬНО свободного времени есть до срока.',
      'goal.by': 'до {date}', 'goal.byAge': 'к {age} годам · {date}', 'goal.left': 'осталось {n}',
      'goal.headline': 'Календарно: {days} ({hours} ч) → реально свободно: ≈ {free}',
      'goal.invest': 'Вложишь', 'goal.ofFree': 'свободного времени', 'goal.freeAfter': 'Останется свободным',
      'goal.planDaily': '{m} в день · {days}', 'goal.planTotal': '{h} всего → {m} в день', 'goal.every': 'каждый день', 'goal.workdays': 'рабочие дни',
      'goal.missed': 'Пропущено дней по плану: {n} → теперь {m} в день, чтобы успеть',
      'goal.ahead': 'Ты впереди плана — сейчас хватит {m} в день',
      'goal.markDone': 'Сделал сегодня', 'goal.doneToday': 'Сделано сегодня ✓', 'goal.restDay': 'Сегодня не по плану', 'goal.min': 'мин', 'goal.actual': 'Минут сегодня',
      'goal.streak': 'Серия', 'goal.best': 'Лучшая', 'goal.investedOf': 'Вложено {a} из {p}', 'goal.investedOnly': 'Вложено {a}',
      'goal.passed': 'Срок вышел · вложено {a}', 'goal.heat': 'Последние {n} нед.',
      'goal.edit': 'Изменить', 'goal.achieve': 'Достигнута', 'goal.delete': 'Удалить', 'goal.restore': 'Вернуть в активные',
      'goal.archive': 'Достигнутые · {n}', 'goal.achievedOn': 'достигнута {d}',
      'goal.delTitle': 'Удалить цель?', 'goal.delText': 'Цель и её отметки будут удалены. Сразу после можно вернуть.',

      'gf.titleNew': 'Новая цель', 'gf.titleEdit': 'Изменить цель', 'gf.name': 'Цель', 'gf.namePh': 'например, выучить основы арабского', 'gf.emoji': 'Эмодзи',
      'gf.deadline': 'Срок', 'gf.byDate': 'Дата', 'gf.byAge': 'К возрасту', 'gf.age': 'Возраст',
      'gf.how': 'План', 'gf.daily': 'Минуты в день', 'gf.total': 'Всего часов', 'gf.perDay': 'Минут в день', 'gf.hours': 'Цель в часах',
      'gf.days': 'В какие дни', 'gf.every': 'Каждый день', 'gf.workdays': 'Рабочие', 'gf.custom': 'Свои',
      'gf.save': 'Сохранить', 'gf.add': 'Добавить цель', 'gf.preview': 'До срока',
      'gf.errName': 'Назови цель.', 'gf.errDeadline': 'Выбери срок в будущем.', 'gf.errDays': 'Выбери хотя бы один день.', 'gf.errHours': 'Укажи цель в часах.',

      'onb.goal.title': 'Добавь первую цель', 'onb.goal.text': 'Узнай, сколько реально свободного времени у тебя до срока.', 'onb.goal.add': 'Добавить цель',
      'toast.goalSaved': 'Цель сохранена', 'toast.goalDeleted': 'Цель удалена', 'toast.goalAchieved': 'Цель достигнута — отлично!', 'toast.checkin': 'Отмечено ✓',

      /* v0.3 — исламский слой, что осталось, а что если, поделиться */
      'asr.hijri': 'Возраст по хиджре: {n} {u}',
      'rem.title': 'Напоминание дня', 'rem.next': 'Дальше', 'fact.title': 'Твоё число дня',
      'fact.fridays': '{u} осталось до {age}', 'fact.phone': 'заберёт телефон из оставшегося времени',
      'fact.free': 'реально свободно в день в среднем', 'fact.bdays': '{u} осталось до {age}',
      'fact.weeks': '{u} уже прожито — впереди {m}', 'fact.daysOff': '{u} впереди — выходные, отпуска и пенсия',
      'fact.cut': 'свободного времени вернётся, если сократить телефон на 30 мин в день',
      'left.title': 'Что осталось', 'left.until': 'до {age}', 'left.note': 'Выходные — это выходные дни, отпуска и годы после пенсии.',
      'left.goals': 'До твоих целей', 'left.goalFree': '≈ {free} реально свободно', 'left.noGoals': 'Добавь цель — увидишь, сколько времени до неё осталось.',
      'u.friday.one': 'пятница', 'u.friday.few': 'пятницы', 'u.friday.many': 'пятниц', 'u.friday.other': 'пятницы',
      'u.ramadan.one': 'Рамадан', 'u.ramadan.few': 'Рамадана', 'u.ramadan.many': 'Рамаданов', 'u.ramadan.other': 'Рамадана',
      'u.birthday.one': 'день рождения', 'u.birthday.few': 'дня рождения', 'u.birthday.many': 'дней рождения', 'u.birthday.other': 'дня рождения',
      'u.dayoff.one': 'выходной', 'u.dayoff.few': 'выходных', 'u.dayoff.many': 'выходных', 'u.dayoff.other': 'выходного',
      'u.book.one': 'книга', 'u.book.few': 'книги', 'u.book.many': 'книг', 'u.book.other': 'книги',
      'u.lang.one': 'новый язык', 'u.lang.few': 'новых языка', 'u.lang.many': 'новых языков', 'u.lang.other': 'новых языка',
      'wi.title': 'А что если…', 'wi.note': 'Двигай ползунки — увидишь, сколько свободного времени вернёшь или потеряешь.',
      'wi.phone': 'Меньше телефона', 'wi.sleep': 'Сон', 'wi.commute': 'Дорога', 'wi.commuteHint': 'в дни, когда ездишь',
      'wi.retire': 'Пенсия', 'wi.retireAt': 'в {n} {u}', 'wi.perDay': '{d} в день', 'wi.none': 'без изменений', 'wi.asNow': 'как сейчас',
      'wi.earlier': 'на {n} {u} раньше', 'wi.later': 'на {n} {u} позже',
      'wi.free': '{u} свободного времени', 'wi.idle': 'Подвигай ползунок, чтобы увидеть разницу.',
      'wi.hours': '≈ {h} ч · {d} в день в среднем', 'wi.lang1': 'хватит, чтобы выучить новый язык', 'wi.langs': 'хватит, чтобы выучить ≈ {n} {u}', 'wi.books': '≈ {n} {u}',
      'wi.assume': 'Книга ≈ 8 ч · новый язык ≈ 2 200 ч (оценка Института дипслужбы США для арабского).',
      'wi.reset': 'Сбросить', 'wi.apply': 'Применить к настройкам', 'toast.wiApplied': 'Применено к настройкам',
      'share.btn': 'Поделиться в сторис', 'share.title': 'Поделиться в сторис', 'share.text': 'Картинка 1080 × 1920 для сторис. Даты рождения на ней нет никогда.',
      'share.wm': 'Подпись (необязательно)', 'share.share': 'Поделиться', 'share.download': 'Скачать PNG', 'share.making': 'Рисую картинку…',
      'share.top': 'На что уйдёт остальное', 'share.horizon': 'Горизонт планирования: {age}', 'share.fail': 'Не удалось создать картинку.', 'toast.downloaded': 'Картинка скачана',
      'set.wm': 'Подпись на сторис', 'set.wmHint': 'Необязательно — внизу картинки для сторис, например @username.'
    }
  };

  var lang = 'en', nf = {}, pr = null;
  function locale() { return lang === 'ru' ? 'ru-RU' : 'en-GB'; }
  function detect() {
    var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map(function (l) { return String(l).toLowerCase(); });
    return list.some(function (l) { return l.indexOf('ru') === 0 || l.indexOf('tg') === 0; }) ? 'ru' : 'en';
  }
  function setLang(l) { lang = DICT[l] ? l : 'en'; nf = {}; pr = null; document.documentElement.lang = lang; }
  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    return s;
  }
  function num(n, maxFrac, minFrac) {
    maxFrac = maxFrac || 0; minFrac = minFrac === undefined ? 0 : minFrac;
    var k = maxFrac + ':' + minFrac;
    if (!nf[k]) nf[k] = new Intl.NumberFormat(locale(), { maximumFractionDigits: maxFrac, minimumFractionDigits: minFrac });
    return nf[k].format(n);
  }
  function unit(n, key) {
    if (!pr) pr = new Intl.PluralRules(locale());
    var form = pr.select(n);
    return t('u.' + key + '.' + form) !== 'u.' + key + '.' + form ? t('u.' + key + '.' + form) : t('u.' + key + '.other');
  }
  /* minutes → "6h 55m" / "6 ч 55 мин" */
  function dur(min) {
    min = Math.max(0, Math.round(min));
    var h = Math.floor(min / 60), m = min % 60, H = t('short.h'), M = t('short.m'), sp = lang === 'ru' ? ' ' : '';
    if (!h) return m + sp + M;
    return m ? h + sp + H + ' ' + m + sp + M : h + sp + H;
  }
  function date(d, opts) { return new Intl.DateTimeFormat(locale(), opts || { day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
  function weekdayName(dow, style) { return new Intl.DateTimeFormat(locale(), { weekday: style || 'short' }).format(new Date(2024, 0, 7 + dow)); }

  return { DICT: DICT, t: t, setLang: setLang, detect: detect, num: num, unit: unit, dur: dur, date: date, weekdayName: weekdayName, get lang() { return lang; }, locale: locale };
})();
