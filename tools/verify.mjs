import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtHkdCents,
  formatCentsForInput,
  parseHkdCentsStrict,
  parseIntStrict,
  calcDrugUnitsForWeeks,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeHkMedicalCap
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending.');
});

test('manual update instructions, static traceRuleVal = —, and strict SHA-256 CSP offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="zh-HK"[^>]*\bdata-region="HK"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(page, /\sstyle="/, 'index.html must not contain inline style attributes');

  const offline = read('offline.html');
  assert.equal(offline, offlineHTML(), 'offline.html must be in sync with tools/offline.mjs');
  assert.doesNotMatch(offline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(offline, /http-equiv="Content-Security-Policy"/);
  assert.match(offline, /style-src 'sha256-[A-Za-z0-9+/=]+'/);
  assert.match(offline, /script-src (?:'sha256-[A-Za-z0-9+/=]+'\s*)+/);
  assert.doesNotMatch(offline, /unsafe-inline/);
  assert.doesNotMatch(offline, /script-src 'self'/);
  assert.doesNotMatch(offline, /style-src 'self'/);
});

test('Hong Kong bilingual (zh-HK + en) dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['zh-HK', 'en']);
  for (const [lang, dict] of Object.entries(messages)) {
    for (const field of Object.keys(messages['zh-HK'])) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(dict[field], `${lang}:${field}`);
  }
  assert.equal(matchLanguage('zh-HK'), 'zh-HK');
  assert.equal(matchLanguage('zh-TW'), 'zh-HK');
  assert.equal(matchLanguage('en-HK'), 'en');
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'zh-HK');
});

test('all 32 independent-hand-calculation Oracles match BOTH calc.js AND native CalculatorKit engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 32);
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const nativeDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeHkMedicalCap(c.input, { evaluationDate: c.evaluationDate, acceptDescriptorStrings: true });
    assert.equal(res.ok, true, `${c.id} calc.js should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate({ ...nativeDefaults, ...c.input }, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine should evaluate ok (got ${nat.reason})`);

    for (const [k, exp] of Object.entries(c.expected)) {
      assert.equal(String(res[k]), String(exp), `${c.id}.calc.${k}`);
      assert.equal(String(nat.snapshot.outputs[k]), String(exp), `${c.id}.native.${k}`);
    }
  }
});

test('strict API validation, cross-field contradiction rejection in BOTH engines, and HKD helpers', () => {
  // Invalid money/integer types
  for (const badVal of ['1000', 10.5, null, true, NaN, -1, 500000001]) {
    const r = computeHkMedicalCap({ sfiCents: badVal }, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `should reject sfiCents=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
  }

  // Unknown, undefined, non-enumerable, Symbol keys rejected
  for (const badObj of [{ foo: 1 }, { allElderly: true }]) {
    assert.equal(computeHkMedicalCap(badObj, { evaluationDate: '2026-06-15' }).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}, { evaluationDate: '2026-06-15' }).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj, { evaluationDate: '2026-06-15' }).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeHkMedicalCap({ acuteBedDays: undefined }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'acuteBedDays', { value: 1, enumerable: false });
  assert.equal(computeHkMedicalCap(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeHkMedicalCap({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);

  // Cross-field contradictions rejected identically in BOTH calc.js AND native CalculatorKit engine
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const nativeDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));
  const contradictions = [
    [{ householdSize: '2', elderlyCount: '3' }, 'elderly-exceeds-household'],
    [{ capApprovalStatus: 'already_approved', priorPaidQualifyingCents: '9999.00' }, 'cap-approved-below-threshold'],
    [{ capApprovalStatus: 'already_approved', waiverStatus: 'auto_full', priorPaidQualifyingCents: '10000.00' }, 'auto-waiver-with-cap-approved']
  ];
  for (const [patch, expectedReason] of contradictions) {
    const rCalc = computeHkMedicalCap(patch, { evaluationDate: '2026-06-15', acceptDescriptorStrings: true });
    assert.equal(rCalc.ok, false, `calc.js should reject ${expectedReason}`);
    assert.equal(rCalc.reason, expectedReason);
    const rNat = nativeEngine.evaluate({ ...nativeDefaults, ...patch }, { evaluationDate: '2026-06-15' });
    assert.equal(rNat.actionsAllowed, false, `native engine should reject ${expectedReason}`);
  }

  // Law window boundaries (2025-12-31 & 2027-01-01 retracted!)
  for (const badDate of ['2025-12-31', '2027-01-01']) {
    const rCalc = computeHkMedicalCap({}, { evaluationDate: badDate });
    assert.equal(rCalc.ok, false);
    assert.equal(rCalc.reason, 'no-active-rule-set');
    const rNat = nativeEngine.evaluate({ ...nativeDefaults }, { evaluationDate: badDate });
    assert.equal(rNat.actionsAllowed, false);
  }
  assert.equal(isLawReviewDue('2026-12-31'), false);
  assert.equal(isLawReviewDue('2027-01-01'), true);

  // Formatters & parsers & drug 4-week helper
  assert.equal(fmtHkdCents(1000000), 'HK$10,000');
  assert.equal(fmtHkdCents(12345), 'HK$123.45');
  assert.equal(formatCentsForInput(4500000), '45000');
  assert.equal(parseHkdCentsStrict('45000.00'), 4500000);
  assert.equal(parseHkdCentsStrict('10,000.00'), null);
  assert.equal(parseIntStrict('5', 1, 5), 5);
  assert.equal(parseIntStrict('6', 1, 5), null);
  assert.equal(calcDrugUnitsForWeeks(3, 10), 9);
  assert.equal(calcDrugUnitsForWeeks(2, 6), 4);
});

test('scenario hash round-trip and invalid hash rejection', () => {
  const sample = {
    ...normalizeStateRuntime({}),
    patientAgeGroup: 'child_under12',
    acuteBedDays: 10,
    sfiCents: 4500000
  };
  const hash = encodeScenarioHash(sample);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, sample);
  assert.equal(parseScenarioHashStatus('#v=99').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#v=1&bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#v=1&hs=2&ec=3').status, 'invalid');
  assert.equal(parseScenarioHashStatus('').status, 'empty');
});

test('directory-names.json passes catalog validation', () => {
  assert.doesNotThrow(() => validateDirectoryNames(JSON.parse(read('tools/directory-names.json'))));
  assert.equal(LAW_META.region, 'HK');
});

test('R1 P1-01..04 regression suite: retry quota preserves saved data, rollback retains ownership, AbortError no clipboard, invalid hash hides private state', async () => {
  function bootMockApp({ initialStorage = {}, hash = '', shareReject = null, setItemHook = null, removeItemHook = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (setItemHook) setItemHook(k, String(v), store);
        store.set(k, String(v));
      },
      removeItem: k => {
        if (removeItemHook) removeItemHook(k, store);
        store.delete(k);
      }
    };

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const classes = new Set();
      const el = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        open: false,
        dataset: {},
        style: {},
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          toggle: (c, f) => (f ? classes.add(c) : classes.delete(c)),
          contains: c => classes.has(c)
        },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: k => attrs.get(k) ?? null,
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        click: async () => {
          for (const fn of listeners.get('click') || []) await fn({ target: el });
        },
        dispatch: async (ev, payload = {}) => {
          for (const fn of listeners.get(ev) || []) await fn({ target: el, ...payload });
        },
        showModal: () => { el.open = true; },
        close: () => { el.open = false; }
      };
      nodes.set(id, el);
      return el;
    };

    const allIds = [
      'version', 'lawReview', 'storageBanner', 'storageBannerText', 'recoverStorageBtn', 'errorBanner', 'errorReset',
      'heroTotalOut', 'heroSubOut', 'statusPill', 'barQualifyingFill', 'barQualifyingVal', 'barCapFill', 'barCapVal',
      'barCreditFill', 'barCreditVal', 'barSfiFill', 'barSfiVal', 'capOut', 'capSub', 'waivedOut', 'waivedSub',
      'sfiOut', 'sfiSub', 'meansOut', 'meansSub', 'rowAeInpatientOut', 'rowOutpatientOut', 'rowDiagnosticsOut',
      'rowCapStatusOut', 'traceRuleVal', 'validationMsg', 'policyNotice', 'copySummaryBtn', 'exportCsvBtn',
      'printBtn', 'shareBtn', 'share', 'shareIncludeScenarioBtn', 'resetBtn', 'undoBtn', 'undoStepBtn', 'redoStepBtn',
      'toast', 'toastText', 'langToggleBtn', 'language', 'help', 'helpDialog', 'closeHelpBtn', 'saveLocalBtn', 'clearSavedBtn',
      'presetRoutineBtn', 'presetSevereBtn', 'presetOncologyBtn', 'presetWaiverBtn',
      'patientAgeGroupIn', 'waiverStatusIn', 'capApprovalStatusIn', 'priorPaidQualifyingIn', 'aeTriage12CountIn',
      'aeTriage345CountIn', 'acuteBedDaysIn', 'convalescentBedDaysIn', 'dayProcedureCountIn', 'sopcVisitsIn',
      'sopcDrugUnitsIn', 'fmcVisitsIn', 'fmcDrugUnitsIn', 'radBasicCountIn', 'radInterCountIn', 'radAdvCountIn',
      'pathBasicCountIn', 'pathInterCountIn', 'pathAdvCountIn', 'sfiIn', 'householdSizeIn', 'elderlyCountIn',
      'monthlyIncomeIn', 'netAssetsIn', 'diagDetails', 'meansDetails'
    ];
    for (const id of allIds) makeEl(id);

    let clipboardCalls = 0;
    const winListeners = new Map();
    const sandbox = {
      console,
      URL,
      URLSearchParams,
      Blob,
      Date,
      Intl,
      Math,
      JSON,
      BigInt,
      Number,
      String,
      Boolean,
      Object,
      Array,
      Set,
      Map,
      Error,
      TypeError,
      Uint8Array,
      crypto: globalThis.crypto,
      setTimeout: () => 0,
      clearTimeout: () => {},
      localStorage,
      location: { href: 'https://example.test/hk-medical-cap/' + hash, hash },
      navigator: {
        languages: ['zh-HK'],
        language: 'zh-HK',
        share: shareReject ? async () => { throw shareReject; } : undefined,
        clipboard: { writeText: async () => { clipboardCalls += 1; } }
      },
      document: {
        readyState: 'complete',
        visibilityState: 'visible',
        title: '',
        documentElement: { lang: 'zh-HK' },
        getElementById: id => nodes.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: {
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        },
        print: () => {}
      },
      RELEASE: 'v001',
      messages,
      detectLanguage,
      matchLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR
    };
    sandbox.globalThis = sandbox;
    sandbox.self = sandbox;

    runInNewContext(read('calc.js'), sandbox);
    runInNewContext(read('app.js'), sandbox);
    return { store, nodes, getClipboardCalls: () => clipboardCalls };
  }

  // P1-01: Re-enabling save after subsequent QuotaExceededError must NOT wipe existing 4 saved keys
  let failV2 = false;
  const p1 = bootMockApp({
    setItemHook: k => {
      if (failV2 && k === 'hk-medical-cap.state.v2') throw new Error('QuotaExceededError');
    }
  });
  await p1.nodes.get('saveLocalBtn').click();
  assert.equal(p1.store.get('hk-medical-cap.storageOptIn'), '1');
  const origGen = p1.store.get('hk-medical-cap.storageOptInGen');
  assert.ok(origGen);
  const origV2 = p1.store.get('hk-medical-cap.state.v2');
  failV2 = true;
  await p1.nodes.get('presetSevereBtn').click(); // subsequent save fails -> pauses auto-save, keeps 4 keys
  assert.equal(p1.store.get('hk-medical-cap.state.v2'), origV2);
  await p1.nodes.get('saveLocalBtn').click(); // retry while quota still fails -> MUST NOT wipe!
  assert.equal(p1.store.get('hk-medical-cap.storageOptIn'), '1', 'P1-01: retry failure must preserve storageOptIn');
  assert.equal(p1.store.get('hk-medical-cap.storageOptInGen'), origGen, 'P1-01: retry failure must preserve optInGen');
  assert.equal(p1.store.get('hk-medical-cap.state.v2'), origV2, 'P1-01: retry failure must preserve last valid state.v2');

  // P1-02: Initial opt-in rollback failure retains ownership so Clear Saved removes leftover keys on recovery
  let failLang = true;
  let failRemoveGen = true;
  const p2 = bootMockApp({
    setItemHook: k => { if (failLang && k === 'hk-medical-cap.language') throw new Error('QuotaExceededError'); },
    removeItemHook: k => { if (failRemoveGen && k === 'hk-medical-cap.storageOptInGen') throw new Error('RemoveFailed'); }
  });
  await p2.nodes.get('saveLocalBtn').click();
  assert.ok(p2.store.has('hk-medical-cap.storageOptInGen'), 'leftover gen key remains after failed rollback');
  assert.equal(p2.nodes.get('storageBanner').hidden, false, 'P1-02: rollback failure surfaces recovery banner');
  failRemoveGen = false;
  await p2.nodes.get('clearSavedBtn').click();
  assert.equal(p2.store.has('hk-medical-cap.storageOptInGen'), false, 'P1-02: Clear Saved deletes leftover gen key once removeItem succeeds');

  // P1-03: AbortError on navigator.share() must NOT copy to clipboard
  const abortErr = Object.assign(new Error('User cancelled'), { name: 'AbortError' });
  const p3 = bootMockApp({ shareReject: abortErr });
  await p3.nodes.get('shareIncludeScenarioBtn').click();
  await p3.nodes.get('shareBtn').click();
  assert.equal(p3.getClipboardCalls(), 0, 'P1-03: AbortError must not trigger clipboard fallback');

  // P1-04: Invalid scenario hash loads safe DEFAULT_STATE, NEVER shows private saved Oncology data
  const savedOncology = bootMockApp();
  await savedOncology.nodes.get('presetOncologyBtn').click();
  await savedOncology.nodes.get('saveLocalBtn').click();
  assert.equal(savedOncology.nodes.get('heroTotalOut').textContent, 'HK$59,320');
  const p4 = bootMockApp({
    initialStorage: Object.fromEntries(savedOncology.store.entries()),
    hash: '#v=99&bad=1'
  });
  assert.equal(p4.nodes.get('heroTotalOut').textContent, 'HK$720', 'P1-04: invalid hash must render safe DEFAULT_STATE ($720), NOT private saved $59,320');
  assert.equal(p4.nodes.get('validationMsg').hidden, false, 'P1-04: invalid hash warning visible');
});
