/**
 * Utility for formatting live Bengali dates and times matching DevExpress ERP desktop displays
 */

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার'
];

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর'
];

export function toBengaliNumber(num: number | string): string {
  return String(num)
    .split('')
    .map((char) => {
      const parsed = parseInt(char, 10);
      return !isNaN(parsed) && BENGALI_DIGITS[parsed] !== undefined
        ? BENGALI_DIGITS[parsed]
        : char;
    })
    .join('');
}

export function formatBengaliDate(date: Date = new Date()): string {
  const weekday = BENGALI_WEEKDAYS[date.getDay()];
  const day = toBengaliNumber(date.getDate());
  const month = BENGALI_MONTHS[date.getMonth()];
  const year = toBengaliNumber(date.getFullYear());

  return `${weekday}, ${day} ${month}, ${year}`;
}

export function formatBengaliTime(date: Date = new Date()): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  hours = hours ? hours : 12; // 0 hour should be 12

  const hoursStr = toBengaliNumber(hours);
  const minutesStr = toBengaliNumber(String(minutes).padStart(2, '0'));
  const secondsStr = toBengaliNumber(String(seconds).padStart(2, '0'));

  return `${hoursStr}:${minutesStr}:${secondsStr} ${ampm}`;
}

export interface TriCalendarDateTime {
  enLine1: string;
  enYear: string;
  enTime: string;
  en: string;
  bn: string;
  hjWeekday: string;
  hjDate: string;
  hj: string;
}

const BENGALI_HIJRI_MONTHS = [
  'মহররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জমাদিউল আউয়াল',
  'জমাদিউস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

function computeFallbackHijri(date: Date): { day: number; month: number; year: number } {
  const jd =
    Math.floor(date.getTime() / 86400000) + 2440588;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return {
    day: Math.max(1, Math.min(30, day)),
    month: Math.max(1, Math.min(12, month)),
    year,
  };
}

function extractHijriParts(date: Date): { day: number; month: number; year: number } {
  const calendars = ['en-US-u-ca-islamic-umalqura', 'en-US-u-ca-islamic'];
  for (const locale of calendars) {
    try {
      const parts = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      }).formatToParts(date);
      const dayVal = parseInt(parts.find((p) => p.type === 'day')?.value || '', 10);
      const monthVal = parseInt(parts.find((p) => p.type === 'month')?.value || '', 10);
      const yearVal = parseInt(parts.find((p) => p.type === 'year')?.value || '', 10);
      if (!isNaN(dayVal) && !isNaN(monthVal) && !isNaN(yearVal) && yearVal < 1700) {
        return {
          day: dayVal,
          month: Math.max(1, Math.min(12, monthVal)),
          year: yearVal,
        };
      }
    } catch {
      // Try next calendar fallback
    }
  }
  return computeFallbackHijri(date);
}

export function getTriCalendarDateTime(now: Date = new Date()): TriCalendarDateTime {
  const enMonthDay = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const enYear = String(now.getFullYear());
  const enTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const enLine1 = `${enMonthDay},`;
  const en = `${enLine1} ${enYear} | ${enTime}`;

  const bnMonths = [
    'বৈশাখ',
    'জ্যৈষ্ঠ',
    'আষাঢ়',
    'শ্রাবণ',
    'ভাদ্র',
    'আশ্বিন',
    'কার্তিক',
    'অগ্রহায়ণ',
    'পৌষ',
    'মাঘ',
    'ফাল্গুন',
    'চৈত্র',
  ];
  const y = now.getFullYear();
  const startThisYear = Date.UTC(y, 3, 14);
  const currentUTC = Date.UTC(y, now.getMonth(), now.getDate());

  let bnYear: number;
  let startUTC: number;
  let gregEndYear: number;
  if (currentUTC >= startThisYear) {
    bnYear = y - 593;
    startUTC = startThisYear;
    gregEndYear = y + 1;
  } else {
    bnYear = y - 594;
    startUTC = Date.UTC(y - 1, 3, 14);
    gregEndYear = y;
  }

  const isLeap =
    (gregEndYear % 4 === 0 && gregEndYear % 100 !== 0) || gregEndYear % 400 === 0;
  const monthLengths = [31, 31, 32, 31, 31, 31, 30, 29, 30, 30, isLeap ? 30 : 29, 30];

  let rem = Math.floor((currentUTC - startUTC) / 86400000);
  let mIdx = 0;
  while (mIdx < 11 && rem >= monthLengths[mIdx]) {
    rem -= monthLengths[mIdx];
    mIdx++;
  }
  const bn = `${toBengaliNumber(rem + 1)} ${bnMonths[mIdx]} ${toBengaliNumber(bnYear)}`;

  // Islamic Hijri day transitions at Maghrib (~6:00 PM local time)
  const hijriEffectiveDate = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const { day: hjDayNum, month: hjMonthNum, year: hjYearNum } = extractHijriParts(hijriEffectiveDate);
  const hjWeekday = `${BENGALI_WEEKDAYS[now.getDay()]},`;
  const hjMonthName = BENGALI_HIJRI_MONTHS[hjMonthNum - 1] || BENGALI_HIJRI_MONTHS[0];
  const hjDate = `${toBengaliNumber(hjDayNum)} ${hjMonthName}, ${toBengaliNumber(hjYearNum)} হিজরি`;

  return {
    enLine1,
    enYear,
    enTime,
    en,
    bn,
    hjWeekday,
    hjDate,
    hj: `${hjWeekday} ${hjDate}`,
  };
}


