+++
title = "Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation"
date = "2026-10-05"
description = "How AI Playground survives Android LMK kills, vendor Vulkan driver SIGSEGVs, garbled Q4_0 KV caches, and tight 6 GB phone budgets using fork() sandboxing, LoadModelAdmission, and Q8_0 KV cache floors."
tags = ["Android", "NDK", "Vulkan", "Memory", "Performance", "On-Device AI", "C++"]
+++

The model is usually fine. The phone is the hard part.

On a desktop workstation, a bad GPU driver throws an error and a 4 GB model barely moves the needle. On a 6 GB Android phone, loading a model that is 300 MB too large triggers the Low Memory Killer (`LMK`) with no stack trace, and a buggy vendor Vulkan driver sends `SIGSEGV` straight into your host process.

These are the exact hardware invariants and real incidents baked into **AI Playground v1.0.0**.

## 1. Vulkan Driver Crash Isolation via `fork()` (`INV-VULKAN-01`)

A `try/catch` in Kotlin or C++ cannot catch a segmentation fault inside a closed-source vendor Vulkan driver (`libvulkan_*.so`). Early tests crashed the app during driver probing on specific chipsets before the user even sent a prompt.

My fix isolates `probeVulkanWorks` inside a POSIX `fork()` child process:

```mermaid
flowchart TD
    Host["Host App Process"] -->|"fork()"| Child["Isolated Probe Child"]
    Child --> Probe["dlopen / Probe Vulkan Driver"]
    Host --> Watchdog["Non-blocking waitpid(WNOHANG) (3000ms Timer)"]
    Watchdog -->|"Exit 0"| UseVK["Enable Vulkan Backend"]
    Watchdog -->|"SIGSEGV / Hang (kill SIGKILL)"| Fallback["Fallback: OpenCL or CPU"]
```

- A **3000 ms non-blocking watchdog** (`waitpid(..., WNOHANG)`) monitors the child process and issues `kill(pid, SIGKILL)` if the driver hangs.
- On real hardware (OnePlus 7 Pro `GM1911`, 6 GB), a Vulkan driver fault surfaces cleanly as `child_status_11`, and the host stays alive and falls back to CPU (`gpuOffloadEnabled = false`) without losing chat state.

## 2. GGUF Magic-Byte Pre-Validation & Load Admission (`INV-RAM-01`)

Before passing any file descriptor to native C++ code, AI Playground validates the GGUF magic bytes (`0x46554747`) in Kotlin and runs `LoadModelAdmission` against live system memory (`ActivityManager.MemoryInfo` on Android, equivalent bounds on iOS).

Every model-load failure message referencing `"OOM"` is also normalized as a memory failure (rather than a generic engine crash), giving users clear guidance to unload background apps or choose a smaller quantization.

### Optimal Parameter Resolution (`INV-DEFAULTS-01`)

Rather than trusting arbitrary user defaults, sampling and context defaults resolve through `ModelOptimalDefaults.resolve(modelNameOrId, isGpuAvailable, totalRamGb)`. Zero-copy `mmap` is used selectively versus `mlock` depending on storage speed and available headroom.

## 3. Incident: Why I Banned `Q4_0` KV Cache Quantization

Earlier builds allowed dropping the KV cache down to `Q4_0` to squeeze larger contexts onto constrained phones. On **2026-12-08**, device testing exposed a nasty failure mode: **small Qwen2 models produced garbled, incoherent replies** under `Q4_0` KV caching.

The fix is now a permanent invariant in `INV-RAM-01`:

- **`Q8_0` is the lowest permitted KV cache precision everywhere.**
- Legacy stored `Q4_0` preferences automatically map up to `Q8_0`.
- When memory is tight, **context length shrinks instead** (`4096 → 2048 → 1024 → 512`), trading window size for coherent tokens.

## 4. Measuring the Guard Classifier's Real RAM Cost (`GR-34`)

Adding an always-ready on-device safety model (`Qwen3Guard-Gen-0.6B`, `Q4_K_M`, 462 MiB on disk) complicated memory budgeting on 6 GB phones (`MemTotal: 5,575,588 kB` on a OnePlus 7 Pro).

Historically, the app reserved **`1,040 MB`** (`GuardModelSpec.RESIDENT_BYTES`). On **2026-12-27**, after upgrading to `llama.cpp v1.2.0` (`b13368`), I measured the actual native allocations in `Guard loaded` logs (`nCtx=2048`, `nThreads=4`, CPU):

| Allocation | Bytes | Note |
| --- | --- | --- |
| `modelBytes` | `478,268,416` | Quantized weights (~456 MiB) |
| `kvBytes` | `234,881,024` | `2048`-token KV cache (~224 MiB) |
| `computeBytes` | `81,466,368` | Down from `325,865,472` on earlier `llama.cpp` |
| **Native sum** | **`794,615,808`** | **794.6 MB / 757.8 MiB** |

Cold-start single-instance PSS deltas (`dumpsys meminfo com.deardhruv.aiplayground`):

- Before guard load (`t=1s`): `459,656 KB` (`448.9 MiB`)
- Peak after load (`t=2s`): `1,188,479 KB` (`1,160.6 MiB`, **peak Δ = `746.3 MB`**)
- Settled (`t=15s`): `1,141,527 KB` (`1,114.8 MiB`, **settled Δ = `698.2 MB`**)

I intentionally kept `RESIDENT_BYTES` at `1,040,000,000L` for `v1.0.0` until the iPhone measurement and 10-minute chat soak test finish (`GR-34`). Guessing lower without iOS Jetsam data is how silent kills sneak back in.

## 5. Background Inference, Thermals & Unloading

- **Foreground Service (`INV-FGS-01`):** Long generations run inside `ForegroundInferenceService` (`specialUse` + `dataSync` for downloads) holding a `PARTIAL_WAKE_LOCK` (`aiplayground:inference_session`) with Android 15 `onTimeout` handling so backgrounding or screen-off does not throttle generation mid-sentence.
- **Zero Main-Thread Blocking (`INV-THREAD-01`):** All disk I/O, hashing, database calls, sorting, and JNI bridges execute off the main thread on `Dispatchers.IO` or `Dispatchers.Default`.
- **Single Explicit Load & Serialized Lifecycle:** No blind auto-fallback reload loops; cancel and close calls on MediaPipe `.task` and LiteRT-LM sessions are serialized to prevent native crashes when tapping *New chat* mid-generation.
- **Dynamic Guard Unload for Image Generation (`ADR-228`):** On 6 GB phones, if an image model fits *only* by freeing the guard (~600 MB reclaimed in live tests), the guard unloads temporarily for diffusion, the low-memory card reports the exact deciding numbers (`Needs about <peak> MB free; <N> MB free`), and the guard reloads afterwards while the image classifier still checks every generated image.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- **Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation**
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
