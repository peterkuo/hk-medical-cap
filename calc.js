'use strict';

(() => {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
  const DESCRIPTOR = isNodeCjs
    ? require('./calc-descriptor.js')
    : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

  if (!CK || !DESCRIPTOR) {
    throw new Error('CalculatorKit (calc-kit.js) and CALC_DESCRIPTOR (calc-descriptor.js) must be loaded before calc.js');
  }

  const LAW_META = Object.freeze({
    ...DESCRIPTOR.LAW_META,
    region: DESCRIPTOR.LAW_META.region,
    taxYear: DESCRIPTOR.LAW_META.taxYear,
    effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
    reviewDue: DESCRIPTOR.LAW_META.reviewDue,
    authority: DESCRIPTOR.LAW_META.authority,
    officialUrl: DESCRIPTOR.LAW_META.officialUrl,
    sources: Object.freeze([...DESCRIPTOR.LAW_META.sources]),
    exclusions: Object.freeze([...DESCRIPTOR.LAW_META.exclusions]),
    assumptions: Object.freeze([...DESCRIPTOR.LAW_META.assumptions])
  });

  const ANNUAL_CAP_CENTS = 1000000n; // HK$10,000.00
  const AE_TRIAGE345_CENTS = 40000n; // HK$400
  const ACUTE_ADULT_CENTS = 30000n; // HK$300/day
  const ACUTE_CHILD_CENTS = 15000n; // HK$150/day (under 12)
  const CONV_ADULT_CENTS = 20000n; // HK$200/day
  const CONV_CHILD_CENTS = 10000n; // HK$100/day (under 12)
  const DAY_PROC_CENTS = 25000n; // HK$250
  const SOPC_VISIT_CENTS = 25000n; // HK$250
  const SOPC_DRUG_CENTS = 2000n; // HK$20 / 4-wk unit
  const FMC_VISIT_CENTS = 15000n; // HK$150
  const FMC_DRUG_CENTS = 500n; // HK$5 / 4-wk unit
  const RAD_INTER_CENTS = 25000n; // HK$250
  const RAD_ADV_CENTS = 50000n; // HK$500
  const PATH_INTER_CENTS = 5000n; // HK$50
  const PATH_ADV_CENTS = 20000n; // HK$200
  const ELDERLY_ASSET_ADDON_CENTS = 16800000n; // HK$168,000 per elderly 65+

  const MAX_PRIOR_PAID_CENTS = 100000000; // HK$1,000,000.00
  const MAX_SFI_CENTS = 500000000; // HK$5,000,000.00
  const MAX_INCOME_CENTS = 50000000; // HK$500,000.00
  const MAX_ASSETS_CENTS = 500000000; // HK$5,000,000.00

  const MEANS_TABLE = Object.freeze({
    1: Object.freeze({ baseAssetCents: 29500000n, fullIncCents: 772500n, upperIncCents: 1545000n }),
    2: Object.freeze({ baseAssetCents: 40000000n, fullIncCents: 1755000n, upperIncCents: 2340000n }),
    3: Object.freeze({ baseAssetCents: 52100000n, fullIncCents: 3000000n, upperIncCents: 4000000n }),
    4: Object.freeze({ baseAssetCents: 60800000n, fullIncCents: 3840000n, upperIncCents: 5120000n }),
    5: Object.freeze({ baseAssetCents: 67500000n, fullIncCents: 4027500n, upperIncCents: 5370000n })
  });

  const VALID_AGE_GROUPS = Object.freeze(['adult_12plus', 'child_under12']);
  const VALID_WAIVER_STATUSES = Object.freeze(['none', 'auto_full', 'means_screen']);
  const VALID_CAP_STATUSES = Object.freeze(['before_approval', 'already_approved']);

  const DEFAULT_STATE = Object.freeze({
    patientAgeGroup: 'adult_12plus',
    waiverStatus: 'none',
    capApprovalStatus: 'before_approval',
    priorPaidQualifyingCents: 0,
    aeTriage12Count: 0,
    aeTriage345Count: 1,
    acuteBedDays: 0,
    convalescentBedDays: 0,
    dayProcedureCount: 0,
    sopcVisits: 0,
    sopcDrugUnits: 0,
    fmcVisits: 2,
    fmcDrugUnits: 4,
    radBasicCount: 0,
    radInterCount: 0,
    radAdvCount: 0,
    pathBasicCount: 0,
    pathInterCount: 0,
    pathAdvCount: 0,
    sfiCents: 0,
    householdSize: 1,
    elderlyCount: 0,
    monthlyIncomeCents: 1200000,
    netAssetsCents: 20000000
  });

  const SCENARIO_PRESETS = Object.freeze({
    routine: Object.freeze({ ...DEFAULT_STATE }),
    severeCap: Object.freeze({
      ...DEFAULT_STATE,
      aeTriage345Count: 1,
      acuteBedDays: 30,
      convalescentBedDays: 14,
      sopcVisits: 6,
      sopcDrugUnits: 24,
      fmcVisits: 0,
      fmcDrugUnits: 0,
      radAdvCount: 2,
      pathAdvCount: 1
    }),
    oncologySfi: Object.freeze({
      ...DEFAULT_STATE,
      aeTriage345Count: 0,
      acuteBedDays: 25,
      dayProcedureCount: 12,
      sopcVisits: 8,
      sopcDrugUnits: 16,
      fmcVisits: 0,
      fmcDrugUnits: 0,
      radInterCount: 2,
      radAdvCount: 2,
      sfiCents: 4500000
    }),
    waiverScreen: Object.freeze({
      ...DEFAULT_STATE,
      waiverStatus: 'means_screen',
      aeTriage345Count: 0,
      acuteBedDays: 10,
      sopcVisits: 4,
      fmcVisits: 0,
      fmcDrugUnits: 0,
      householdSize: 2,
      elderlyCount: 1,
      monthlyIncomeCents: 2100000,
      netAssetsCents: 45000000
    })
  });

  const ALLOWED_STATE_KEYS = new Set(Object.keys(DEFAULT_STATE));
  const INT_BOUNDS = Object.freeze({
    aeTriage12Count: [0, 365],
    aeTriage345Count: [0, 365],
    acuteBedDays: [0, 366],
    convalescentBedDays: [0, 366],
    dayProcedureCount: [0, 365],
    sopcVisits: [0, 365],
    sopcDrugUnits: [0, 2000],
    fmcVisits: [0, 365],
    fmcDrugUnits: [0, 2000],
    radBasicCount: [0, 200],
    radInterCount: [0, 200],
    radAdvCount: [0, 200],
    pathBasicCount: [0, 200],
    pathInterCount: [0, 200],
    pathAdvCount: [0, 200],
    householdSize: [1, 5],
    elderlyCount: [0, 5]
  });

  const MONEY_BOUNDS = Object.freeze({
    priorPaidQualifyingCents: [0, MAX_PRIOR_PAID_CENTS],
    sfiCents: [0, MAX_SFI_CENTS],
    monthlyIncomeCents: [0, MAX_INCOME_CENTS],
    netAssetsCents: [0, MAX_ASSETS_CENTS]
  });

  function getTodayHongKongIso(now = new Date()) {
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Hong_Kong',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const parts = fmt.formatToParts(now);
      const y = parts.find(p => p.type === 'year')?.value;
      const m = parts.find(p => p.type === 'month')?.value;
      const d = parts.find(p => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch { /* fallback below */ }
    const hkMs = now.getTime() + 8 * 3600 * 1000;
    const dt = new Date(hkMs);
    return dt.toISOString().slice(0, 10);
  }

  function isLawReviewDue(evalDateIso) {
    const d = typeof evalDateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(evalDateIso)
      ? evalDateIso
      : getTodayHongKongIso();
    return d >= LAW_META.reviewDue;
  }

  function isValidIsoDate(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function addThousands(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function fmtHkdCents(centsVal, { alwaysDecimals = false } = {}) {
    const big = typeof centsVal === 'bigint' ? centsVal : BigInt(Math.trunc(Number(centsVal) || 0));
    const neg = big < 0n;
    const abs = neg ? -big : big;
    const dollars = abs / 100n;
    const cents = abs % 100n;
    const base = `HK$${addThousands(dollars.toString())}`;
    const formatted = (alwaysDecimals || cents !== 0n)
      ? `${base}.${cents.toString().padStart(2, '0')}`
      : base;
    return neg ? `−${formatted}` : formatted;
  }

  function fmtSignedHkdCents(centsVal, opts) {
    const big = typeof centsVal === 'bigint' ? centsVal : BigInt(Math.trunc(Number(centsVal) || 0));
    if (big > 0n) return `+${fmtHkdCents(big, opts)}`;
    if (big < 0n) return fmtHkdCents(big, opts);
    return fmtHkdCents(0n, opts);
  }

  function formatCentsForInput(centsVal) {
    const big = typeof centsVal === 'bigint' ? centsVal : BigInt(Math.trunc(Number(centsVal) || 0));
    const dollars = big / 100n;
    const cents = big % 100n;
    if (cents === 0n) return dollars.toString();
    return `${dollars.toString()}.${cents.toString().padStart(2, '0')}`;
  }

  function formatCentsForDescriptor(centsVal) {
    const big = typeof centsVal === 'bigint' ? centsVal : BigInt(Math.trunc(Number(centsVal) || 0));
    const dollars = big / 100n;
    const cents = big % 100n;
    return `${dollars.toString()}.${cents.toString().padStart(2, '0')}`;
  }

  function parseHkdCentsStrict(raw, maxCents = MAX_SFI_CENTS) {
    if (typeof raw !== 'string') return null;
    const s = raw.trim();
    if (!s || !/^\d+(?:\.\d{1,2})?$/.test(s)) return null;
    const [dStr, cStr = ''] = s.split('.');
    const cents = BigInt(dStr) * 100n + BigInt(cStr.padEnd(2, '0'));
    if (cents < 0n || cents > BigInt(maxCents)) return null;
    return Number(cents);
  }

  function parseIntStrict(raw, min = 0, max = 365) {
    if (typeof raw !== 'string') return null;
    const s = raw.trim();
    if (!s || !/^\d+$/.test(s)) return null;
    const n = Number(s);
    if (!Number.isSafeInteger(n) || n < min || n > max) return null;
    return n;
  }

  function calcDrugUnitsForWeeks(drugItems, supplyWeeks) {
    if (!Number.isInteger(drugItems) || drugItems < 0) return null;
    if (!Number.isInteger(supplyWeeks) || supplyWeeks < 1 || supplyWeeks > 52) return null;
    return drugItems * Math.floor((supplyWeeks + 3) / 4);
  }

  function checkStrictObject(obj, allowedKeys, { allowEvaluationDate = false } = {}) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, reason: 'invalid-input-object', errorField: 'root' };
    }
    if (Object.getOwnPropertySymbols(obj).length > 0) {
      return { ok: false, reason: 'symbol-key-not-allowed', errorField: 'root' };
    }
    for (const k of Object.getOwnPropertyNames(obj)) {
      const desc = Object.getOwnPropertyDescriptor(obj, k);
      if (!desc || !desc.enumerable) {
        return { ok: false, reason: 'non-enumerable-key', errorField: k };
      }
      if (allowEvaluationDate && k === 'evaluationDate') {
        if (obj[k] === undefined) return { ok: false, reason: 'undefined-value', errorField: k };
        continue;
      }
      if (!allowedKeys.has(k)) {
        return { ok: false, reason: 'unknown-key', errorField: k };
      }
      if (obj[k] === undefined) {
        return { ok: false, reason: 'undefined-value', errorField: k };
      }
    }
    return { ok: true };
  }

  function failResult(reason, errorField, evaluationDate = null) {
    return {
      ok: false,
      actionsAllowed: false,
      reason,
      errorField,
      ruleSetId: null,
      evaluationDate
    };
  }

  function validateAndNormalizeRaw(input = {}, opts = {}) {
    const objCheck = checkStrictObject(input, ALLOWED_STATE_KEYS, { allowEvaluationDate: true });
    if (!objCheck.ok) return objCheck;

    const merged = { ...DEFAULT_STATE };
    for (const k of Object.keys(input)) {
      if (k === 'evaluationDate') continue;
      merged[k] = input[k];
    }

    // Validate enums
    if (typeof merged.patientAgeGroup !== 'string' || !VALID_AGE_GROUPS.includes(merged.patientAgeGroup)) {
      return { ok: false, reason: 'invalid-enum', errorField: 'patientAgeGroup' };
    }
    if (typeof merged.waiverStatus !== 'string' || !VALID_WAIVER_STATUSES.includes(merged.waiverStatus)) {
      return { ok: false, reason: 'invalid-enum', errorField: 'waiverStatus' };
    }
    if (typeof merged.capApprovalStatus !== 'string' || !VALID_CAP_STATUSES.includes(merged.capApprovalStatus)) {
      return { ok: false, reason: 'invalid-enum', errorField: 'capApprovalStatus' };
    }

    // Validate integer counts
    for (const [k, [min, max]] of Object.entries(INT_BOUNDS)) {
      const v = merged[k];
      if (typeof v === 'string' && opts.acceptDescriptorStrings) {
        const p = parseIntStrict(v, min, max);
        if (p === null) return { ok: false, reason: 'invalid-integer', errorField: k };
        merged[k] = p;
      } else if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
        return { ok: false, reason: 'invalid-integer', errorField: k };
      }
    }

    // Validate money cents fields
    for (const [k, [min, max]] of Object.entries(MONEY_BOUNDS)) {
      const v = merged[k];
      if (typeof v === 'string' && opts.acceptDescriptorStrings) {
        const p = parseHkdCentsStrict(v, max);
        if (p === null || p < min) return { ok: false, reason: 'invalid-money', errorField: k };
        merged[k] = p;
      } else if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
        return { ok: false, reason: 'invalid-money', errorField: k };
      }
    }

    return { ok: true, state: merged };
  }

  function normalizeStateRuntime(input = {}) {
    const res = validateAndNormalizeRaw(input);
    if (!res.ok) throw new TypeError(`Invalid state (${res.reason}: ${res.errorField})`);
    return res.state;
  }

  function computeHkMedicalCap(input = {}, opts = {}) {
    if (opts !== null && typeof opts !== 'object') {
      return failResult('invalid-options', 'root');
    }
    const check = validateAndNormalizeRaw(input, { acceptDescriptorStrings: Boolean(opts.acceptDescriptorStrings) });
    if (!check.ok) return failResult(check.reason, check.errorField);

    // Resolve evaluationDate (reject conflict between input.evaluationDate and opts.evaluationDate)
    const hasInDate = Object.prototype.hasOwnProperty.call(input, 'evaluationDate');
    const hasOptDate = opts && Object.prototype.hasOwnProperty.call(opts, 'evaluationDate') && opts.evaluationDate !== undefined;
    if (hasInDate && hasOptDate && input.evaluationDate !== opts.evaluationDate) {
      return failResult('conflicting-evaluation-date', 'evaluationDate');
    }
    const evalDate = hasOptDate
      ? opts.evaluationDate
      : (hasInDate ? input.evaluationDate : getTodayHongKongIso());

    if (!isValidIsoDate(evalDate)) {
      return failResult('invalid-evaluation-date', 'evaluationDate', evalDate);
    }
    if (evalDate < LAW_META.effectiveFrom || evalDate > LAW_META.effectiveTo) {
      return failResult('no-active-rule-set', 'evaluationDate', evalDate);
    }

    const s = check.state;

    // Cross-field contradiction guards (identical to descriptor.json)
    if (s.elderlyCount > s.householdSize) {
      return failResult('elderly-exceeds-household', 'elderlyCount', evalDate);
    }
    if (s.capApprovalStatus === 'already_approved' && BigInt(s.priorPaidQualifyingCents) < ANNUAL_CAP_CENTS) {
      return failResult('cap-approved-below-threshold', 'priorPaidQualifyingCents', evalDate);
    }
    if (s.capApprovalStatus === 'already_approved' && s.waiverStatus === 'auto_full') {
      return failResult('auto-waiver-with-cap-approved', 'capApprovalStatus', evalDate);
    }

    const isChild = s.patientAgeGroup === 'child_under12';
    const isAutoFull = s.waiverStatus === 'auto_full';
    const isMeansScreen = s.waiverStatus === 'means_screen';
    const isAlreadyApproved = s.capApprovalStatus === 'already_approved';

    const acuteRate = isChild ? ACUTE_CHILD_CENTS : ACUTE_ADULT_CENTS;
    const convRate = isChild ? CONV_CHILD_CENTS : CONV_ADULT_CENTS;

    const aeFeeCents = BigInt(s.aeTriage345Count) * AE_TRIAGE345_CENTS;
    const inpatientFeeCents =
      BigInt(s.acuteBedDays) * acuteRate +
      BigInt(s.convalescentBedDays) * convRate +
      BigInt(s.dayProcedureCount) * DAY_PROC_CENTS;
    const sopcFeeCents =
      BigInt(s.sopcVisits) * SOPC_VISIT_CENTS +
      BigInt(s.sopcDrugUnits) * SOPC_DRUG_CENTS;
    const fmcFeeCents =
      BigInt(s.fmcVisits) * FMC_VISIT_CENTS +
      BigInt(s.fmcDrugUnits) * FMC_DRUG_CENTS;
    const radiologyFeeCents =
      BigInt(s.radInterCount) * RAD_INTER_CENTS +
      BigInt(s.radAdvCount) * RAD_ADV_CENTS;
    const pathologyFeeCents =
      BigInt(s.pathInterCount) * PATH_INTER_CENTS +
      BigInt(s.pathAdvCount) * PATH_ADV_CENTS;

    const newQualifyingFeesCents =
      aeFeeCents + inpatientFeeCents + sopcFeeCents + fmcFeeCents + radiologyFeeCents + pathologyFeeCents;
    const priorPaidCents = BigInt(s.priorPaidQualifyingCents);
    const totalQualifyingFeesCents = priorPaidCents + newQualifyingFeesCents;

    const waiverSavingsCents = isAutoFull ? newQualifyingFeesCents : 0n;
    const postApprovalWaivedFeesCents = isAlreadyApproved ? newQualifyingFeesCents : 0n;

    const qualifyingCashOutflowCents = (isAutoFull || isAlreadyApproved)
      ? priorPaidCents
      : totalQualifyingFeesCents;

    const theoreticalCappedQualifyingCents = qualifyingCashOutflowCents < ANNUAL_CAP_CENTS
      ? qualifyingCashOutflowCents
      : ANNUAL_CAP_CENTS;
    const haAccountCreditBalanceCents = qualifyingCashOutflowCents > ANNUAL_CAP_CENTS
      ? qualifyingCashOutflowCents - ANNUAL_CAP_CENTS
      : 0n;
    const remainingToCapThresholdCents = qualifyingCashOutflowCents < ANNUAL_CAP_CENTS
      ? ANNUAL_CAP_CENTS - qualifyingCashOutflowCents
      : 0n;
    const capThresholdReached = qualifyingCashOutflowCents >= ANNUAL_CAP_CENTS ? 1 : 0;

    const sfiExcludedCents = BigInt(s.sfiCents);
    const totalCashOutflowCents = qualifyingCashOutflowCents + sfiExcludedCents;
    const theoreticalNetAfterCreditCents = theoreticalCappedQualifyingCents + sfiExcludedCents;

    const hhRow = MEANS_TABLE[s.householdSize];
    const effectiveAssetLimitCents = hhRow.baseAssetCents + BigInt(s.elderlyCount) * ELDERLY_ASSET_ADDON_CENTS;
    const fullWaiverIncomeLimitCents = hhRow.fullIncCents;
    const upperIncomeLimitCents = hhRow.upperIncCents;

    const monthlyInc = BigInt(s.monthlyIncomeCents);
    const netAssets = BigInt(s.netAssetsCents);

    let screeningCode = 0;
    let screeningTier = 'not_applicable';
    if (isAutoFull) {
      screeningCode = 1;
      screeningTier = 'auto_full';
    } else if (isMeansScreen) {
      const assetsPass = netAssets <= effectiveAssetLimitCents;
      const upperIncPass = monthlyInc <= upperIncomeLimitCents;
      const fullIncPass = monthlyInc < fullWaiverIncomeLimitCents; // STRICT < 75% MMDHI!
      if (assetsPass && upperIncPass && fullIncPass) {
        screeningCode = 2;
        screeningTier = 'likely_full_waiver';
      } else if (assetsPass && upperIncPass) {
        screeningCode = 3;
        screeningTier = 'likely_partial_waiver';
      } else {
        screeningCode = 4;
        screeningTier = 'not_eligible_means_test';
      }
    }

    return {
      ok: true,
      actionsAllowed: true,
      reason: null,
      errorField: null,
      ruleSetId: 'hk-ha-fee-reform-2026',
      evaluationDate: evalDate,
      state: s,
      aeFeeCents: Number(aeFeeCents),
      inpatientFeeCents: Number(inpatientFeeCents),
      sopcFeeCents: Number(sopcFeeCents),
      fmcFeeCents: Number(fmcFeeCents),
      radiologyFeeCents: Number(radiologyFeeCents),
      pathologyFeeCents: Number(pathologyFeeCents),
      newQualifyingFeesCents: Number(newQualifyingFeesCents),
      totalQualifyingFeesCents: Number(totalQualifyingFeesCents),
      waiverSavingsCents: Number(waiverSavingsCents),
      postApprovalWaivedFeesCents: Number(postApprovalWaivedFeesCents),
      qualifyingCashOutflowCents: Number(qualifyingCashOutflowCents),
      theoreticalCappedQualifyingCents: Number(theoreticalCappedQualifyingCents),
      haAccountCreditBalanceCents: Number(haAccountCreditBalanceCents),
      remainingToCapThresholdCents: Number(remainingToCapThresholdCents),
      capThresholdReached,
      sfiExcludedCents: Number(sfiExcludedCents),
      totalCashOutflowCents: Number(totalCashOutflowCents),
      theoreticalNetAfterCreditCents: Number(theoreticalNetAfterCreditCents),
      effectiveAssetLimitCents: Number(effectiveAssetLimitCents),
      fullWaiverIncomeLimitCents: Number(fullWaiverIncomeLimitCents),
      upperIncomeLimitCents: Number(upperIncomeLimitCents),
      screeningCode,
      screeningTier
    };
  }

  function evaluateRuntimeWithDrafts(stateObj = {}, draftsObj = {}, opts = {}) {
    const sCheck = checkStrictObject(stateObj, ALLOWED_STATE_KEYS);
    if (!sCheck.ok) return failResult(sCheck.reason, sCheck.errorField);
    const dCheck = checkStrictObject(draftsObj, ALLOWED_STATE_KEYS);
    if (!dCheck.ok) return failResult(dCheck.reason, dCheck.errorField);

    const draftKeys = Object.keys(draftsObj);
    if (draftKeys.length > 0) {
      return failResult('invalid-draft', draftKeys[0], opts.evaluationDate || null);
    }
    return computeHkMedicalCap(stateObj, opts);
  }

  // Hash scenario encoding/decoding (strict opt-in shareable scenario)
  const HASH_SHORT_MAP = Object.freeze({
    ag: 'patientAgeGroup',
    ws: 'waiverStatus',
    cs: 'capApprovalStatus',
    pp: 'priorPaidQualifyingCents',
    a1: 'aeTriage12Count',
    a3: 'aeTriage345Count',
    ab: 'acuteBedDays',
    cb: 'convalescentBedDays',
    dp: 'dayProcedureCount',
    sv: 'sopcVisits',
    sd: 'sopcDrugUnits',
    fv: 'fmcVisits',
    fd: 'fmcDrugUnits',
    rb: 'radBasicCount',
    ri: 'radInterCount',
    ra: 'radAdvCount',
    pb: 'pathBasicCount',
    pi: 'pathInterCount',
    pa: 'pathAdvCount',
    sf: 'sfiCents',
    hs: 'householdSize',
    ec: 'elderlyCount',
    mi: 'monthlyIncomeCents',
    na: 'netAssetsCents'
  });

  function encodeScenarioHash(stateObj) {
    const norm = normalizeStateRuntime(stateObj);
    const params = new URLSearchParams();
    params.set('v', '1');
    for (const [shortKey, field] of Object.entries(HASH_SHORT_MAP)) {
      if (norm[field] !== DEFAULT_STATE[field]) {
        params.set(shortKey, String(norm[field]));
      }
    }
    return '#' + params.toString();
  }

  function parseScenarioHashStatus(hashStr) {
    if (typeof hashStr !== 'string' || !hashStr || hashStr === '#') {
      return { status: 'empty', state: null, reason: null };
    }
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw) return { status: 'empty', state: null, reason: null };
    const params = new URLSearchParams(raw);
    if (params.get('v') !== '1') {
      return { status: 'invalid', state: null, reason: 'unsupported-hash-version' };
    }
    const patch = {};
    for (const [k, val] of params.entries()) {
      if (k === 'v') continue;
      const field = HASH_SHORT_MAP[k];
      if (!field) return { status: 'invalid', state: null, reason: 'unknown-hash-key' };
      if (field === 'patientAgeGroup' || field === 'waiverStatus' || field === 'capApprovalStatus') {
        patch[field] = val;
      } else if (Object.prototype.hasOwnProperty.call(INT_BOUNDS, field)) {
        const [min, max] = INT_BOUNDS[field];
        const n = parseIntStrict(val, min, max);
        if (n === null) return { status: 'invalid', state: null, reason: 'invalid-hash-int' };
        patch[field] = n;
      } else if (Object.prototype.hasOwnProperty.call(MONEY_BOUNDS, field)) {
        const [min, max] = MONEY_BOUNDS[field];
        const n = parseIntStrict(val, min, max);
        if (n === null) return { status: 'invalid', state: null, reason: 'invalid-hash-money' };
        patch[field] = n;
      }
    }
    const evalRes = computeHkMedicalCap(patch, { evaluationDate: '2026-06-15' });
    if (!evalRes.ok) {
      return { status: 'invalid', state: null, reason: evalRes.reason };
    }
    return { status: 'ok', state: evalRes.state, reason: null };
  }

  function parseScenarioHash(hashStr) {
    const res = parseScenarioHashStatus(hashStr);
    return res.status === 'ok' ? res.state : null;
  }

  const api = {
    LAW_META,
    ANNUAL_CAP_CENTS,
    ELDERLY_ASSET_ADDON_CENTS,
    MAX_PRIOR_PAID_CENTS,
    MAX_SFI_CENTS,
    MAX_INCOME_CENTS,
    MAX_ASSETS_CENTS,
    MEANS_TABLE,
    VALID_AGE_GROUPS,
    VALID_WAIVER_STATUSES,
    VALID_CAP_STATUSES,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    getTodayHongKongIso,
    isLawReviewDue,
    fmtHkdCents,
    fmtSignedHkdCents,
    formatCentsForInput,
    formatCentsForDescriptor,
    parseHkdCentsStrict,
    parseIntStrict,
    calcDrugUnitsForWeeks,
    normalizeStateRuntime,
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computeHkMedicalCap,
    evaluateRuntimeWithDrafts
  };

  if (isNodeCjs) {
    module.exports = api;
  } else {
    globalThis.HkMedicalCapCalc = api;
  }
})();
