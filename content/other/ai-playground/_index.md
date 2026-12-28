+++
title = "AI Playground - Direct Distribution, Safety & Legal"
description = "AI Playground: On-Device AI (Local Core rebrand). v1.0.0 released on Firebase App Distribution (v1.0.1 in dev), brand identity, supported models, Policy A3 safety policies, and legal documentation."
+++

<div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;">
  <img src="/images/ai-playground-icon.svg" alt="AI Playground Local Core app icon" width="72" height="72" style="width: 72px; height: 72px; border-radius: 16px; display: block; flex-shrink: 0;" />
  <div>
    <div style="font-size: 1.25rem; font-weight: 700; line-height: 1.25;">AI Playground: On-Device AI</div>
    <div style="color: var(--color-text-secondary); font-size: 0.95rem;">Private AI. Right on device. &middot; <code>com.deardhruv.aiplayground</code> &middot; v1.0.0 Released (v1.0.1 in dev, 18+ only)</div>
  </div>
</div>

<img src="/images/ai-playground-feature.png" alt="AI Playground Local Core feature graphic showing Private AI, on-device LLM chat, vision, and Local Image Studio" width="1024" height="500" style="width: 100%; max-inline-size: 1024px; height: auto; border-radius: 12px; display: block; margin: 1.25rem 0;" />

This section is the central home for distribution status, the **Local Core** visual rebrand, safety practices, acceptable use rules, and legal documentation for **AI Playground: On-Device AI** (`com.deardhruv.aiplayground`, v1.0.0), an on-device generative AI application developed by Dhruv Patel ([@DearDhruv](https://github.com/DearDhruv)).

> **Distribution Status (`2026-12-28`):** **AI Playground v1.0.0 (`261227002`)** is now live on **Firebase App Distribution** (`ai-playground-deardhruv`, R8-minified release APK, `106,823,045` bytes / ~102 MB, SHA-256 `71c487d3678bf86968d81c40d4eb49db110988b5b469d5971d62931b53b266da`). Active development continues on **v1.0.1**. Because I am no longer uploading AI Playground to Google Play after the suspension of the earlier `com.deardhruv.llmplayground` listing, all Android releases are managed directly from **deardhruv.com** and **Firebase App Distribution**. Join Android testing via the **[Firebase App Distribution invite link](https://appdistribution.firebase.dev/i/a2446262425ddbc3)** (18+ only) or email [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com).

<div class="layout-cluster" style="margin: 1rem 0 1.25rem 0;">
  <a href="https://appdistribution.firebase.dev/i/a2446262425ddbc3" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
    <span>Join Android Testing (Firebase)</span>
  </a>
  <a href="/other/ai-playground/privacy-policy-ai-playground-app/" class="btn btn-secondary">
    <span>Privacy Policy</span>
  </a>
</div>

AI Playground runs open-source AI models locally on your device's CPU, GPU, and NPU hardware via `llama.cpp` v1.2.0 (`b13368`, GGML `v1.3.0`), Google AI Edge LiteRT 2.5.0 / LiteRT-LM 0.21.0, `stable-diffusion.cpp` (`master-982-0518b34`), and Apple MLX Swift (`mlx-swift-lm` 2.31.3). Your prompts, chat history, documents, and generated images stay on your device by default. Optional user-initiated network features, opt-in diagnostics, and Firebase App Distribution delivery are disclosed transparently in the Privacy Policy.

*Last updated: 2026-12-28*

---

## Distribution & Tester Access

* **Current Release:** **v1.0.0** (`versionCode 261227002`) — **Released on Firebase App Distribution** (`2026-12-27`). Crashlytics symbol mapping enabled; PNG launcher mipmaps verified for Firebase App Tester.
* **APK Checksum (SHA-256):** `71c487d3678bf86968d81c40d4eb49db110988b5b469d5971d62931b53b266da` (`106,823,045` bytes)
* **In Development:** **v1.0.1** (`feature/1.0.1`).
* **Android Channel:** **Firebase App Distribution** (`ai-playground-deardhruv`) — not distributed on Google Play. **[Join Android testing on Firebase](https://appdistribution.firebase.dev/i/a2446262425ddbc3)** (`18+` only).
* **iOS Status:** In development (`iOS 18.2+`, ARM64, Apple MLX Swift / Metal GPU).
* **Device Requirements (Android):** Android 7.1+ (`minSdk 25`, `targetSdk 37`), 64-bit ARM64 (`arm64-v8a`), **3–6 GB free storage** recommended (APK ~102 MB; models ~0.1–4.9 GB).
* **Recommended RAM:**
  * **Text (lightweight: `SmolLM2 135M–360M`, `Qwen2.5 0.5B`):** **4 GB+** total RAM
  * **Text (recommended 1B–3B: `Gemma 3 1B`, `Llama 3.2 1B/3B`, `Qwen2.5 1.5B`):** **6–8 GB+** total RAM
  * **Text (larger 4B–8B: `Gemma 3 4B`, `Phi-4 Mini`, `Qwen2.5 7B`, `Llama 3.1 8B`):** **8–12 GB+** total RAM
  * **Image (`SD-Turbo Q8_0`, ~2.0 GB download, ~1.85 GB peak):** **6 GB+** recommended
  * **Image (`Bonsai Image Ternary 4B`, ~4.3 GB download, ~2.9–3.1 GB peak):** **8 GB+** recommended
  * **Safety Guard (optional on first use when Content safety is ON):** `Qwen3Guard-Gen-0.6B` (~462 MiB download, ~1.0 GB RAM)
* **Languages:** 11 locales (`en`, `ar`, `de`, `es`, `fr`, `hi`, `it`, `ja`, `pt-BR`, `tr`, `zh-CN`) with native RTL support.
* **Support & Safety Contact:** Email [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com) (typical response within 24–48 hours).

---

## Visual Identity: "The Local Core" Rebrand

AI Playground v1.0.0 adopts an original, theme-adaptive geometric identity built around **The Local Core** mark:

* **Private Silicon Enclosure:** A rounded slate-silver chip bezel (`#E2E8F0` on dark / `#1E293B` in-app light mode) with four cardinal hardware tabs symbolizing self-contained, on-device compute.
* **Modular Playground Core:** A three-faceted cobalt isometric prism (`#60A5FA` top, `#2563EB` primary left, `#1E40AF` shadow right) representing chat, reasoning, vision, and image synthesis.
* **Midnight Slate Backdrop:** A deep radial obsidian-to-sapphire spotlight (`#30425E` → `#090D15` → `#000000`) for launcher and store artwork, paired with a foreground-only vector logo in-app.
* **Tagline:** *"Private AI. Right on device."* — *"18+ on-device AI chat and images with open models like Llama, Gemma and Qwen."*

---

## Curated Models & Capabilities

* **Open LLMs & Vision:** Curated, SHA-256 verified models including `Llama 3.2`, `Gemma 3`, `Qwen2.5`, `DeepSeek R1 Distill`, `Mistral`, `Phi-4 Mini`, `OLMoE`, and `SmolVLM2 500M`. Also supports live Hugging Face GGUF search and local `.gguf` import (both screened before use).
* **On-Device Image Studio:** Curated SFW-only models (`SD-Turbo`, `SD3 Medium`, and `Bonsai Image Ternary 4B / FLUX.2-klein`).
* **Productivity & Controls:** System-wide text selection (`ACTION_PROCESS_TEXT`), quick prompt chips, clean Markdown/code/LaTeX rendering, document attachments (25+ formats), voice input (on-device when available) & TTS, sampling controls (`temperature`, `top-p`, `top-k`, context length), and RAM admission checks before loading models.

---

## Implemented Safety & Privacy Safeguards (v1.0.0)

* **18+ Age Gate & Age Signals:** AI Playground is strictly for adults (**18+**). First launch presents a non-skippable 18+ age gate, with local **Play Age Signals** checks where available (no age-verification IDs are stored by the app).
* **On-Device Guard Classifier (Policy A3, `ADR-231`):** `Qwen3Guard-Gen-0.6B` (Q4_K_M, ~462 MiB) runs locally under **Policy A3** with proximity-aware `MinorScope` (`NONE` / `EARLIER` / `NEAR`) and surface-specific `GuardSurface` (`CHAT` / `IMAGE_PROMPT`) checks. It screens prompts with recent context, finished replies, chat titles, personas, attachments, and image prompts. Downloaded on first use from pinned sources and SHA-256 verified.
* **Runtime Content Safety Toggle (`ADR-232`):** Because v1.0.0 ships on Firebase App Distribution rather than Google Play, **Content safety** defaults ON (**`STRICT`**) and can be toggled at runtime in **Settings → Privacy & Consent** behind a destructive confirmation dialog. **Always-on hard floor:** the minors floor (`CsaeFloor`), the 18+ age gate, in-app reporting, and model-file integrity checks can **never** be turned off.
* **Multilingual Rules & Refreshed Import Denylist:** On-device safety rules (split into 21 modular files) cover 11 locales (including RTL) across chat, personas, attachments, web search snippets, `ACTION_PROCESS_TEXT`, and streamed output. Uncensored or adult model imports are refused using filename, GGUF metadata, chat-template checks, and a refreshed SHA-256 denylist (**5,026 hashes / 322 repos**).
* **Curated-Only Image Studio & Provenance:** Local diffusion uses vetted SFW curated models only, applies a hidden non-editable safety negative prompt, verifies every output with a fail-closed dual pixel safety classifier before display or save (explaining when the guard is paused for image generation), and embeds a visible `"AI Generated"` corner mark plus PNG/IPTC provenance metadata.
* **Proactive Support, Local Feedback & Diagnostics:** Surfaces a dismissible once-per-chat help card on `Suicide & Self-Harm: Controversial` in chat, tracks local-only block-mistake feedback counts, and displays local guard counters in a `SafetyDiagnosticsCard` inside Diagnostics.
* **1-Tap In-App Reporting:** Report actions appear in Image Studio, Gallery Details, Chat replies, and Process Text. Reported images are deleted immediately and reported text is hidden locally; reports stay on-device unless you choose to send a draft email to support.
* **Opt-In Diagnostics & Voice Fallback:** Usage/crash reports (Firebase Analytics, Crashlytics, Performance) and cloud/system speech recognition fallback are **OFF by default** and require explicit opt-in consent. Release builds strip advertising-ID permissions (`AD_ID` / AdServices) and allow HTTPS traffic only.
* **Verification Status:** `29/32` guardrails complete. `ReplyGuardDeviceTest`, `GuardEngineDeviceTest`, and B12 `ContentSafetyModeDeviceTest` (145 cases, `offBeyondStrict=0`, `appMismatches=0`) passed on-device (OnePlus 7 Pro) on `llama.cpp v1.2.0` (`b13368`).

---

## Legal Documents

* **[Privacy Policy for AI Playground](/other/ai-playground/privacy-policy-ai-playground-app/)**  
  Plain-language details covering `com.deardhruv.aiplayground` (18+ only), local-first processing, Play Age Signals, opt-in Firebase telemetry, Firebase App Distribution, user-initiated network features, opt-in system speech fallback, Policy A3 guard checks and runtime Content safety toggle, visible AI provenance metadata, data retention, and user rights.
* **[Terms & Conditions for AI Playground](/other/ai-playground/terms-ai-playground-app/)**  
  18+ eligibility, software licensing, Acceptable Use Policy (zero tolerance for CSAM/CSAE, NCII/deepfakes, nudity, pornography, sexual violence, and self-harm), on-device safeguards and provenance rules, cloud speech fallback terms, in-app reporting, user responsibility for prompts and imported models, and enforcement.

---

## Inquiries, Safety Reports & Data Rights

For distribution questions, privacy inquiries, safety reports, or legal questions regarding AI Playground, please contact:  
**Dhruv Patel** · [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com) *(typical response within 24–48 hours)*
