import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isLeapYear,
  daysInMonth,
  parseDateInput,
  formatDDMMYYYY,
  calculateFromCurrentAge,
  calculateFromExactDates,
  calculateFromMarriageYear,
  calculateSingleAge
} from '../js/calculator.js';

const REF_2026 = { year: 2026, month: 12, day: 30 };

test('Test 1: Husband 56, Wife 47, Husband married at 23 -> Wife estimated 14', () => {
  const res = calculateFromCurrentAge({
    husbandYears: 56,
    wifeYears: 47,
    knownPartner: 'husband',
    knownMarriageYears: 23,
    referenceDate: REF_2026
  });
  assert.equal(res.ok, true);
  assert.equal(res.isExact, false);
  assert.equal(res.husband.marriage.years, 23);
  assert.equal(res.wife.marriage.years, 14);
  assert.equal(res.marriageDuration.years, 33);
  assert.equal(res.ageDiffAtMarriage.years, 9);
  assert.equal(res.olderPartner, 'husband');
  assert.ok(res.warnings.includes('warnWifeUnder18'));
});

test('Test 1b: Method A with Birth Years (1970 & 1979, Husband married at 23)', () => {
  const res = calculateFromCurrentAge({
    inputType: 'birthYear',
    husbandBirthYear: 1970,
    wifeBirthYear: 1979,
    knownPartner: 'husband',
    knownMarriageYears: 23,
    referenceDate: REF_2026
  });
  assert.equal(res.ok, true);
  assert.equal(res.husband.current.years, 56);
  assert.equal(res.wife.current.years, 47);
  assert.equal(res.husband.approxBirthYear, 1970);
  assert.equal(res.wife.approxBirthYear, 1979);
  assert.equal(res.husband.marriage.years, 23);
  assert.equal(res.wife.marriage.years, 14);
  assert.equal(res.marriageDuration.years, 33);
});

test('Test 2: Husband 56, Wife 47, Wife married at 20 -> Husband estimated 29', () => {
  const res = calculateFromCurrentAge({
    husbandYears: 56,
    wifeYears: 47,
    knownPartner: 'wife',
    knownMarriageYears: 20,
    referenceDate: REF_2026
  });
  assert.equal(res.ok, true);
  assert.equal(res.wife.marriage.years, 20);
  assert.equal(res.husband.marriage.years, 29);
  assert.equal(res.marriageDuration.years, 27);
  assert.equal(res.ageDiffAtMarriage.years, 9);
});

test('Test 3: Exact DOBs + Marriage Date calculates exact Y/M/D and totalDays', () => {
  const res = calculateFromExactDates({
    husbandDOB: '1970-05-10',
    wifeDOB: '1979-08-15',
    marriageDate: '1993-06-20',
    referenceDate: REF_2026
  });
  assert.equal(res.ok, true);
  assert.equal(res.isExact, true);
  assert.deepEqual(
    { y: res.husband.marriage.years, m: res.husband.marriage.months, d: res.husband.marriage.days },
    { y: 23, m: 1, d: 10 }
  );
  assert.deepEqual(
    { y: res.wife.marriage.years, m: res.wife.marriage.months, d: res.wife.marriage.days },
    { y: 13, m: 10, d: 5 }
  );
  assert.equal(res.husband.marriage.totalDays, 8442);
  assert.equal(res.wife.marriage.totalDays, 5058);
  assert.equal(res.marriageDuration.years, 33);
  assert.equal(res.marriageDuration.months, 6);
  assert.equal(res.marriageDuration.days, 10);
  assert.equal(res.marriageDuration.totalDays, 12246);
});

test('Test 4: Invalid marriage date after reference date & before DOB rejected cleanly', () => {
  const futureMarriage = calculateFromExactDates({
    husbandDOB: '1990-01-01',
    wifeDOB: '1992-01-01',
    marriageDate: '2027-01-01',
    referenceDate: REF_2026
  });
  assert.equal(futureMarriage.ok, false);
  assert.equal(futureMarriage.errorKey, 'errMarriageAfterRef');

  const beforeDOB = calculateFromExactDates({
    husbandDOB: '1995-05-05',
    wifeDOB: '1992-01-01',
    marriageDate: '1994-01-01',
    referenceDate: REF_2026
  });
  assert.equal(beforeDOB.ok, false);
  assert.equal(beforeDOB.errorKey, 'errHusbandDOBAfterMarriage');

  const badLeap = parseDateInput('29-02-2025');
  assert.equal(badLeap, null);
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2025), false);
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2025, 2), 28);
});

test('Negative marriage age is prevented with clear error key', () => {
  const res = calculateFromCurrentAge({
    husbandYears: 56,
    wifeYears: 20,
    knownPartner: 'husband',
    knownMarriageYears: 23,
    referenceDate: REF_2026
  });
  assert.equal(res.ok, false);
  assert.equal(res.errorKey, 'errNegativeWifeMarriage');
});

test('Indian DD-MM-YYYY date parsing and formatting', () => {
  const parsed = parseDateInput('20-06-1993');
  assert.deepEqual(parsed, { year: 1993, month: 6, day: 20 });
  assert.equal(formatDDMMYYYY(parsed), '20-06-1993');
});

test('Method C: Marriage Year and Eldest Child calculations', () => {
  const byYear = calculateFromMarriageYear({
    coupleInputType: 'age',
    husbandYears: 56,
    wifeYears: 47,
    sourceType: 'year',
    marriageYear: 1993,
    referenceDate: REF_2026
  });
  assert.equal(byYear.ok, true);
  assert.equal(byYear.husband.marriage.years, 23);
  assert.equal(byYear.wife.marriage.years, 14);
  assert.equal(byYear.isExact, false);

  const byChild = calculateFromMarriageYear({
    coupleInputType: 'age',
    husbandYears: 56,
    wifeYears: 47,
    sourceType: 'childAge',
    childYears: 32,
    childGapYears: 1,
    referenceDate: REF_2026
  });
  assert.equal(byChild.ok, true);
  assert.equal(byChild.husband.marriage.years, 23);
  assert.equal(byChild.wife.marriage.years, 14);
});

test('Standalone Age Calculator exact date', () => {
  const res = calculateSingleAge({
    birthYear: 1970,
    birthMonth: 5,
    birthDay: 10,
    referenceDate: REF_2026
  });
  assert.equal(res.ok, true);
  assert.equal(res.isExact, true);
  assert.equal(res.age.years, 56);
  assert.equal(res.age.months, 7);
  assert.equal(res.age.days, 20);
  assert.equal(res.age.totalDays, 20688);
  assert.equal(res.nextBirthday.daysRemaining, 131);
});
