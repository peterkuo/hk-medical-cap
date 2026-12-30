# LAW-SPEC — `hk-medical-cap` (`Hong Kong SAR` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `hk-medical-cap`
- **Primary Model / Region**: `M20` (L2) · `HK` (`timeZone`: `Asia/Hong_Kong`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - *Annual Spending Cap Period*: Calendar year (`2026-01-01` to `2026-12-31`), determined by 2026 service & billing year with full payment of eligible bills; formal cap application deadline is **`2027-03-31`** (March 31 of the following year). Services rendered in 2025 (even if billed in 2026) do NOT count toward the 2026 annual cap.
  - *Means-Test Preliminary Screening Schedules*: Uses the Hospital Authority's current active **Q3 2026 MMDHI** income table (updated November 2026) and **2026/27 PRH-aligned** base asset table (updated April 2026) strictly as a **current-date preliminary eligibility screening** (NOT a retroactive full-year 2026 fixed means-test table).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `hk-ha-fee-reform-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, *Hospital Authority Ordinance* Cap. 113 + Government Gazette Notice `2025-04-25` + Health Bureau / HA *Public Healthcare Fees and Charges Reform* announced `2025-03-25`):
    - **HK$10,000 Annual Spending Cap (*全年收費上限 HK$10,000*) — Exact Cashflow & Credit Mechanics**:
      - Universal across **Eligible Persons (*符合資格人士*)** (HKID holders with valid residency status, eligible children under 11, and approved categories) with no means test.
      - **Not automatic**: Patients must settle all outstanding eligible HA bills in full to accumulate at least **`HK$10,000`** in qualifying paid fees before applying via **HA Go** or hospital **shroff offices** (one-stop electronic kiosks display accumulated spending balance; formal application is via HA Go or shroff office; approx. 14 calendar days processing; deadline `2027-03-31`; excludes stays deemed "not clinically necessary"). Actual qualifying amounts paid under a partial waiver also accumulate toward the `HK$10,000` threshold.
      - **Pre-Approval Excess → Non-Expiring HA Account Credit Balance**: Fees remain payable while an application is pending. Any qualifying fees paid in excess of `HK$10,000` before cap approval takes effect are **NOT refunded in cash** in principle (special refund arrangements apply in exceptional cases such as patient death); instead, excess amounts convert into an **HA Account Credit Balance (*醫管局帳戶結餘*)** with **no expiry date**, usable to offset future eligible HA fees (credit-offset fees also count toward that future year's qualifying spending). Once cap approval takes effect, subsequent qualifying fees within the same calendar year are waived at `HK$0` upon declaration at registration.
      - **CRITICAL EXCLUSION**: **Self-Financed Items (*自費藥物及醫療項目*, SFI)** — self-financed drugs and privately purchased medical devices/consumables — are **EXCLUDED** from both the `HK$10,000` annual cap and standard medical fee waivers (supported separately by Samaritan Fund / Community Care Fund safety nets).
    - **2026 Reformed Fees for Eligible Persons (eff. `2026-01-01`)**:
      - **A&E (*急症室*)**: Triage Category I (*危殆*, Critical) & II (*危急*, Emergency) = **`HK$0` (Free)**; Triage Category III (*緊急*), IV (*次緊急*), V (*非緊急*) = **`HK$400` / attendance** (patients who leave after triage and before doctor consultation may apply for a `HK$350` refund within 24 hours of **registration time**, net `HK$50`; urgent recall = `$0`; scheduled A&E follow-up = `$250`).
      - **Inpatient Acute General Bed (*急症病床*)**: **`HK$300` / day** for adults/children aged `12+`; **`HK$150` / day (half-price)** for **children under 12** (and newborns unable to be discharged with mother). Pre-reform `HK$75` admission fee **abolished (`HK$0`)**.
      - **Inpatient Convalescent / Rehabilitation / Infirmary / Psychiatric Bed (*療養／復康／護養／精神科病床*)**: **`HK$200` / day** (`12+`); **`HK$100` / day (half-price)** for **children under 12**.
      - **Day Procedure & Treatment (*日間程序及治理*)**: **`HK$250` / attendance** (ambulatory facility / clinical oncology / renal clinic).
      - **Specialist Out-patient Clinic (*專科門診*, SOPC)**: **`HK$250` / attendance** (unified first & follow-up); standard drugs = **`HK$20` / item per 4-week chargeable unit** (`ceil(weeks / 4)` units per item; max `24` weeks per dispensing episode, longer prescriptions paid upfront for full prescribed duration).
      - **Family Medicine Clinic (*家庭醫學診所*, FMC — formerly GOPC, incl. integrated clinics)**: **`HK$150` / attendance**; standard drugs = **`HK$5` / item per 4-week chargeable unit**.
      - **Non-Urgent Outpatient Diagnostic Radiology (*非緊急放射診斷*)**: Basic (X-ray) = **`HK$0`**, Intermediate (ultrasound, mammography, fluoroscopy) = **`HK$250` / item**, Advanced (CT, MRI, PET-CT) = **`HK$500` / item** (14-calendar-day advance payment rule; transitional grace: pre-2026 bookings with appointments on/before `2026-04-14` may pay on the day of service; inpatient & A&E radiology remain `HK$0`, separate-day post-discharge imaging billed per item).
      - **Non-Urgent Outpatient Pathology Testing (*非緊急病理檢驗* — applies to BOTH SOPC and FMC / integrated clinics)**: Basic (common blood tests) = **`HK$0`**, Intermediate = **`HK$50` / item**, Advanced = **`HK$200` / item** (inpatient & A&E pathology remain `HK$0`).
    - **Enhanced Medical Fee Waiving Mechanism (*優化醫療費用減免機制*)**:
      - **Automatic Full Waiver (`HK$0` qualifying fees, upon declaration & verification at registration)**: CSSA recipients, OALA recipients aged `75+` (incl. Guangdong/Fujian Schemes), and Level 0 RCSV Voucher holders.
      - **Means-Tested Preliminary Screening (`1` to `5` person households)**:
        - Income limits (Q3 2026 MMDHI, Nov 2026): **Full Waiver consideration** requires monthly income **strictly less than `75%` MMDHI (`income < threshold`)**; **Partial Waiver / Upper Financial Limit** is `<= 150%` MMDHI (1-person) or `<= 100%` MMDHI (`2`–`5` persons).
        - Asset limits (Apr 2026 HA table, primary self-occupied residence excluded): **`basePrhAssetLimit[householdSize] + 168,000 × elderlyCount`** (where `elderlyCount` is the number of household members aged `65+`, `0 <= elderlyCount <= householdSize`). Does **NOT** use the PRH 2× all-elderly multiplier!
        - Maximum waiver validity extended to `18` months; HA household definition applies; Medical Social Workers (MSWs) retain discretionary consideration even above financial thresholds.
  - **Scope exclusions**: Households of `6+` persons in means-test asset screening (HA public table lists up to 5 persons; refer to HA Go Means Test Calculator / MSSU), Non-Eligible Persons (NEP) fee schedules, private ward / private patient fees, Samaritan Fund & Community Care Fund (CCF) SFI subsidies, exact MSW discretionary partial-waiver percentages, Community Nursing / Allied Health / Geriatric & Psychiatric Day Hospital ancillary fees, 2025-service bills issued in 2026, and A&E pre-consultation `HK$350` refund processing are explicitly out of scope with official HA / HA Go referrals.
  - **Input validation**: Refuse calculation and retract outputs on negative or non-numeric inputs, fractional visit/day/unit/household counts, monetary inputs exceeding 2 decimal places (`HK$0.01 = 1n` BigInt cents), `householdSize < 1 || householdSize > 5`, `elderlyCount < 0 || elderlyCount > householdSize`, `capApprovalStatus === 'already_approved'` with `priorPaidQualifyingHkd < 10000`, invalid modes, or negative income/assets. Services delivered in 2025 (even if billed in 2026) must be excluded by the user before entering 2026 qualifying fees.
- **Review**: Independently audited against HKSAR Government press releases (`info.gov.hk`), Hospital Authority primary fee/cap/waiver pages (`ha.org.hk`), Social Welfare Department (`swd.gov.hk`), and Housing Authority (`housingauthority.gov.hk`) + Codex R0 dual-audit (`01a2c793-f657-7c01-88ca-782fd148623c`, all 2 P0 / 6 P1 / 4 P2 findings resolved).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | HKSAR Government (`info.gov.hk`) — Health Bureau & Hospital Authority Joint Press Release: *Public Healthcare Fees and Charges Reform* (`2025-03-25`, reform pillars, `HK$10,000` annual cap & enhanced waiver) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.info.gov.hk/gia/general/202503/25/P2025032500522.htm |
| S2 | HKSAR Government (`info.gov.hk`) — *Gazettal of Revised Public Healthcare Fees and Charges* (`2025-04-25` Gazette under *Hospital Authority Ordinance* Cap. 113, effective `2026-01-01`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.info.gov.hk/gia/general/202504/25/P2025042500709p.htm |
| S3 | Hospital Authority (`ha.org.hk`) — *Fees and Charges* (Eligible Persons 2026 schedule & Notes N3, N4, N7, N8: A&E `$400` / Cat I–II `$0`, Acute `$300/day` & child under 12 `$150/day`, Convalescent `$200/day` & child `$100/day`, Day Procedure `$250`, SOPC `$250` + `$20`/4wk, FMC `$150` + `$5`/4wk, Non-urgent Radiology `$0/$250/$500`, SOPC & FMC Pathology `$0/$50/$200`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ha.org.hk/visitor/fees_and_charges.asp?lang=ENG |
| S4 | Hospital Authority (`ha.org.hk`) — *Annual Spending Cap (HK$10,000)* Portal & Official Application Guide §3–4 (2026 billing/service year, full payment requirement, application via HA Go / shroff offices by `2027-03-31`, pre-approval excess converts to non-expiring HA Account Credit Balance, SFI excluded) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ha.org.hk/haho/ho/frm/asc_en.htm |
| S5 | Hospital Authority (`ha.org.hk`) — *Annual Spending Cap Official Application Guide (PDF)* (§3–4 cashflow, pre-approval payment & non-expiring account credit balance rules) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ha.org.hk/haho/ho/frm/asc_guide_en.pdf |
| S6 | Hospital Authority (`ha.org.hk`) — *Medical Fee Waiving Mechanism* (Automatic full waiver for CSSA, OALA `75+`, RCSV Level 0; Nov 2026 Q3 MMDHI `< 75%` full-waiver benchmark & `150%`/`100%` upper limits; Apr 2026 asset table with **`+HK$168,000` per elderly member aged `65+`**) | `2026-04-01` – `2026-12-31` | `in-force` | https://www.ha.org.hk/haho/ho/cs/v3/serviceguide_feewaving_en_v3_a.htm |
| S7 | Hong Kong Housing Authority (`housingauthority.gov.hk`) — *Income and Asset Limits for Public Rental Housing (PRH)* (2026/27 base net asset limits eff. `2026-04-01`: `1p $295k`, `2p $400k`, `3p $521k`, `4p $608k`, `5p $675k`; medical elderly add-on governed by S6) | `2026-04-01` – `2027-03-31` | `in-force` | https://housingauthority.gov.hk/en/flat-application/income-and-asset-limits/index.html |
| S8 | Hospital Authority (`ha.org.hk`) — *Public Healthcare Fees and Charges Reform FAQ* (Annual Spending Cap Q5–Q9, A&E 24h refund from registration time, PPP inclusion, radiology classification) & *Radiology Classification List* (`281781_en.pdf`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ha.org.hk/ho/corpcomm/fncr/index-en.html |
| S9 | HKSAR Government (`info.gov.hk`) — Official Reform Briefing Deck (`2025-03-25`), Radiology Transitional Payment Reply (`2026-05-27`, `P2026052700340.htm`), & Drug Dispensing Fee Reply (`2026-11-18`, `P2026111800413.htm`) | `2026-01-01` – `2026-12-31` | `in-force` | https://gia.info.gov.hk/general/202503/25/P2025032500394_490027_1_1742898124325.pdf |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 2026 Reformed Fee Schedule (Eligible Persons, Effective `2026-01-01`)

| Service Category | `2026` Reformed Fee (Eff. `2026-01-01`) | Child Under 12 / Special Rule | Counts Toward `HK$10,000` Cap? | Statutory Basis |
|---|---|---|---|---|
| **A&E — Triage I (Critical) & II (Emergency)** | **`HK$0`** (Exempt / Free) | Urgent recall = `HK$0`; scheduled A&E follow-up = `HK$250` | Yes (`HK$0`) | S1, S2, S3, S8 |
| **A&E — Triage III (Urgent), IV (Semi-urgent), V (Non-urgent)** | **`HK$400`** / attendance | Leave after triage before doctor: `HK$350` refund within 24h of registration (net `$50`) | **Yes** | S1, S2, S3, S8 |
| **Inpatient — Acute General Bed** | **`HK$300`** / day *(`HK$75` admission fee abolished)* | **Under 12 (or newborn unable to discharge with mother): `HK$150` / day** | **Yes** | S2, S3 (Note N3/N4) |
| **Inpatient — Convalescent / Rehab / Infirmary / Psychiatric Bed** | **`HK$200`** / day | **Under 12: `HK$100` / day** | **Yes** | S3 (Note N3/N4) |
| **Day Procedure & Treatment** *(ambulatory / oncology / renal)* | **`HK$250`** / attendance | Standard rate | **Yes** | S3 |
| **Specialist Out-patient Clinic (SOPC) — Consultation** | **`HK$250`** / attendance *(unified first & follow-up)* | Standard rate | **Yes** | S1, S3 |
| **SOPC — Standard Drugs** | **`HK$20`** / item per **4-week** unit | Max `24` weeks per dispensing episode; longer Rx paid upfront | **Yes** | S3, S9 |
| **Family Medicine Clinic (FMC / GOPC, incl. integrated clinics) — Consultation** | **`HK$150`** / attendance | Standard rate | **Yes** | S1, S3 |
| **FMC / GOPC — Standard Drugs** | **`HK$5`** / item per **4-week** unit | Same 4-week chargeable unit | **Yes** | S3, S9 |
| **Non-Urgent Outpatient Radiology** *(Inpatient / A&E = `HK$0`)* | Basic **`HK$0`** · Intermediate **`HK$250`** · Advanced **`HK$500`** / item | 14-day advance payment (grace to `2026-04-14` for pre-2026 bookings) | **Yes** | S2, S3, S8, S9 |
| **Non-Urgent Outpatient Pathology (SOPC & FMC)** *(Inpatient / A&E = `HK$0`)* | Basic **`HK$0`** · Intermediate **`HK$50`** · Advanced **`HK$200`** / item | Applies to BOTH SOPC and FMC (incl. integrated clinics) | **Yes** | S2, S3 (Note N7/N8) |
| **Annual Spending Cap (Qualifying Standard Fees)** | **`HK$10,000`** / calendar year (`2026-01-01` – `2026-12-31`) | Apply by `2027-03-31` via HA Go / shroff; pre-approval excess → non-expiring HA Account Credit | Cap Ceiling | S4, S5, S8 |
| **Self-Financed Items (SFI — Self-Financed Drugs & Devices)** | Actual Patient Charge (user-entered `HK$`) | Separate Samaritan Fund / CCF safety net | **NO — EXCLUDED** | S1, S4, S6 |

### 3.2 2026 Enhanced Medical Fee Waiver Screening Table (Nov 2026 Q3 MMDHI & Apr 2026 HA Asset Formula)

> **Official HA Elderly Asset Formula (`S6`)**: `assetLimit = basePrhAssetLimit[householdSize] + 168,000 × elderlyCount` (for each household member aged `65+`, `0 <= elderlyCount <= householdSize`; primary self-occupied residence excluded). Supported household sizes: `1` to `5` persons (`6+` out of scope pending confirmation of HA Means Test Calculator 6+ rows).

| Household Size | Full Waiver Income Threshold (**`< 75%`** MMDHI, strict `<`) | Upper Income Limit (**`<= 150%`** 1p / **`<= 100%`** 2p–5p) | Base Asset Limit (`0` Elderly) | `1` Elderly (`+168k`) | `2` Elderly (`+336k`) | All Elderly (`size × +168k`) | Basis |
|---|---|---|---|---|---|---|---|
| **1-person** | **`< HK$7,725`** | **`<= HK$15,450`** (`150%`) | **`HK$295,000`** | **`HK$463,000`** | — | **`HK$463,000`** | S6, S7 |
| **2-person** | **`< HK$17,550`** | **`<= HK$23,400`** (`100%`) | **`HK$400,000`** | **`HK$568,000`** | **`HK$736,000`** | **`HK$736,000`** | S6, S7 |
| **3-person** | **`< HK$30,000`** | **`<= HK$40,000`** (`100%`) | **`HK$521,000`** | **`HK$689,000`** | **`HK$857,000`** | **`HK$1,025,000`** | S6, S7 |
| **4-person** | **`< HK$38,400`** | **`<= HK$51,200`** (`100%`) | **`HK$608,000`** | **`HK$776,000`** | **`HK$944,000`** | **`HK$1,280,000`** | S6, S7 |
| **5-person** | **`< HK$40,275`** | **`<= HK$53,700`** (`100%`) | **`HK$675,000`** | **`HK$843,000`** | **`HK$1,011,000`** | **`HK$1,515,000`** | S6, S7 |

### 3.3 Formula, Calculation Order & Exact Integer HKD BigInt Arithmetic

All monetary arithmetic is performed in **exact `BigInt` integer Hong Kong cents (`HK$1.00 = 100n`, `moneyDigits: 2`)** (all 2026 statutory HA fees are whole HKD multiples of `100n`, while user-entered monetary fields such as prior paid amounts, SFI, monthly income, and net assets accept up to 2 decimal places in exact integer cents; visit/day/unit/household counts strictly require whole non-negative integers; zero IEEE-754 float error).

1. **Inpatient Daily Rates by Patient Age Group (`S3`)**:
   - `patientAgeGroup === 'adult_12plus'`: `acuteRate = 300`, `convalescentRate = 200`.
   - `patientAgeGroup === 'child_under12'`: `acuteRate = 150`, `convalescentRate = 100`.
2. **New Qualifying 2026 Standard Fees (Exact Integer HKD)**:
   - `aeFee = aeTriage12Count * 0 + aeTriage345Count * 400`
   - `inpatientFee = acuteBedDays * acuteRate + convalescentBedDays * convalescentRate + dayProcedureCount * 250`
   - `sopcFee = sopcVisits * 250 + sopcDrugUnits * 20` (where each drug unit is 1 drug item × 1 chargeable 4-week block; helper: `unitsPerItem = floor((supplyWeeks + 3) / 4)`)
   - `fmcFee = fmcVisits * 150 + fmcDrugUnits * 5`
   - `radiologyFee = radBasicCount * 0 + radInterCount * 250 + radAdvCount * 500`
   - `pathologyFee = pathBasicCount * 0 + pathInterCount * 50 + pathAdvCount * 200` *(covers BOTH SOPC & FMC)*
   - `newQualifyingFees = aeFee + inpatientFee + sopcFee + fmcFee + radiologyFee + pathologyFee`
   - `totalQualifyingFees = priorPaidQualifyingHkd + newQualifyingFees` *(only 2026-service bills issued & paid for 2026 count; 2025 services billed in 2026 are excluded)*
3. **Waiver & `HK$10,000` Annual Cap Cashflow / Credit Balance Precedence (`S4, S5, S6`)**:
   - Let `ANNUAL_CAP = 10000`.
   - **Branch A — Automatic Full Waiver (`waiverStatus === 'auto_full'`: CSSA / OALA `75+` / RCSV Level 0)**:
     - Contradiction check: `capApprovalStatus === 'already_approved'` with `priorPaidQualifyingHkd < 10000` is rejected.
     - `waiverSavings = newQualifyingFees`
     - `qualifyingCashOutflow = priorPaidQualifyingHkd` (new qualifying fees = `HK$0`; `HK$0` if `priorPaidQualifyingHkd = 0`)
     - `theoreticalCappedQualifying = min(priorPaidQualifyingHkd, 10000)`
     - `haAccountCreditBalance = max(0, priorPaidQualifyingHkd - 10000)`
     - `postApprovalWaivedFees = 0`, `remainingToCapThreshold = max(0, 10000 - priorPaidQualifyingHkd)`
   - **Branch B — Standard (`waiverStatus === 'none'`) or Means-Tested Screening (`waiverStatus === 'means_screen'`)**:
     - **Sub-branch B1 — Paying Before Cap Approval Takes Effect (`capApprovalStatus === 'before_approval'`)**:
       - `qualifyingCashOutflow = totalQualifyingFees` *(all eligible bills must be paid in full before/while cap application is processed)*
       - `theoreticalCappedQualifying = min(totalQualifyingFees, 10000)`
       - `haAccountCreditBalance = max(0, totalQualifyingFees - 10000)` *(non-expiring HA account credit usable for future years; NOT an automatic cash refund)*
       - `postApprovalWaivedFees = 0`
       - `capThresholdReached = totalQualifyingFees >= 10000`
       - `remainingToCapThreshold = max(0, 10000 - totalQualifyingFees)`
     - **Sub-branch B2 — Cap Already Approved for 2026 (`capApprovalStatus === 'already_approved'`)**:
       - Contradiction guard: requires `priorPaidQualifyingHkd >= 10000` (otherwise refuse calculation!).
       - `qualifyingCashOutflow = priorPaidQualifyingHkd` *(all `newQualifyingFees` are waived at `HK$0` upon declaration at registration)*
       - `theoreticalCappedQualifying = 10000`
       - `haAccountCreditBalance = priorPaidQualifyingHkd - 10000` *(any pre-approval excess from `priorPaidQualifyingHkd`)*
       - `postApprovalWaivedFees = newQualifyingFees` *(immediate cash savings on new 2026 visits/stays)*
       - `capThresholdReached = true`, `remainingToCapThreshold = 0`
     - **Means-Tested Preliminary Screening (`waiverStatus === 'means_screen'`)**:
       - Contradiction guards: `householdSize ∈ {1, 2, 3, 4, 5}`, `0 <= elderlyCount <= householdSize`.
       - `effectiveAssetLimit = basePrhAssetLimit[householdSize] + 168000 * elderlyCount`.
       - If `netAssets > effectiveAssetLimit` OR `monthlyIncome > upperIncomeLimit[householdSize]`:
         - `screeningTier = 'not_eligible_means_test'`
       - Else if **`monthlyIncome < fullWaiverIncomeLimit[householdSize]`** *(strict `< 75%` MMDHI)*:
         - `screeningTier = 'likely_full_waiver'` *(indicative `HK$0` on new qualifying fees if approved by MSW)*
       - Else (`fullWaiverIncomeLimit[householdSize] <= monthlyIncome <= upperIncomeLimit[householdSize]`):
         - `screeningTier = 'likely_partial_waiver'` *(discretionary MSW partial waiver; standard cashflow/cap shown as upper bound)*
4. **Excluded Self-Financed Items (SFI) & Total Cash Outflow (`S4, S5`)**:
   - `sfiExcludedTotal = selfFinancedItemsHkd` (`>= 0`, integer HKD).
   - `totalCashOutflow = qualifyingCashOutflow + sfiExcludedTotal`.
   - `theoreticalNetAfterCredit = theoreticalCappedQualifying + sfiExcludedTotal` *(represents net burden after applying any non-expiring HA Account Credit Balance, plus uncapped SFI)*.
   - **Invariant**: `sfiExcludedTotal` is **NEVER** included in `totalQualifyingFees`, **NEVER** capped by `HK$10,000`, and **NEVER** converted into HA Account Credit.

### 3.4 Eligibility, Exceptions & Exclusions

- **Qualifying Persons**: Eligible Persons (HKID holders with valid residency status, eligible children under 11, and approved categories) only.
- **2025 Service / 2026 Billing Rule**: Services delivered in 2025 do NOT count toward the 2026 `HK$10,000` annual cap even if billed or paid in 2026.
- **Application & Deadlines**: Apply via **HA Go** or hospital **shroff offices** (electronic kiosks check balance only) by **`2027-03-31`** for 2026 bills.
- **Explicit Exclusions**: `6+` person households in means-test asset screening, Non-Eligible Persons (NEP), private wards, Samaritan Fund / CCF SFI subsidies, MSW discretionary partial waiver percentages, Community Nursing / Allied Health / Day Hospital ancillary fees, and A&E `HK$350` pre-consultation refund processing.

---

## 4. Independent Ground-Truth Spot Checks（17 筆獨立手算算例）

> Derived directly from Section 2–3 official HA schedules & guidelines BEFORE coding (exact integer HKD):

1. **Case 1 (Healthy Adult Routine Year — Below HK$10,000 Cap)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `priorPaid = 0`, `fmcVisits = 2` (`$300`), `fmcDrugUnits = 4` (`$20`), `aeTriage345Count = 1` (`$400`), `SFI = 0` → `totalQualifyingFees = 300 + 20 + 400` = **`HK$720`**; `qualifyingCashOutflow` = **`HK$720`**, `haAccountCreditBalance` = **`HK$0`**, `remainingToCapThreshold` = **`HK$9,280`**, `totalCashOutflow` = **`HK$720`**.
2. **Case 2 (Acute Critical Emergency + 10-Day Acute Ward — Triage I/II Free & Abolished Admission Fee)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `aeTriage12Count = 1` (`$0`), `acuteBedDays = 10` (`$3,000`), `sopcVisits = 4` (`$1,000`), `sopcDrugUnits = 12` (`$240`), `radAdvCount = 1` (`$500`), `pathInterCount = 2` (`$100`), `SFI = 0` → `totalQualifyingFees = 0 + 3,000 + 1,000 + 240 + 500 + 100` = **`HK$4,840`**; `qualifyingCashOutflow` = **`HK$4,840`**, `remainingToCapThreshold` = **`HK$5,160`**, `totalCashOutflow` = **`HK$4,840`**.
3. **Case 3 (Severe Illness Exceeding HK$10,000 — Pre-Approval Cashflow vs Non-Expiring HA Account Credit)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `aeTriage345Count = 1` (`$400`), `acuteBedDays = 30` (`$9,000`), `convalescentBedDays = 14` (`$2,800`), `sopcVisits = 6` (`$1,500`), `sopcDrugUnits = 24` (`$480`), `radAdvCount = 2` (`$1,000`), `pathAdvCount = 1` (`$200`), `SFI = 0` → `totalQualifyingFees` = **`HK$15,380`**; Cash paid before approval (`qualifyingCashOutflow`) = **`HK$15,380`**, Theoretical Capped Cost = **`HK$10,000`**, Non-Expiring HA Account Credit Balance = `15,380 - 10,000` = **`HK$5,380`** (NOT automatic cash refund!), `postApprovalWaivedFees` = **`HK$0`**.
4. **Case 4 (CRITICAL SFI Exclusion — Oncology Patient with Pre-Approval Excess + HK$45,000 SFI)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `dayProcedureCount = 12` (`$3,000`), `acuteBedDays = 25` (`$7,500`), `sopcVisits = 8` (`$2,000`), `sopcDrugUnits = 16` (`$320`), `radAdvCount = 2` (`$1,000`), `radInterCount = 2` (`$500`), `SFI = 45,000` → `totalQualifyingFees` = **`HK$14,320`**; Pre-Approval Qualifying Cash Outflow = **`HK$14,320`**, Theoretical Capped Qualifying = **`HK$10,000`**, HA Account Credit Balance = **`HK$4,320`**; Excluded SFI = **`HK$45,000`**; Total Cash Outflow = `14,320 + 45,000` = **`HK$59,320`** (Theoretical Net after Credit + SFI = **`HK$55,000`**).
5. **Case 5 (Exact Cap Boundary — Qualifying Fees Exactly HK$10,000)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `acuteBedDays = 30` (`$9,000`), `sopcVisits = 4` (`$1,000`), `SFI = 0` → `totalQualifyingFees` = **`HK$10,000`**; `capThresholdReached = true`, `qualifyingCashOutflow` = **`HK$10,000`**, `haAccountCreditBalance` = **`HK$0`**, `remainingToCapThreshold` = **`HK$0`** (eligible to apply for cap so subsequent 2026 qualifying fees are waived).
6. **Case 6 (Automatic Full Medical Fee Waiver — CSSA / OALA ≥75 / RCSV Level 0 with SFI)**: Adult (`12+`), `waiverStatus = auto_full`, `priorPaid = 0`, `aeTriage345Count = 2` (`$800`), `acuteBedDays = 15` (`$4,500`), `sopcVisits = 6` (`$1,500`), `sopcDrugUnits = 18` (`$360`), `radInterCount = 1` (`$250`), `SFI = 2,000` → `newQualifyingFees` = **`HK$7,410`**; `waiverSavings` = **`HK$7,410`**, `qualifyingCashOutflow` = **`HK$0`**, Excluded SFI = **`HK$2,000`**, `totalCashOutflow` = **`HK$2,000`**.
7. **Case 7 (Means-Tested Full Waiver Screening — 1-Person Household Strictly `< 75%` MMDHI)**: `waiverStatus = means_screen`, `householdSize = 1`, `elderlyCount = 0`, `monthlyIncome = 7,500` (`< 7,725`), `netAssets = 200,000` (`<= 295,000`), `acuteBedDays = 10` (`$3,000`), `sopcVisits = 4` (`$1,000`) → `totalQualifyingFees` = **`HK$4,000`**; `effectiveAssetLimit` = **`HK$295,000`**, `screeningTier` = **`likely_full_waiver`**.
8. **Case 8 (Boundary — 1-Person Income Exactly `HK$7,725` Fails Strict `< 75%` Full-Waiver Threshold)**: `waiverStatus = means_screen`, `householdSize = 1`, `elderlyCount = 0`, `monthlyIncome = 7,725` (NOT `< 7,725`, but `<= 15,450`), `netAssets = 200,000` (`<= 295,000`) → `screeningTier` = **`likely_partial_waiver`** (NOT `likely_full_waiver`!).
9. **Case 9 (Boundary — 1-Person Elderly Asset `HK$500,000` Exceeds `HK$463,000` Official HA Limit)**: `waiverStatus = means_screen`, `householdSize = 1`, `elderlyCount = 1`, `monthlyIncome = 7,000`, `netAssets = 500,000` → `effectiveAssetLimit = 295,000 + 168,000` = **`HK$463,000`** (`500,000 > 463,000`) → `screeningTier` = **`not_eligible_means_test`**.
10. **Case 10 (Boundary — Mixed-Age 2-Person Household with 1 Elderly, Asset `HK$450,000` Passes `HK$568,000`)**: `waiverStatus = means_screen`, `householdSize = 2`, `elderlyCount = 1`, `monthlyIncome = 21,000` (`17,550 <= 21,000 <= 23,400`), `netAssets = 450,000` → `effectiveAssetLimit = 400,000 + 168,000` = **`HK$568,000`** (`450,000 <= 568,000`) → `screeningTier` = **`likely_partial_waiver`**.
11. **Case 11 (Boundary — 2-Person Both-Elderly Asset `HK$750,000` Exceeds `HK$736,000` Official HA Limit)**: `waiverStatus = means_screen`, `householdSize = 2`, `elderlyCount = 2`, `monthlyIncome = 15,000`, `netAssets = 750,000` → `effectiveAssetLimit = 400,000 + 2 × 168,000` = **`HK$736,000`** (`750,000 > 736,000`) → `screeningTier` = **`not_eligible_means_test`**.
12. **Case 12 (Boundary — Child Under 12 Inpatient Half-Price Acute Bed, 10 Days)**: `patientAgeGroup = child_under12`, `waiverStatus = none`, `capApprovalStatus = before_approval`, `acuteBedDays = 10` (`10 × $150 = $1,500`), `convalescentBedDays = 0`, `SFI = 0` → `totalQualifyingFees` = **`HK$1,500`**, `qualifyingCashOutflow` = **`HK$1,500`**, `remainingToCapThreshold` = **`HK$8,500`**.
13. **Case 13 (Boundary — Child Under 12 Convalescent Bed Half-Price, 10 Days)**: `patientAgeGroup = child_under12`, `waiverStatus = none`, `capApprovalStatus = before_approval`, `convalescentBedDays = 10` (`10 × $100 = $1,000`), `SFI = 0` → `totalQualifyingFees` = **`HK$1,000`**, `qualifyingCashOutflow` = **`HK$1,000`**.
14. **Case 14 (Boundary — FMC Consultation + 1 Advanced Pathology Item)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `fmcVisits = 1` (`$150`), `pathAdvCount = 1` (`$200`), `SFI = 0` → `totalQualifyingFees = 150 + 200` = **`HK$350`**, `qualifyingCashOutflow` = **`HK$350`**.
15. **Case 15 (Boundary — Pre-Approval Threshold Crossing: Paid `HK$9,900` + `HK$400` A&E = `HK$10,300` Paid, `HK$300` Credit)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = before_approval`, `priorPaidQualifyingHkd = 9,900`, `aeTriage345Count = 1` (`$400`), `SFI = 0` → `totalQualifyingFees = 9,900 + 400` = **`HK$10,300`**, `qualifyingCashOutflow` = **`HK$10,300`**, `theoreticalCappedQualifying` = **`HK$10,000`**, `haAccountCreditBalance` = **`HK$300`**.
16. **Case 16 (Post-Approval Immediate Waiver — Already Approved at `HK$10,000`, New Qualifying Fees Waived)**: Adult (`12+`), `waiverStatus = none`, `capApprovalStatus = already_approved`, `priorPaidQualifyingHkd = 10,000`, `acuteBedDays = 10` (`$3,000`), `sopcVisits = 2` (`$500`), `SFI = 5,000` → `newQualifyingFees = 3,500` waived (`postApprovalWaivedFees` = **`HK$3,500`**), `qualifyingCashOutflow` = **`HK$10,000`**, `haAccountCreditBalance` = **`HK$0`**, `totalCashOutflow = 10,000 + 5,000` = **`HK$15,000`**.
17. **Case 17 (4-Week Chargeable Drug Unit Ceiling Formula — SOPC vs FMC)**: (a) `1` SOPC visit (`$250`) + `3` drug items for `10` weeks → `ceil(10 / 4) = 3` units/item → `9` units × `$20` = `$180` → Total = **`HK$430`**; (b) `1` FMC visit (`$150`) + `2` drug items for `6` weeks → `ceil(6 / 4) = 2` units/item → `4` units × `$5` = `$20` → Total = **`HK$170`**. *(Note: 2025 services billed in 2026 are excluded from 2026 qualifying spending → `HK$0` counted toward 2026 cap.)*

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial Phase R0 statutory research + Codex R0 dual-audit (`01a2c793-f657-7c01-88ca-782fd148623c`) resolving all 2 P0 / 6 P1 / 4 P2 findings: exact pre-approval cashflow vs non-expiring HA Account Credit Balance, HA `+HK$168,000 × elderlyCount` asset formula, strict `< 75%` MMDHI full-waiver inequality, under-12 child inpatient half-price (`$150`/`$100`), FMC pathology inclusion, `1–5` household size scope, verified primary URLs (`S1–S9`), and 17 independent hand-calculated spot checks | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md`, resolved Section 5, promoted to `R0-VERIFIED`; cleared for build |
