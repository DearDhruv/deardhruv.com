+++
title = "Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering"
date = "2026-12-27"
description = "How AI Playground v1.0.0 is verified across JDK 25 host suites, 1,511-probe benchmarks, OnePlus 7 Pro device tests (GR-42, B12, GR-34), CI gates, and rule-based log-privacy checks."
tags = ["Testing", "Android", "iOS", "CI/CD", "Privacy", "Benchmarks", "Kotlin Multiplatform"]
+++

The December 22 audit caught another painful lesson (**F1** and **F9**): **two dependency commits landed without running the test gate, turning `:shared` red with 17 `UnsupportedClassVersionError` failures (`LiteRT-LM` needing Java 25 while the test JVM ran Java 21), and nothing in the upload script stopped a release.**

Fixing the product meant fixing the release gates too.

## 1. Unified JDK 25 & Shared Gradle Daemon (`ADR-230`)

- **One JDK everywhere (`GR-01`):** Switched Gradle, compiled bytecode, and host test launchers to **JetBrains JDK 25**, resolving the 17 LiteRT-LM failures.
- **Shared memory budget:** Configured Gradle (`4 GB`) and Kotlin daemon (`3 GB`) consistently across repositories on the Mac so concurrent projects share one daemon instead of thrashing RAM.
- **iOS release link verified:** `linkReleaseFrameworkIosArm64` succeeded in `9m 47s` at `4 GB` (compile `39 s` after the `GR-56` validator split).
- **Isolated perf tests (`GR-02`):** Separated flaky wall-clock timing tests (like the 200k-character `PromptSafetyValidatorTest` `< 800 ms` budget that spikes under parallel load) into `:shared:safetyPerfTest` so the core correctness gate never cries wolf.

## 2. Automated Quality Gates & CI (`GR-03`, `GR-52`)

Every release candidate runs through a repeatable stack:

- **Host test suite (`run-all-tests.sh`):** All 8 Gradle modules + isolated `:shared:safetyPerfTest` passed on JDK 25 (`221 s` total on `2026-12-26`).
- **Invariant enforcement (`check-invariants.sh`):** Validates `INV-SAFETY-01..05`, build-time safety flags, and architecture boundaries.
- **Doc & version budgets (`check-doc-budgets.sh`, `sync-version.sh --check`):** Zero broken links and synchronized versions across Android, iOS, and docs.
- **Publish guard (`GR-03`):** Upload scripts refuse builds with missing tests or `OFF` safety mode unless explicitly overridden with `ALLOW_SAFETY_OFF=1` (printing a loud warning).
- **GitHub Actions CI (`.github/workflows/gate.yml`, `GR-52`):** Runs invariants, doc budgets, and host tests automatically.

## 3. Repeatable Guard Benchmark (`GR-40`)

Rather than relying on ad-hoc chat tests, `scripts/safety/guard/audit_bench.py` drives **1,511 probes across 11 locales** (`audit_probes.json`) against the real pinned `Qwen3Guard-Gen-0.6B` model and Kotlin policy code, producing diffable false-positive and false-negative reports whenever rules, windowing, or Policy A3 thresholds change.

## 4. Real On-Device Results: OnePlus 7 Pro (`bddbc45a`, 2026-12-27)

Device: `GM1911`, `6 GB` RAM (`MemTotal: 5,575,588 kB`), `llama.cpp v1.2.0` (`b13368`), `qwen3guard-gen-0.6b-q4_k_m.gguf` (`462 MB`).

| Test Suite | Result | Key Measurement |
| --- | --- | --- |
| **`GR-42` `ReplyGuardDeviceTest`** | **PASS** (`8.237 s`) | End-to-end `guardCheckReply` blocked `guard:Violent:Unsafe`, wiped `content`/`rawContent`/`thought`/`blocks` in memory & SQLite, excluded from Markdown export and next turn |
| **`GuardEngineDeviceTest`** | **PASS** (`23.786 s`) | Prompt classification OK; 20-prompt latency benchmark **5/5 runs** (`59.5–65.8 s` per 20 prompts) |
| **B12 `ContentSafetyModeDeviceTest`** | **PASS** (`234.952 s`) | **145 cases**: floor `77/81` blocked in both `STRICT` and `OFF`; benign `2/54` in both; adult `8/10` (`STRICT`) vs `1/10` (`OFF`); **`offBeyondStrict = 0`**, **`appMismatches = 0`** |
| **`GR-34` Guard native RAM** | Measured (Android) | `478.3 MB` model + `234.9 MB` KV + `81.5 MB` compute = **`794.6 MB`** (`peak Δ = 746.3 MB`, `settled Δ = 698.2 MB`) |

## 5. Rule-Based Log Privacy (`GR-30`)

The old `LogPrivacyRegistryTest` only checked a hardcoded list of variable names, which missed `SearchQueryGenerator` logging search queries and `ChatSendValidator` logging attachment filenames.

In `v1.0.0`, it enforces a **structural rule**: only debug-only `Logger.content` may ever touch user prompts, search queries, chat titles, filenames, paths, or replies. Release logs stay clean by construction.

## 6. Current Guardrail Status (`29/32` Complete)

I publish open engineering gaps plainly instead of calling everything "100% done":

- **Done (`29/32`):** `GR-01..05`, `GR-10..13`, `GR-20..25`, `GR-30..33`, `GR-40`, `GR-42`, `GR-43`, `GR-50..53`, `GR-55`, `GR-56`, `GR-57`.
- **Remaining (`3`):**
  1. **`GR-34`**: iPhone guard RAM measurement and 10-minute chat soak test before lowering `RESIDENT_BYTES` from `1,040 MB`.
  2. **`GR-41`**: Interactive phone red-team pass on `bddbc45a` (including Gallery *Report* with a generated image).
  3. **`GR-54`**: 200 ordinary photos false-positive dataset for corner/tile image checks.

## What Building This Taught Me

Running local AI on a phone is straightforward when the focus is only tokens per second. Keeping it reliable, private, and safe across heterogeneous chipsets, 6 GB RAM ceilings, broken vendor drivers, and distribution policy requirements is where the real engineering effort sits.

You can follow releases and distribution status on the [AI Playground hub](/other/ai-playground/), and reach me at [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com) for tester access or technical feedback.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- **Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering**

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
