'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "hk-medical-cap",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "HK",
    "jurisdiction": "Hong Kong SAR",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Health Bureau & Hospital Authority (HA) — Public Healthcare Fees and Charges Reform (Hospital Authority Ordinance Cap. 113; Gazette Notice 2025-04-25; effective 2026-01-01)",
    "officialUrl": "https://www.ha.org.hk/visitor/fees_and_charges.asp?lang=ENG",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Hong_Kong",
    "sources": [
      "info.gov.hk — Health Bureau & HA Joint Announcement (2025-03-25, P2025032500522.htm) & Gazette Notice (2025-04-25, P2025042500709p.htm) under Hospital Authority Ordinance Cap. 113.",
      "ha.org.hk — Fees and Charges for Eligible Persons (fees_and_charges.asp?lang=ENG, Notes N3/N4/N7/N8): A&E $400 / Cat I-II $0, Acute $300/d (under-12 $150/d, $75 admission abolished), Convalescent $200/d (under-12 $100/d), Day Procedure $250, SOPC $250 + $20/4wk, FMC $150 + $5/4wk, Non-urgent Radiology $0/$250/$500, SOPC & FMC Pathology $0/$50/$200.",
      "ha.org.hk — HK$10,000 Annual Spending Cap Portal (asc_en.htm) & Official Application Guide §3-4 (asc_guide_en.pdf): 2026 billing/service year, full payment before applying via HA Go / shroff by 2027-03-31, pre-approval excess converts to non-expiring HA Account Credit Balance, SFI self-financed items excluded.",
      "ha.org.hk & housingauthority.gov.hk — Medical Fee Waiving Mechanism (serviceguide_feewaving_en_v3_a.htm): Auto full waiver (CSSA, OALA 75+, RCSV L0); Q3 2026 MMDHI strict <75% full-waiver benchmark & 150%/100% upper limits; Apr 2026 asset table with +HK$168,000 per elderly member aged 65+ (1-5 persons)."
    ],
    "exclusions": [
      "Self-Financed Items (SFI — self-financed drugs and privately purchased medical items) are EXCLUDED from the HK$10,000 annual cap and standard medical fee waiver (supported separately via Samaritan Fund / CCF).",
      "Means-test preliminary screening covers 1-5 person households using current Q3 2026 MMDHI (Nov 2026) and Apr 2026 asset limits (6+ households refer to HA Go Means Test Calculator / MSSU); discretionary MSW partial-waiver percentages are not fabricated.",
      "Excludes Non-Eligible Persons (NEP), private wards, 2025 services billed in 2026, Community Nursing / Allied Health / Day Hospital ancillary fees, and A&E HK$350 pre-consultation refund processing."
    ],
    "assumptions": [
      "All arithmetic uses exact BigInt integer Hong Kong cents (HK$1.00 = 100n; zero floats).",
      "Pre-approval qualifying spending above HK$10,000 must be paid in full; excess converts to a non-expiring HA Account Credit Balance rather than an automatic cash refund.",
      "Under-12 child inpatient maintenance rate applies half-price (Acute HK$150/day, Convalescent/Rehab/Infirmary/Psychiatric HK$100/day)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "hk-ha-fee-reform-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "hk2026"
    }
  ],
  "format": {
    "currency": "HKD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "patientAgeGroup",
      "type": "enum",
      "options": [
        "adult_12plus",
        "child_under12"
      ],
      "default": "adult_12plus",
      "privacy": "public",
      "required": true
    },
    {
      "id": "waiverStatus",
      "type": "enum",
      "options": [
        "none",
        "auto_full",
        "means_screen"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "capApprovalStatus",
      "type": "enum",
      "options": [
        "before_approval",
        "already_approved"
      ],
      "default": "before_approval",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorPaidQualifyingCents",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "aeTriage12Count",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "aeTriage345Count",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "acuteBedDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "convalescentBedDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "dayProcedureCount",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sopcVisits",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sopcDrugUnits",
      "type": "integer",
      "min": "0",
      "max": "2000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fmcVisits",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "fmcDrugUnits",
      "type": "integer",
      "min": "0",
      "max": "2000",
      "default": "4",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "radBasicCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "radInterCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "radAdvCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pathBasicCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pathInterCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pathAdvCount",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sfiCents",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "householdSize",
      "type": "integer",
      "min": "1",
      "max": "5",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "elderlyCount",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyIncomeCents",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "12000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netAssetsCents",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "200000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "routine",
      "inputs": {
        "patientAgeGroup": "adult_12plus",
        "waiverStatus": "none",
        "capApprovalStatus": "before_approval",
        "priorPaidQualifyingCents": "0.00",
        "aeTriage12Count": "0",
        "aeTriage345Count": "1",
        "acuteBedDays": "0",
        "convalescentBedDays": "0",
        "dayProcedureCount": "0",
        "sopcVisits": "0",
        "sopcDrugUnits": "0",
        "fmcVisits": "2",
        "fmcDrugUnits": "4",
        "radBasicCount": "0",
        "radInterCount": "0",
        "radAdvCount": "0",
        "pathBasicCount": "0",
        "pathInterCount": "0",
        "pathAdvCount": "0",
        "sfiCents": "0.00",
        "householdSize": "1",
        "elderlyCount": "0",
        "monthlyIncomeCents": "12000.00",
        "netAssetsCents": "200000.00"
      }
    },
    {
      "id": "severeCap",
      "inputs": {
        "patientAgeGroup": "adult_12plus",
        "waiverStatus": "none",
        "capApprovalStatus": "before_approval",
        "priorPaidQualifyingCents": "0.00",
        "aeTriage12Count": "0",
        "aeTriage345Count": "1",
        "acuteBedDays": "30",
        "convalescentBedDays": "14",
        "dayProcedureCount": "0",
        "sopcVisits": "6",
        "sopcDrugUnits": "24",
        "fmcVisits": "0",
        "fmcDrugUnits": "0",
        "radBasicCount": "0",
        "radInterCount": "0",
        "radAdvCount": "2",
        "pathBasicCount": "0",
        "pathInterCount": "0",
        "pathAdvCount": "1",
        "sfiCents": "0.00",
        "householdSize": "1",
        "elderlyCount": "0",
        "monthlyIncomeCents": "12000.00",
        "netAssetsCents": "200000.00"
      }
    },
    {
      "id": "oncologySfi",
      "inputs": {
        "patientAgeGroup": "adult_12plus",
        "waiverStatus": "none",
        "capApprovalStatus": "before_approval",
        "priorPaidQualifyingCents": "0.00",
        "aeTriage12Count": "0",
        "aeTriage345Count": "0",
        "acuteBedDays": "25",
        "convalescentBedDays": "0",
        "dayProcedureCount": "12",
        "sopcVisits": "8",
        "sopcDrugUnits": "16",
        "fmcVisits": "0",
        "fmcDrugUnits": "0",
        "radBasicCount": "0",
        "radInterCount": "2",
        "radAdvCount": "2",
        "pathBasicCount": "0",
        "pathInterCount": "0",
        "pathAdvCount": "0",
        "sfiCents": "45000.00",
        "householdSize": "1",
        "elderlyCount": "0",
        "monthlyIncomeCents": "12000.00",
        "netAssetsCents": "200000.00"
      }
    },
    {
      "id": "waiverScreen",
      "inputs": {
        "patientAgeGroup": "adult_12plus",
        "waiverStatus": "means_screen",
        "capApprovalStatus": "before_approval",
        "priorPaidQualifyingCents": "0.00",
        "aeTriage12Count": "0",
        "aeTriage345Count": "0",
        "acuteBedDays": "10",
        "convalescentBedDays": "0",
        "dayProcedureCount": "0",
        "sopcVisits": "4",
        "sopcDrugUnits": "0",
        "fmcVisits": "0",
        "fmcDrugUnits": "0",
        "radBasicCount": "0",
        "radInterCount": "0",
        "radAdvCount": "0",
        "pathBasicCount": "0",
        "pathInterCount": "0",
        "pathAdvCount": "0",
        "sfiCents": "0.00",
        "householdSize": "2",
        "elderlyCount": "1",
        "monthlyIncomeCents": "21000.00",
        "netAssetsCents": "450000.00"
      }
    }
  ],
  "params": {
    "hk2026": {
      "annualCapCents": "1000000",
      "aeTriage345Cents": "40000",
      "acuteAdultCents": "30000",
      "acuteChildCents": "15000",
      "convAdultCents": "20000",
      "convChildCents": "10000",
      "dayProcCents": "25000",
      "sopcVisitCents": "25000",
      "sopcDrugCents": "2000",
      "fmcVisitCents": "15000",
      "fmcDrugCents": "500",
      "radInterCents": "25000",
      "radAdvCents": "50000",
      "pathInterCents": "5000",
      "pathAdvCents": "20000",
      "elderlyAssetAddonCents": "16800000",
      "baseAsset1Cents": "29500000",
      "baseAsset2Cents": "40000000",
      "baseAsset3Cents": "52100000",
      "baseAsset4Cents": "60800000",
      "baseAsset5Cents": "67500000",
      "fullInc1Cents": "772500",
      "fullInc2Cents": "1755000",
      "fullInc3Cents": "3000000",
      "fullInc4Cents": "3840000",
      "fullInc5Cents": "4027500",
      "upperInc1Cents": "1545000",
      "upperInc2Cents": "2340000",
      "upperInc3Cents": "4000000",
      "upperInc4Cents": "5120000",
      "upperInc5Cents": "5370000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "four",
      "op": "const",
      "value": {
        "int": "4"
      }
    },
    {
      "id": "isChild",
      "op": "logic.eq",
      "args": [
        "$in.patientAgeGroup",
        "child_under12"
      ]
    },
    {
      "id": "isAutoFull",
      "op": "logic.eq",
      "args": [
        "$in.waiverStatus",
        "auto_full"
      ]
    },
    {
      "id": "isMeansScreen",
      "op": "logic.eq",
      "args": [
        "$in.waiverStatus",
        "means_screen"
      ]
    },
    {
      "id": "isAlreadyApproved",
      "op": "logic.eq",
      "args": [
        "$in.capApprovalStatus",
        "already_approved"
      ]
    },
    {
      "id": "elderlyOkBool",
      "op": "logic.lte",
      "args": [
        "$in.elderlyCount",
        "$in.householdSize"
      ]
    },
    {
      "id": "elderlyOkNum",
      "op": "logic.if",
      "args": [
        "$n.elderlyOkBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardElderly",
      "op": "round.clamp",
      "args": [
        "$n.elderlyOkNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "elderlyCount"
    },
    {
      "id": "notAlreadyApproved",
      "op": "logic.not",
      "args": [
        "$n.isAlreadyApproved"
      ]
    },
    {
      "id": "priorMeetsCap",
      "op": "logic.gte",
      "args": [
        "$in.priorPaidQualifyingCents",
        "$p.annualCapCents"
      ]
    },
    {
      "id": "capApprovedPriorOkBool",
      "op": "logic.or",
      "args": [
        "$n.notAlreadyApproved",
        "$n.priorMeetsCap"
      ]
    },
    {
      "id": "capApprovedPriorOkNum",
      "op": "logic.if",
      "args": [
        "$n.capApprovedPriorOkBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardCapApprovedPrior",
      "op": "round.clamp",
      "args": [
        "$n.capApprovedPriorOkNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "priorPaidQualifyingCents"
    },
    {
      "id": "notAutoFull",
      "op": "logic.not",
      "args": [
        "$n.isAutoFull"
      ]
    },
    {
      "id": "autoCapOkBool",
      "op": "logic.or",
      "args": [
        "$n.notAlreadyApproved",
        "$n.notAutoFull"
      ]
    },
    {
      "id": "autoCapOkNum",
      "op": "logic.if",
      "args": [
        "$n.autoCapOkBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardAutoCap",
      "op": "round.clamp",
      "args": [
        "$n.autoCapOkNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "capApprovalStatus"
    },
    {
      "id": "guardPair1",
      "op": "math.mul",
      "args": [
        "$n.guardElderly",
        "$n.guardCapApprovedPrior"
      ]
    },
    {
      "id": "allGuardsOk",
      "op": "math.mul",
      "args": [
        "$n.guardPair1",
        "$n.guardAutoCap"
      ]
    },
    {
      "id": "acuteRate",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$p.acuteChildCents",
        "$p.acuteAdultCents"
      ]
    },
    {
      "id": "convRate",
      "op": "logic.if",
      "args": [
        "$n.isChild",
        "$p.convChildCents",
        "$p.convAdultCents"
      ]
    },
    {
      "id": "aeFeeCents",
      "op": "math.mul",
      "args": [
        "$in.aeTriage345Count",
        "$p.aeTriage345Cents"
      ]
    },
    {
      "id": "acuteFee",
      "op": "math.mul",
      "args": [
        "$in.acuteBedDays",
        "$n.acuteRate"
      ]
    },
    {
      "id": "convFee",
      "op": "math.mul",
      "args": [
        "$in.convalescentBedDays",
        "$n.convRate"
      ]
    },
    {
      "id": "dayProcFee",
      "op": "math.mul",
      "args": [
        "$in.dayProcedureCount",
        "$p.dayProcCents"
      ]
    },
    {
      "id": "inpatientSub",
      "op": "math.add",
      "args": [
        "$n.acuteFee",
        "$n.convFee"
      ]
    },
    {
      "id": "inpatientFeeCents",
      "op": "math.add",
      "args": [
        "$n.inpatientSub",
        "$n.dayProcFee"
      ]
    },
    {
      "id": "sopcVisitFee",
      "op": "math.mul",
      "args": [
        "$in.sopcVisits",
        "$p.sopcVisitCents"
      ]
    },
    {
      "id": "sopcDrugFee",
      "op": "math.mul",
      "args": [
        "$in.sopcDrugUnits",
        "$p.sopcDrugCents"
      ]
    },
    {
      "id": "sopcFeeCents",
      "op": "math.add",
      "args": [
        "$n.sopcVisitFee",
        "$n.sopcDrugFee"
      ]
    },
    {
      "id": "fmcVisitFee",
      "op": "math.mul",
      "args": [
        "$in.fmcVisits",
        "$p.fmcVisitCents"
      ]
    },
    {
      "id": "fmcDrugFee",
      "op": "math.mul",
      "args": [
        "$in.fmcDrugUnits",
        "$p.fmcDrugCents"
      ]
    },
    {
      "id": "fmcFeeCents",
      "op": "math.add",
      "args": [
        "$n.fmcVisitFee",
        "$n.fmcDrugFee"
      ]
    },
    {
      "id": "radInterFee",
      "op": "math.mul",
      "args": [
        "$in.radInterCount",
        "$p.radInterCents"
      ]
    },
    {
      "id": "radAdvFee",
      "op": "math.mul",
      "args": [
        "$in.radAdvCount",
        "$p.radAdvCents"
      ]
    },
    {
      "id": "radiologyFeeCents",
      "op": "math.add",
      "args": [
        "$n.radInterFee",
        "$n.radAdvFee"
      ]
    },
    {
      "id": "pathInterFee",
      "op": "math.mul",
      "args": [
        "$in.pathInterCount",
        "$p.pathInterCents"
      ]
    },
    {
      "id": "pathAdvFee",
      "op": "math.mul",
      "args": [
        "$in.pathAdvCount",
        "$p.pathAdvCents"
      ]
    },
    {
      "id": "pathologyFeeCents",
      "op": "math.add",
      "args": [
        "$n.pathInterFee",
        "$n.pathAdvFee"
      ]
    },
    {
      "id": "sum1",
      "op": "math.add",
      "args": [
        "$n.aeFeeCents",
        "$n.inpatientFeeCents"
      ]
    },
    {
      "id": "sum2",
      "op": "math.add",
      "args": [
        "$n.sopcFeeCents",
        "$n.fmcFeeCents"
      ]
    },
    {
      "id": "sum3",
      "op": "math.add",
      "args": [
        "$n.radiologyFeeCents",
        "$n.pathologyFeeCents"
      ]
    },
    {
      "id": "sum12",
      "op": "math.add",
      "args": [
        "$n.sum1",
        "$n.sum2"
      ]
    },
    {
      "id": "newQualifyingFeesCents",
      "op": "math.add",
      "args": [
        "$n.sum12",
        "$n.sum3"
      ]
    },
    {
      "id": "totalQualifyingFeesCents",
      "op": "math.add",
      "args": [
        "$in.priorPaidQualifyingCents",
        "$n.newQualifyingFeesCents"
      ]
    },
    {
      "id": "waiverSavingsCents",
      "op": "logic.if",
      "args": [
        "$n.isAutoFull",
        "$n.newQualifyingFeesCents",
        "$n.zero"
      ]
    },
    {
      "id": "postApprovalWaivedFeesCents",
      "op": "logic.if",
      "args": [
        "$n.isAlreadyApproved",
        "$n.newQualifyingFeesCents",
        "$n.zero"
      ]
    },
    {
      "id": "newFeesWaivedFlag",
      "op": "logic.or",
      "args": [
        "$n.isAutoFull",
        "$n.isAlreadyApproved"
      ]
    },
    {
      "id": "qualifyingCashOutflowCents",
      "op": "logic.if",
      "args": [
        "$n.newFeesWaivedFlag",
        "$in.priorPaidQualifyingCents",
        "$n.totalQualifyingFeesCents"
      ]
    },
    {
      "id": "theoreticalCappedQualifyingCents",
      "op": "math.min",
      "args": [
        "$n.qualifyingCashOutflowCents",
        "$p.annualCapCents"
      ]
    },
    {
      "id": "rawExcess",
      "op": "math.sub",
      "args": [
        "$n.qualifyingCashOutflowCents",
        "$p.annualCapCents"
      ]
    },
    {
      "id": "haAccountCreditBalanceCents",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawExcess"
      ]
    },
    {
      "id": "rawRemaining",
      "op": "math.sub",
      "args": [
        "$p.annualCapCents",
        "$n.qualifyingCashOutflowCents"
      ]
    },
    {
      "id": "remainingToCapThresholdCents",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawRemaining"
      ]
    },
    {
      "id": "capReachedBool",
      "op": "logic.gte",
      "args": [
        "$n.qualifyingCashOutflowCents",
        "$p.annualCapCents"
      ]
    },
    {
      "id": "capThresholdReached",
      "op": "logic.if",
      "args": [
        "$n.capReachedBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "sfiExcludedCents",
      "op": "math.add",
      "args": [
        "$in.sfiCents",
        "$n.zero"
      ]
    },
    {
      "id": "totalCashOutflowRaw",
      "op": "math.add",
      "args": [
        "$n.qualifyingCashOutflowCents",
        "$n.sfiExcludedCents"
      ]
    },
    {
      "id": "totalCashOutflowCents",
      "op": "math.mul",
      "args": [
        "$n.totalCashOutflowRaw",
        "$n.allGuardsOk"
      ]
    },
    {
      "id": "theoreticalNetAfterCreditCents",
      "op": "math.add",
      "args": [
        "$n.theoreticalCappedQualifyingCents",
        "$n.sfiExcludedCents"
      ]
    },
    {
      "id": "hhIs1",
      "op": "logic.eq",
      "args": [
        "$in.householdSize",
        "1"
      ]
    },
    {
      "id": "hhIs2",
      "op": "logic.eq",
      "args": [
        "$in.householdSize",
        "2"
      ]
    },
    {
      "id": "hhIs3",
      "op": "logic.eq",
      "args": [
        "$in.householdSize",
        "3"
      ]
    },
    {
      "id": "hhIs4",
      "op": "logic.eq",
      "args": [
        "$in.householdSize",
        "4"
      ]
    },
    {
      "id": "baseAsset45",
      "op": "logic.if",
      "args": [
        "$n.hhIs4",
        "$p.baseAsset4Cents",
        "$p.baseAsset5Cents"
      ]
    },
    {
      "id": "baseAsset345",
      "op": "logic.if",
      "args": [
        "$n.hhIs3",
        "$p.baseAsset3Cents",
        "$n.baseAsset45"
      ]
    },
    {
      "id": "baseAsset2345",
      "op": "logic.if",
      "args": [
        "$n.hhIs2",
        "$p.baseAsset2Cents",
        "$n.baseAsset345"
      ]
    },
    {
      "id": "baseAssetLimitCents",
      "op": "logic.if",
      "args": [
        "$n.hhIs1",
        "$p.baseAsset1Cents",
        "$n.baseAsset2345"
      ]
    },
    {
      "id": "elderlyAddonTotal",
      "op": "math.mul",
      "args": [
        "$in.elderlyCount",
        "$p.elderlyAssetAddonCents"
      ]
    },
    {
      "id": "effectiveAssetLimitCents",
      "op": "math.add",
      "args": [
        "$n.baseAssetLimitCents",
        "$n.elderlyAddonTotal"
      ]
    },
    {
      "id": "fullInc45",
      "op": "logic.if",
      "args": [
        "$n.hhIs4",
        "$p.fullInc4Cents",
        "$p.fullInc5Cents"
      ]
    },
    {
      "id": "fullInc345",
      "op": "logic.if",
      "args": [
        "$n.hhIs3",
        "$p.fullInc3Cents",
        "$n.fullInc45"
      ]
    },
    {
      "id": "fullInc2345",
      "op": "logic.if",
      "args": [
        "$n.hhIs2",
        "$p.fullInc2Cents",
        "$n.fullInc345"
      ]
    },
    {
      "id": "fullWaiverIncomeLimitCents",
      "op": "logic.if",
      "args": [
        "$n.hhIs1",
        "$p.fullInc1Cents",
        "$n.fullInc2345"
      ]
    },
    {
      "id": "upperInc45",
      "op": "logic.if",
      "args": [
        "$n.hhIs4",
        "$p.upperInc4Cents",
        "$p.upperInc5Cents"
      ]
    },
    {
      "id": "upperInc345",
      "op": "logic.if",
      "args": [
        "$n.hhIs3",
        "$p.upperInc3Cents",
        "$n.upperInc45"
      ]
    },
    {
      "id": "upperInc2345",
      "op": "logic.if",
      "args": [
        "$n.hhIs2",
        "$p.upperInc2Cents",
        "$n.upperInc345"
      ]
    },
    {
      "id": "upperIncomeLimitCents",
      "op": "logic.if",
      "args": [
        "$n.hhIs1",
        "$p.upperInc1Cents",
        "$n.upperInc2345"
      ]
    },
    {
      "id": "assetsPass",
      "op": "logic.lte",
      "args": [
        "$in.netAssetsCents",
        "$n.effectiveAssetLimitCents"
      ]
    },
    {
      "id": "upperIncPass",
      "op": "logic.lte",
      "args": [
        "$in.monthlyIncomeCents",
        "$n.upperIncomeLimitCents"
      ]
    },
    {
      "id": "fullIncPass",
      "op": "logic.lt",
      "args": [
        "$in.monthlyIncomeCents",
        "$n.fullWaiverIncomeLimitCents"
      ]
    },
    {
      "id": "meansEligible",
      "op": "logic.and",
      "args": [
        "$n.assetsPass",
        "$n.upperIncPass"
      ]
    },
    {
      "id": "meansFullEligible",
      "op": "logic.and",
      "args": [
        "$n.meansEligible",
        "$n.fullIncPass"
      ]
    },
    {
      "id": "meansCodeInner",
      "op": "logic.if",
      "args": [
        "$n.meansEligible",
        "$n.three",
        "$n.four"
      ]
    },
    {
      "id": "meansCode",
      "op": "logic.if",
      "args": [
        "$n.meansFullEligible",
        "$n.two",
        "$n.meansCodeInner"
      ]
    },
    {
      "id": "nonAutoCode",
      "op": "logic.if",
      "args": [
        "$n.isMeansScreen",
        "$n.meansCode",
        "$n.zero"
      ]
    },
    {
      "id": "screeningCode",
      "op": "logic.if",
      "args": [
        "$n.isAutoFull",
        "$n.one",
        "$n.nonAutoCode"
      ]
    }
  ],
  "outputs": [
    {
      "id": "aeFeeCents",
      "ref": "$n.aeFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "inpatientFeeCents",
      "ref": "$n.inpatientFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "sopcFeeCents",
      "ref": "$n.sopcFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "fmcFeeCents",
      "ref": "$n.fmcFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "radiologyFeeCents",
      "ref": "$n.radiologyFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "pathologyFeeCents",
      "ref": "$n.pathologyFeeCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "newQualifyingFeesCents",
      "ref": "$n.newQualifyingFeesCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalQualifyingFeesCents",
      "ref": "$n.totalQualifyingFeesCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "waiverSavingsCents",
      "ref": "$n.waiverSavingsCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "postApprovalWaivedFeesCents",
      "ref": "$n.postApprovalWaivedFeesCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "qualifyingCashOutflowCents",
      "ref": "$n.qualifyingCashOutflowCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "theoreticalCappedQualifyingCents",
      "ref": "$n.theoreticalCappedQualifyingCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "haAccountCreditBalanceCents",
      "ref": "$n.haAccountCreditBalanceCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "remainingToCapThresholdCents",
      "ref": "$n.remainingToCapThresholdCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "capThresholdReached",
      "ref": "$n.capThresholdReached",
      "type": "integer",
      "role": "detail"
    },
    {
      "id": "sfiExcludedCents",
      "ref": "$n.sfiExcludedCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalCashOutflowCents",
      "ref": "$n.totalCashOutflowCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "theoreticalNetAfterCreditCents",
      "ref": "$n.theoreticalNetAfterCreditCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveAssetLimitCents",
      "ref": "$n.effectiveAssetLimitCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "fullWaiverIncomeLimitCents",
      "ref": "$n.fullWaiverIncomeLimitCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "upperIncomeLimitCents",
      "ref": "$n.upperIncomeLimitCents",
      "type": "money",
      "role": "detail"
    },
    {
      "id": "screeningCode",
      "ref": "$n.screeningCode",
      "type": "integer",
      "role": "detail"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalCashOutflowCents",
          "qualifyingCashOutflowCents",
          "haAccountCreditBalanceCents",
          "sfiExcludedCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "O01-routine-adult-below-cap",
      "O02-critical-ae-free-acute-10d",
      "O03-severe-illness-pre-approval-credit",
      "O04-oncology-sfi-excluded-from-cap",
      "O05-exact-10000-boundary",
      "O06-auto-full-waiver-with-sfi",
      "O07-means-1p-full-waiver-strict-below-75",
      "O08-codex-boundary-1p-income-exact-7725-not-full",
      "O09-codex-boundary-1p-elderly-asset-500k-exceeds-463k",
      "O10-codex-boundary-2p-1-elderly-asset-450k-passes-568k",
      "O11-codex-boundary-2p-2-elderly-asset-750k-exceeds-736k",
      "O12-codex-boundary-child-under12-acute-10d-1500",
      "O13-child-under12-convalescent-10d-1000",
      "O14-codex-boundary-fmc-plus-adv-pathology-350",
      "O15-codex-boundary-paid-9900-plus-400-credit-300",
      "O16-post-approval-waiver-new-fees-zero",
      "O17-post-approval-with-prior-excess-credit",
      "O18-sopc-drug-9-units-430",
      "O19-fmc-drug-4-units-170",
      "O20-radiology-all-tiers",
      "O21-pathology-all-tiers",
      "O22-means-1p-1-elderly-exact-463k-pass",
      "O23-means-1p-income-exact-15450-partial",
      "O24-means-1p-income-15451-ineligible",
      "O25-means-3p-all-elderly-1025k",
      "O26-means-4p-2-elderly-944k",
      "O27-means-5p-all-elderly-1515k",
      "O28-zero-utilization-zero-cost",
      "O29-day-procedure-only-4-visits",
      "O30-child-under12-day-procedure-still-250",
      "O31-jan-1-2026-window-start",
      "O32-dec-31-2026-window-end"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
