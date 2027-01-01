'use strict';

(() => {
  const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
  const calcMod = isNodeCjs
    ? require('./calc.js')
    : (typeof HkMedicalCapCalc !== 'undefined' ? HkMedicalCapCalc : null);
  const CK = isNodeCjs
    ? require('./calc-kit.js')
    : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

  if (!calcMod || !CK) {
    throw new Error('HkMedicalCapCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
  }

  const {
    LAW_META,
    MAX_PRIOR_PAID_CENTS,
    MAX_SFI_CENTS,
    MAX_INCOME_CENTS,
    MAX_ASSETS_CENTS,
    VALID_AGE_GROUPS,
    VALID_WAIVER_STATUSES,
    VALID_CAP_STATUSES,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    getTodayHongKongIso,
    isLawReviewDue,
    fmtHkdCents,
    formatCentsForInput,
    parseHkdCentsStrict,
    parseIntStrict,
    computeHkMedicalCap,
    evaluateRuntimeWithDrafts,
    encodeScenarioHash,
    parseScenarioHashStatus
  } = calcMod;

  // Static LAW_META reference for R130/R196 metadata completeness
  const LAW_META_REF = Object.freeze({
    region: LAW_META.region,
    taxYear: LAW_META.taxYear,
    effectiveFrom: LAW_META.effectiveFrom,
    reviewDue: LAW_META.reviewDue,
    authority: LAW_META.authority,
    officialUrl: LAW_META.officialUrl
  });
  void LAW_META_REF;

  if (typeof document !== 'undefined') {
    const el = id => document.getElementById(id);

    const OPTIN_KEY = 'hk-medical-cap.storageOptIn';
    const OPTIN_GEN_KEY = 'hk-medical-cap.storageOptInGen';
    const STORAGE_V2_KEY = 'hk-medical-cap.state.v2';
    const STORAGE_V1_KEY = 'hk-medical-cap.state.v1';
    const STORAGE_MIRROR_KEY = 'hk-medical-cap.state.v2.mirror';
    const LANG_KEY = 'hk-medical-cap.language';
    const ALL_OWN_STORAGE_KEYS = Object.freeze([
      OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY
    ]);

    const DERIVED_OUTPUT_IDS = Object.freeze([
      'heroTotalOut', 'heroSubOut',
      'barQualifyingVal', 'barCapVal', 'barCreditVal', 'barSfiVal',
      'capOut', 'capSub',
      'waivedOut', 'waivedSub',
      'sfiOut', 'sfiSub',
      'meansOut', 'meansSub',
      'rowAeInpatientOut', 'rowOutpatientOut', 'rowDiagnosticsOut', 'rowCapStatusOut',
      'traceRuleVal'
    ]);

    const stateSchema = CK.createStrictStateSchema({
      patientAgeGroup: { type: 'enum', options: [...VALID_AGE_GROUPS], default: DEFAULT_STATE.patientAgeGroup },
      waiverStatus: { type: 'enum', options: [...VALID_WAIVER_STATUSES], default: DEFAULT_STATE.waiverStatus },
      capApprovalStatus: { type: 'enum', options: [...VALID_CAP_STATUSES], default: DEFAULT_STATE.capApprovalStatus },
      priorPaidQualifyingCents: { type: 'int', min: 0, max: MAX_PRIOR_PAID_CENTS, default: DEFAULT_STATE.priorPaidQualifyingCents, v2String: true },
      aeTriage12Count: { type: 'int', min: 0, max: 365, default: DEFAULT_STATE.aeTriage12Count },
      aeTriage345Count: { type: 'int', min: 0, max: 365, default: DEFAULT_STATE.aeTriage345Count },
      acuteBedDays: { type: 'int', min: 0, max: 366, default: DEFAULT_STATE.acuteBedDays },
      convalescentBedDays: { type: 'int', min: 0, max: 366, default: DEFAULT_STATE.convalescentBedDays },
      dayProcedureCount: { type: 'int', min: 0, max: 365, default: DEFAULT_STATE.dayProcedureCount },
      sopcVisits: { type: 'int', min: 0, max: 365, default: DEFAULT_STATE.sopcVisits },
      sopcDrugUnits: { type: 'int', min: 0, max: 2000, default: DEFAULT_STATE.sopcDrugUnits },
      fmcVisits: { type: 'int', min: 0, max: 365, default: DEFAULT_STATE.fmcVisits },
      fmcDrugUnits: { type: 'int', min: 0, max: 2000, default: DEFAULT_STATE.fmcDrugUnits },
      radBasicCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.radBasicCount },
      radInterCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.radInterCount },
      radAdvCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.radAdvCount },
      pathBasicCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.pathBasicCount },
      pathInterCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.pathInterCount },
      pathAdvCount: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.pathAdvCount },
      sfiCents: { type: 'int', min: 0, max: MAX_SFI_CENTS, default: DEFAULT_STATE.sfiCents, v2String: true },
      householdSize: { type: 'int', min: 1, max: 5, default: DEFAULT_STATE.householdSize },
      elderlyCount: { type: 'int', min: 0, max: 5, default: DEFAULT_STATE.elderlyCount },
      monthlyIncomeCents: { type: 'int', min: 0, max: MAX_INCOME_CENTS, default: DEFAULT_STATE.monthlyIncomeCents, v2String: true },
      netAssetsCents: { type: 'int', min: 0, max: MAX_ASSETS_CENTS, default: DEFAULT_STATE.netAssetsCents, v2String: true }
    });

    let currentLang = 'zh-HK';
    let storageOptIn = false;
    let optInGen = null;
    let storageCorruptError = false;
    let corruptSeenGen = null;
    let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
    let shareIncludeScenario = false;
    let state = { ...DEFAULT_STATE };
    let drafts = {};
    let editingDomId = null;
    let activeHashError = null;
    let lastValidResult = null;
    let toastUndoSnapshot = null;
    let toastTimer = null;
    let historyStack = null;

    function t(key) {
      const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages['zh-HK'] || messages.en)) || {};
      return dict[key] ?? key;
    }

    // Guardrail #3: safeGetStorageItem NEVER conflates getItem() throwing with null!
    function safeGetStorageItem(key) {
      try {
        return { ok: true, value: localStorage.getItem(key) };
      } catch {
        return { ok: false, value: null };
      }
    }

    // Guardrail #5: RFC 4122 UUID v4 with crypto.randomUUID() + getRandomValues() fallback
    function newGenToken() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      }
      return `00000000-0000-4000-8000-${Date.now().toString(16).padStart(12, '0').slice(-12)}`;
    }

    // Guardrail #4: checks removeItem() success across all own keys, returns boolean; NEVER touches .state.v2.lock
    function clearAllAppStorage() {
      let allOk = true;
      for (const k of ALL_OWN_STORAGE_KEYS) {
        try {
          localStorage.removeItem(k);
        } catch {
          allOk = false;
        }
      }
      return allOk;
    }

    function updateStorageBanner(mode) {
      storageBannerMode = mode;
      const banner = el('storageBanner');
      const txt = el('storageBannerText');
      const btn = el('recoverStorageBtn');
      if (!banner) return;
      if (mode === 'none') {
        banner.hidden = true;
        return;
      }
      if (mode === 'corrupt') {
        if (txt) txt.textContent = t('storageRecoveryMsg');
        if (btn) btn.textContent = t('storageRecoverBtn');
        banner.hidden = false;
      } else if (mode === 'conflict') {
        if (txt) txt.textContent = t('storageConflictMsg');
        if (btn) btn.textContent = t('storageDismissBtn');
        banner.hidden = false;
      } else if (mode === 'rollback') {
        if (txt) txt.textContent = t('storageRollbackMsg');
        if (btn) btn.textContent = t('storageRetryClearBtn');
        banner.hidden = false;
      }
    }

    function showToast(msg, { withUndo = false } = {}) {
      const box = el('toast');
      const txt = el('toastText');
      const undoBtn = el('undoBtn');
      if (!box || !txt) return;
      txt.textContent = msg;
      if (undoBtn) undoBtn.hidden = !withUndo;
      box.classList.add('show');
      try { if (typeof box.showPopover === 'function' && !box.matches(':popover-open')) box.showPopover(); } catch { /* ignore */ }
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        box.classList.remove('show');
        try { if (typeof box.hidePopover === 'function' && box.matches(':popover-open')) box.hidePopover(); } catch { /* ignore */ }
        if (undoBtn) undoBtn.hidden = true;
        toastUndoSnapshot = null;
      }, 4000);
    }

    async function copyTextWithFallback(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch { /* fall through to execCommand */ }
      }
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return Boolean(ok);
      } catch {
        return false;
      }
    }

    function syncSaveButtonUi() {
      const btn = el('saveLocalBtn');
      if (!btn) return;
      btn.setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      btn.textContent = storageOptIn ? 'ON' : 'OFF';
    }

    function syncUndoButtons() {
      if (!historyStack) return;
      if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
      if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
    }

    function clearAllHistory(cleanState = state) {
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
      syncUndoButtons();
    }

    function handleCrossTabRevoke() {
      storageOptIn = false;
      optInGen = null;
      syncSaveButtonUi();
      clearAllHistory(state);
      updateStorageBanner('conflict');
    }

    // Generation-fenced storage write adapter
    function createGatedAdapter(ctrlGen) {
      return {
        writeV2(v2Obj) {
          if (!ctrlGen) return { ok: false, reason: 'no-gen' };
          const liveOptRes = safeGetStorageItem(OPTIN_KEY);
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!liveOptRes.ok || !liveGenRes.ok) {
            return { ok: false, reason: 'storage-read-error' };
          }
          if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
            return { ok: false, reason: 'stale-gen' };
          }
          try {
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
            return { ok: true, reason: null };
          } catch (err) {
            return { ok: false, reason: 'quota-error', err };
          }
        }
      };
    }

    // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows toastSaveFailed!
    function saveStateIfOptIn() {
      if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) {
        return true;
      }
      const adapter = createGatedAdapter(optInGen);
      const res = adapter.writeV2(stateSchema.runtimeToV2(state));
      if (!res.ok && res.reason === 'stale-gen') {
        handleCrossTabRevoke();
        return false;
      }
      if (!res.ok) {
        storageOptIn = false;
        // Intentionally KEEP optInGen intact so Clear Saved still recognizes ownership and deletes all own keys!
        syncSaveButtonUi();
        showToast(t('toastSaveFailed'));
        return false;
      }
      return true;
    }

    // Guardrail #5 + R1 P1-01 & P1-02:
    // - Re-evaluate live Hong Kong date before enabling save.
    // - Distinguish owned retry (optInGen !== null && liveGen === optInGen) from initial opt-in so retry QuotaExceededError NEVER wipes last valid saved data!
    // - On initial opt-in rollback failure, retain optInGen = nextGen & show rollback banner so Clear Saved can cleanly delete leftover keys.
    function enableLocalStorageOptIn() {
      const liveRes = render();
      if (Object.keys(drafts).length > 0 || !liveRes?.ok || !liveRes?.actionsAllowed || activeHashError) {
        showToast(t('toastOptInBlocked'));
        return false;
      }
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveOptRes.ok || !liveGenRes.ok) {
        showToast(t('toastSaveFailed'));
        return false;
      }

      const v2Json = JSON.stringify(stateSchema.runtimeToV2(state));
      const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
      if (isOwnedRetry) {
        try {
          localStorage.setItem(STORAGE_V2_KEY, v2Json);
          localStorage.setItem(LANG_KEY, currentLang);
          storageOptIn = true;
          storageCorruptError = false;
          corruptSeenGen = null;
          updateStorageBanner('none');
          syncSaveButtonUi();
          showToast(t('toastSavedOn'));
          return true;
        } catch {
          // P1-01: Preserve existing valid 4 keys & optInGen! NEVER call clearAllAppStorage()!
          storageOptIn = false;
          syncSaveButtonUi();
          showToast(t('toastSaveFailed'));
          return false;
        }
      }

      if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
        handleCrossTabRevoke();
        return false;
      }

      const nextGen = newGenToken();
      try {
        localStorage.setItem(OPTIN_GEN_KEY, nextGen);
        localStorage.setItem(OPTIN_KEY, '1');
        localStorage.setItem(STORAGE_V2_KEY, v2Json);
        localStorage.setItem(LANG_KEY, currentLang);
        storageOptIn = true;
        optInGen = nextGen;
        storageCorruptError = false;
        corruptSeenGen = null;
        updateStorageBanner('none');
        syncSaveButtonUi();
        showToast(t('toastSavedOn'));
        return true;
      } catch {
        const checkGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        let rollbackOk = false;
        if (checkGenRes.ok && (checkGenRes.value === nextGen || checkGenRes.value === null)) {
          rollbackOk = clearAllAppStorage();
        }
        storageOptIn = false;
        if (rollbackOk) {
          optInGen = null;
          updateStorageBanner('none');
          syncSaveButtonUi();
          showToast(t('toastSaveFailed'));
        } else {
          // P1-02: Retain ownership token so Clear Saved / Retry Clear can cleanly delete leftover keys!
          optInGen = nextGen;
          syncSaveButtonUi();
          updateStorageBanner('rollback');
          showToast(t('toastClearFailed'));
        }
        return false;
      }
    }

    // Guardrail #7: Strict ownership check before clearing saved data (NO !expectedGen bypass!)
    function clearSaved({ showFeedback = true, disableOnly = false } = {}) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const canDelete = liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen));
      if (!liveGenRes.ok) {
        if (showFeedback) showToast(t('toastClearFailed'));
        return false;
      }
      if (!canDelete) {
        handleCrossTabRevoke();
        return false;
      }
      const cleared = clearAllAppStorage();
      if (!cleared) {
        if (showFeedback) showToast(t('toastClearFailed'));
        return false;
      }
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      updateStorageBanner('none');
      syncSaveButtonUi();
      if (showFeedback) showToast(disableOnly ? t('toastSavedOff') : t('toastCleared'));
      return true;
    }

    function recoverCorruptStorage() {
      if (storageBannerMode === 'conflict') {
        updateStorageBanner('none');
        return;
      }
      if (storageBannerMode === 'rollback') {
        clearSaved({ showFeedback: true });
        return;
      }
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
      if (!canDelete) {
        handleCrossTabRevoke();
        return;
      }
      const cleared = clearAllAppStorage();
      if (!cleared) {
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      updateStorageBanner('none');
      syncSaveButtonUi();
      showToast(t('toastCleared'));
    }

    function loadInitialStorageAndHash() {
      // Detect language first (storage only if opt-in is '1')
      const initOptRes = safeGetStorageItem(OPTIN_KEY);
      const initGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (initOptRes.ok && initOptRes.value === '1') {
        // Capture corruptSeenGen BEFORE JSON.parse() on boot (Guardrail #7)!
        corruptSeenGen = initGenRes.ok ? initGenRes.value : null;
        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'zh-HK' || langRes.value === 'en')) {
          currentLang = langRes.value;
        } else if (typeof detectLanguage === 'function') {
          currentLang = detectLanguage(navigator.languages || [navigator.language]);
        }
        const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
        if (!rawRes.ok) {
          storageCorruptError = true;
          updateStorageBanner('corrupt');
        } else if (rawRes.value !== null) {
          try {
            const parsed = JSON.parse(rawRes.value);
            if (stateSchema.isValidV2(parsed)) {
              const candidate = { ...stateSchema.v2ToRuntime(parsed) };
              if (computeHkMedicalCap(candidate, { evaluationDate: '2026-06-15' }).ok) {
                state = candidate;
                storageOptIn = true;
                optInGen = initGenRes.ok ? initGenRes.value : null;
              } else {
                storageCorruptError = true;
                updateStorageBanner('corrupt');
              }
            } else {
              storageCorruptError = true;
              updateStorageBanner('corrupt');
            }
          } catch {
            storageCorruptError = true;
            updateStorageBanner('corrupt');
          }
        } else {
          storageOptIn = true;
          optInGen = initGenRes.ok ? initGenRes.value : null;
        }
      } else if (typeof detectLanguage === 'function') {
        currentLang = detectLanguage(navigator.languages || [navigator.language]);
      }

      const initHash = parseScenarioHashStatus(location.hash);
      if (initHash.status === 'ok' && initHash.state) {
        state = { ...initHash.state };
      } else if (initHash.status === 'invalid') {
        // P1-04: NEVER display private saved state when an invalid share hash is opened!
        state = { ...DEFAULT_STATE };
        activeHashError = initHash.reason;
      }
    }

    function applyLocaleTexts() {
      document.documentElement.lang = currentLang;
      document.title = t('appTitle');
      for (const node of document.querySelectorAll('[data-text]')) {
        const key = node.getAttribute('data-text');
        if (key) node.textContent = t(key);
      }
      for (const node of document.querySelectorAll('[data-aria-label]')) {
        const key = node.getAttribute('data-aria-label');
        if (key) node.setAttribute('aria-label', t(key));
      }
      if (el('langToggleBtn')) {
        el('langToggleBtn').textContent = currentLang === 'zh-HK' ? 'EN' : '繁';
      }
      if (el('language')) {
        el('language').value = currentLang;
      }
      if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
    }

    function syncInputsFromState() {
      const setVal = (id, val) => {
        const node = el(id);
        if (!node || editingDomId === id) return;
        node.value = String(val);
      };
      setVal('patientAgeGroupIn', state.patientAgeGroup);
      setVal('waiverStatusIn', state.waiverStatus);
      setVal('capApprovalStatusIn', state.capApprovalStatus);
      setVal('priorPaidQualifyingIn', formatCentsForInput(state.priorPaidQualifyingCents));
      setVal('aeTriage12CountIn', state.aeTriage12Count);
      setVal('aeTriage345CountIn', state.aeTriage345Count);
      setVal('acuteBedDaysIn', state.acuteBedDays);
      setVal('convalescentBedDaysIn', state.convalescentBedDays);
      setVal('dayProcedureCountIn', state.dayProcedureCount);
      setVal('sopcVisitsIn', state.sopcVisits);
      setVal('sopcDrugUnitsIn', state.sopcDrugUnits);
      setVal('fmcVisitsIn', state.fmcVisits);
      setVal('fmcDrugUnitsIn', state.fmcDrugUnits);
      setVal('radBasicCountIn', state.radBasicCount);
      setVal('radInterCountIn', state.radInterCount);
      setVal('radAdvCountIn', state.radAdvCount);
      setVal('pathBasicCountIn', state.pathBasicCount);
      setVal('pathInterCountIn', state.pathInterCount);
      setVal('pathAdvCountIn', state.pathAdvCount);
      setVal('sfiIn', formatCentsForInput(state.sfiCents));
      setVal('householdSizeIn', state.householdSize);
      setVal('elderlyCountIn', state.elderlyCount);
      setVal('monthlyIncomeIn', formatCentsForInput(state.monthlyIncomeCents));
      setVal('netAssetsIn', formatCentsForInput(state.netAssetsCents));

      if (el('meansDetails') && state.waiverStatus === 'means_screen') {
        el('meansDetails').open = true;
      }
      if (el('diagDetails') && (state.radBasicCount + state.radInterCount + state.radAdvCount + state.pathBasicCount + state.pathInterCount + state.pathAdvCount > 0)) {
        el('diagDetails').open = true;
      }
    }

    function setActionsEnabled(enabled) {
      for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
        const b = el(id);
        if (b) b.disabled = !enabled;
      }
    }

    function retractAllOutputs(errorText) {
      for (const id of DERIVED_OUTPUT_IDS) {
        const n = el(id);
        if (n) n.textContent = '—';
      }
      for (const id of ['barQualifyingFill', 'barCapFill', 'barCreditFill', 'barSfiFill']) {
        const n = el(id);
        if (n) n.style.width = '0%';
      }
      const pill = el('statusPill');
      if (pill) {
        pill.dataset.status = 'error';
        pill.textContent = t('statusInvalid');
      }
      const vm = el('validationMsg');
      if (vm) {
        vm.textContent = errorText;
        vm.hidden = false;
      }
      const pn = el('policyNotice');
      if (pn) pn.hidden = true;
      setActionsEnabled(false);
    }

    function errorMessageForReason(reason) {
      if (reason === 'elderly-exceeds-household') return t('errElderlyExceeds');
      if (reason === 'cap-approved-below-threshold') return t('errCapApprovedPrior');
      if (reason === 'auto-waiver-with-cap-approved') return t('errAutoCapConflict');
      if (reason === 'no-active-rule-set') return t('errOutOfWindow');
      return t('errInvalidInput');
    }

    function updateInvalidInputHighlights(errorField) {
      const map = {
        priorPaidQualifyingCents: 'priorPaidQualifyingIn',
        aeTriage12Count: 'aeTriage12CountIn',
        aeTriage345Count: 'aeTriage345CountIn',
        acuteBedDays: 'acuteBedDaysIn',
        convalescentBedDays: 'convalescentBedDaysIn',
        dayProcedureCount: 'dayProcedureCountIn',
        sopcVisits: 'sopcVisitsIn',
        sopcDrugUnits: 'sopcDrugUnitsIn',
        fmcVisits: 'fmcVisitsIn',
        fmcDrugUnits: 'fmcDrugUnitsIn',
        radBasicCount: 'radBasicCountIn',
        radInterCount: 'radInterCountIn',
        radAdvCount: 'radAdvCountIn',
        pathBasicCount: 'pathBasicCountIn',
        pathInterCount: 'pathInterCountIn',
        pathAdvCount: 'pathAdvCountIn',
        sfiCents: 'sfiIn',
        householdSize: 'householdSizeIn',
        elderlyCount: 'elderlyCountIn',
        monthlyIncomeCents: 'monthlyIncomeIn',
        netAssetsCents: 'netAssetsIn'
      };
      for (const [field, domId] of Object.entries(map)) {
        const node = el(domId);
        if (!node) continue;
        const bad = Object.prototype.hasOwnProperty.call(drafts, field) || errorField === field;
        node.classList.toggle('is-invalid', bad);
      }
    }

    function render({ syncInputs = false } = {}) {
      const todayHk = getTodayHongKongIso();
      if (el('lawReview')) {
        el('lawReview').hidden = !isLawReviewDue(todayHk);
      }
      if (syncInputs) syncInputsFromState();

      // Guardrail #9: ALWAYS pass live Asia/Hong_Kong evaluationDate into evaluateRuntimeWithDrafts!
      const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: todayHk });
      lastValidResult = res;
      updateInvalidInputHighlights(res.ok ? null : res.errorField);

      if (!res.ok || !res.actionsAllowed) {
        retractAllOutputs(errorMessageForReason(res.reason));
        return res;
      }

      if (el('validationMsg')) {
        if (activeHashError) {
          el('validationMsg').textContent = t('errHashInvalid');
          el('validationMsg').hidden = false;
        } else {
          el('validationMsg').hidden = true;
        }
      }

      const isZh = currentLang === 'zh-HK';
      el('heroTotalOut').textContent = fmtHkdCents(res.totalCashOutflowCents);
      el('heroSubOut').textContent = isZh
        ? `合資格實付 ${fmtHkdCents(res.qualifyingCashOutflowCents)} ＋ 自費 SFI ${fmtHkdCents(res.sfiExcludedCents)} · 距上限 ${fmtHkdCents(res.remainingToCapThresholdCents)}`
        : `Qualifying paid ${fmtHkdCents(res.qualifyingCashOutflowCents)} + Excluded SFI ${fmtHkdCents(res.sfiExcludedCents)} · To cap ${fmtHkdCents(res.remainingToCapThresholdCents)}`;

      // Status pill
      const pill = el('statusPill');
      if (res.screeningCode === 1) {
        pill.dataset.status = 'ok';
        pill.textContent = t('statusAutoWaiver');
      } else if (state.capApprovalStatus === 'already_approved') {
        pill.dataset.status = 'ok';
        pill.textContent = t('statusCapApproved');
      } else if (res.screeningCode === 2) {
        pill.dataset.status = 'ok';
        pill.textContent = t('statusMeansFull');
      } else if (res.screeningCode === 3) {
        pill.dataset.status = 'info';
        pill.textContent = t('statusMeansPartial');
      } else if (res.screeningCode === 4) {
        pill.dataset.status = 'warn';
        pill.textContent = t('statusMeansIneligible');
      } else if (res.capThresholdReached === 1) {
        pill.dataset.status = 'info';
        pill.textContent = t('statusCapReached');
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t('statusOk');
      }

      // Comparison bars (pure CSSOM .style.width, zero HTML inline styles)
      const maxBar = Math.max(1000000, res.totalCashOutflowCents, res.qualifyingCashOutflowCents, res.sfiExcludedCents);
      const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
      el('barQualifyingFill').style.width = pct(res.qualifyingCashOutflowCents);
      el('barQualifyingVal').textContent = fmtHkdCents(res.qualifyingCashOutflowCents);
      el('barCapFill').style.width = pct(res.theoreticalCappedQualifyingCents);
      el('barCapVal').textContent = fmtHkdCents(res.theoreticalCappedQualifyingCents);
      el('barCreditFill').style.width = pct(res.haAccountCreditBalanceCents);
      el('barCreditVal').textContent = fmtHkdCents(res.haAccountCreditBalanceCents);
      el('barSfiFill').style.width = pct(res.sfiExcludedCents);
      el('barSfiVal').textContent = fmtHkdCents(res.sfiExcludedCents);

      // 4 KPI cells
      el('capOut').textContent = `${fmtHkdCents(res.theoreticalCappedQualifyingCents)} / ${fmtHkdCents(res.haAccountCreditBalanceCents)}`;
      el('capSub').textContent = isZh
        ? `理論封頂 / 無到期日帳戶結餘 · 距門檻 ${fmtHkdCents(res.remainingToCapThresholdCents)}`
        : `Cap ceiling / Non-expiring HA credit · To cap ${fmtHkdCents(res.remainingToCapThresholdCents)}`;

      const totalWaived = res.waiverSavingsCents + res.postApprovalWaivedFeesCents;
      el('waivedOut').textContent = fmtHkdCents(totalWaived);
      el('waivedSub').textContent = state.waiverStatus === 'auto_full'
        ? (isZh ? '自動全額豁免合資格新費用' : 'Automatic full waiver on new fees')
        : (state.capApprovalStatus === 'already_approved'
          ? (isZh ? '已獲批上限後即時豁免' : 'Waived after cap approval')
          : (isZh ? '核准前須先繳清合資格帳單' : 'Pay eligible bills before approval'));

      el('sfiOut').textContent = fmtHkdCents(res.sfiExcludedCents);
      el('sfiSub').textContent = isZh
        ? `扣結餘後理論淨負擔（含 SFI）${fmtHkdCents(res.theoreticalNetAfterCreditCents)}`
        : `Theoretical net after credit + SFI: ${fmtHkdCents(res.theoreticalNetAfterCreditCents)}`;

      const meansLabelsZh = ['未啟用預篩', '自動全額豁免', '可考慮全額減免', '可考慮部分減免', '超出門檻'];
      const meansLabelsEn = ['Not Screened', 'Auto Full Waiver', 'Likely Full Waiver', 'Likely Partial Waiver', 'Above Limits'];
      el('meansOut').textContent = (isZh ? meansLabelsZh : meansLabelsEn)[res.screeningCode];
      el('meansSub').textContent = state.waiverStatus === 'means_screen'
        ? (isZh
          ? `入息上限 <${fmtHkdCents(res.fullWaiverIncomeLimitCents)}/${fmtHkdCents(res.upperIncomeLimitCents)} · 資產 ≤${fmtHkdCents(res.effectiveAssetLimitCents)}`
          : `Inc <${fmtHkdCents(res.fullWaiverIncomeLimitCents)}/${fmtHkdCents(res.upperIncomeLimitCents)} · Assets ≤${fmtHkdCents(res.effectiveAssetLimitCents)}`)
        : (isZh ? '可切換「經濟審查預篩」檢視 1–5 人限額' : 'Switch to Means-Test Screening for 1–5p limits');

      // Breakdown table
      el('rowAeInpatientOut').textContent = `${fmtHkdCents(res.aeFeeCents)} + ${fmtHkdCents(res.inpatientFeeCents)}`;
      el('rowOutpatientOut').textContent = `${fmtHkdCents(res.sopcFeeCents)} + ${fmtHkdCents(res.fmcFeeCents)}`;
      el('rowDiagnosticsOut').textContent = `${fmtHkdCents(res.radiologyFeeCents)} + ${fmtHkdCents(res.pathologyFeeCents)}`;
      el('rowCapStatusOut').textContent = `${fmtHkdCents(res.qualifyingCashOutflowCents)} / HK$10,000`;
      el('traceRuleVal').textContent = `${res.ruleSetId} (${res.evaluationDate})`;

      // Contextual policy notices
      const notices = [];
      if (res.sfiExcludedCents > 0) notices.push(t('noticeSfiExcluded'));
      if (res.haAccountCreditBalanceCents > 0) notices.push(t('noticeCreditBalance'));
      if (state.waiverStatus === 'means_screen') notices.push(t('noticeMeansScreening'));
      const pn = el('policyNotice');
      if (pn) {
        if (notices.length > 0) {
          pn.textContent = notices.join(' ');
          pn.hidden = false;
        } else {
          pn.hidden = true;
        }
      }

      setActionsEnabled(true);
      return res;
    }

    function commitStateChange(nextState, { recordHistory = true, syncInputs = false } = {}) {
      activeHashError = null;
      state = { ...nextState };
      if (recordHistory && historyStack && Object.keys(drafts).length === 0) {
        historyStack.push({ state: { ...state }, drafts: {} });
        syncUndoButtons();
      }
      render({ syncInputs });
      return saveStateIfOptIn();
    }

    function bindIntField(domId, field, min, max) {
      const node = el(domId);
      if (!node) return;
      node.addEventListener('focus', () => { editingDomId = domId; });
      node.addEventListener('blur', () => {
        editingDomId = null;
        if (!Object.prototype.hasOwnProperty.call(drafts, field)) {
          node.value = String(state[field]);
        }
      });
      node.addEventListener('input', () => {
        const parsed = parseIntStrict(node.value, min, max);
        if (parsed === null) {
          drafts[field] = node.value;
          render();
        } else {
          delete drafts[field];
          commitStateChange({ ...state, [field]: parsed });
        }
      });
    }

    function bindMoneyField(domId, field, maxCents) {
      const node = el(domId);
      if (!node) return;
      node.addEventListener('focus', () => { editingDomId = domId; });
      node.addEventListener('blur', () => {
        editingDomId = null;
        if (!Object.prototype.hasOwnProperty.call(drafts, field)) {
          node.value = formatCentsForInput(state[field]);
        }
      });
      node.addEventListener('input', () => {
        const parsed = parseHkdCentsStrict(node.value, maxCents);
        if (parsed === null) {
          drafts[field] = node.value;
          render();
        } else {
          delete drafts[field];
          commitStateChange({ ...state, [field]: parsed });
        }
      });
    }

    function bindEnumSelect(domId, field) {
      const node = el(domId);
      if (!node) return;
      node.addEventListener('change', () => {
        delete drafts[field];
        const next = { ...state, [field]: node.value };
        // Keep helpful UX without silent corruption: only auto-open panels
        commitStateChange(next, { syncInputs: true });
      });
    }

    function buildSummaryText(res) {
      const isZh = currentLang === 'zh-HK';
      if (isZh) {
        return [
          `香港公營醫療收費與全年 HK$10,000 上限試算（${res.evaluationDate} · ${res.ruleSetId}）`,
          `全年現金支出（含自費 SFI）：${fmtHkdCents(res.totalCashOutflowCents)}`,
          `合資格公營醫療實付：${fmtHkdCents(res.qualifyingCashOutflowCents)}`,
          `理論上限封頂：${fmtHkdCents(res.theoreticalCappedQualifyingCents)} · 醫管局帳戶結餘（無到期日）：${fmtHkdCents(res.haAccountCreditBalanceCents)}`,
          `自動／核准後豁免：${fmtHkdCents(res.waiverSavingsCents + res.postApprovalWaivedFeesCents)}`,
          `自費藥物及項目 SFI（不計入上限）：${fmtHkdCents(res.sfiExcludedCents)}`,
          `明細：急症 ${fmtHkdCents(res.aeFeeCents)}｜住院/日間 ${fmtHkdCents(res.inpatientFeeCents)}｜專科 ${fmtHkdCents(res.sopcFeeCents)}｜家庭醫學 ${fmtHkdCents(res.fmcFeeCents)}｜放射 ${fmtHkdCents(res.radiologyFeeCents)}｜病理 ${fmtHkdCents(res.pathologyFeeCents)}`
        ].join('\n');
      }
      return [
        `HK Public Medical Fee & HK$10,000 Cap (${res.evaluationDate} · ${res.ruleSetId})`,
        `Total Cash Outflow (incl. SFI): ${fmtHkdCents(res.totalCashOutflowCents)}`,
        `Qualifying HA Cash Paid: ${fmtHkdCents(res.qualifyingCashOutflowCents)}`,
        `Theoretical Cap Ceiling: ${fmtHkdCents(res.theoreticalCappedQualifyingCents)} · Non-Expiring HA Credit: ${fmtHkdCents(res.haAccountCreditBalanceCents)}`,
        `Auto / Post-Approval Waived: ${fmtHkdCents(res.waiverSavingsCents + res.postApprovalWaivedFeesCents)}`,
        `Excluded SFI (Not Capped): ${fmtHkdCents(res.sfiExcludedCents)}`,
        `Breakdown: A&E ${fmtHkdCents(res.aeFeeCents)} | Inpatient/Day ${fmtHkdCents(res.inpatientFeeCents)} | SOPC ${fmtHkdCents(res.sopcFeeCents)} | FMC ${fmtHkdCents(res.fmcFeeCents)} | Rad ${fmtHkdCents(res.radiologyFeeCents)} | Path ${fmtHkdCents(res.pathologyFeeCents)}`
      ].join('\n');
    }

    function buildCsv(res) {
      const rows = [
        ['Field', 'Amount_HKD'],
        ['Evaluation_Date', res.evaluationDate],
        ['Rule_Set', res.ruleSetId],
        ['AE_Fee', formatCentsForInput(res.aeFeeCents)],
        ['Inpatient_And_Day_Procedure', formatCentsForInput(res.inpatientFeeCents)],
        ['SOPC_And_Drugs', formatCentsForInput(res.sopcFeeCents)],
        ['FMC_And_Drugs', formatCentsForInput(res.fmcFeeCents)],
        ['Non_Urgent_Radiology', formatCentsForInput(res.radiologyFeeCents)],
        ['Non_Urgent_Pathology', formatCentsForInput(res.pathologyFeeCents)],
        ['Qualifying_Cash_Outflow', formatCentsForInput(res.qualifyingCashOutflowCents)],
        ['Theoretical_Capped_Qualifying', formatCentsForInput(res.theoreticalCappedQualifyingCents)],
        ['HA_Account_Credit_Balance', formatCentsForInput(res.haAccountCreditBalanceCents)],
        ['Waiver_And_PostApproval_Saved', formatCentsForInput(res.waiverSavingsCents + res.postApprovalWaivedFeesCents)],
        ['Excluded_SFI', formatCentsForInput(res.sfiExcludedCents)],
        ['Total_Cash_Outflow', formatCentsForInput(res.totalCashOutflowCents)],
        ['Theoretical_Net_After_Credit_And_SFI', formatCentsForInput(res.theoreticalNetAfterCreditCents)]
      ];
      return '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    }

    function wireEvents() {
      bindEnumSelect('patientAgeGroupIn', 'patientAgeGroup');
      bindEnumSelect('waiverStatusIn', 'waiverStatus');
      bindEnumSelect('capApprovalStatusIn', 'capApprovalStatus');
      bindMoneyField('priorPaidQualifyingIn', 'priorPaidQualifyingCents', MAX_PRIOR_PAID_CENTS);
      bindIntField('aeTriage12CountIn', 'aeTriage12Count', 0, 365);
      bindIntField('aeTriage345CountIn', 'aeTriage345Count', 0, 365);
      bindIntField('acuteBedDaysIn', 'acuteBedDays', 0, 366);
      bindIntField('convalescentBedDaysIn', 'convalescentBedDays', 0, 366);
      bindIntField('dayProcedureCountIn', 'dayProcedureCount', 0, 365);
      bindIntField('sopcVisitsIn', 'sopcVisits', 0, 365);
      bindIntField('sopcDrugUnitsIn', 'sopcDrugUnits', 0, 2000);
      bindIntField('fmcVisitsIn', 'fmcVisits', 0, 365);
      bindIntField('fmcDrugUnitsIn', 'fmcDrugUnits', 0, 2000);
      bindIntField('radBasicCountIn', 'radBasicCount', 0, 200);
      bindIntField('radInterCountIn', 'radInterCount', 0, 200);
      bindIntField('radAdvCountIn', 'radAdvCount', 0, 200);
      bindIntField('pathBasicCountIn', 'pathBasicCount', 0, 200);
      bindIntField('pathInterCountIn', 'pathInterCount', 0, 200);
      bindIntField('pathAdvCountIn', 'pathAdvCount', 0, 200);
      bindMoneyField('sfiIn', 'sfiCents', MAX_SFI_CENTS);
      bindIntField('householdSizeIn', 'householdSize', 1, 5);
      bindIntField('elderlyCountIn', 'elderlyCount', 0, 5);
      bindMoneyField('monthlyIncomeIn', 'monthlyIncomeCents', MAX_INCOME_CENTS);
      bindMoneyField('netAssetsIn', 'netAssetsCents', MAX_ASSETS_CENTS);

      // Presets
      const presetButtons = [
        ['presetRoutineBtn', 'routine'],
        ['presetSevereBtn', 'severeCap'],
        ['presetOncologyBtn', 'oncologySfi'],
        ['presetWaiverBtn', 'waiverScreen']
      ];
      for (const [btnId, key] of presetButtons) {
        el(btnId)?.addEventListener('click', () => {
          drafts = {};
          editingDomId = null;
          for (const [id] of presetButtons) el(id)?.classList.toggle('is-active', id === btnId);
          commitStateChange({ ...SCENARIO_PRESETS[key] }, { syncInputs: true });
        });
      }

      // Reset (Guardrail #6: NEVER overwrite toastSaveFailed with toastReset!)
      const handleReset = () => {
        toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
        drafts = {};
        editingDomId = null;
        for (const [id, key] of presetButtons) el(id)?.classList.toggle('is-active', key === 'routine');
        const savedOk = commitStateChange({ ...DEFAULT_STATE }, { syncInputs: true });
        if (savedOk) showToast(t('toastReset'), { withUndo: true });
      };
      el('resetBtn')?.addEventListener('click', handleReset);
      el('errorReset')?.addEventListener('click', () => {
        if (el('errorBanner')) el('errorBanner').hidden = true;
        handleReset();
      });

      el('undoBtn')?.addEventListener('click', () => {
        if (!toastUndoSnapshot) return;
        const snap = toastUndoSnapshot;
        toastUndoSnapshot = null;
        drafts = { ...snap.drafts };
        commitStateChange({ ...snap.state }, { syncInputs: true });
        el('toast')?.classList.remove('show');
      });

      // Undo / Redo steps
      el('undoStepBtn')?.addEventListener('click', () => {
        if (!historyStack || !historyStack.canUndo()) return;
        const prev = historyStack.undo();
        if (prev) {
          drafts = { ...prev.drafts };
          commitStateChange({ ...prev.state }, { recordHistory: false, syncInputs: true });
          syncUndoButtons();
        }
      });
      el('redoStepBtn')?.addEventListener('click', () => {
        if (!historyStack || !historyStack.canRedo()) return;
        const next = historyStack.redo();
        if (next) {
          drafts = { ...next.drafts };
          commitStateChange({ ...next.state }, { recordHistory: false, syncInputs: true });
          syncUndoButtons();
        }
      });

      // Guardrail #9: Re-evaluate live Asia/Hong_Kong evaluationDate at the start of EVERY action handler!
      el('copySummaryBtn')?.addEventListener('click', async () => {
        const res = render();
        if (!res.ok || !res.actionsAllowed) return;
        const ok = await copyTextWithFallback(buildSummaryText(res));
        showToast(ok ? t('toastCopied') : t('toastCopyFailed'));
      });

      el('exportCsvBtn')?.addEventListener('click', () => {
        const res = render();
        if (!res.ok || !res.actionsAllowed) return;
        const csv = buildCsv(res);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hk-medical-cap-${res.evaluationDate}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(t('toastCsv'));
      });

      el('printBtn')?.addEventListener('click', () => {
        const res = render();
        if (!res.ok || !res.actionsAllowed) return;
        window.print();
      });

      const doShare = async () => {
        const res = render();
        if (!res.ok || !res.actionsAllowed) return;
        const base = location.href.split('#')[0];
        const shareUrl = shareIncludeScenario ? (base + encodeScenarioHash(state)) : base;
        if (navigator.share) {
          try {
            await navigator.share({ title: t('appTitle'), url: shareUrl });
            return;
          } catch (err) {
            // P1-03: User cancelled native share -> exit silently with ZERO clipboard fallback!
            if (err && err.name === 'AbortError') return;
          }
        }
        const ok = await copyTextWithFallback(shareUrl);
        showToast(ok ? t('toastShareCopied') : t('toastCopyFailed'));
      };
      el('shareBtn')?.addEventListener('click', doShare);
      el('share')?.addEventListener('click', doShare);

      el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
        shareIncludeScenario = !shareIncludeScenario;
        el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
      });

      // Language switching (topbar + dialog #language)
      const setLang = nextLang => {
        currentLang = nextLang === 'en' ? 'en' : 'zh-HK';
        applyLocaleTexts();
        render();
        if (storageOptIn && optInGen) {
          const liveOptRes = safeGetStorageItem(OPTIN_KEY);
          const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
            try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
          }
        }
      };
      el('langToggleBtn')?.addEventListener('click', () => setLang(currentLang === 'zh-HK' ? 'en' : 'zh-HK'));
      el('language')?.addEventListener('change', e => setLang(e.target.value));

      // Help dialog & local storage opt-in
      el('help')?.addEventListener('click', () => el('helpDialog')?.showModal());
      el('closeHelpBtn')?.addEventListener('click', () => el('helpDialog')?.close());
      el('saveLocalBtn')?.addEventListener('click', () => {
        if (storageOptIn) {
          clearSaved({ showFeedback: true, disableOnly: true });
        } else {
          enableLocalStorageOptIn();
        }
      });
      el('clearSavedBtn')?.addEventListener('click', () => clearSaved({ showFeedback: true }));
      el('recoverStorageBtn')?.addEventListener('click', recoverCorruptStorage);

      // Mobile tabs
      const grid = document.querySelector('.workbench-grid');
      for (const btn of document.querySelectorAll('.tab-btn')) {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab || 'result';
          if (grid) grid.dataset.activeTab = tab;
          for (const b of document.querySelectorAll('.tab-btn')) {
            b.classList.toggle('is-active', b === btn);
          }
        });
      }

      // Cross-tab storage listener + Guardrail #9 visibilitychange/focus re-evaluation
      window.addEventListener('storage', e => {
        if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
          if (storageOptIn || optInGen) {
            const liveOptRes = safeGetStorageItem(OPTIN_KEY);
            const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
            if (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen) {
              handleCrossTabRevoke();
            }
          }
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') render();
      });
      window.addEventListener('focus', () => render());
      window.addEventListener('beforeprint', () => render());
      window.addEventListener('hashchange', () => {
        const parsed = parseScenarioHashStatus(location.hash);
        if (parsed.status === 'ok' && parsed.state) {
          activeHashError = null;
          drafts = {};
          editingDomId = null;
          state = { ...parsed.state };
          clearAllHistory(state);
          render({ syncInputs: true });
        } else if (parsed.status === 'invalid') {
          activeHashError = parsed.reason;
          drafts = {};
          editingDomId = null;
          state = { ...DEFAULT_STATE };
          clearAllHistory(state);
          render({ syncInputs: true });
        }
      });

      // P2-03: Active Hong Kong midnight rollover timer so foreground idle tab retracts at 2027-01-01 00:00 HKT
      const scheduleHkMidnightRefresh = () => {
        const nowMs = Date.now();
        const hkMs = nowMs + 8 * 3600 * 1000;
        const msIntoDay = hkMs % 86400000;
        const msToNextMidnight = 86400000 - msIntoDay + 1500;
        setTimeout(() => {
          render();
          scheduleHkMidnightRefresh();
        }, Math.min(msToNextMidnight, 2147483000));
      };
      scheduleHkMidnightRefresh();

      window.addEventListener('error', () => {
        if (el('errorBanner')) el('errorBanner').hidden = false;
      });
    }

    function boot() {
      if (typeof RELEASE !== 'undefined' && el('version')) {
        el('version').textContent = RELEASE;
      }
      loadInitialStorageAndHash();
      historyStack = CK.createHistoryStack({ limit: 40, initial: { state: { ...state }, drafts: {} } });
      applyLocaleTexts();
      syncSaveButtonUi();
      syncInputsFromState();
      wireEvents();
      render();
      syncUndoButtons();
    }

    globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }

  if (isNodeCjs) {
    module.exports = calcMod;
  }
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
