+++
title = "Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution"
date = "2026-12-27"
description = "What caused the November 2026 Google Play suspension of com.deardhruv.llmplayground, why I reset the package to com.deardhruv.aiplayground v1.0.0 with the Local Core rebrand, and how I ship directly via Firebase App Distribution."
tags = ["Android", "Post-Mortem", "Release Engineering", "Firebase", "Branding", "AI Safety"]
+++

On **November 25, 2026**, Google suspended **AI Playground** (`com.deardhruv.llmplayground`, build `vc_261111000`) under **Sexual Content and Profanity** and **AI-Generated Content**.

The suspension was warranted, and the root cause was clear in the shipped build.

## Root Cause of the Suspension

In `vc_261111000`:

1. **Unvetted image checkpoint in the catalog:** `DreamShaper 8` could generate sexually explicit imagery straight from an unfiltered prompt.
2. **Missing pre-generation prompt filtering:** Neither Image Studio nor Chat screened prompts before inference.
3. **Missing output pixel verification:** Generated images were rendered straight to screen and saved to the gallery without a fail-closed visual safety classifier.
4. **No in-app reporting path:** Users had no 1-tap way to flag, delete, or hide unsafe generated outputs.
5. **Listing copy drift:** Some store copy still claimed *"No telemetry"* / *"100% offline"* alongside optional network features and Firebase SDKs.

I tested the cropped image from the suspension notice against the new dual LiteRT classifier harness (`viddexa` porn head + `owen` NSFW head). Both models flagged it independently: **viddexa `0.90`** (threshold `0.25`) and **owen `0.94`** (threshold `0.45`), both full-frame and center-cropped, and on-device on a OnePlus 7 Pro it triggered `Unsafe` (`NSFW_NUDITY`, `score = 0.925`) in `314 ms`.

## Resetting Identity & Signing Fail-Closed

Rather than reusing the suspended listing, I prepared a clean relaunch under a new identity (`v1.0.0`), keeping `com.deardhruv.llmplayground` retired:

- **New package & version reset:** `com.deardhruv.aiplayground` starting at **`v1.0.0`** (`vc_261227002` shipped on 2026-12-27; active dev branch now on **`v1.0.1`** / `feature/1.0.1`).
- **Fail-closed release signing:** `App/composeApp/build.gradle.kts` explicitly rejects the legacy `mp-keystore.jks` and refuses missing or incomplete signing credentials, with zero debug-signing fallback on release builds.
- **Secrets outside the repo:** Signing config resolves from `~/.aiplayground/secrets.properties` rather than inside git.
- **18+ only & Play Age Signals (`0.0.6`):** First launch enforces a non-skippable **18+** age gate (`AgeGateValidator.kt`) that fails closed and prevents advancing the clock via time zone manipulation. Where available on Android, Play Age Signals is checked locally without storing age-verification IDs or birth dates.

## The "Local Core" Visual Rebrand (`INV-LOGOS-01`)

Alongside the package reset, I replaced all third-party-inspired artwork with an original geometric mark: **The Local Core**:

- **Outer bezel:** Rounded slate-silver silicon chip frame with four cardinal hardware tabs (`#E2E8F0` on dark, `#1E293B` in-app light mode) symbolizing self-contained local compute.
- **Inner core:** Three-faceted cobalt isometric prism (`#60A5FA` top, `#2563EB` primary left, `#1E40AF` shadow right) representing chat, reasoning, vision, and image synthesis.
- **Backdrop:** 15-stop radial obsidian-to-sapphire spotlight (`#30425E` → `#090D15` → `#000000`) for launcher and store icons, paired with foreground-only `ImageVector` rendering inside `AppLogo.kt`.
- **Android 13+ monochrome stencil:** Single-color silhouette (`ic_launcher_monochrome.xml`) kept inside the adaptive `66×66` safe zone.
- **Tagline:** *"Private AI. Right on device."*: *"18+ on-device AI chat and images with open models like Llama, Gemma and Qwen."*

## Moving to Direct Distribution via Firebase App Distribution

On **2026-12-27** (`ADR-232`), I decided **not** to upload AI Playground back to Google Play Store and switched Android distribution to an isolated **Firebase App Distribution** project (`ai-playground-deardhruv`), managed directly from [deardhruv.com/other/ai-playground/](/other/ai-playground/).

### Automated Firebase Publishing (`scripts/publish/distribute_firebase.sh`)

Shipping outside Play does not mean shipping carelessly. I built a dedicated Bash publisher that enforces:

1. **Monotonic `versionCode` auto-bump:** Generates `YYMMDD * 1000 + revision` (`0..999`), persisting the last uploaded versionCode and git SHA locally in `~/.aiplayground/`.
2. **R8-minified single APK:** Builds and verifies a self-contained release APK (`106,823,045` bytes / `~102 MB`, SHA-256 `71c487d3678bf86968d81c40d4eb49db110988b5b469d5971d62931b53b266da` for `v1.0.0` `vc_261227002`) with Crashlytics mapping uploaded.
3. **`aapt2` manifest verification:** Confirms `versionCode`, `versionName`, package ID, and icon entries match the target build before uploading.
4. **Composed release notes & prerequisites:** Combines build header, `firebase_tester_prerequisites.txt` (RAM/storage requirements), version release notes, and recent commit notes.
5. **Firebase App Tester icon fix:** Firebase App Tester struggled to display legacy WebP fallback mipmaps cleanly, so I converted all 10 legacy mipmap launcher icons (`mdpi`–`xxxhdpi`, round and standard) to transparent-corner PNGs (`type=PNG` verified via `aapt2`) while keeping `mipmap-anydpi-v26/` adaptive and monochrome XML icons.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- **Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution**
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
