+++
title = "Beyond the Model: AI Playground Engineering Series"
description = "A 9-part featurewise engineering series covering AI Playground v1.0.0: multi-engine runtimes, document ingestion, memory guardrails, Image Studio, MVI architecture, speculative decoding, the Play suspension post-mortem, Policy A3 content safety, and release verification."
date = "2026-12-28"
layout = "series"
+++

A nine-part featurewise architectural series documenting the engineering, incidents, and trade-offs behind **[AI Playground](/other/ai-playground/)** (`com.deardhruv.aiplayground`, **v1.0.0** released on **Firebase App Distribution**, **v1.0.1** in development, **18+** only).

### Articles in this Series

1. **[Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)**  
   *10 active Gradle modules, `llama.cpp v1.2.0`, LiteRT `2.5.0` / LiteRT-LM `0.21.0`, Apple MLX Swift `2.31.3`, 50 curated models, and explicit opt-in network boundaries.*

2. **[Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)**  
   *Pure RFC 1951 Deflate parsing across 25+ formats, ML Kit / Apple Vision OCR fusion, RAM-tier bitmap bounds, and guard-checking RAG chunks (`GR-31`).*

3. **[Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)**  
   *`fork()` Vulkan sandboxing (`INV-VULKAN-01`), GGUF `0x46554747` validation, banning `Q4_0` KV caches (`Q8_0` floor), `ForegroundInferenceService`, and OnePlus 7 Pro guard RAM measurements (`794.6 MB`).*

4. **[Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)**  
   *LiteRT `2.5.0` Bonsai 4B multi-graph, `stable-diffusion.cpp`, retiring DreamShaper and Realistic Vision, fail-closed dual pixel safety, guard unloading on 6 GB phones, and visible `"AI Generated"` PNG/IPTC provenance.*

5. **[Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)**  
   *MVI state stores, `INV-UI-REUSE-01` primitives, `ACTION_PROCESS_TEXT`, smart clipboard, 11-locale RTL parity, Markdown/syntax streaming crash fixes (`ADR-216..218`), and OEM ROM intent isolation (`ADR-220`).*

6. **[Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)**  
   *Dual-model Speculative Turbo bounds (`INV-TURBO-01`), Vulkan → OpenCL → CPU fallback with ARM KleidiAI, streaming SQLDelight recovery, and the accurate opt-in Firebase privacy model.*

7. **[Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)**  
   *The November 2026 suspension of `com.deardhruv.llmplayground`, resetting to `com.deardhruv.aiplayground` `v1.0.0`, fail-closed signing, Local Core rebrand, 18+ age gate, and `distribute_firebase.sh`.*

8. **[Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)**  
   *Pinned `Qwen3Guard-Gen-0.6B`, Policy A3 (`MinorScope` + `GuardSurface`), 2026-12-22 audit incidents (`F1–F20`), crisis help dialogs, 5,026-hash / 322-repo denylist, 21-file split, and runtime Content safety toggle.*

9. **[Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)**  
   *Unified JDK 25 (`ADR-230`), CI quality gate (`GR-52`), 1,511-probe benchmark (`GR-40`), OnePlus 7 Pro `GR-42` / B12 / `GR-34` results, rule-based `LogPrivacyRegistryTest`, and `29/32` guardrail status.*
