# `hk-medical-cap` — Project Guide

- **Region / Model**: Hong Kong SAR (`HK`, `Asia/Hong_Kong`) · `M20` (L2)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue: 2027-01-01`)
- **Truth-First Specification**: Always read [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED`) before changing any fee, cap, or waiver rule.
- **Dual-Engine Parity**: `tools/calculator-kit/descriptor.json` (`calc-descriptor.js`) and `calc.js` must produce bit-identical `BigInt` HKD cents results and reject identical cross-field contradictions.
- **Privacy & Storage**: Strict opt-in local storage (`hk-medical-cap.storageOptIn === '1'`), generation-fenced UUID v4 writes, zero default network/storage telemetry.
- **Offline Bundle**: `tools/offline.mjs` generates `offline.html` with strict SHA-256 CSP hashes (zero `'unsafe-inline'`).
