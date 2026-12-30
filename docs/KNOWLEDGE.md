# KNOWLEDGE — `hk-medical-cap`

## 🎯 願景、憲法與真人原話
- **Truth-First Constitution (R274)**：先完成一次官方法源查核與 Codex R0 雙核（`R0-VERIFIED`），再實作雙引擎與 32 筆獨立手算 Oracle。
- **真人比評審團更貴**：出廠前必須在 AI 內部完成全部硬防線（`upgrade-fleet`、`verify-calc-app --smoke --require-law-spec`、`stability-lint --strict`、`test-profile --require-confirmed`）與獨立評審。

## 💡 給人看的技術真相與決策依據
- **HK$10,000 全年上限現金流真相（P0-01）**：核准前仍須全額繳付合資格帳單，超額部分原則上不退現金，而是轉為無到期日之「醫管局帳戶結餘」供日後年度抵扣；本試算同時呈現「實付現金流出」、「理論封頂金額」與「帳戶結餘」，避免誤導使用者以為當場免付或自動退現。
- **長者資產限額真相（P0-02）**：醫管局減免資產表採「基本家庭資產限額 + 每名 65 歲以上長者 +HK$168,000」，不可套用公屋全長者 2 倍公式。
- **嚴格 `< 75%` MMDHI 門檻（P1-01）**：入息恰等於 75% MMDHI（如 1 人 HK$7,725）不符全額減免考慮門檻，歸入部分減免預篩。
- **自費項目 SFI 絕對排除**：自費藥物及自購醫療項目永遠不計入 HK$10,000 上限，亦不屬標準減免範圍。

## ⭐ 核心決策與踩坑解法
- `index.html` 零行內 `style="..."` 屬性，搭配 `tools/offline.mjs` 計算每個 `<style>` 與 `<script>` 區塊的 SHA-256 CSP 雜湊，確保離線單檔零 `'unsafe-inline'` 且無 CSP 報錯。
- 所有操作按鈕（複製、CSV、列印、分享）與 `visibilitychange`/`focus` 均重算即時 `Asia/Hong_Kong` 日期，跨入 2027-01-01 自動撤回輸出並封鎖匯出。

## 📥 近期收件區
- `2026-12-30`：完成 Codex R0 全部 2 P0 / 6 P1 / 4 P2 修正並完成 `calculator-kit` v1.1.0 全量建置。
