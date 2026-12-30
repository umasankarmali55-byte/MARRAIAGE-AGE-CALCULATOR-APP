/**
 * Husband & Wife Marriage Age Calculator — UI Controller
 */

import {
  MONTHS_EN,
  MONTHS_OR,
  getTodayYMD,
  toISODate,
  formatDDMMYYYY,
  formatLongDate,
  getWeekdayName,
  parseDateInput,
  calculateFromCurrentAge,
  calculateFromExactDates,
  calculateFromMarriageYear,
  calculateSingleAge
} from './calculator.js';
import { I18N } from './i18n.js';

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
