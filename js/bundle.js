/* Auto-generated classic script bundle for file:// and HTTP/PWA compatibility */
(function () {
'use strict';

// --- calculator.js ---
/**
 * Husband & Wife Marriage Age Calculator — Calculation Engine
 * Pure, dependency-free, timezone-safe calendar math (UTC midnight normalization).
 */

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTHS_OR = [
  'ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ୍',
  'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର'
];

const WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

const WEEKDAYS_OR = [
  'ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'
];

const MS_PER_DAY = 86400000;

/** Returns true if Gregorian year is a leap year. */
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Returns number of days in a 1-indexed month (1..12) for a given year. */
function daysInMonth(year, month) {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

/** Validates calendar parts (1-indexed month 1..12, day 1..31). */
function isValidYMD(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1800 || year > 2200) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = daysInMonth(year, month);
  return day >= 1 && day <= maxDay;
}

/** Creates a normalized UTC Date object from 1-indexed Y, M, D. */
function makeUTCDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

/** Extracts { year, month, day } from a UTC Date. */
function toYMD(date) {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  };
}

/** Returns today's local date as { year, month, day }. */
function getTodayYMD() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  };
}

/** Formats { year, month, day } as YYYY-MM-DD. */
function toISODate(ymd) {
  const y = String(ymd.year).padStart(4, '0');
  const m = String(ymd.month).padStart(2, '0');
  const d = String(ymd.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Formats { year, month, day } as Indian DD-MM-YYYY. */
function formatDDMMYYYY(ymd) {
  const d = String(ymd.day).padStart(2, '0');
  const m = String(ymd.month).padStart(2, '0');
  const y = String(ymd.year).padStart(4, '0');
  return `${d}-${m}-${y}`;
}

/** Formats { year, month, day } as "DD Month YYYY" (localized). */
function formatLongDate(ymd, lang = 'en') {
  const months = lang === 'or' ? MONTHS_OR : MONTHS_EN;
  return `${ymd.day} ${months[ymd.month - 1]} ${ymd.year}`;
}

/** Returns localized weekday name for { year, month, day }. */
function getWeekdayName(ymd, lang = 'en') {
  const d = makeUTCDate(ymd.year, ymd.month, ymd.day);
  const list = lang === 'or' ? WEEKDAYS_OR : WEEKDAYS_EN;
  return list[d.getUTCDay()];
}

/**
 * Parses either YYYY-MM-DD (ISO) or DD-MM-YYYY / DD/MM/YYYY (Indian format).
 * Returns { year, month, day } or null if invalid.
 */
function parseDateInput(value) {
  if (!value || typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;

  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return isValidYMD(year, month, day) ? { year, month, day } : null;
  }

  match = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    return isValidYMD(year, month, day) ? { year, month, day } : null;
  }

  return null;
}

/** Compares two YMD objects: -1 if a < b, 0 if equal, 1 if a > b. */
function compareYMD(a, b) {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return 0;
}

/**
 * Exact calendar difference between two dates (start <= end).
 * Uses completed years and months, properly handling leap years and varying month lengths.
 */
function diffCalendarDates(start, end) {
  if (compareYMD(start, end) > 0) {
    return null;
  }

  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    const prevMonth = end.month === 1 ? 12 : end.month - 1;
    const prevYear = end.month === 1 ? end.year - 1 : end.year;
    days += daysInMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const startUTC = makeUTCDate(start.year, start.month, start.day);
  const endUTC = makeUTCDate(end.year, end.month, end.day);
  const totalDays = Math.round((endUTC.getTime() - startUTC.getTime()) / MS_PER_DAY);
  const totalMonths = years * 12 + months;

  return { years, months, days, totalMonths, totalDays };
}

/**
 * Computes next occurrence of an annual event (birthday or anniversary)
 * strictly after or on referenceDate.
 */
function getNextAnnualEvent(eventYMD, refYMD) {
  let targetYear = refYMD.year;
  const resolveDate = (year) => {
    const d = Math.min(eventYMD.day, daysInMonth(year, eventYMD.month));
    return { year, month: eventYMD.month, day: d };
  };

  let next = resolveDate(targetYear);
  if (compareYMD(next, refYMD) < 0) {
    targetYear += 1;
    next = resolveDate(targetYear);
  }

  const diff = diffCalendarDates(refYMD, next);
  return {
    date: next,
    daysRemaining: diff ? diff.totalDays : 0,
    isToday: diff ? diff.totalDays === 0 : false,
    count: targetYear - eventYMD.year
  };
}

/** Converts integer years + optional months (0..11) to total months. */
function toTotalMonths(years, months = 0) {
  return years * 12 + months;
}

/** Converts total months (non-negative integer) back to { years, months }. */
function fromTotalMonths(totalMonths) {
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12
  };
}

/** Safely parses optional integer input. */
function parseOptionalInt(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  const n = Number(value);
  return Number.isFinite(n) && Number.isInteger(n) ? n : NaN;
}

/**
 * METHOD A: Current Age (or Birth Year) + Known Marriage Age (Two-Way)
 * Supports completed years (with optional months) or birth years.
 */
function calculateFromCurrentAge({
  inputType = 'age', // 'age' | 'birthYear'
  husbandYears,
  husbandMonths = 0,
  wifeYears,
  wifeMonths = 0,
  husbandBirthYear,
  wifeBirthYear,
  knownPartner = 'husband',
  knownMarriageYears,
  knownMarriageMonths = 0,
  referenceDate = getTodayYMD()
}) {
  let hY, hM, wY, wM;
  let exactHusbandBirthYear = null;
  let exactWifeBirthYear = null;

  if (inputType === 'birthYear') {
    const hBY = parseOptionalInt(husbandBirthYear, NaN);
    const wBY = parseOptionalInt(wifeBirthYear, NaN);
    if (Number.isNaN(hBY) || Number.isNaN(wBY)) {
      return { ok: false, errorKey: 'errRequiredFields' };
    }
    if (hBY < 1850 || hBY > referenceDate.year || wBY < 1850 || wBY > referenceDate.year) {
      return { ok: false, errorKey: 'errBirthYearRange' };
    }
    hY = referenceDate.year - hBY;
    wY = referenceDate.year - wBY;
    hM = 0;
    wM = 0;
    exactHusbandBirthYear = hBY;
    exactWifeBirthYear = wBY;
  } else {
    hY = parseOptionalInt(husbandYears, NaN);
    hM = parseOptionalInt(husbandMonths, 0);
    wY = parseOptionalInt(wifeYears, NaN);
    wM = parseOptionalInt(wifeMonths, 0);
  }

  const kY = parseOptionalInt(knownMarriageYears, NaN);
  const kM = parseOptionalInt(knownMarriageMonths, 0);

  if (Number.isNaN(hY) || Number.isNaN(wY) || Number.isNaN(kY)) {
    return { ok: false, errorKey: 'errRequiredFields' };
  }
  if (Number.isNaN(hM) || Number.isNaN(wM) || Number.isNaN(kM)) {
    return { ok: false, errorKey: 'errInvalidMonths' };
  }
  if (hY < 0 || hY > 130 || wY < 0 || wY > 130 || kY < 0 || kY > 130) {
    return { ok: false, errorKey: 'errAgeRange' };
  }
  if (hM < 0 || hM > 11 || wM < 0 || wM > 11 || kM < 0 || kM > 11) {
    return { ok: false, errorKey: 'errMonthsRange' };
  }

  const hTotal = toTotalMonths(hY, hM);
  const wTotal = toTotalMonths(wY, wM);
  const kTotal = toTotalMonths(kY, kM);
  const hasMonths = hM > 0 || wM > 0 || kM > 0;

  let husbandMarriageTotal;
  let wifeMarriageTotal;
  let durationTotal;
  let formula;

  if (knownPartner === 'husband') {
    if (kTotal > hTotal) {
      return { ok: false, errorKey: 'errKnownGreaterHusband' };
    }
    durationTotal = hTotal - kTotal;
    husbandMarriageTotal = kTotal;
    wifeMarriageTotal = wTotal - durationTotal;
    if (wifeMarriageTotal < 0) {
      return { ok: false, errorKey: 'errNegativeWifeMarriage', detail: { durationYears: Math.floor(durationTotal / 12), wifeCurrentYears: wY } };
    }
    formula = hasMonths
      ? `(${wY}y ${wM}m) − (${hY}y ${hM}m − ${kY}y ${kM}m) = ${Math.floor(wifeMarriageTotal / 12)}y ${wifeMarriageTotal % 12}m`
      : `${wY} − (${hY} − ${kY}) = ${Math.floor(wifeMarriageTotal / 12)}`;
  } else {
    if (kTotal > wTotal) {
      return { ok: false, errorKey: 'errKnownGreaterWife' };
    }
    durationTotal = wTotal - kTotal;
    wifeMarriageTotal = kTotal;
    husbandMarriageTotal = hTotal - durationTotal;
    if (husbandMarriageTotal < 0) {
      return { ok: false, errorKey: 'errNegativeHusbandMarriage', detail: { durationYears: Math.floor(durationTotal / 12), husbandCurrentYears: hY } };
    }
    formula = hasMonths
      ? `(${hY}y ${hM}m) − (${wY}y ${wM}m − ${kY}y ${kM}m) = ${Math.floor(husbandMarriageTotal / 12)}y ${husbandMarriageTotal % 12}m`
      : `${hY} − (${wY} − ${kY}) = ${Math.floor(husbandMarriageTotal / 12)}`;
  }

  const hCurrent = fromTotalMonths(hTotal);
  const wCurrent = fromTotalMonths(wTotal);
  const hMarriage = fromTotalMonths(husbandMarriageTotal);
  const wMarriage = fromTotalMonths(wifeMarriageTotal);
  const duration = fromTotalMonths(durationTotal);
  const gapMonths = Math.abs(hTotal - wTotal);
  const gap = fromTotalMonths(gapMonths);
  const olderPartner = hTotal > wTotal ? 'husband' : (wTotal > hTotal ? 'wife' : 'equal');

  const approxMarriageYear = referenceDate.year - Math.round(durationTotal / 12);
  const approxHusbandBirthYear = exactHusbandBirthYear ?? (referenceDate.year - Math.round(hTotal / 12));
  const approxWifeBirthYear = exactWifeBirthYear ?? (referenceDate.year - Math.round(wTotal / 12));

  const warnings = [];
  if (hMarriage.years < 18) warnings.push('warnHusbandUnder18');
  if (wMarriage.years < 18) warnings.push('warnWifeUnder18');

  return {
    ok: true,
    method: 'A',
    isExact: false,
    hasMonths,
    knownPartner,
    referenceDate,
    husband: {
      current: { ...hCurrent, days: null, totalDays: null },
      marriage: { ...hMarriage, days: null, totalDays: null },
      approxBirthYear: approxHusbandBirthYear
    },
    wife: {
      current: { ...wCurrent, days: null, totalDays: null },
      marriage: { ...wMarriage, days: null, totalDays: null },
      approxBirthYear: approxWifeBirthYear
    },
    ageDiffAtMarriage: { ...gap, days: null },
    currentAgeDiff: { ...gap, days: null },
    olderPartner,
    marriageDuration: { ...duration, days: null, totalDays: null },
    marriageDate: null,
    approxMarriageYear,
    anniversary: null,
    formula,
    warnings
  };
}

/**
 * METHOD B: Exact Dates (Husband DOB, Wife DOB, Marriage Date, Reference Date)
 * Calculates exact completed years, months, days, and total days.
 */
function calculateFromExactDates({
  husbandDOB,
  wifeDOB,
  marriageDate,
  referenceDate = getTodayYMD()
}) {
  const hDOB = typeof husbandDOB === 'string' ? parseDateInput(husbandDOB) : husbandDOB;
  const wDOB = typeof wifeDOB === 'string' ? parseDateInput(wifeDOB) : wifeDOB;
  const mDate = typeof marriageDate === 'string' ? parseDateInput(marriageDate) : marriageDate;
  const rDate = typeof referenceDate === 'string' ? parseDateInput(referenceDate) : referenceDate;

  if (!hDOB || !wDOB || !mDate || !rDate) {
    return { ok: false, errorKey: 'errInvalidDate' };
  }
  if (compareYMD(mDate, rDate) > 0) {
    return { ok: false, errorKey: 'errMarriageAfterRef' };
  }
  if (compareYMD(hDOB, rDate) > 0) {
    return { ok: false, errorKey: 'errHusbandDOBAfterRef' };
  }
  if (compareYMD(wDOB, rDate) > 0) {
    return { ok: false, errorKey: 'errWifeDOBAfterRef' };
  }
  if (compareYMD(hDOB, mDate) > 0) {
    return { ok: false, errorKey: 'errHusbandDOBAfterMarriage' };
  }
  if (compareYMD(wDOB, mDate) > 0) {
    return { ok: false, errorKey: 'errWifeDOBAfterMarriage' };
  }

  const hCurrent = diffCalendarDates(hDOB, rDate);
  const wCurrent = diffCalendarDates(wDOB, rDate);
  const hMarriage = diffCalendarDates(hDOB, mDate);
  const wMarriage = diffCalendarDates(wDOB, mDate);
  const duration = diffCalendarDates(mDate, rDate);

  const hOlder = compareYMD(hDOB, wDOB) < 0;
  const wOlder = compareYMD(wDOB, hDOB) < 0;
  const olderPartner = hOlder ? 'husband' : (wOlder ? 'wife' : 'equal');
  const gap = hOlder
    ? diffCalendarDates(hDOB, wDOB)
    : (wOlder ? diffCalendarDates(wDOB, hDOB) : { years: 0, months: 0, days: 0, totalMonths: 0, totalDays: 0 });

  const anniversary = getNextAnnualEvent(mDate, rDate);

  const warnings = [];
  if (hMarriage.years < 18) warnings.push('warnHusbandUnder18');
  if (wMarriage.years < 18) warnings.push('warnWifeUnder18');

  return {
    ok: true,
    method: 'B',
    isExact: true,
    hasMonths: true,
    referenceDate: rDate,
    husband: {
      dob: hDOB,
      current: hCurrent,
      marriage: hMarriage,
      approxBirthYear: hDOB.year
    },
    wife: {
      dob: wDOB,
      current: wCurrent,
      marriage: wMarriage,
      approxBirthYear: wDOB.year
    },
    ageDiffAtMarriage: gap,
    currentAgeDiff: gap,
    olderPartner,
    marriageDuration: duration,
    marriageDate: mDate,
    approxMarriageYear: mDate.year,
    anniversary,
    formula: `${formatDDMMYYYY(mDate)} − DOB`,
    warnings
  };
}

/**
 * METHOD C: Current Ages (or Birth Years) + Marriage Year (or Eldest Child)
 */
function calculateFromMarriageYear({
  coupleInputType = 'age', // 'age' | 'birthYear'
  husbandYears,
  husbandMonths = 0,
  wifeYears,
  wifeMonths = 0,
  husbandBirthYear,
  wifeBirthYear,
  sourceType = 'year', // 'year' | 'childYear' | 'childAge'
  marriageYear,
  childBirthYear,
  childYears,
  childMonths = 0,
  childGapYears = 1,
  referenceDate = getTodayYMD()
}) {
  const refY = referenceDate.year;
  let hCurrentMonths;
  let wCurrentMonths;
  let hasMonths = false;

  if (coupleInputType === 'birthYear') {
    const hBY = parseOptionalInt(husbandBirthYear, NaN);
    const wBY = parseOptionalInt(wifeBirthYear, NaN);
    if (Number.isNaN(hBY) || Number.isNaN(wBY)) return { ok: false, errorKey: 'errRequiredFields' };
    if (hBY < 1850 || hBY > refY || wBY < 1850 || wBY > refY) return { ok: false, errorKey: 'errBirthYearRange' };
    hCurrentMonths = (refY - hBY) * 12;
    wCurrentMonths = (refY - wBY) * 12;
  } else {
    const hY = parseOptionalInt(husbandYears, NaN);
    const hM = parseOptionalInt(husbandMonths, 0);
    const wY = parseOptionalInt(wifeYears, NaN);
    const wM = parseOptionalInt(wifeMonths, 0);
    if (Number.isNaN(hY) || Number.isNaN(wY)) return { ok: false, errorKey: 'errRequiredFields' };
    if (Number.isNaN(hM) || Number.isNaN(wM) || hM < 0 || hM > 11 || wM < 0 || wM > 11) return { ok: false, errorKey: 'errMonthsRange' };
    if (hY < 0 || hY > 130 || wY < 0 || wY > 130) return { ok: false, errorKey: 'errAgeRange' };
    hCurrentMonths = toTotalMonths(hY, hM);
    wCurrentMonths = toTotalMonths(wY, wM);
    hasMonths = hM > 0 || wM > 0;
  }

  let estMarriageYear;
  let durationMonths;
  let basisNote = '';

  if (sourceType === 'year') {
    const mY = parseOptionalInt(marriageYear, NaN);
    if (Number.isNaN(mY)) return { ok: false, errorKey: 'errRequiredFields' };
    if (mY < 1850 || mY > refY) return { ok: false, errorKey: 'errMarriageYearInvalid' };
    estMarriageYear = mY;
    durationMonths = (refY - mY) * 12;
    basisNote = `${refY} − ${mY} = ${refY - mY} yrs married`;
  } else if (sourceType === 'childYear') {
    const cBY = parseOptionalInt(childBirthYear, NaN);
    const gap = parseOptionalInt(childGapYears, 1);
    if (Number.isNaN(cBY) || Number.isNaN(gap)) return { ok: false, errorKey: 'errRequiredFields' };
    if (cBY < 1850 || cBY > refY) return { ok: false, errorKey: 'errChildYearInvalid' };
    if (gap < 0 || gap > 30) return { ok: false, errorKey: 'errGapRange' };
    estMarriageYear = cBY - gap;
    durationMonths = (refY - estMarriageYear) * 12;
    basisNote = `Child born ~${cBY} − ${gap} yr gap = ~${estMarriageYear}`;
  } else {
    const cY = parseOptionalInt(childYears, NaN);
    const cM = parseOptionalInt(childMonths, 0);
    const gap = parseOptionalInt(childGapYears, 1);
    if (Number.isNaN(cY) || Number.isNaN(cM) || Number.isNaN(gap)) return { ok: false, errorKey: 'errRequiredFields' };
    if (cY < 0 || cY > 120 || cM < 0 || cM > 11 || gap < 0 || gap > 30) return { ok: false, errorKey: 'errChildAgeInvalid' };
    durationMonths = toTotalMonths(cY + gap, cM);
    estMarriageYear = refY - Math.round(durationMonths / 12);
    basisNote = `Child ${cY}y + ${gap}y gap = ~${Math.floor(durationMonths / 12)}y married`;
  }

  const hMarriageMonths = hCurrentMonths - durationMonths;
  const wMarriageMonths = wCurrentMonths - durationMonths;

  if (hMarriageMonths < 0) {
    return { ok: false, errorKey: 'errNegativeHusbandMarriage' };
  }
  if (wMarriageMonths < 0) {
    return { ok: false, errorKey: 'errNegativeWifeMarriage' };
  }

  const hCurrent = fromTotalMonths(hCurrentMonths);
  const wCurrent = fromTotalMonths(wCurrentMonths);
  const hMarriage = fromTotalMonths(hMarriageMonths);
  const wMarriage = fromTotalMonths(wMarriageMonths);
  const duration = fromTotalMonths(durationMonths);
  const gapMonths = Math.abs(hCurrentMonths - wCurrentMonths);
  const gap = fromTotalMonths(gapMonths);
  const olderPartner = hCurrentMonths > wCurrentMonths ? 'husband' : (wCurrentMonths > hCurrentMonths ? 'wife' : 'equal');

  const warnings = [];
  if (hMarriage.years < 18) warnings.push('warnHusbandUnder18');
  if (wMarriage.years < 18) warnings.push('warnWifeUnder18');

  return {
    ok: true,
    method: 'C',
    sourceType,
    isExact: false,
    hasMonths,
    referenceDate,
    husband: {
      current: { ...hCurrent, days: null, totalDays: null },
      marriage: { ...hMarriage, days: null, totalDays: null },
      approxBirthYear: coupleInputType === 'birthYear' ? Number(husbandBirthYear) : refY - Math.round(hCurrentMonths / 12)
    },
    wife: {
      current: { ...wCurrent, days: null, totalDays: null },
      marriage: { ...wMarriage, days: null, totalDays: null },
      approxBirthYear: coupleInputType === 'birthYear' ? Number(wifeBirthYear) : refY - Math.round(wCurrentMonths / 12)
    },
    ageDiffAtMarriage: { ...gap, days: null },
    currentAgeDiff: { ...gap, days: null },
    olderPartner,
    marriageDuration: { ...duration, days: null, totalDays: null },
    marriageDate: null,
    approxMarriageYear: estMarriageYear,
    anniversary: null,
    formula: basisNote,
    warnings
  };
}

/**
 * Standalone Age Calculator (Birth Year, optional Month, optional Day)
 */
function calculateSingleAge({
  birthYear,
  birthMonth = '',
  birthDay = '',
  referenceDate = getTodayYMD()
}) {
  const y = parseOptionalInt(birthYear, NaN);
  const hasMonth = birthMonth !== '' && birthMonth !== null && birthMonth !== undefined;
  const hasDay = birthDay !== '' && birthDay !== null && birthDay !== undefined;
  const m = hasMonth ? parseOptionalInt(birthMonth, NaN) : null;
  const d = hasDay ? parseOptionalInt(birthDay, NaN) : null;

  if (Number.isNaN(y) || y < 1800 || y > 2200) {
    return { ok: false, errorKey: 'errBirthYearRange' };
  }
  if (hasMonth && (Number.isNaN(m) || m < 1 || m > 12)) {
    return { ok: false, errorKey: 'errInvalidDate' };
  }
  if (hasDay && !hasMonth) {
    return { ok: false, errorKey: 'errDayNeedsMonth' };
  }
  if (hasDay && !isValidYMD(y, m, d)) {
    return { ok: false, errorKey: 'errInvalidDate' };
  }

  if (hasMonth && hasDay) {
    const dob = { year: y, month: m, day: d };
    if (compareYMD(dob, referenceDate) > 0) {
      return { ok: false, errorKey: 'errDOBAfterRef' };
    }
    const age = diffCalendarDates(dob, referenceDate);
    const nextBirthday = getNextAnnualEvent(dob, referenceDate);
    return {
      ok: true,
      isExact: true,
      precision: 'day',
      dob,
      referenceDate,
      age,
      nextBirthday: {
        ...nextBirthday,
        turningAge: age.years + 1
      }
    };
  }

  if (hasMonth) {
    const dobYM = { year: y, month: m, day: 1 };
    const refYM = { year: referenceDate.year, month: referenceDate.month, day: 1 };
    if (compareYMD(dobYM, refYM) > 0) {
      return { ok: false, errorKey: 'errDOBAfterRef' };
    }
    const diff = diffCalendarDates(dobYM, refYM);
    return {
      ok: true,
      isExact: false,
      precision: 'month',
      dob: { year: y, month: m, day: null },
      referenceDate,
      age: { years: diff.years, months: diff.months, days: null, totalMonths: diff.totalMonths, totalDays: null },
      nextBirthday: null
    };
  }

  if (y > referenceDate.year) {
    return { ok: false, errorKey: 'errDOBAfterRef' };
  }
  const years = referenceDate.year - y;
  return {
    ok: true,
    isExact: false,
    precision: 'year',
    dob: { year: y, month: null, day: null },
    referenceDate,
    age: { years, months: null, days: null, totalMonths: years * 12, totalDays: null },
    nextBirthday: null
  };
}


// --- i18n.js ---
/**
 * Bilingual Translation Strings — English & Odia (ଓଡ଼ିଆ)
 */

const I18N = {
  en: {
    appTitle: 'Marriage Age Calculator',
    appSubtitle: 'Husband & Wife Age Analysis',
    appTagline: '100% Offline Ready · Private On-Device Math · Indian Date Format (DD-MM-YYYY)',
    navCalculator: 'Calculator',
    navResults: 'Results',
    installApp: 'Install App',
    installed: 'App Installed',
    tabA: 'Method A · Current Age',
    tabB: 'Method B · Exact Dates',
    tabC: 'Method C · Marriage Year',
    tabAge: 'Age Calculator',
    tabAShort: 'Current Age',
    tabBShort: 'Exact Dates',
    tabCShort: 'Marriage Year',
    tabAgeShort: 'Age Tool',

    methodATitle: 'Current Age + Known Marriage Age',
    methodADesc: 'Enter both current ages and one spouse’s marriage age to calculate the other partner’s marriage age.',
    methodBTitle: 'Date of Birth + Marriage Date',
    methodBDesc: 'Enter exact dates of birth and marriage date (DD-MM-YYYY) for leap-year-accurate results in years, months, and days.',
    methodCTitle: 'Marriage Year + Current Ages',
    methodCDesc: 'Estimate both partners’ marriage ages using the marriage year or your eldest child’s birth year / age.',
    ageToolTitle: 'Quick Age Calculator',
    ageToolDesc: 'Enter birth year only, year & month, or full date. Lock the reference date for fast repeated checks.',

    husband: 'Husband',
    wife: 'Wife',
    husbandUpper: 'HUSBAND',
    wifeUpper: 'WIFE',
    husbandCurrentAge: "Husband's Current Age",
    wifeCurrentAge: "Wife's Current Age",
    husbandDOB: "Husband's Date of Birth",
    wifeDOB: "Wife's Date of Birth",
    husbandBirthYear: "Husband's Birth Year",
    wifeBirthYear: "Wife's Birth Year",
    marriageDate: 'Date of Marriage',
    marriageYear: 'Marriage Year',
    whoseKnown: 'Whose marriage age is known?',
    knownMarriageAge: 'Known Marriage Age',
    years: 'Years',
    monthsOpt: 'Months (opt.)',
    months: 'Months',
    days: 'Days',
    coupleInput: 'Couple Input',
    currentAgeOpt: 'Current Age',
    birthYearOpt: 'Birth Year',
    sourceOpt: 'Calculate Using',
    eldestChildOpt: 'Eldest Child',
    childInputOpt: 'Eldest Child Details',
    childBirthYear: "Eldest Child's Birth Year",
    childCurrentAge: "Eldest Child's Current Age",
    childGapLabel: 'Years married before eldest child',
    childGapHelp: 'Default 1 yr. Set 0 if born in the same year as marriage.',
    refDateLabel: 'Reference / Current Date',
    changeRefDate: 'Change reference date',
    hideRefDate: 'Hide reference date',
    useToday: 'Use Today',
    lock: 'Lock',
    unlock: 'Unlock',
    lockedNote: 'Reference date is locked for repeated calculations.',
    birthYear: 'Birth Year',
    birthMonthOpt: 'Birth Month (Optional)',
    birthDayOpt: 'Birth Day (Optional)',
    optional: 'Optional',
    dateHint: 'Format: DD-MM-YYYY',

    btnCalculate: 'Calculate',
    btnSwap: 'Swap',
    btnReset: 'Reset',
    btnCopy: 'Copy',
    btnShare: 'Share',
    btnPrint: 'Print Report',
    btnDownloadTxt: 'Download Summary',
    btnSave: 'Save Locally',
    btnEdit: 'Edit Input',
    btnClearAll: 'Clear All',
    btnOpen: 'Open',

    resultsTitle: 'Marriage Age Results',
    emptyTitle: 'Enter details and press Calculate',
    emptyDesc: 'Choose a method on the left, enter the ages or dates, then tap Calculate to view both partners’ marriage ages, age difference, timeline, and anniversary details.',

    exactBadge: 'Exact Calendar Calculation',
    exactExplain: 'Calculated from exact dates of birth and marriage date, including leap years and birthday timing.',
    estBadge: 'Estimated Calculation (Approximate)',
    estExplain: 'Calculations based on completed years or marriage year alone do not include exact birthdays and may vary by up to ±1 year.',
    estMonthsExplain: 'Based on entered years and months without exact birth days. May vary slightly around birthday timing.',

    ageAtMarriage: 'Age at Marriage',
    ageOnRefDate: 'Age on Reference Date',
    estBirthYear: 'Est. Birth Year',
    bornOn: 'Born On',
    marriedOn: 'Married On',
    totalDays: 'Total Days',
    totalMonths: 'Total Months',

    summaryTitle: 'Marriage Summary',
    ageDiffAtMarriage: 'Age Difference at Marriage',
    currentAgeDiff: 'Current Age Difference',
    marriageDuration: 'Marriage Duration',
    marriageDateLbl: 'Date of Marriage',
    approxMarriageYear: 'Approx. Marriage Year',
    nextAnniversary: 'Next Anniversary',
    daysLeft: 'days away',
    happyAnniversary: 'Today is the anniversary!',
    calcBasis: 'Calculation Method',
    husbandOlder: 'Husband is older by',
    wifeOlder: 'Wife is older by',
    sameAge: 'Same age',

    comparisonTitle: 'Age Comparison at Marriage',
    timelineTitle: 'Life & Marriage Timeline',
    beforeMarriage: 'Age at marriage',
    afterMarriage: 'Years married',

    warnHusbandUnder18: 'Note: Husband’s calculated age at marriage is below 18 years.',
    warnWifeUnder18: 'Note: Wife’s calculated age at marriage is below 18 years.',

    recentTitle: 'Recent Calculations (Local)',
    recentEmpty: 'Saved calculations stay privately in your browser for offline reference.',
    offlineTitle: 'Use Offline Anywhere',
    offlineDesc: 'Install directly on Android or Windows — works smoothly with zero internet connection.',
    footerText: 'Husband & Wife Marriage Age Calculator — All calculations run locally on your device. No personal dates or ages are ever sent to any server.',

    calculatedAge: 'Calculated Age',
    birthInfo: 'Birth Info',
    nextBirthday: 'Next Birthday',
    turning: 'Turning',

    toastCopied: 'Results copied to clipboard.',
    toastSaved: 'Saved to local history.',
    toastSwapped: 'Husband & Wife details swapped.',
    toastReset: 'All fields have been reset.',
    toastInstallTip: 'In Chrome or Edge, use the browser menu → "Install app" / "Add to Home screen".',
    toastDownloaded: 'Summary report downloaded.',

    errRequiredFields: 'Please fill in all required ages or years before calculating.',
    errInvalidMonths: 'Months must be a whole number between 0 and 11.',
    errMonthsRange: 'Months must be between 0 and 11.',
    errAgeRange: 'Please enter valid ages between 0 and 130 years.',
    errKnownGreaterHusband: "Husband's known marriage age cannot be greater than his current age.",
    errKnownGreaterWife: "Wife's known marriage age cannot be greater than her current age.",
    errNegativeWifeMarriage: "Invalid input: Wife's calculated marriage age would be negative. Please check both current ages and the known marriage age.",
    errNegativeHusbandMarriage: "Invalid input: Husband's calculated marriage age would be negative. Please check both current ages and the known marriage age.",
    errInvalidDate: 'Please enter valid dates in DD-MM-YYYY format (check leap years and month lengths).',
    errMarriageAfterRef: 'Marriage date cannot be later than the reference date.',
    errHusbandDOBAfterRef: "Husband's date of birth cannot be later than the reference date.",
    errWifeDOBAfterRef: "Wife's date of birth cannot be later than the reference date.",
    errHusbandDOBAfterMarriage: "Husband's date of birth cannot be later than the marriage date.",
    errWifeDOBAfterMarriage: "Wife's date of birth cannot be later than the marriage date.",
    errBirthYearRange: 'Please enter a valid birth year between 1850 and the reference year.',
    errMarriageYearInvalid: 'Marriage year must be between 1850 and the reference year.',
    errChildYearInvalid: "Eldest child's birth year must be between 1850 and the reference year.",
    errGapRange: 'Years married before eldest child must be between 0 and 30.',
    errChildAgeInvalid: "Please enter a valid age for the eldest child.",
    errDayNeedsMonth: 'Please select a birth month before entering a birth day.',
    errDOBAfterRef: 'Date of birth cannot be later than the reference date.'
  },
  or: {
    appTitle: 'ବିବାହ ବୟସ କ୍ୟାଲକୁଲେଟର',
    appSubtitle: 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀ ବୟସ ବିଶ୍ଳେଷଣ',
    appTagline: '୧୦୦% ଅଫଲାଇନ୍ · ସମ୍ପୂର୍ଣ୍ଣ ବ୍ୟକ୍ତିଗତ · ଭାରତୀୟ ତାରିଖ (DD-MM-YYYY)',
    navCalculator: 'କ୍ୟାଲକୁଲେଟର',
    navResults: 'ଫଳାଫଳ',
    installApp: 'ଆପ୍ ଇନଷ୍ଟଲ୍',
    installed: 'ଇନଷ୍ଟଲ୍ ହୋଇଛି',
    tabA: 'ପଦ୍ଧତି A · ବର୍ତ୍ତମାନ ବୟସ',
    tabB: 'ପଦ୍ଧତି B · ସଠିକ୍ ତାରିଖ',
    tabC: 'ପଦ୍ଧତି C · ବିବାହ ବର୍ଷ',
    tabAge: 'ବୟସ କ୍ୟାଲକୁଲେଟର',
    tabAShort: 'ବର୍ତ୍ତମାନ ବୟସ',
    tabBShort: 'ସଠିକ୍ ତାରିଖ',
    tabCShort: 'ବିବାହ ବର୍ଷ',
    tabAgeShort: 'ବୟସ ଟୁଲ୍',

    methodATitle: 'ବର୍ତ୍ତମାନ ବୟସ + ଜଣାଶୁଣା ବିବାହ ବୟସ',
    methodADesc: 'ଉଭୟଙ୍କ ବର୍ତ୍ତମାନ ବୟସ ଏବଂ ଜଣଙ୍କର ବିବାହ ବୟସ ଦିଅନ୍ତୁ, ଅନ୍ୟଜଣଙ୍କର ବିବାହ ବୟସ ଜାଣିବା ପାଇଁ ।',
    methodBTitle: 'ଜନ୍ମ ତାରିଖ + ବିବାହ ତାରିଖ',
    methodBDesc: 'ବର୍ଷ, ମାସ ଓ ଦିନରେ ସଠିକ୍ ହିସାବ ପାଇଁ ଜନ୍ମ ତାରିଖ ଓ ବିବାହ ତାରିଖ ଦିଅନ୍ତୁ ।',
    methodCTitle: 'ବିବାହ ବର୍ଷ + ବର୍ତ୍ତମାନ ବୟସ',
    methodCDesc: 'ବିବାହ ବର୍ଷ କିମ୍ବା ବଡ଼ ସନ୍ତାନର ଜନ୍ମ ବର୍ଷ / ବୟସ ଦ୍ୱାରା ବିବାହ ବୟସ ଆକଳନ କରନ୍ତୁ ।',
    ageToolTitle: 'ବୟସ କ୍ୟାଲକୁଲେଟର',
    ageToolDesc: 'କେବଳ ଜନ୍ମ ବର୍ଷ, ମାସ କିମ୍ବା ସମ୍ପୂର୍ଣ୍ଣ ତାରିଖ ଦେଇ ବୟସ ଜାଣନ୍ତୁ ।',

    husband: 'ସ୍ୱାମୀ',
    wife: 'ସ୍ତ୍ରୀ',
    husbandUpper: 'ସ୍ୱାମୀ',
    wifeUpper: 'ସ୍ତ୍ରୀ',
    husbandCurrentAge: 'ସ୍ୱାମୀଙ୍କ ବର୍ତ୍ତମାନ ବୟସ',
    wifeCurrentAge: 'ସ୍ତ୍ରୀଙ୍କ ବର୍ତ୍ତମାନ ବୟସ',
    husbandDOB: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ତାରିଖ',
    wifeDOB: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ତାରିଖ',
    husbandBirthYear: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ବର୍ଷ',
    wifeBirthYear: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ବର୍ଷ',
    marriageDate: 'ବିବାହ ତାରିଖ',
    marriageYear: 'ବିବାହ ବର୍ଷ',
    whoseKnown: 'କାହାର ବିବାହ ବୟସ ଜଣା ଅଛି?',
    knownMarriageAge: 'ଜଣାଶୁଣା ବିବାହ ବୟସ',
    years: 'ବର୍ଷ',
    monthsOpt: 'ମାସ (ଐଚ୍ଛିକ)',
    months: 'ମାସ',
    days: 'ଦିନ',
    coupleInput: 'ଦମ୍ପତି ତଥ୍ୟ',
    currentAgeOpt: 'ବର୍ତ୍ତମାନ ବୟସ',
    birthYearOpt: 'ଜନ୍ମ ବର୍ଷ',
    sourceOpt: 'ହିସାବର ଆଧାର',
    eldestChildOpt: 'ବଡ଼ ସନ୍ତାନ',
    childInputOpt: 'ବଡ଼ ସନ୍ତାନ ତଥ୍ୟ',
    childBirthYear: 'ବଡ଼ ସନ୍ତାନର ଜନ୍ମ ବର୍ଷ',
    childCurrentAge: 'ବଡ଼ ସନ୍ତାନର ବର୍ତ୍ତମାନ ବୟସ',
    childGapLabel: 'ବଡ଼ ସନ୍ତାନ ପୂର୍ବରୁ ବିବାହ ବର୍ଷ',
    childGapHelp: 'ସାଧାରଣତଃ ୧ ବର୍ଷ । ବିବାହ ବର୍ଷରେ ଜନ୍ମ ହୋଇଥିଲେ ୦ ଦିଅନ୍ତୁ ।',
    refDateLabel: 'ରେଫରେନ୍ସ / ଆଜିର ତାରିଖ',
    changeRefDate: 'ରେଫରେନ୍ସ ତାରିଖ ବଦଳାନ୍ତୁ',
    hideRefDate: 'ରେଫରେନ୍ସ ତାରିଖ ଲୁଚାନ୍ତୁ',
    useToday: 'ଆଜିର ତାରିଖ',
    lock: 'ଲକ୍',
    unlock: 'ଅନଲକ୍',
    lockedNote: 'ଏକାଧିକ ହିସାବ ପାଇଁ ରେଫରେନ୍ସ ତାରିଖ ଲକ୍ ହୋଇଛି ।',
    birthYear: 'ଜନ୍ମ ବର୍ଷ',
    birthMonthOpt: 'ଜନ୍ମ ମାସ (ଐଚ୍ଛିକ)',
    birthDayOpt: 'ଜନ୍ମ ଦିନ (ଐଚ୍ଛିକ)',
    optional: 'ଐଚ୍ଛିକ',
    dateHint: 'ଫର୍ମାଟ୍: DD-MM-YYYY',

    btnCalculate: 'ହିସାବ କରନ୍ତୁ',
    btnSwap: 'ଅଦଳବଦଳ',
    btnReset: 'ରିସେଟ୍',
    btnCopy: 'କପି',
    btnShare: 'ସେୟାର',
    btnPrint: 'ପ୍ରିଣ୍ଟ ରିପୋର୍ଟ',
    btnDownloadTxt: 'ସାରାଂଶ ଡାଉନଲୋଡ୍',
    btnSave: 'ସେଭ୍ କରନ୍ତୁ',
    btnEdit: 'ସମ୍ପାଦନ',
    btnClearAll: 'ସବୁ ସଫା କରନ୍ତୁ',
    btnOpen: 'ଖୋଲନ୍ତୁ',

    resultsTitle: 'ବିବାହ ବୟସ ଫଳାଫଳ',
    emptyTitle: 'ତଥ୍ୟ ଦିଅନ୍ତୁ ଏବଂ ହିସାବ କରନ୍ତୁ',
    emptyDesc: 'ଗୋଟିଏ ପଦ୍ଧତି ବାଛନ୍ତୁ ଏବଂ ବୟସ କିମ୍ବା ତାରିଖ ଦେଇ ହିସାବ କରନ୍ତୁ ବଟନ୍ ଦବାନ୍ତୁ ।',

    exactBadge: 'ସଠିକ୍ କ୍ୟାଲେଣ୍ଡର ହିସାବ',
    exactExplain: 'ଲିପ୍ ଇୟର୍ ଏବଂ ସଠିକ୍ ଜନ୍ମଦିନ ସମୟ ସହ ଗଣନା କରାଯାଇଛି ।',
    estBadge: 'ଆନୁମାନିକ ହିସାବ',
    estExplain: 'କେବଳ ବର୍ଷ ଆଧାରିତ ହିସାବରେ ଜନ୍ମଦିନ ତାରିଖ ନଥିବାରୁ ±୧ ବର୍ଷ ପାର୍ଥକ୍ୟ ହୋଇପାରେ ।',
    estMonthsExplain: 'ବର୍ଷ ଓ ମାସ ଆଧାରିତ ଆନୁମାନିକ ହିସାବ ।',

    ageAtMarriage: 'ବିବାହ ସମୟରେ ବୟସ',
    ageOnRefDate: 'ରେଫରେନ୍ସ ତାରିଖରେ ବୟସ',
    estBirthYear: 'ଆନୁ. ଜନ୍ମ ବର୍ଷ',
    bornOn: 'ଜନ୍ମ ବାର',
    marriedOn: 'ବିବାହ ବାର',
    totalDays: 'ମୋଟ ଦିନ',
    totalMonths: 'ମୋଟ ମାସ',

    summaryTitle: 'ବିବାହ ସାରାଂଶ',
    ageDiffAtMarriage: 'ବିବାହ ସମୟରେ ବୟସ ପାର୍ଥକ୍ୟ',
    currentAgeDiff: 'ବର୍ତ୍ତମାନ ବୟସ ପାର୍ଥକ୍ୟ',
    marriageDuration: 'ବିବାହ ଅବଧି',
    marriageDateLbl: 'ବିବାହ ତାରିଖ',
    approxMarriageYear: 'ଆନୁ. ବିବାହ ବର୍ଷ',
    nextAnniversary: 'ଆଗାମୀ ବିବାହ ବାର୍ଷିକୀ',
    daysLeft: 'ଦିନ ବାକି',
    happyAnniversary: 'ଆଜି ବିବାହ ବାର୍ଷିକୀ!',
    calcBasis: 'ହିସାବ ପଦ୍ଧତି',
    husbandOlder: 'ସ୍ୱାମୀ ବଡ଼',
    wifeOlder: 'ସ୍ତ୍ରୀ ବଡ଼',
    sameAge: 'ସମାନ ବୟସ',

    comparisonTitle: 'ବିବାହ ସମୟରେ ବୟସ ତୁଳନା',
    timelineTitle: 'ଜୀବନ ଓ ବିବାହ ସମୟରେଖା',
    beforeMarriage: 'ବିବାହ ବୟସ',
    afterMarriage: 'ବିବାହ ଅବଧି',

    warnHusbandUnder18: 'ସୂଚନା: ସ୍ୱାମୀଙ୍କ ଆକଳିତ ବିବାହ ବୟସ ୧୮ ବର୍ଷରୁ କମ୍ ଅଟେ ।',
    warnWifeUnder18: 'ସୂଚନା: ସ୍ତ୍ରୀଙ୍କ ଆକଳିତ ବିବାହ ବୟସ ୧୮ ବର୍ଷରୁ କମ୍ ଅଟେ ।',

    recentTitle: 'ସାମ୍ପ୍ରତିକ ହିସାବ (ଲୋକାଲ୍)',
    recentEmpty: 'ସେଭ୍ କରାଯାଇଥିବା ହିସାବ ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ସୁରକ୍ଷିତ ରହେ ।',
    offlineTitle: 'ଅଫଲାଇନ୍ ବ୍ୟବହାର କରନ୍ତୁ',
    offlineDesc: 'ଫୋନ୍ କିମ୍ବା କମ୍ପ୍ୟୁଟରରେ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ — ବିନା ଇଣ୍ଟରନେଟରେ କାମ କରେ ।',
    footerText: 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀ ବିବାହ ବୟସ କ୍ୟାଲକୁଲେଟର — ସମସ୍ତ ହିସାବ ଆପଣଙ୍କ ଡିଭାଇସରେ ହୁଏ ।',

    calculatedAge: 'ହିସାବ ହୋଇଥିବା ବୟସ',
    birthInfo: 'ଜନ୍ମ ତଥ୍ୟ',
    nextBirthday: 'ଆଗାମୀ ଜନ୍ମଦିନ',
    turning: 'ପୂରିବ',

    toastCopied: 'ଫଳାଫଳ କ୍ଲିପବୋର୍ଡରେ କପି ହୋଇଛି ।',
    toastSaved: 'ଲୋକାଲ୍ ଇତିହାସରେ ସେଭ୍ ହୋଇଛି ।',
    toastSwapped: 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀଙ୍କ ତଥ୍ୟ ଅଦଳବଦଳ ହୋଇଛି ।',
    toastReset: 'ସବୁ କ୍ଷେତ୍ର ରିସେଟ୍ ହୋଇଛି ।',
    toastInstallTip: 'Chrome କିମ୍ବା Edge ମେନୁରୁ "Install app" ବାଛନ୍ତୁ ।',
    toastDownloaded: 'ସାରାଂଶ ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ ହୋଇଛି ।',

    errRequiredFields: 'ଦୟାକରି ସମସ୍ତ ଆବଶ୍ୟକୀୟ ବୟସ ବା ବର୍ଷ ଦିଅନ୍ତୁ ।',
    errInvalidMonths: 'ମାସ ୦ ରୁ ୧୧ ମଧ୍ୟରେ ହେବା ଆବଶ୍ୟକ ।',
    errMonthsRange: 'ମାସ ୦ ରୁ ୧୧ ମଧ୍ୟରେ ହେବା ଆବଶ୍ୟକ ।',
    errAgeRange: 'ଦୟାକରି ୦ ରୁ ୧୩୦ ମଧ୍ୟରେ ସଠିକ୍ ବୟସ ଦିଅନ୍ତୁ ।',
    errKnownGreaterHusband: 'ସ୍ୱାମୀଙ୍କ ବିବାହ ବୟସ ତାଙ୍କ ବର୍ତ୍ତମାନ ବୟସରୁ ଅଧିକ ହୋଇପାରିବ ନାହିଁ ।',
    errKnownGreaterWife: 'ସ୍ତ୍ରୀଙ୍କ ବିବାହ ବୟସ ତାଙ୍କ ବର୍ତ୍ତମାନ ବୟସରୁ ଅଧିକ ହୋଇପାରିବ ନାହିଁ ।',
    errNegativeWifeMarriage: 'ଅବୈଧ ତଥ୍ୟ: ସ୍ତ୍ରୀଙ୍କ ବିବାହ ବୟସ ନେଗେଟିଭ୍ ହେଉଛି । ଦୟାକରି ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ ।',
    errNegativeHusbandMarriage: 'ଅବୈଧ ତଥ୍ୟ: ସ୍ୱାମୀଙ୍କ ବିବାହ ବୟସ ନେଗେଟିଭ୍ ହେଉଛି । ଦୟାକରି ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ ।',
    errInvalidDate: 'ଦୟାକରି DD-MM-YYYY ଫର୍ମାଟରେ ସଠିକ୍ ତାରିଖ ଦିଅନ୍ତୁ ।',
    errMarriageAfterRef: 'ବିବାହ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।',
    errHusbandDOBAfterRef: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।',
    errWifeDOBAfterRef: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।',
    errHusbandDOBAfterMarriage: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ତାରିଖ ବିବାହ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।',
    errWifeDOBAfterMarriage: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ତାରିଖ ବିବାହ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।',
    errBirthYearRange: 'ଦୟାକରି ୧୮୫୦ ରୁ ରେଫରେନ୍ସ ବର୍ଷ ମଧ୍ୟରେ ସଠିକ୍ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ ।',
    errMarriageYearInvalid: 'ବିବାହ ବର୍ଷ ୧୮୫୦ ରୁ ରେଫରେନ୍ସ ବର୍ଷ ମଧ୍ୟରେ ହେବା ଆବଶ୍ୟକ ।',
    errChildYearInvalid: 'ବଡ଼ ସନ୍ତାନର ଜନ୍ମ ବର୍ଷ ୧୮୫୦ ରୁ ରେଫରେନ୍ସ ବର୍ଷ ମଧ୍ୟରେ ହେବା ଆବଶ୍ୟକ ।',
    errGapRange: 'ପାର୍ଥକ୍ୟ ବର୍ଷ ୦ ରୁ ୩୦ ମଧ୍ୟରେ ହେବା ଆବଶ୍ୟକ ।',
    errChildAgeInvalid: 'ବଡ଼ ସନ୍ତାନର ସଠିକ୍ ବୟସ ଦିଅନ୍ତୁ ।',
    errDayNeedsMonth: 'ଦିନ ଦେବା ପୂର୍ବରୁ ଦୟାକରି ଜନ୍ମ ମାସ ବାଛନ୍ତୁ ।',
    errDOBAfterRef: 'ଜନ୍ମ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ ।'
  }
};


// --- app.js ---
/**
 * Husband & Wife Marriage Age Calculator — UI Controller
 */

const STORAGE_KEYS = {
  lang: 'mac_lang_v2',
  tab: 'mac_tab_v2',
  history: 'mac_history_v2',
  ageRefLock: 'mac_age_ref_lock_v2'
};

const state = {
  lang: localStorage.getItem(STORAGE_KEYS.lang) === 'or' ? 'or' : 'en',
  activeTab: ['A', 'B', 'C', 'AGE'].includes(localStorage.getItem(STORAGE_KEYS.tab))
    ? localStorage.getItem(STORAGE_KEYS.tab)
    : 'A',
  knownPartner: 'husband',
  aInputType: 'age', // 'age' | 'birthYear'
  coupleInputType: 'age', // 'age' | 'birthYear'
  cSourceGroup: 'year', // 'year' | 'child'
  childType: 'childYear', // 'childYear' | 'childAge'
  ageRefLocked: localStorage.getItem(STORAGE_KEYS.ageRefLock) === '1',
  lastResult: null,
  lastInputSnapshot: null,
  lastAgeResult: null,
  deferredPrompt: null,
  history: loadHistory()
};

const $ = (id) => document.getElementById(id);

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history.slice(0, 12)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

function showError(msg, bannerId = 'errorBanner') {
  const el = $(bannerId);
  el.textContent = msg;
  el.classList.remove('hidden');
}

function clearError(bannerId = 'errorBanner') {
  const el = $(bannerId);
  el.textContent = '';
  el.classList.add('hidden');
}

function getSharedRefDate() {
  const parsed = parseDateInput($('sharedRefDate').value);
  return parsed || getTodayYMD();
}

function getAgeToolRefDate() {
  const parsed = parseDateInput($('age-ref').value);
  return parsed || getTodayYMD();
}

function updateDatePreview(inputId, previewId) {
  const parsed = parseDateInput($(inputId).value);
  const el = $(previewId);
  if (!el) return;
  el.textContent = parsed ? `${formatDDMMYYYY(parsed)} · ${formatLongDate(parsed, state.lang)}` : t('dateHint');
}

function updateRefBadge() {
  const ref = getSharedRefDate();
  $('refBadge').textContent = formatDDMMYYYY(ref);
  $('sharedRefPreview').textContent = `${formatDDMMYYYY(ref)} · ${formatLongDate(ref, state.lang)}`;
}

function populateMonthDropdown() {
  const sel = $('age-bm');
  const currentVal = sel.value;
  const months = state.lang === 'or' ? MONTHS_OR : MONTHS_EN;
  sel.innerHTML = `<option value="">${t('optional')}</option>` +
    months.map((name, i) => `<option value="${i + 1}">${i + 1} · ${name}</option>`).join('');
  sel.value = currentVal;
}

function updateKnownLabel() {
  const who = state.knownPartner === 'husband' ? t('husband') : t('wife');
  $('a-known-label').textContent = `${t('knownMarriageAge')} (${who})`;
}

function applyTranslations() {
  document.documentElement.lang = state.lang === 'or' ? 'or' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key);
  });
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  updateKnownLabel();
  populateMonthDropdown();
  updateRefBadge();
  updateDatePreview('b-h-dob', 'b-h-dob-preview');
  updateDatePreview('b-w-dob', 'b-w-dob-preview');
  updateDatePreview('b-m-date', 'b-m-date-preview');
  updateLockUI();
  renderHistory();
  if (state.lastResult) renderCoupleResult(state.lastResult);
  if (state.lastAgeResult) renderAgeResult(state.lastAgeResult);
}

function switchTab(tabId) {
  state.activeTab = tabId;
  localStorage.setItem(STORAGE_KEYS.tab, tabId);
  clearError('errorBanner');
  clearError('ageErrorBanner');

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const isActive = btn.dataset.tab === tabId;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  if (tabId === 'AGE') {
    $('coupleWorkspace').classList.add('hidden');
    $('ageToolWorkspace').classList.remove('hidden');
  } else {
    $('coupleWorkspace').classList.remove('hidden');
    $('ageToolWorkspace').classList.add('hidden');
    ['A', 'B', 'C'].forEach((id) => {
      $(`panel-${id}`).classList.toggle('hidden', id !== tabId);
    });
  }
}

function updateSegmentButtons(selector, attr, activeValue) {
  document.querySelectorAll(selector).forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute(attr) === activeValue);
  });
}

function updateLockUI() {
  const locked = state.ageRefLocked;
  $('age-ref').disabled = locked;
  $('ageTodayBtn').disabled = locked;
  $('ageLockBtn').textContent = locked ? t('unlock') : t('lock');
  $('ageLockedMsg').classList.toggle('hidden', !locked);
}

function formatAgeParts(age, includeDays = true) {
  if (!age) return '—';
  const parts = [`${age.years} ${state.lang === 'or' ? 'ବର୍ଷ' : (age.years === 1 ? 'yr' : 'yrs')}`];
  if (age.months !== null && age.months !== undefined) {
    parts.push(`${age.months} ${state.lang === 'or' ? 'ମାସ' : (age.months === 1 ? 'mo' : 'mos')}`);
  }
  if (includeDays && age.days !== null && age.days !== undefined) {
    parts.push(`${age.days} ${state.lang === 'or' ? 'ଦିନ' : (age.days === 1 ? 'day' : 'days')}`);
  }
  return parts.join(' · ');
}

function formatAgeVerbose(age) {
  if (!age) return '—';
  const parts = [`${age.years} ${state.lang === 'or' ? 'ବର୍ଷ' : (age.years === 1 ? 'year' : 'years')}`];
  if (age.months !== null && age.months !== undefined && (age.months > 0 || age.days !== null)) {
    parts.push(`${age.months} ${state.lang === 'or' ? 'ମାସ' : (age.months === 1 ? 'month' : 'months')}`);
  }
  if (age.days !== null && age.days !== undefined) {
    parts.push(`${age.days} ${state.lang === 'or' ? 'ଦିନ' : (age.days === 1 ? 'day' : 'days')}`);
  }
  return parts.join(', ');
}

function buildInputSnapshot() {
  return {
    tab: state.activeTab,
    aInputType: state.aInputType,
    knownPartner: state.knownPartner,
    coupleInputType: state.coupleInputType,
    cSourceGroup: state.cSourceGroup,
    childType: state.childType,
    sharedRefDate: $('sharedRefDate').value,
    fields: {
      'a-h-years': $('a-h-years').value,
      'a-h-months': $('a-h-months').value,
      'a-w-years': $('a-w-years').value,
      'a-w-months': $('a-w-months').value,
      'a-h-by': $('a-h-by').value,
      'a-w-by': $('a-w-by').value,
      'a-k-years': $('a-k-years').value,
      'a-k-months': $('a-k-months').value,
      'b-h-dob': $('b-h-dob').value,
      'b-w-dob': $('b-w-dob').value,
      'b-m-date': $('b-m-date').value,
      'c-h-years': $('c-h-years').value,
      'c-h-months': $('c-h-months').value,
      'c-w-years': $('c-w-years').value,
      'c-w-months': $('c-w-months').value,
      'c-h-by': $('c-h-by').value,
      'c-w-by': $('c-w-by').value,
      'c-m-year': $('c-m-year').value,
      'c-child-by': $('c-child-by').value,
      'c-child-years': $('c-child-years').value,
      'c-child-months': $('c-child-months').value,
      'c-child-gap': $('c-child-gap').value
    }
  };
}

function restoreInputSnapshot(snap) {
  if (!snap) return;
  state.aInputType = snap.aInputType || 'age';
  state.knownPartner = snap.knownPartner || 'husband';
  state.coupleInputType = snap.coupleInputType || 'age';
  state.cSourceGroup = snap.cSourceGroup || 'year';
  state.childType = snap.childType || 'childYear';

  updateSegmentButtons('[data-a-input]', 'data-a-input', state.aInputType);
  updateSegmentButtons('[data-known]', 'data-known', state.knownPartner);
  updateSegmentButtons('[data-couple-input]', 'data-couple-input', state.coupleInputType);
  updateSegmentButtons('[data-c-source]', 'data-c-source', state.cSourceGroup);
  updateSegmentButtons('[data-child-type]', 'data-child-type', state.childType);

  $('a-age-inputs').classList.toggle('hidden', state.aInputType !== 'age');
  $('a-birthyear-inputs').classList.toggle('hidden', state.aInputType !== 'birthYear');
  $('c-age-inputs').classList.toggle('hidden', state.coupleInputType !== 'age');
  $('c-birthyear-inputs').classList.toggle('hidden', state.coupleInputType !== 'birthYear');
  $('c-source-year').classList.toggle('hidden', state.cSourceGroup !== 'year');
  $('c-source-child').classList.toggle('hidden', state.cSourceGroup !== 'child');
  $('c-child-year-wrap').classList.toggle('hidden', state.childType !== 'childYear');
  $('c-child-age-wrap').classList.toggle('hidden', state.childType !== 'childAge');

  if (snap.sharedRefDate) $('sharedRefDate').value = snap.sharedRefDate;
  Object.entries(snap.fields || {}).forEach(([id, val]) => {
    if ($(id)) $(id).value = val;
  });

  updateKnownLabel();
  updateRefBadge();
  updateDatePreview('b-h-dob', 'b-h-dob-preview');
  updateDatePreview('b-w-dob', 'b-w-dob-preview');
  updateDatePreview('b-m-date', 'b-m-date-preview');
  switchTab(snap.tab || 'A');
}

function runCoupleCalculation() {
  clearError('errorBanner');
  const ref = getSharedRefDate();
  let res;

  if (state.activeTab === 'A') {
    res = calculateFromCurrentAge({
      inputType: state.aInputType,
      husbandYears: $('a-h-years').value,
      husbandMonths: $('a-h-months').value,
      wifeYears: $('a-w-years').value,
      wifeMonths: $('a-w-months').value,
      husbandBirthYear: $('a-h-by').value,
      wifeBirthYear: $('a-w-by').value,
      knownPartner: state.knownPartner,
      knownMarriageYears: $('a-k-years').value,
      knownMarriageMonths: $('a-k-months').value,
      referenceDate: ref
    });
  } else if (state.activeTab === 'B') {
    res = calculateFromExactDates({
      husbandDOB: $('b-h-dob').value,
      wifeDOB: $('b-w-dob').value,
      marriageDate: $('b-m-date').value,
      referenceDate: ref
    });
  } else {
    const sourceType = state.cSourceGroup === 'year' ? 'year' : state.childType;
    res = calculateFromMarriageYear({
      coupleInputType: state.coupleInputType,
      husbandYears: $('c-h-years').value,
      husbandMonths: $('c-h-months').value,
      wifeYears: $('c-w-years').value,
      wifeMonths: $('c-w-months').value,
      husbandBirthYear: $('c-h-by').value,
      wifeBirthYear: $('c-w-by').value,
      sourceType,
      marriageYear: $('c-m-year').value,
      childBirthYear: $('c-child-by').value,
      childYears: $('c-child-years').value,
      childMonths: $('c-child-months').value,
      childGapYears: $('c-child-gap').value,
      referenceDate: ref
    });
  }

  if (!res.ok) {
    showError(t(res.errorKey), 'errorBanner');
    return;
  }

  state.lastResult = res;
  state.lastInputSnapshot = buildInputSnapshot();
  renderCoupleResult(res);

  if (window.innerWidth <= 920) {
    $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function buildResultSummaryText(res) {
  const lines = [
    `=== ${t('appTitle')} ===`,
    res.isExact ? t('exactBadge') : t('estBadge'),
    `${t('refDateLabel')}: ${formatDDMMYYYY(res.referenceDate)} (${formatLongDate(res.referenceDate, state.lang)})`,
    '',
    `${t('husband')}:`,
    `  ${t('ageAtMarriage')}: ${formatAgeVerbose(res.husband.marriage)}`,
    `  ${t('ageOnRefDate')}: ${formatAgeVerbose(res.husband.current)}`,
    `${t('wife')}:`,
    `  ${t('ageAtMarriage')}: ${formatAgeVerbose(res.wife.marriage)}`,
    `  ${t('ageOnRefDate')}: ${formatAgeVerbose(res.wife.current)}`,
    '',
    `${t('ageDiffAtMarriage')}: ${formatAgeVerbose(res.ageDiffAtMarriage)} (${res.olderPartner === 'husband' ? t('husbandOlder') : res.olderPartner === 'wife' ? t('wifeOlder') : t('sameAge')})`,
    `${t('marriageDuration')}: ${formatAgeVerbose(res.marriageDuration)}`,
    res.marriageDate
      ? `${t('marriageDateLbl')}: ${formatDDMMYYYY(res.marriageDate)} (${formatLongDate(res.marriageDate, state.lang)})`
      : `${t('approxMarriageYear')}: ~${res.approxMarriageYear}`,
    `${t('calcBasis')}: ${res.formula}`
  ];
  return lines.join('\n');
}

function renderCoupleResult(res) {
  $('resultEmpty').classList.add('hidden');
  const container = $('resultContent');
  container.classList.remove('hidden');

  const explainText = res.isExact
    ? t('exactExplain')
    : (res.hasMonths ? t('estMonthsExplain') : t('estExplain'));

  const olderLabel = res.olderPartner === 'husband'
    ? t('husbandOlder')
    : (res.olderPartner === 'wife' ? t('wifeOlder') : t('sameAge'));

  const maxMarriageAge = Math.max(res.husband.marriage.years + (res.husband.marriage.months || 0) / 12, res.wife.marriage.years + (res.wife.marriage.months || 0) / 12, 1);
  const hMarPct = Math.round(((res.husband.marriage.years + (res.husband.marriage.months || 0) / 12) / maxMarriageAge) * 100);
  const wMarPct = Math.round(((res.wife.marriage.years + (res.wife.marriage.months || 0) / 12) / maxMarriageAge) * 100);

  const maxCurrentAge = Math.max(res.husband.current.years + (res.husband.current.months || 0) / 12, res.wife.current.years + (res.wife.current.months || 0) / 12, 1);
  const hLifeMarPct = Math.round(((res.husband.marriage.years + (res.husband.marriage.months || 0) / 12) / maxCurrentAge) * 100);
  const hLifeDurPct = Math.round(((res.marriageDuration.years + (res.marriageDuration.months || 0) / 12) / maxCurrentAge) * 100);
  const wLifeMarPct = Math.round(((res.wife.marriage.years + (res.wife.marriage.months || 0) / 12) / maxCurrentAge) * 100);
  const wLifeDurPct = Math.round(((res.marriageDuration.years + (res.marriageDuration.months || 0) / 12) / maxCurrentAge) * 100);

  const warningsHtml = res.warnings
    .map((key) => `<div class="alert alert-warn">${t(key)}</div>`)
    .join('');

  const anniversaryHtml = res.anniversary
    ? `<div class="kpi-item">
        <div class="k-label">${t('nextAnniversary')}</div>
        <div class="k-value">${formatDDMMYYYY(res.anniversary.date)}</div>
        <div class="k-sub">${res.anniversary.isToday ? t('happyAnniversary') : `${res.anniversary.daysRemaining.toLocaleString()} ${t('daysLeft')}`}</div>
      </div>`
    : '';

  container.innerHTML = `
    <div class="result-animate">
      <div class="result-header">
        <h2>${t('resultsTitle')}</h2>
        <span class="badge ${res.isExact ? 'badge-exact' : 'badge-est'}">
          ${res.isExact ? '✓ ' : '~ '}${res.isExact ? t('exactBadge') : t('estBadge')}
        </span>
      </div>

      <div class="alert ${res.isExact ? 'alert-exact' : 'alert-approx'}">${explainText}</div>
      ${warningsHtml}

      <div class="spouse-grid">
        <article class="spouse-card husband">
          <div class="spouse-card-head">
            <span>${t('husbandUpper')}</span>
            <span>${res.husband.dob ? formatDDMMYYYY(res.husband.dob) : `~${res.husband.approxBirthYear}`}</span>
          </div>
          <div class="spouse-card-body">
            <div class="stat-kicker">${t('ageAtMarriage')}</div>
            <div class="hero-age">${res.husband.marriage.years} <small style="font-size:0.95rem;font-weight:700">${state.lang === 'or' ? 'ବର୍ଷ' : 'yrs'}</small></div>
            <div class="age-detail">${formatAgeParts(res.husband.marriage)}</div>
            ${res.husband.marriage.totalDays !== null ? `<div class="sub-stat-row"><span>${t('totalDays')}</span><strong>${res.husband.marriage.totalDays.toLocaleString()}</strong></div>` : ''}
            <hr class="mini-divider" />
            <div class="sub-stat-row"><span>${t('ageOnRefDate')}</span><strong>${formatAgeParts(res.husband.current, false)}</strong></div>
            ${res.husband.dob ? `<div class="sub-stat-row"><span>${t('bornOn')}</span><strong>${getWeekdayName(res.husband.dob, state.lang)}</strong></div>` : ''}
          </div>
        </article>

        <article class="spouse-card wife">
          <div class="spouse-card-head">
            <span>${t('wifeUpper')}</span>
            <span>${res.wife.dob ? formatDDMMYYYY(res.wife.dob) : `~${res.wife.approxBirthYear}`}</span>
          </div>
          <div class="spouse-card-body">
            <div class="stat-kicker">${t('ageAtMarriage')}</div>
            <div class="hero-age">${res.wife.marriage.years} <small style="font-size:0.95rem;font-weight:700">${state.lang === 'or' ? 'ବର୍ଷ' : 'yrs'}</small></div>
            <div class="age-detail">${formatAgeParts(res.wife.marriage)}</div>
            ${res.wife.marriage.totalDays !== null ? `<div class="sub-stat-row"><span>${t('totalDays')}</span><strong>${res.wife.marriage.totalDays.toLocaleString()}</strong></div>` : ''}
            <hr class="mini-divider" />
            <div class="sub-stat-row"><span>${t('ageOnRefDate')}</span><strong>${formatAgeParts(res.wife.current, false)}</strong></div>
            ${res.wife.dob ? `<div class="sub-stat-row"><span>${t('bornOn')}</span><strong>${getWeekdayName(res.wife.dob, state.lang)}</strong></div>` : ''}
          </div>
        </article>
      </div>

      <div class="summary-box">
        <h3>${t('summaryTitle')}</h3>
        <div class="kpi-grid">
          <div class="kpi-item">
            <div class="k-label">${t('ageDiffAtMarriage')}</div>
            <div class="k-value">${formatAgeParts(res.ageDiffAtMarriage)}</div>
            <div class="k-sub">${olderLabel}</div>
          </div>
          <div class="kpi-item">
            <div class="k-label">${t('currentAgeDiff')}</div>
            <div class="k-value">${formatAgeParts(res.currentAgeDiff)}</div>
            <div class="k-sub">${olderLabel}</div>
          </div>
          <div class="kpi-item">
            <div class="k-label">${t('marriageDuration')}</div>
            <div class="k-value">${formatAgeParts(res.marriageDuration)}</div>
            ${res.marriageDuration.totalDays !== null ? `<div class="k-sub">${res.marriageDuration.totalDays.toLocaleString()} ${t('totalDays')}</div>` : ''}
          </div>
          <div class="kpi-item">
            <div class="k-label">${res.marriageDate ? t('marriageDateLbl') : t('approxMarriageYear')}</div>
            <div class="k-value">${res.marriageDate ? formatDDMMYYYY(res.marriageDate) : `~${res.approxMarriageYear}`}</div>
            <div class="k-sub">${res.marriageDate ? `${formatLongDate(res.marriageDate, state.lang)} · ${getWeekdayName(res.marriageDate, state.lang)}` : `${t('refDateLabel')}: ${formatDDMMYYYY(res.referenceDate)}`}</div>
          </div>
          ${anniversaryHtml}
          <div class="kpi-item">
            <div class="k-label">${t('calcBasis')}</div>
            <div class="k-value" style="font-size:0.88rem">${res.formula}</div>
          </div>
        </div>
      </div>

      <div class="viz-box">
        <h3>${t('comparisonTitle')}</h3>
        <div class="bar-row">
          <div class="bar-label-line">
            <span style="color:var(--purple-700)">${t('husband')}</span>
            <span>${formatAgeParts(res.husband.marriage)}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill-husband" style="width:${hMarPct}%"></div>
          </div>
        </div>
        <div class="bar-row">
          <div class="bar-label-line">
            <span style="color:var(--pink-700)">${t('wife')}</span>
            <span>${formatAgeParts(res.wife.marriage)}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill-wife" style="width:${wMarPct}%"></div>
          </div>
        </div>
      </div>

      <div class="viz-box">
        <h3>${t('timelineTitle')}</h3>
        <div class="bar-row">
          <div class="bar-label-line">
            <span>${t('husband')} (${res.husband.marriage.years}y → ${res.husband.current.years}y)</span>
            <span>${res.husband.current.years}y</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill-husband" style="width:${hLifeMarPct}%; border-radius:999px 0 0 999px"></div>
            <div class="bar-fill-married" style="width:${hLifeDurPct}%"></div>
          </div>
        </div>
        <div class="bar-row">
          <div class="bar-label-line">
            <span>${t('wife')} (${res.wife.marriage.years}y → ${res.wife.current.years}y)</span>
            <span>${res.wife.current.years}y</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill-wife" style="width:${wLifeMarPct}%; border-radius:999px 0 0 999px"></div>
            <div class="bar-fill-married" style="width:${wLifeDurPct}%"></div>
          </div>
        </div>
        <div class="legend-row">
          <span><i class="legend-dot" style="background:#7c3aed"></i>${t('husband')} · ${t('beforeMarriage')}</span>
          <span><i class="legend-dot" style="background:#db2777"></i>${t('wife')} · ${t('beforeMarriage')}</span>
          <span><i class="legend-dot" style="background:linear-gradient(90deg,#c084fc,#f472b6)"></i>${t('afterMarriage')}</span>
        </div>
      </div>

      <div class="result-actions">
        <button type="button" class="btn btn-soft btn-sm" id="actCopy">${t('btnCopy')}</button>
        <button type="button" class="btn btn-soft btn-sm" id="actShare">${t('btnShare')}</button>
        <button type="button" class="btn btn-soft btn-sm" id="actSave">${t('btnSave')}</button>
        <button type="button" class="btn btn-soft btn-sm" id="actDownload">${t('btnDownloadTxt')}</button>
        <button type="button" class="btn btn-primary btn-sm" id="actPrint">${t('btnPrint')}</button>
      </div>
    </div>
  `;

  $('actCopy').addEventListener('click', () => copyText(buildResultSummaryText(res)));
  $('actShare').addEventListener('click', () => shareText(t('appTitle'), buildResultSummaryText(res)));
  $('actPrint').addEventListener('click', () => window.print());
  $('actDownload').addEventListener('click', () => downloadReport(buildResultSummaryText(res)));
  $('actSave').addEventListener('click', () => {
    state.history.unshift({
      id: Date.now(),
      title: `H: ${res.husband.marriage.years}y · W: ${res.wife.marriage.years}y`,
      subtitle: res.marriageDate ? formatDDMMYYYY(res.marriageDate) : `~${res.approxMarriageYear}`,
      method: res.method,
      snapshot: state.lastInputSnapshot
    });
    state.history = state.history.slice(0, 12);
    saveHistory();
    renderHistory();
    showToast(t('toastSaved'));
  });
}

function renderHistory() {
  const list = $('recentList');
  const clearBtn = $('clearHistoryBtn');
  if (!state.history.length) {
    clearBtn.classList.add('hidden');
    list.innerHTML = `<p class="helper-text">${t('recentEmpty')}</p>`;
    return;
  }
  clearBtn.classList.remove('hidden');
  list.innerHTML = state.history.map((item) => `
    <div class="recent-item">
      <div>
        <div class="recent-item-title">${item.title}</div>
        <div class="recent-item-meta">Method ${item.method} · ${item.subtitle}</div>
      </div>
      <button type="button" class="btn btn-soft btn-sm" data-open-id="${item.id}">${t('btnOpen')}</button>
    </div>
  `).join('');

  list.querySelectorAll('[data-open-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = state.history.find((h) => String(h.id) === btn.dataset.openId);
      if (found && found.snapshot) {
        restoreInputSnapshot(found.snapshot);
        runCoupleCalculation();
      }
    });
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t('toastCopied'));
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(t('toastCopied'));
  }
}

async function shareText(title, text) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return;
    } catch {
      // User cancelled or share unavailable — fallback to copy
    }
  }
  await copyText(text);
}

function downloadReport(text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `marriage-age-report-${toISODate(getTodayYMD())}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(t('toastDownloaded'));
}

function handleSwap() {
  if (state.activeTab === 'A') {
    const hY = $('a-h-years').value;
    const hM = $('a-h-months').value;
    $('a-h-years').value = $('a-w-years').value;
    $('a-h-months').value = $('a-w-months').value;
    $('a-w-years').value = hY;
    $('a-w-months').value = hM;
    const hBY = $('a-h-by').value;
    $('a-h-by').value = $('a-w-by').value;
    $('a-w-by').value = hBY;
    state.knownPartner = state.knownPartner === 'husband' ? 'wife' : 'husband';
    updateSegmentButtons('[data-known]', 'data-known', state.knownPartner);
    updateKnownLabel();
  } else if (state.activeTab === 'B') {
    const h = $('b-h-dob').value;
    $('b-h-dob').value = $('b-w-dob').value;
    $('b-w-dob').value = h;
    updateDatePreview('b-h-dob', 'b-h-dob-preview');
    updateDatePreview('b-w-dob', 'b-w-dob-preview');
  } else if (state.activeTab === 'C') {
    const hY = $('c-h-years').value;
    const hM = $('c-h-months').value;
    $('c-h-years').value = $('c-w-years').value;
    $('c-h-months').value = $('c-w-months').value;
    $('c-w-years').value = hY;
    $('c-w-months').value = hM;
    const hBY = $('c-h-by').value;
    $('c-h-by').value = $('c-w-by').value;
    $('c-w-by').value = hBY;
  }
  showToast(t('toastSwapped'));
  if (state.lastResult) runCoupleCalculation();
}

function handleReset() {
  clearError('errorBanner');
  ['a-h-years', 'a-h-months', 'a-w-years', 'a-w-months', 'a-h-by', 'a-w-by', 'a-k-years', 'a-k-months',
   'b-h-dob', 'b-w-dob', 'b-m-date',
   'c-h-years', 'c-h-months', 'c-w-years', 'c-w-months', 'c-h-by', 'c-w-by',
   'c-m-year', 'c-child-by', 'c-child-years', 'c-child-months'].forEach((id) => {
    $(id).value = '';
  });
  $('c-child-gap').value = '1';
  $('sharedRefDate').value = toISODate(getTodayYMD());
  updateRefBadge();
  updateDatePreview('b-h-dob', 'b-h-dob-preview');
  updateDatePreview('b-w-dob', 'b-w-dob-preview');
  updateDatePreview('b-m-date', 'b-m-date-preview');
  state.lastResult = null;
  $('resultContent').classList.add('hidden');
  $('resultEmpty').classList.remove('hidden');
  showToast(t('toastReset'));
}

function runAgeToolCalculation() {
  clearError('ageErrorBanner');
  const res = calculateSingleAge({
    birthYear: $('age-by').value,
    birthMonth: $('age-bm').value,
    birthDay: $('age-bd').value,
    referenceDate: getAgeToolRefDate()
  });
  if (!res.ok) {
    showError(t(res.errorKey), 'ageErrorBanner');
    return;
  }
  state.lastAgeResult = res;
  renderAgeResult(res);
}

function renderAgeResult(res) {
  const card = $('ageResultCard');
  card.classList.remove('hidden');
  const dobText = res.precision === 'day'
    ? `${formatDDMMYYYY(res.dob)} (${formatLongDate(res.dob, state.lang)})`
    : (res.precision === 'month' ? `${(state.lang === 'or' ? MONTHS_OR : MONTHS_EN)[res.dob.month - 1]} ${res.dob.year}` : `${res.dob.year}`);

  card.innerHTML = `
    <div class="result-animate">
      <div class="result-header">
        <h2>${t('calculatedAge')}</h2>
        <span class="badge ${res.isExact ? 'badge-exact' : 'badge-est'}">
          ${res.isExact ? '✓ ' : '~ '}${res.isExact ? t('exactBadge') : t('estBadge')}
        </span>
      </div>
      <div class="hero-age" style="color:var(--purple-700);margin-bottom:6px">${formatAgeParts(res.age)}</div>
      <p class="helper-text" style="margin-bottom:14px">${t('refDateLabel')}: ${formatDDMMYYYY(res.referenceDate)} (${formatLongDate(res.referenceDate, state.lang)})</p>
      <div class="kpi-grid">
        <div class="kpi-item">
          <div class="k-label">${t('birthInfo')}</div>
          <div class="k-value" style="font-size:0.95rem">${dobText}</div>
        </div>
        ${res.precision === 'day' ? `
          <div class="kpi-item">
            <div class="k-label">${t('bornOn')}</div>
            <div class="k-value">${getWeekdayName(res.dob, state.lang)}</div>
          </div>
          <div class="kpi-item">
            <div class="k-label">${t('nextBirthday')}</div>
            <div class="k-value">${formatDDMMYYYY(res.nextBirthday.date)}</div>
            <div class="k-sub">${res.nextBirthday.daysRemaining.toLocaleString()} ${t('daysLeft')} · ${t('turning')} ${res.nextBirthday.turningAge}</div>
          </div>
          <div class="kpi-item">
            <div class="k-label">${t('totalDays')}</div>
            <div class="k-value">${res.age.totalDays.toLocaleString()}</div>
            <div class="k-sub">${res.age.totalMonths.toLocaleString()} ${t('totalMonths')}</div>
          </div>
        ` : `
          <div class="kpi-item">
            <div class="k-label">${t('totalMonths')}</div>
            <div class="k-value">${res.age.totalMonths.toLocaleString()}</div>
          </div>
        `}
      </div>
    </div>
  `;
}

function initEvents() {
  // Language switch
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      localStorage.setItem(STORAGE_KEYS.lang, state.lang);
      applyTranslations();
    });
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Method A input type toggle (Current Age / Birth Year)
  document.querySelectorAll('[data-a-input]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.aInputType = btn.dataset.aInput;
      updateSegmentButtons('[data-a-input]', 'data-a-input', state.aInputType);
      $('a-age-inputs').classList.toggle('hidden', state.aInputType !== 'age');
      $('a-birthyear-inputs').classList.toggle('hidden', state.aInputType !== 'birthYear');
    });
  });

  // Known partner toggle (Method A)
  document.querySelectorAll('[data-known]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.knownPartner = btn.dataset.known;
      updateSegmentButtons('[data-known]', 'data-known', state.knownPartner);
      updateKnownLabel();
    });
  });

  // Method C toggles
  document.querySelectorAll('[data-couple-input]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.coupleInputType = btn.dataset.coupleInput;
      updateSegmentButtons('[data-couple-input]', 'data-couple-input', state.coupleInputType);
      $('c-age-inputs').classList.toggle('hidden', state.coupleInputType !== 'age');
      $('c-birthyear-inputs').classList.toggle('hidden', state.coupleInputType !== 'birthYear');
    });
  });

  document.querySelectorAll('[data-c-source]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cSourceGroup = btn.dataset.cSource;
      updateSegmentButtons('[data-c-source]', 'data-c-source', state.cSourceGroup);
      $('c-source-year').classList.toggle('hidden', state.cSourceGroup !== 'year');
      $('c-source-child').classList.toggle('hidden', state.cSourceGroup !== 'child');
    });
  });

  document.querySelectorAll('[data-child-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.childType = btn.dataset.childType;
      updateSegmentButtons('[data-child-type]', 'data-child-type', state.childType);
      $('c-child-year-wrap').classList.toggle('hidden', state.childType !== 'childYear');
      $('c-child-age-wrap').classList.toggle('hidden', state.childType !== 'childAge');
    });
  });

  // Reference date accordion
  $('toggleRefBtn').addEventListener('click', () => {
    const hidden = $('refDatePanel').classList.toggle('hidden');
    $('toggleRefText').textContent = hidden ? t('changeRefDate') : t('hideRefDate');
  });

  $('sharedRefDate').addEventListener('change', updateRefBadge);
  $('useTodayBtn').addEventListener('click', () => {
    $('sharedRefDate').value = toISODate(getTodayYMD());
    updateRefBadge();
  });

  // Indian DD-MM-YYYY previews for Method B
  ['b-h-dob', 'b-w-dob', 'b-m-date'].forEach((id) => {
    $(id).addEventListener('input', () => updateDatePreview(id, `${id}-preview`));
    $(id).addEventListener('change', () => updateDatePreview(id, `${id}-preview`));
  });

  // Couple form buttons
  $('calculateBtn').addEventListener('click', runCoupleCalculation);
  $('swapBtn').addEventListener('click', handleSwap);
  $('resetBtn').addEventListener('click', handleReset);

  // Clear history
  $('clearHistoryBtn').addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistory();
  });

  // Allow Enter key inside forms to trigger Calculate
  ['panel-A', 'panel-B', 'panel-C'].forEach((id) => {
    $(id).addEventListener('submit', (e) => {
      e.preventDefault();
      runCoupleCalculation();
    });
    $(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runCoupleCalculation();
      }
    });
  });

  // Standalone Age Calculator
  $('ageCalcBtn').addEventListener('click', runAgeToolCalculation);
  $('ageTodayBtn').addEventListener('click', () => {
    $('age-ref').value = toISODate(getTodayYMD());
  });
  $('ageLockBtn').addEventListener('click', () => {
    state.ageRefLocked = !state.ageRefLocked;
    localStorage.setItem(STORAGE_KEYS.ageRefLock, state.ageRefLocked ? '1' : '0');
    updateLockUI();
  });
  $('ageResetBtn').addEventListener('click', () => {
    clearError('ageErrorBanner');
    $('age-by').value = '';
    $('age-bm').value = '';
    $('age-bd').value = '';
    if (!state.ageRefLocked) {
      $('age-ref').value = toISODate(getTodayYMD());
    }
    state.lastAgeResult = null;
    $('ageResultCard').classList.add('hidden');
  });

  // PWA Install handling
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
  });

  document.querySelectorAll('.install-trigger').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (state.deferredPrompt) {
        state.deferredPrompt.prompt();
        await state.deferredPrompt.userChoice;
        state.deferredPrompt = null;
      } else {
        showToast(t('toastInstallTip'));
      }
    });
  });

  window.addEventListener('appinstalled', () => {
    state.deferredPrompt = null;
    showToast(t('installed'));
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore SW errors on unsupported schemes (e.g. file://)
      });
    });
  }
}

function init() {
  const todayISO = toISODate(getTodayYMD());
  $('sharedRefDate').value = todayISO;
  $('age-ref').value = todayISO;

  initEvents();
  applyTranslations();
  switchTab(state.activeTab);
  registerServiceWorker();
}

init();

})();
