/**
 * Husband & Wife Marriage Age Calculator — Calculation Engine
 * Pure, dependency-free, timezone-safe calendar math (UTC midnight normalization).
 */

export const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MONTHS_OR = [
  'ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ୍',
  'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର'
];

export const WEEKDAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const WEEKDAYS_OR = [
  'ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'
];

const MS_PER_DAY = 86400000;

/** Returns true if Gregorian year is a leap year. */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Returns number of days in a 1-indexed month (1..12) for a given year. */
export function daysInMonth(year, month) {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

/** Validates calendar parts (1-indexed month 1..12, day 1..31). */
export function isValidYMD(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1800 || year > 2200) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = daysInMonth(year, month);
  return day >= 1 && day <= maxDay;
}

/** Creates a normalized UTC Date object from 1-indexed Y, M, D. */
export function makeUTCDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

/** Extracts { year, month, day } from a UTC Date. */
export function toYMD(date) {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  };
}

/** Returns today's local date as { year, month, day }. */
export function getTodayYMD() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  };
}

/** Formats { year, month, day } as YYYY-MM-DD. */
export function toISODate(ymd) {
  const y = String(ymd.year).padStart(4, '0');
  const m = String(ymd.month).padStart(2, '0');
  const d = String(ymd.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Formats { year, month, day } as Indian DD-MM-YYYY. */
export function formatDDMMYYYY(ymd) {
  const d = String(ymd.day).padStart(2, '0');
  const m = String(ymd.month).padStart(2, '0');
  const y = String(ymd.year).padStart(4, '0');
  return `${d}-${m}-${y}`;
}

/** Formats { year, month, day } as "DD Month YYYY" (localized). */
export function formatLongDate(ymd, lang = 'en') {
  const months = lang === 'or' ? MONTHS_OR : MONTHS_EN;
  return `${ymd.day} ${months[ymd.month - 1]} ${ymd.year}`;
}

/** Returns localized weekday name for { year, month, day }. */
export function getWeekdayName(ymd, lang = 'en') {
  const d = makeUTCDate(ymd.year, ymd.month, ymd.day);
  const list = lang === 'or' ? WEEKDAYS_OR : WEEKDAYS_EN;
  return list[d.getUTCDay()];
}

/**
 * Parses either YYYY-MM-DD (ISO) or DD-MM-YYYY / DD/MM/YYYY (Indian format).
 * Returns { year, month, day } or null if invalid.
 */
export function parseDateInput(value) {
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
export function compareYMD(a, b) {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return 0;
}

/**
 * Exact calendar difference between two dates (start <= end).
 * Uses completed years and months, properly handling leap years and varying month lengths.
 */
export function diffCalendarDates(start, end) {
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
export function getNextAnnualEvent(eventYMD, refYMD) {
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
export function calculateFromCurrentAge({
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
export function calculateFromExactDates({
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
export function calculateFromMarriageYear({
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
export function calculateSingleAge({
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
