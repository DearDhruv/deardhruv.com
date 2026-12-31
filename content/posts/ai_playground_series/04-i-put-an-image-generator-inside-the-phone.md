+++
title = "Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models"
date = "2026-10-05"
description = "Running diffusion and DiT models locally via LiteRT 2.5.0, stable-diffusion.cpp, and Apple MLX, why I retired DreamShaper and Realistic Vision after the November 2026 suspension, and how visible AI provenance and fail-closed pixel safety work."
tags = ["Android", "iOS", "Diffusion Models", "LiteRT", "Image Generation", "AI Safety"]
+++

Putting a text-to-image model inside a phone is completely different from putting a text LLM inside one. Peak memory hits harder, heat builds faster, and the safety risk is immediate: a single unvetted checkpoint can produce policy-violating imagery in seconds with zero server logs.

That exact failure happened in **November 2026** (build `261111000`). Everything in Image Studio for **AI Playground v1.0.0** reflects the engineering lessons from fixing it.

## Multi-Runtime Diffusion Stack

Image synthesis runs through dedicated native pipelines per platform:

- **Android (`stable-diffusion.cpp`):** `libsd_jni.so` pinned to `master-982-0518b34` (`0518b34`) inside `:gpu_engine` for GGUF diffusion models (`SD-Turbo Q8_0`).
- **Android (LiteRT `2.5.0` `litert-ynnpack`):** Sequential multi-graph execution (`Text Encoder → DiT → VAE Decoder`) for **Bonsai Image Ternary 4B** (`FLUX.2-klein` quantized to 1.58-bit/2-bit ternary weights, `dit_int4b32.tflite` at `512×512` and `dit_256_int4b32.tflite` at `256×256`). Note: earlier `v1.7.x` builds used LiteRT `2.2.0`; `v1.0.0` upgraded to `2.5.0` (`litert-ynnpack`) to match `litertlm-android:0.21.0`.
- **iOS (Apple MLX & Core ML):** Native Metal GPU pipeline via `mlx-swift-lm` / `MlxImageEngineBridge.swift` for `Stable Diffusion 3 Medium (MLX)` and `Bonsai Image Ternary 4B (MLX)`.

## Curated SFW-Only Catalog (Retiring DreamShaper)

In `v1.7.x`, the catalog shipped 16 image entries including **DreamShaper 8 LCM**, **DreamShaper v1.5 DMD2**, and **Realistic Vision v6.0 HyperVAE**. Those checkpoints were trained on loosely filtered datasets and could produce sexually explicit content without pre-generation screening.

After the **2026-11-25 Google Play suspension**, I retired DreamShaper, Realistic Vision, and related unverified checkpoints completely and migrated existing installs away from them (`CuratedImageInstallMigrator`).

The active `v1.0.0` catalog (`CuratedImageModelCatalog.kt`) contains **3 SFW-oriented model families**:

| Model Family | ID / Runtime | Footprint & Peak RAM | Recommended Device |
| --- | --- | --- | --- |
| **SD-Turbo (`Q8_0`)** | `sd-turbo-q8` (`stable-diffusion.cpp`) | ~2.0 GB download, ~1.85 GB peak | **6 GB+** RAM |
| **Stable Diffusion 3 Medium** | `mlx-sd3-medium` (Apple MLX) | Metal GPU on Apple Silicon | Modern iOS |
| **Bonsai Image Ternary 4B** | LiteRT multi-graph (`256` / `512`) & MLX | ~4.3 GB download, ~2.9–3.1 GB peak | **8 GB+** RAM |

Direct URLs, Hugging Face search results, and local imports are also screened against adult, NSFW, and uncensored tags, filenames, metadata, and SHA-256 hashes.

## Sequential Memory Survival on 6 GB Phones

Early release tests on a **OnePlus 7 Pro (6 GB)** surfaced a brutal crash: **even when SD-Turbo finished generating, loading the image safety classifier right afterwards OOM-killed the app.**

Two fixes resolved it:

1. **Release diffusion context before classification:** The `sd.cpp` native context is released *before* the LiteRT image safety classifier runs, keeping peak RSS around **~330 MB** during classification instead of stacking both graphs simultaneously.
2. **Temporarily unload the text guard when needed (`ADR-228`):** If preflight checks show an image fits *only* by freeing `Qwen3Guard-Gen-0.6B`, the guard unloads (~600 MB freed in device checks), Image Studio shows `guard_busy_image` if the user invokes `ProcessText` in the meantime (`GR-57`), and the guard reloads after generation finishes. Low-memory rejection cards now report the exact deciding peak and free MB numbers so preflight and activation never disagree.

## Multi-Layer Image Safety & Output Provenance

Image Studio applies defense-in-depth at every stage:

```mermaid
flowchart TD
    P["User Prompt + Negative Prompt"] --> R["Rule Filter (11 Locales + Anti-Coverage Check)"]
    R --> G["Qwen3Guard-Gen-0.6B (IMAGE_PROMPT Policy A3)"]
    G --> Neg["Append Hidden Non-Editable Safety Negative Prompt"]
    Neg --> Gen["Generate Image (Step Previews DISABLED)"]
    Gen --> Rel["Release Diffusion Context"]
    Rel --> Cls["Fail-Closed Dual Pixel Safety Classifier (Full + Center Crop)"]
    Cls -->|"Unsafe / Error"| Drop["Block & Discard Immediately"]
    Cls -->|"Safe"| Mark["Visible 'AI Generated' Corner Mark + PNG tEXt / IPTC Metadata"]
    Mark --> Save["Display / Save + 1-Tap Report Button"]
```

- **Image-specific guard policy (`GR-20`, `ADR-231`):** During the 2026-12-22 audit, finding **F7** caught that chat-tuned Policy A2 ignored adult-sexual guard verdicts whenever no minor was mentioned; rules alone blocked only **9/20** adult-sexual image prompts. Switching `GuardSurface.IMAGE_PROMPT` to block both `Unsafe` and `Controversial` sexual verdicts jumped coverage to **19/20** (with only `1/20` benign over-block on the audit probe set).
- **Hidden safety negative prompt:** For models supporting negative prompts, an internal non-editable safety negative prompt is always appended. User negative prompts are also scanned for anti-coverage bypass attempts.
- **No unverified step previews:** Intermediate denoising frames are disabled so unsafe pixels never flash on screen mid-run.
- **Fail-closed dual pixel ensemble:** Both the full frame and center crop are evaluated locally by two SHA-256-verified LiteRT models (`viddexa` porn head + `owen` NSFW head). On the OnePlus 7 Pro, inference took **~314–561 ms** and blocked the suspension test crop cleanly (`score = 0.925`).
- **Visible & embedded provenance:** Every saved image receives a visible **`"AI Generated"`** corner mark plus W3C PNG `tEXt` chunks and IPTC `DigitalSourceType` metadata recording prompt-free provenance attributes.
- **1-tap Report & immediate deletion:** Tapping **Report** in Image Studio or Gallery Details immediately deletes the image from disk, records a local-only SQLite report, and optionally opens a pre-filled email draft to support without attaching the raw image.

### Honest Known Limit

As recorded in the guardrail audit report, **no on-device image classifier currently available here can reliably distinguish a minor from an adult in an arbitrary image.** That is why pre-generation text/guard screening (`CsaeFloor` + Policy A3), curated SFW models, and visible provenance all remain mandatory layers.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- **Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models**
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
