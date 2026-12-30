# Hong Kong Public Medical Fee & HK$10,000 Annual Cap Calculator (2026)

100% offline, zero-dependency, exact `BigInt` calculator for Hong Kong's **2026 Public Healthcare Fees and Charges Reform** (effective `2026-01-01`), **HK$10,000 Annual Spending Cap**, and **Enhanced Medical Fee Waiving Mechanism**.

## Features
- **2026 Reformed HA Fees (Eligible Persons)**: A&E Triage I–II (`HK$0`) vs III–V (`HK$400`), Acute Bed (`HK$300/d` adult, `HK$150/d` child under 12; `$75` admission abolished), Convalescent/Rehab/Infirmary/Psychiatric (`HK$200/d` adult, `HK$100/d` under 12), Day Procedure (`HK$250`), SOPC (`HK$250` + `$20`/4-wk drug unit), Family Medicine Clinic (`HK$150` + `$5`/4-wk drug unit), Non-Urgent Radiology (`$0/$250/$500`), and Non-Urgent SOPC & FMC Pathology (`$0/$50/$200`).
- **HK$10,000 Annual Cap Cashflow vs HA Account Credit**: Clearly separates pre-approval cash outflow, theoretical `HK$10,000` ceiling, non-expiring HA Account Credit Balance, and post-approval immediate waiver.
- **Critical SFI Exclusion**: Self-Financed Items (SFI) are always isolated and never capped by `HK$10,000`.
- **Enhanced Medical Fee Waiver Screening (`1–5` persons)**: Automatic full waiver (CSSA / OALA `75+` / RCSV Level 0), strict `< 75%` Q3 2026 MMDHI full-waiver benchmark, `150%`/`100%` upper limits, and official HA asset formula (`Base PRH Limit + HK$168,000 × elderlyCount`).
- **Bilingual (`zh-HK` + `en`) & Strict SHA-256 CSP Offline Edition**.

## Verification
```bash
node --test tools/verify.mjs
```
