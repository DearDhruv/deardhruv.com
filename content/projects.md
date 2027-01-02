+++
title = "Engineering Projects & Case Studies"
date = "2026-10-21"
description = "In-depth technical case studies and architectural deep dives across Android architecture, Kotlin Multiplatform, on-device AI runtimes, and employer engineering systems."
+++

This page documents selected engineering case studies across **independent products** and **work by employer**. Each case study details the engineering problem, platform constraints, chosen architecture, and technical trade-offs.

---

## 🚀 Independent Products & Case Studies

### 1. AI Playground: On-Device AI - Local Core Rebrand

<picture style="display: block; margin: 1rem 0;">
  <source srcset="/images/ai-playground-feature.webp" type="image/webp" />
  <img src="/images/ai-playground-feature.png" alt="AI Playground Local Core feature graphic showing Private AI, on-device LLM chat, vision, and Local Image Studio" width="1024" height="500" loading="lazy" decoding="async" style="width: 100%; max-inline-size: 1024px; height: auto; border-radius: 12px; display: block;" />
</picture>

**Tagline:** *"Private AI. Right on device."*: 18+ on-device AI chat and images with open models like Llama 3.2, Gemma 3, Qwen2.5, DeepSeek R1 Distill, Mistral, Phi-4 Mini, OLMoE, and SmolVLM2 500M.  
**Summary:** A local-first mobile workstation rebranded with the original **Local Core** visual identity (`#E2E8F0` silver-slate silicon bezel + cobalt isometric prism `#60A5FA` / `#2563EB` / `#1E40AF` on obsidian radial backdrop) that runs multimodal LLMs and curated diffusion models on phones by default, with optional network features and off-by-default diagnostics.  
**Requirements:** Android 7.1+ (`minSdk 25`, `targetSdk 37`, `arm64-v8a`) · RAM: 4 GB+ (lightweight text), 6–8 GB+ recommended (1B–3B & SD-Turbo), 8–12 GB+ (4B–8B & Bonsai 4B) · 3–6 GB free storage · 11 languages (RTL supported) · iOS 18.2+ in development.  
**Role:** Director & Lead Engineer &middot; **Status:** v1.0.0 Released via Firebase App Distribution (v1.0.1 in dev) &middot; Direct Management via deardhruv.com &middot; **18+** only &middot; iOS in development  
**Stack:** Kotlin Multiplatform (CMP 1.13), Modern C++20 / NDK (JNI), llama.cpp v1.2.0 (`b13368`, GGML v1.3.0), Google AI Edge LiteRT 2.5.0 / LiteRT-LM 0.21.0, Apple MLX Swift (`mlx-swift-lm` 2.31.3) / Metal GPU, stable-diffusion.cpp, SQLDelight  

<div class="callout callout-info">
  <div class="callout-content">
    <div class="callout-title">Distribution Status (2026-12-28)</div>
    AI Playground (<code>com.deardhruv.aiplayground</code>, <strong>v1.0.0</strong> released, <strong>v1.0.1</strong> in dev, <strong>18+</strong>) is no longer on Google Play and ships directly via <a href="https://appdistribution.firebase.dev/i/a2446262425ddbc3" target="_blank" rel="noopener noreferrer">Firebase App Distribution</a>. Current builds include Policy A3 guard checks (<code>ADR-231</code>), a runtime Content safety toggle (<code>ADR-232</code>, minors floor always on), a 5,026-hash import denylist, and visible <code>"AI Generated"</code> provenance marks.
  </div>
</div>

#### The Problem
Most AI applications depend entirely on cloud APIs. For users analyzing personal notes, proprietary code, or confidential spreadsheets, sending raw data to remote servers introduces serious privacy concerns, recurring subscription costs, and requires a continuous network connection. I built AI Playground to explore how far consumer phones could be pushed as self-contained, offline-first inference engines.

#### Platform Constraints & Trade-Offs
- **Memory Pressure:** Mobile operating systems terminate processes that spike memory beyond strict system thresholds (Android Low Memory Killer / iOS Jetsam).
- **GPU Driver Fragility:** Vendor Vulkan drivers across heterogeneous Android chipsets frequently encounter segmentation faults during shader compilation.
- **Thermal Ceilings:** Sustained matrix multiplication triggers aggressive kernel thermal downclocking within 60 to 90 seconds if compute pipelines are unthrottled.

#### Architecture Overview
```mermaid
flowchart TD
    subgraph UI ["Compose Multiplatform UI Layer"]
        A[Chat & Document Studio] --> B[Voice & Audio Pipeline]
        A --> C[Diffusion Image Studio]
    end

    subgraph KMP ["Shared Domain & State (Kotlin Multiplatform)"]
        D[Model Admission Guardrail]
        E[SQLDelight Activity Ledger]
        F[Document Parser Engine]
    end

    subgraph Native ["Native Runtimes (C++20 NDK / Swift)"]
        G[Speculative Turbo Decoding]
        H[Defensive fork Sandbox]
        I[Apple MLX Metal Backend]
    end

    UI --> KMP
    KMP --> Native
    H -->|IPC| J[Vulkan / OpenCL Driver]
```

#### Engineering Decisions & Implementation
1. **Multi-Engine On-Device Runtimes:** Runs GGUF models via high-performance `llama.cpp` JNI bindings with dynamic multi-binary `LlamaEngineLoader` (OpenCL/Vulkan GPU routing on Android and native Metal GPU on iOS), Safetensors models via Apple MLX Swift on iOS, and MediaPipe `.task` models.
2. **Dual-Model Speculative Turbo Decoding:** Paired lightweight companion draft models (e.g. Qwen 2.5 0.5B) with target models (e.g. Llama 3.2 1B). Dynamic draft context capping (`std::min(2048u, ...)`) and KV cache session pre-warming produced a measured **2x decoding throughput improvement** on local silicon without exhausting VRAM.
3. **Defensive `fork()` Child Process Sandbox:** To prevent vendor GPU driver bugs from crashing the application, native driver probing runs inside an isolated child process with a 3000ms non-blocking watchdog and `kill(pid, SIGKILL)` fallback. If the driver faults, the child process exits cleanly while the host UI remains responsive.
4. **Pure-KMP Document Parsing Engine:** Extracts structured text across 25+ file formats (TXT, LOG, MD, CSV, TSV, JSON, XML, YAML, DOCX, DOC, XLSX, XLS, PPTX, PPT, RTF, ODT, ODS, ODP) using pure RFC 1951 Deflate decompression, avoiding third-party native binaries or external web services.
5. **On-Device Diffusion & Bonsai Image Ternary 4B:** Local text-to-image synthesis using curated SFW-only model families (`SD-Turbo Q8_0`, `SD3 Medium`, and `Bonsai Image Ternary 4B / FLUX.2-klein`) across Android (LiteRT multi-graph, `stable-diffusion.cpp` GGUF) and iOS (Apple MLX Metal GPU, Core ML), with 4-step synthesis, fail-closed dual pixel safety checks, visible `"AI Generated"` corner mark, and PNG/IPTC provenance metadata.
6. **Context Intelligence & System Integration:** System-wide text selection action (`ACTION_PROCESS_TEXT`), context-aware smart clipboard detection (20+ chars) with one-tap action pills, on-device touch-to-talk speech-to-text, and 11 localized languages with native RTL support.
7. **On-Device Activity Ledger:** Tracks local usage milestones via SQLDelight with no remote telemetry unless diagnostics are explicitly opted into.

#### Links & Artifacts
- **Android Testing (Firebase App Distribution):** [Join AI Playground Testing](https://appdistribution.firebase.dev/i/a2446262425ddbc3) (`18+` only)
- **Distribution & Legal Status:** [AI Playground Direct Distribution, Safety & Legal](/other/ai-playground/)
- **Technical Series:** [Beyond the Model 9-Part Engineering Series](/posts/ai_playground_series/)

---

### 2. VelociHue - High-Framerate Arcade Game in KMP

**Summary:** A fast-paced arcade action game engineered to prove that Kotlin Multiplatform and Compose Multiplatform can deliver fluid 60-120 FPS gameplay across phones, tablets, and TVs.  
**Role:** Director & Lead Engineer &middot; **Status:** Live on Google Play (v0.1.13 Production; v0.1.14 in dev) &middot; Android TV Live &middot; iOS Parity Complete  
**Stack:** Kotlin Multiplatform (Kotlin 2.5.0, CMP 1.13.0, Material 3 1.13.0, Java 25, Gradle 9.9.4, AGP 9.5.3), Target SDK 37 (Android 17, Min SDK 28), Cloud Firestore (Schema v5, Firebase BoM 35.3.0), AdMob 25.6.0 (UMP Consent), Android TV (Leanback & D-pad), iOS (Swift Packages, Firebase 13.3.0, AdMob 13.13.0, SwiftUI & Metal)  

#### The Problem
Cross-platform toolkits often struggle with consistent high-framerate rendering and low-latency input handling in timing-sensitive games. The objective of VelociHue was to build a commercial arcade title sharing 100% of game physics and progression logic while maintaining native-quality frame pacing across mobile and 10-foot television screens.

#### Architecture & Technical Highlights
1. **Shared Pure-Kotlin Game Engine:** A deterministic physics loop (`GameEngine`, `CollisionDetector`) managing color-matching physics, projectiles, and power-ups across Android, iOS, and Android TV with zero duplicated logic.
2. **Boost & Overdrive Speed Surge:** Reactive gauge accrual from perfect color-gate passes, edge grazes, asteroid kills, and wormholes, delivering 2.2x world speed surges, obstacle shattering, and auto-magnetism.
3. **Zero-Allocation Hot-Path Rendering:** Eliminated 11 `BoxWithConstraints` subcompositions on the rendering hot path, implementing GPU-scaled canvas `drawText` via `rememberTextMeasurer` in `ScorePopUpLayer` with memoized draw states.
4. **Conflict-Free Cloud Sync Engine (Schema v5):** Multi-device synchronization backed by Cloud Firestore with a 3-way union merge strategy that reconciles player progression, cosmetics, and active streaks across devices.
5. **Interactive Pilot Academy & Adaptive Ergonomics:** 6-module interactive training academy reusing real in-game UI components, with posture classification adapting for foldables, flips, tablets, and phones.
6. **Native Android TV & Living Room Parity:** Dedicated television deployment with Leanback manifest declarations, custom D-pad remote navigation (Down to fire, Up to boost), and living-room TV ad gating.
7. **29-Achievement Multi-Tiered Engine:** Progression system evaluated by a pure-function derived unlock engine (`AchievementUnlockComputation`) with retroactive upgrade backfill across player levels.
8. **Instant Compose Share Cards:** Run-summary share cards captured into high-resolution PNGs via Compose `GraphicsLayer.toImageBitmap()` and shared via Android `FileProvider` and iOS share sheets.
9. **Native In-App Reviews, Multi-Language & Ad Consent:** Google Play In-App Review (`play-review-ktx:2.0.2`) and StoreKit `SKStoreReviewController` with TV/quota fallback dialogs and anti-ad collision protection; localized in **English, German, and Spanish**; Google UMP ad consent & Privacy Options on Android phones/tablets (no ads on TV); iOS ATT, App Check/App Attest, encrypted wallet/unlocks, tilt controls, and push notifications.
10. **Hardened Sync, Offline Play & Quality Gates:** Transactional cloud merges, PII-scrubbed Crashlytics error reporting, offline run starts from Home, system splash screen (`core-splashscreen:1.2.0`), `:baselineprofile` module, 80 Firestore rules tests, detekt/ktlint/lint, Robolectric screen tests, and Kover 72% coverage gate.

#### Links & Artifacts
- **Google Play:** [VelociHue on Google Play](https://play.google.com/store/apps/details?id=com.deardhruv.velocihue)

---

### 3. Open Store - TV Apps & Launcher for Android TV

**Summary:** A lightweight, privacy-first companion, smart launcher, and app hub engineered specifically for Android TV and Google TV devices.  
**Role:** Author & Lead Engineer &middot; **Status:** Live on Google Play (v1.0.8 Build 15 Production; v1.0.9 Build 16 in dev) &middot; Exclusively for Android TV & Google TV  
**Stack:** Kotlin 2.5.0 / Java 25, Gradle 9.9.4, AGP 9.5.3, Jetpack Compose for TV (AndroidX TV Material 3), Target SDK 37 (Android 17, Min SDK 24), Android TV (Leanback), R8 Minification, Background Concurrency (`Dispatchers.IO`)  

#### The Problem
On Android TV and Google TV devices (such as Chromecast with Google TV or smart televisions), the official Google Play Store icon is frequently hidden or buried behind deep system settings submenus or voice search queries. In addition, managing sideloaded TV utilities, decluttering pre-installed bloatware, and monitoring internal flash storage on a 10-foot living-room display with a physical remote control is cumbersome and unoptimized.

#### Architecture & Technical Highlights
1. **Google Play Store Gateway:** Instant 1-click shortcut to launch the official Google Play Store directly on Android TV devices where the store is buried.
2. **My TV Apps Drawer with Real-Time Search:** High-resolution 2D grid displaying all installed TV applications with real-time remote search, 3-way smart sorting (A-Z/Z-A, Recently Installed, Recently Updated), and bloatware app hiding.
3. **Quick Launch Pinned Favorites Shelf:** Dedicated living-room top shelf pinning up to 6 frequently used apps for instant 1-click launching and remote navigation.
4. **App Details & Context Actions:** Long-press or Menu button context actions to open apps, view version labels (`vX.Y.Z`), pin/unpin favorites, hide/unhide applications, open system App Info/permissions, safe uninstall, or jump directly to the Play Store listing.
5. **Living-Room Quick TV Settings & Storage Health:** Direct shortcuts to Storage, Applications, Network & Internet, and Bluetooth Remotes & Accessories with robust fallback intent chains, plus a real-time storage gauge with color-coded capacity indicators.
6. **10 OLED Dark Themes & Top 10 Languages:** Hand-crafted dark palettes tailored for OLED living-room screens, localized in English, Spanish, Hindi, German, French, Japanese, Portuguese, Russian, Arabic (RTL), and Simplified Chinese with automatic TV system language detection and RTL-aware horizontal traversal (`rtlFocusProperties`).
7. **100% Fluid D-Pad Navigation & Zero Focus Traps:** Focus memory, 2D traversal, deterministic default active selection on fresh launch, seamless focus preservation on warm resume, smooth press scale damping (`0.98f`), trailing long-press release defusing, and column-proportional hero-to-shelf routing.
8. **Adaptive Low-RAM Engine & Memory Trimming:** Automatic gradient bypass and zero-scale focus on budget TV hardware; cooperative OS memory pressure trimming (`onTrimMemory`), running at 57 MB PSS standard and 52 MB PSS in low-RAM mode on 4K TV.
9. **No Ads, Native Legal Reader & Transparent Analytics:** Contains **no advertisements**. Uses **Firebase Analytics** (including `AD_ID`) and **Firebase Crashlytics** for usage events and crash diagnostics, with an in-app **Share Usage Data** opt-out switch that disables collection and clears pending queues. In-app `WebView` has been completely removed in favor of a native Compose `LegalScreen` reading bundled snapshots (saving ~35 MB PSS / ~80 MB RSS and 24 Binder IPC channels).
10. **Live Refresh, Reorderable Shelf & Backup:** Move Left/Right favorite reordering and one-click Pin to Favorites mode, `PackageChangeObserver` (500ms debounce), persisted drawer sort (`DrawerPreferences`), and Auto Backup scoped to `openstore_preferences.xml`. Automatic sanitization of pinned/hidden lists eliminates ghost slots.

#### Links & Artifacts
- **Google Play:** [Open Store on Google Play](https://play.google.com/store/apps/details?id=com.deardhruv.openstore)
- **Legal & Privacy:** [Open Store Legal & Privacy Documentation](/other/open-store-app/)

---

## 💼 Selected Work by Employer

### 1. Digital Commerce & In-Store Android Touch Systems

**Summary:** Scalable mobile commerce systems and in-store interactive display software running on custom Android touch hardware.  
**Role:** Lead Android Engineer &middot; **Period:** Feb 2022–Present  
**Stack:** Kotlin, Jetpack Compose, Clean Architecture, MVI, Custom Android OS, Hardware Abstraction Layers  

#### Engineering Scope & Architecture
- **In-Store Touch Hardware:** Conducted research and system architecture for custom Android OS builds powering in-store interactive displays and point-of-sale terminals.
- **Adaptive UI:** Engineered adaptive layouts supporting tablet, foldable, and multi-window configurations using Jetpack Compose Window Size Classes.
- **Offline Catalog Integrity:** Designed a multi-tier caching layer ensuring cart persistence and uninterrupted product browsing during network dropouts.
- **Engineering Quality:** Implemented automated linting, comprehensive code review standards, and library-based modularization.

> **Worked at:** IMPACT Commerce, Denmark &middot; **Role:** Lead Android Engineer &middot; **Period:** Feb 2022–Present

---

### 2. POS & Peripheral Hardware Integration Layer

**Summary:** Resilient Hardware Abstraction Layer (HAL) connecting Android point-of-sale applications to physical retail peripherals.  
**Role:** Lead Android Engineer &middot; **Period:** Feb 2022–Present  
**Stack:** Kotlin, Android NDK, C++, Unix Domain Sockets, Thermal Printers, Payment Terminals HAL  

#### Engineering Scope & Architecture
- **Peripheral Communication:** Engineered asynchronous communication drivers for receipt printers and payment terminals with stateful reconnect logic.
- **Defensive Process Isolation:** Isolated hardware peripheral communication across dedicated process boundaries to prevent peripheral firmware faults or USB disconnects from crashing checkout flows.
- **Background Watchdog:** Implemented automated watchdog services monitoring peripheral connection health and managing graceful offline fallbacks.

> **Worked at:** IMPACT Commerce, Denmark &middot; **Role:** Lead Android Engineer &middot; **Period:** Feb 2022–Present

---

### 3. PLANOLY Visual Planner & StoriesEdit Template Editor

**Summary:** High-performance visual media planning and template editing applications serving millions of global social media creators on Instagram and Pinterest.  
**Role:** Senior Android Developer &middot; **Period:** Nov 2018–Feb 2022  
**Stack:** Kotlin, Java, Jetpack Compose, MVP/MVVM, FFmpeg, Canvas Drawing APIs  

#### Engineering Scope & Architecture
- **Video Manipulation with FFmpeg:** Engineered native video processing pipelines utilizing FFmpeg for transcoding, filtering, and precision video trimming.
- **Photo & Template Editor:** Developed high-fidelity canvas manipulation tools for StoriesEdit, enabling users to compose multi-layer graphic templates for Instagram Stories.
- **Modern Architecture Migration:** Progressively refactored legacy MVP components to modern MVVM using Jetpack libraries and early Jetpack Compose.
- **Performance Profiling:** Diagnosed and resolved memory pressure bottlenecks during high-resolution media export, ensuring smooth rendering across varied Android hardware.

> **Worked at:** PLANOLY, USA &middot; **Role:** Senior Android Developer &middot; **Period:** Nov 2018–Feb 2022

---

### 4. Client Android Applications & Mobile Team Leadership

**Summary:** Enterprise mobile application design, architecture consulting, and engineering team leadership across varied client industries.  
**Role:** Tech Lead | Android Engineer &middot; **Period:** Jun 2016–Oct 2018  
**Stack:** Android SDK, Java, Kotlin, Agile Methodologies, Software Architecture  

#### Engineering Scope & Architecture
- **Team Leadership:** Managed a team of Android developers, overseeing sprint planning, task delegation, and technical delivery.
- **Technical Mentorship:** Organized regular technical workshops introducing modern Android frameworks and reactive programming patterns.
- **Client Collaboration:** Worked directly with enterprise product owners to define architectural requirements, establish delivery timelines, and maintain budget adherence.

> **Worked at:** Ashapura Softech Inc, India &middot; **Role:** Tech Lead / Android Engineer &middot; **Period:** Jun 2016–Oct 2018

---

### 5. Mobile Platform Delivery & UI Automation

**Summary:** Production Android application development and test automation framework architecture.  
**Role:** Team Lead | Senior Android Developer &middot; **Period:** Feb 2014–Jun 2016  
**Stack:** Android SDK, UI Automator, Clean Architecture, JUnit  

#### Engineering Scope & Architecture
- **UI Test Automation:** Built automated UI test suites with Android UI Automator, reducing manual QA regression overhead on key user flows.
- **Team Management:** Led a squad of Android engineers, conducted rigorous code reviews, and enforced maintainability standards.
- **Requirements Engineering:** Translated complex product specifications into modular, scalable mobile codebases.

> **Worked at:** Russmedia Tech, India &middot; **Role:** Team Lead / Senior Android Developer &middot; **Period:** Feb 2014–Jun 2016

---

## 🌐 Open Source & Community Leadership

- **GitHub Ecosystem:** Active contributor and maintainer at [@DearDhruv](https://github.com/DearDhruv).
- **Conference Speaker:** Regular technical speaker at GDG DevFest conferences across India on topics including AI-assisted Prototyping & Production Hardening, Jetpack Compose Navigation 3, Android 17 Adaptive Layouts, and on-device AI runtimes.
- **Beyond the Model:** Author of the 9-part featurewise engineering series covering AI Playground v1.0.0 architecture, incidents, Policy A3 safety, and release engineering.
