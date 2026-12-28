# Agent Handoff

**Operating Contract:** `AGENTS.md` & `GEMINI.md`  
**Date:** December 28, 2026  
**Target:** `https://deardhruv.com/`  

---

## Current phase and task
- **Current Phase:** Post-Release Content, Product Parity & Documentation Synchronization completed.
- **Current Task:** Ready for review and commit on `master` (uncommitted working tree contains the 9-part *Beyond the Model* rewrite, em-dash removal, and full documentation sync).

---

## Completed tasks and commit hashes
- **`daf0878`:** AI Playground Local Core rebrand/assets (`ai-playground-icon.svg`, `ai-playground-feature.png`), VelociHue (`velocihue-icon.png`) and Open Store (`openstore-icon.png`) icons, and code-parity updates across site pages, legal pages, schemas, and `llms*.txt`.
- **`dd40adb`:** AI Playground `v1.0.0` (`261227002`) Firebase App Distribution release updates and `sitemap.xml.ts` timestamps.
- **`6f1e018`:** Added live Firebase App Distribution invite link (`https://appdistribution.firebase.dev/i/a2446262425ddbc3`) and removed old Google Play listing references for AI Playground.
- **`6b4a777`:** Fixed prose button contrast, 2x2 grid layout, mobile card headers, and homepage copy density.
- **Working Tree (Uncommitted):**
  - Rewrote **Beyond the Model** into a **9-part featurewise engineering series** (`content/posts/ai_playground_series/01..09*.md`) matching `Model-Playground` `v1.0.0` / `feature/1.0.1` (10 active Gradle modules, `llama.cpp v1.2.0`, LiteRT `2.5.0` / LiteRT-LM `0.21.0`, Policy A3, `ADR-232`, `5,026` hashes / `322` repos, `29/32` guardrails).
  - Removed all em-dash (Unicode U+2014 / HTML entity) occurrences across `content/`, `src/`, `static/`, and living documentation.
  - Synchronized `sitemap/index.astro`, `static/.well-known/mcp.json`, `static/llms-full.txt`, `scripts/audit.js`, `scripts/generate-quality-report.js`, `tests/verify-edge-functions.js`, root docs, and `docs/` living references.
  - Prior November 2026 performance baseline work remains preserved in `docs/performance/` (frozen baseline snapshots untouched).

---

## Current branch and working tree status
- **Current Branch:** `master` (origin HEAD: `6b4a777`)
- **Working Tree:** Modified content, templates, static discovery files, scripts, tests, and living docs awaiting final review/commit.

---

## Latest product source-of-truth status
- **AI Playground (`com.deardhruv.aiplayground`):** `v1.0.0` (`261227002`) live on Firebase App Distribution (`ai-playground-deardhruv`, **18+** only, invite `https://appdistribution.firebase.dev/i/a2446262425ddbc3`); `v1.0.1` in dev (`feature/1.0.1`). Not on Google Play.
- **VelociHue (`com.deardhruv.velocihue`):** `v0.1.9` Stable (`v0.1.10` prepared, not yet released); Kotlin `2.5.0`, CMP `1.13.0`, Target SDK `37`, Firebase BoM `35.3.0`, AdMob `25.6.0` (UMP consent; no ads on TV).
- **Open Store (`com.deardhruv.openstore`):** `v1.0.8` (Build `15`, tagged on `main` / `tv:internal`, moving to production; `v1.0.9` Build `16` in dev on `feature/1.0.9`); no ads, Firebase Analytics (incl. `AD_ID`) + Crashlytics with **Share Usage Data** toggle (`v1.0.8`+).

---

## Baseline and latest report locations
- Baseline metadata & status: `docs/performance/baseline/supplied-reports/`
- Frozen lab measurements: `docs/performance/baseline/fresh-baseline/baseline-measurements.json`
- Latest health audit report: `docs/audits/latest-health-report.md`
- Latest quality audit status: `QUALITY_AUDIT_STATUS.md`
- Comparative metrics matrix: `docs/performance/comparisons/metrics.csv`

---

## Known environment notes
- **CSS Budget Headroom:** Total minified `dist/css/` is **43.00 KB** raw (**7.82 KB** gzip) out of the **45.0 KB** budget (~2.0 KB headroom). Source files in `static/css/` stay readable and are minified automatically in `astro.config.mjs`.
- **`static/robots.txt`:** Keeps AI-discovery metadata lines (`llms`, `Content-Signal`, etc.) at the bottom for crawler compatibility while passing `scripts/audit.js`.
- **External Repo Note:** `OpenStore/app/src/main/assets/legal/privacy_policy.txt` still reflects `2026-05-29` inside the `OpenStore` repository (outside this repo's scope).
- **Frozen Historical Baselines:** `docs/audits/2026-11-01-baseline/`, `docs/audit/baseline-2026-11-01/`, `docs/performance/baseline/`, and `docs/performance/runs/2026-11-02/` are intentionally preserved as point-in-time records.

---

## Verification suite
Run the full mandatory gate pipeline from `AGENTS.md` before committing:
```bash
npm run check && npm run build:astro && npm test && npm run quality:html && npm run quality:browser && npm run test:perf && npm run quality:release && node scripts/audit.js
```
