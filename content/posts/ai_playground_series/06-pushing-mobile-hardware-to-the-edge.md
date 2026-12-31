+++
title = "Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence"
date = "2026-10-21"
description = "Dual-model Speculative Turbo decoding bounds, Vulkan → OpenCL → CPU hierarchical fallback with ARM KleidiAI, streaming SQLDelight recovery, and the accurate v1.0.0 opt-in telemetry and privacy model."
tags = ["Android", "iOS", "llama.cpp", "Speculative Decoding", "Vulkan", "SQLDelight", "Privacy"]
+++

Once the core runtime worked reliably, performance and fault tolerance became the main differentiators, along with being honest about what telemetry and network code actually live in the shipped binary.

## 1. Dual-Model Speculative Turbo (`INV-TURBO-01`)

Decoding on mobile CPUs is memory-bandwidth bound. Pairing a tiny companion draft model (such as `Qwen2.5 0.5B`) with a larger target model lets the target verify multiple drafted tokens in parallel.

Unbounded draft contexts blew up VRAM immediately on phones, so `INV-TURBO-01` enforces hard limits:

- **Native draft context cap:** `std::min(2048u, n_ctx)` inside `llama.cpp` JNI.
- **RAM-tier admission:**
  - `< 6 GB` total RAM: disabled
  - `6–8 GB` total RAM: draft models `<= 0.5B` only
  - `> 8 GB` total RAM: up to `1B` draft models
- **KV cache pre-warming:** Keeps prompt prefixes hot without reloading weights across turns.

## 2. Hierarchical GPU Fallback & `llama.cpp v1.2.0`

Android bundles base `libllama.so`, `libggml.so`, `libggml-base.so`, and `libggml-cpu-*.so` alongside modular GPU backend shared libraries (`libggml-vulkan.so` ~8.5 MB stripped with runtime `shaderc`, and `libggml-opencl.so` ~4.8 MB stripped), resolved at runtime via `ggml_backend_load`.

```mermaid
flowchart LR
    Load["Load Model"] --> P1["1. Vulkan GPU (16-bit Coop Matrix + fork Probe)"]
    P1 -->|"Probe Fails / Unsupported"| P2["2. OpenCL GPU (Adreno GEMM)"]
    P2 -->|"Unsupported / Slower"| P3["3. Multi-Core CPU (KleidiAI + NEON 4x4 simd_gemm)"]
```

- **Seek-offset guard:** Every fallback resets the file descriptor (`lseek(dupFd, 0, SEEK_SET)` + `rewind(fp)`) so failed backend attempts never leave the next backend reading mid-header.
- **Explicit CPU isolation:** Priority 3 sets `mparams.devices = no_devices` so broken GPU handles cannot interfere.
- **16 KB page-size compliance:** Native libraries are built and checked for Android 16 KB page size compatibility (`NDK 30.0.16248370`).
- **Distribution packaging note:** For Google Play bundles, `:gpu_engine` supports on-demand Play Feature Delivery (shrinking base download size). For direct **Firebase App Distribution** releases (`v1.0.0`), the app ships as a single self-contained **R8-minified APK (~102 MB / `106,823,045` bytes)** so testers never hit missing split errors outside Play.

## 3. Streaming SQLDelight Fault Tolerance & Local Activity Ledger

Mobile OSes kill backgrounded processes constantly. Relying on a single `INSERT` after generation ends loses long replies whenever the user switches apps or the battery drops.

- **Mid-generation persistence:** Streamed text checkpoints to SQLite (WAL mode, foreign-key cascades enabled) during generation so process death recovers partial work cleanly.
- **Pending safety state (`RecheckPendingRepliesUseCase`):** Partial replies are stored flagged as **pending check**: they stay hidden from history and exports until the on-device guard classifier clears them on completion or next app launch. If blocked or if the check fails, content/raw/thought/blocks are wiped in memory and in SQLite (`GR-42`).
- **On-Device Activity Ledger (`INV-TRACK-01`):** Local usage counters, milestones, and timing stats live in SQLDelight (`UserActivityEntity`) for in-app features and review gating without pinging a server.

## 4. Correction & Honest Privacy Model in v1.0.0

Earlier drafts of this article claimed *"Zero Telemetry: No network endpoints exist in the codebase."* That wording is outdated and inaccurate for **v1.0.0**, so here is the exact binary truth:

- **Opt-in Firebase telemetry (OFF by default):** Android release builds include Firebase Analytics, Crashlytics, and Performance Monitoring, disabled at the manifest level on fresh installs (`setAnalyticsCollectionEnabled(false)`). Data is sent **only** if the user enables **Settings → System → Privacy & Consent → "Usage & Crash Reports"**.
- **No ads, no Ad ID:** Advertising-ID permissions (`AD_ID`, `ACCESS_ADSERVICES_AD_ID`, `ACCESS_ADSERVICES_ATTRIBUTION`) merged by Firebase Analytics are explicitly stripped in `AndroidManifest.xml` (`tools:node="remove"`).
- **HTTPS-only release builds:** `usesCleartextTraffic="false"` with release `network_security_config.xml` (loopback isolated strictly to `debug/`).
- **Minimal backup scope:** Cloud backup and device-to-device transfer include only basic app settings: excluding chats, documents, images, models, and encrypted Hugging Face tokens (Android Keystore AES-GCM / iOS Keychain `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`).
- **Strict log exclusion (`GR-13`, `GR-30`):** Prompts, search queries, chat titles, filenames, paths, and replies never reach release logs; only debug-only `Logger.content` may log them.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- **Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence**
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
