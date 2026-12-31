+++
title = "Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack"
date = "2026-10-05"
description = "Why I built AI Playground around on-device inference, how the 10 active Gradle modules connect llama.cpp v1.2.0, LiteRT 2.5.0, Apple MLX, and stable-diffusion.cpp, and how v1.0.0 keeps network access explicit."
tags = ["Android", "iOS", "Kotlin Multiplatform", "On-Device AI", "llama.cpp", "LiteRT", "MLX"]
+++

The core constraint behind **AI Playground** (`com.deardhruv.aiplayground`, latest release **v1.0.0**, active development **v1.0.1**) has not changed since day one:

> **The model should run on the user's phone, not on my server.**

I did not write a new transformer engine or train a foundation model. AI Playground is an orchestration, safety, and mobile systems layer built on top of open runtimes: `llama.cpp`, GGML, Google AI Edge LiteRT / LiteRT-LM, `stable-diffusion.cpp`, and Apple MLX Swift.

What changed between early prototypes and **v1.0.0** is how honestly the architecture handles real mobile limits: memory pressure, vendor GPU driver crashes, model verification, opt-in network features, and layered on-device safety.

## Why On-Device Inference Still Matters

Cloud inference hides latency, memory, and moderation behind an API key. Running weights locally changes every engineering trade-off:

- **Privacy by default:** Prompts, chat history, documents, reasoning traces, and generated images live in local SQLite storage. I operate no backend server that receives user content.
- **Offline execution:** Airplane mode works for inference, document parsing, OCR, and history once a model is downloaded and verified.
- **Device-bound economics:** There are no per-token billing walls or subscriptions, but every megabyte of RAM and every watt of battery matters.
- **Explicit network boundaries:** Unlike early drafts that claimed zero network code existed anywhere, **v1.0.0** documents every optional online path clearly: Hugging Face Hub catalog search and downloads, pinned SHA-256 download of the on-device safety guard (`Qwen3Guard-Gen-0.6B`), opt-in live web search (DuckDuckGo, Wikipedia, Google News), opt-in system speech fallback, and opt-in Firebase diagnostics (all off by default).

## The v1.0.0 / v1.0.1 Toolchain & Engine Stack

| Layer | Version / Component | Notes |
| --- | --- | --- |
| **App Identity** | `com.deardhruv.aiplayground` | **v1.0.0** (`vc_261227002`) on Firebase App Distribution; **v1.0.1** on `feature/1.0.1` |
| **Platforms** | Android API 25–37 (`arm64-v8a`), iOS 18.2+ | 11 locales including RTL (`ar`) |
| **Build Toolchain** | Gradle 9.9.4, AGP 9.5.3, Kotlin 2.5.0, CMP 1.13.0 | JetBrains JDK 25, `compileSdk 37.2`, NDK `30.0.16248370`, CMake `4.1.2` |
| **GGUF Runtime** | `llama.cpp v1.2.0` (`b13368`, `e38ec7651`) | GGML `v1.3.0`; Vulkan/OpenCL/CPU on Android, Metal on iOS |
| **LiteRT Runtimes** | LiteRT `2.5.0` (`litert-ynnpack`), LiteRT-LM `0.21.0` | `.task`, `.litertlm`, and multi-graph Bonsai 4B image synthesis |
| **Apple Silicon** | `mlx-swift-lm` `2.31.3` + Core ML | Native Metal GPU LLM and image execution on iOS |
| **Image Engine** | `stable-diffusion.cpp` (`master-982-0518b34`) | `libsd_jni.so` in `:gpu_engine` |
| **Persistence** | SQLDelight `2.4.1` (migrations `1–13`) + Android Keystore / iOS Keychain | Optional HF token encrypted at rest |

## Multi-Engine Routing Architecture

No single runtime covers every model format or chipset well. Each format routes to a dedicated native bridge behind shared Kotlin Multiplatform contracts.

```mermaid
flowchart TD
    UI["Compose Multiplatform UI (11 Locales + RTL)"] --> GW["ContentSafetyGateway (Rules + Policy A3 Guard)"]
    GW --> Router["Model Runtime Router"]
    Router -->|"GGUF (Android)"| LlamaA["llama.cpp v1.2.0 JNI (Vulkan / OpenCL / CPU)"]
    Router -->|"GGUF (iOS)"| LlamaI["llama.xcframework (Metal GPU)"]
    Router -->|".task / .litertlm"| LiteRT["LiteRT-LM 0.21.0"]
    Router -->|"Safetensors (iOS)"| MLX["mlx-swift-lm 2.31.3 (Metal)"]
    Router -->|"SD-Turbo / Bonsai 4B"| Img["stable-diffusion.cpp + LiteRT 2.5.0 Multi-Graph"]
```

## Curated Catalog & Format Reality

The app ships a verified catalog of **50 curated LLM and vision entries** across GGUF, MLX 4-bit, `.litertlm`, and `.task` formats (including `SmolLM2 135M/360M`, `Qwen2.5 0.5B/1.5B/7B`, `Llama 3.2 1B/3B`, `Llama 3.1 8B`, `Gemma 3 1B/4B`, `Gemma 4 E2B`, `DeepSeek-R1-Distill-Qwen 1.5B/7B`, `Phi-4 Mini`, `Ministral 3B`, `Mistral 7B`, `OLMoE 1B-7B`, `SmolVLM2 500M/2.2B`, `VibeThinker 1.5B`, and `FunctionGemma 270M`), plus **3 curated SFW image model families** (`SD-Turbo Q8_0`, `SD3 Medium MLX`, and `Bonsai Image Ternary 4B` at 256/512).

Users can also search Hugging Face Hub live or import local `.gguf`, `.litertlm`, or `.task` files via the Storage Access Framework. Every download and import passes SHA-256 verification and uncensored-model screening before it can run.

## Gradle Module Layout

I split the repository into **10 active Gradle subprojects** in `settings.gradle.kts` so UI, native engines, document parsing, and tests stay bounded:

- **`:shared`**: Domain models, SQLDelight database (`2.4.1`), repositories, safety gateway, curated catalogs, and shared UI primitives.
- **`:features:chat`, `:features:discover`, `:features:settings`, `:features:diagnostics`, `:features:attachment`, `:features:navigation`**: Feature-scoped MVI stores and screens.
- **`:gpu_engine`**: Standalone native C++ image engine (`libsd_jni.so`) and GPU backend packaging.
- **`:composeApp`**: Android host (`MainActivity`, `ProcessTextActivity`, manifest, Firebase wiring).
- **`:testing`**: Shared fakes, mocks, and dispatchers across feature modules.

Additional modules sit outside the default build graph: **`:baselineprofile`** (loaded conditionally when generating profiles or in Android Studio), **`:whisper-stt`** (commented out in `settings.gradle.kts`, deferred to `v2.0.0`), **`buildSrc`** (centralized `AppConfig.kt`), and **`iosApp`** (SwiftUI/Metal host linking `mlx-swift-lm` and `llama.xcframework`).

## Key Trade-Offs Up Front

1. **Multiple runtimes mean larger engineering surface:** Maintaining JNI, Swift bridges, and LiteRT together costs real build complexity, especially around Android/Java 25 bytecode upgrades and iOS linker RAM (`4 GB` in `ADR-230`).
2. **Safety is a runtime system, not a policy doc:** Moving to a local app did not remove the need for abuse prevention. Parts 7 and 8 cover the November 2026 Play suspension and how I built an on-device guard stack.
3. **Device diversity breaks assumptions:** A model that runs comfortably on a flagship phone can trigger Android's Low Memory Killer or crash a vendor Vulkan driver on a 6 GB device.

## Series Navigation

- **Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack**
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
