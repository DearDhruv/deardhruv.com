+++
title = "AI Playground - Direct Distribution, Safety & Legal"
description = "AI Playground: On-Device AI (Local Core rebrand). Distribution status, upcoming Firebase App Distribution plans, brand identity, supported models, safety policies, and legal documentation."
+++

<div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;">
  <img src="/images/ai-playground-icon.svg" alt="AI Playground Local Core app icon" width="72" height="72" style="width: 72px; height: 72px; border-radius: 16px; display: block; flex-shrink: 0;" />
  <div>
    <div style="font-size: 1.25rem; font-weight: 700; line-height: 1.25;">AI Playground: On-Device AI</div>
    <div style="color: var(--color-text-secondary); font-size: 0.95rem;">Private AI. Right on device. &middot; <code>com.deardhruv.aiplayground</code> &middot; v1.0.0 (18+ only)</div>
  </div>
</div>

<img src="/images/ai-playground-feature.png" alt="AI Playground Local Core feature graphic showing Private AI, on-device LLM chat, vision, and Local Image Studio" width="1024" height="500" style="width: 100%; max-inline-size: 1024px; height: auto; border-radius: 12px; display: block; margin: 1.25rem 0;" />

This section is the central home for distribution status, the **Local Core** visual rebrand, safety practices, acceptable use rules, and legal documentation for **AI Playground: On-Device AI** (`com.deardhruv.aiplayground`, v1.0.0), an on-device generative AI application developed by Dhruv Patel ([@DearDhruv](https://github.com/DearDhruv)).

> **Distribution Status (`2026-12-26`):** Because Google suspended the earlier Google Play listing (`com.deardhruv.llmplayground`), I am managing AI Playground directly from **deardhruv.com** and preparing **Firebase App Distribution** for upcoming Android releases and tester builds. **Firebase App Distribution setup is currently in progress** — no external download link is live here yet. I will publish the invite/distribution link on this page once setup is complete.

AI Playground runs open-source AI models locally on your device's CPU, GPU, and NPU hardware via `llama.cpp` v1.2.0, Google AI Edge LiteRT 2.5.0 / LiteRT-LM 0.21.0, `stable-diffusion.cpp`, and Apple MLX Swift (`mlx-swift-lm`). Your prompts, chat history, documents, and generated images stay on your device by default. Optional user-initiated network features, opt-in diagnostics, and upcoming Firebase App Distribution beta delivery are disclosed transparently in the Privacy Policy.

*Last updated: 2026-12-26*

---

## Distribution Plan

* **Current Status:** Not distributed on Google Play. Direct management lives on this page (`deardhruv.com/other/ai-playground/`).
* **Upcoming Android Channel:** **Firebase App Distribution** (setup in progress). Once configured for `com.deardhruv.aiplayground`, signed Android builds and tester invites will be managed there and linked directly from this page.
* **iOS Status:** In development (`iOS 18.2+`, ARM64, Apple MLX Swift / Metal GPU).
* **Minimum Requirements (Android):** Android 7.1+ (`minSdk 25`, `targetSdk 37`), ARM64 (`arm64-v8a`).
* **Recommended RAM:** **6 GB+** for 1–2B models, **8 GB+** for 3–4B models, **12 GB+** for 7–8B models.
* **Languages:** 11 locales (`en`, `ar`, `de`, `es`, `fr`, `hi`, `it`, `ja`, `pt-BR`, `tr`, `zh-CN`) with native RTL support.
* **Get Updates or Report Issues:** Email [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com) (typical response within 24–48 hours).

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
* **On-Device Guard Classifier:** `Qwen3Guard-Gen-0.6B` (Q4_K_M) runs locally under Policy A2 to screen prompts with recent context, finished replies, chat titles, personas, attachments, and image prompts. Downloaded on first use from pinned sources and SHA-256 verified.
* **Multilingual Rules & Import Blocking:** On-device safety rules cover 11 locales (including RTL) across chat, personas, attachments, web search snippets, `ACTION_PROCESS_TEXT`, and streamed output. Uncensored or adult model imports are refused using filename, GGUF metadata, chat-template checks, and a SHA-256 denylist (1,833 known builds).
* **Curated-Only Image Studio & Provenance:** Local diffusion uses vetted SFW curated models only, applies a hidden non-editable safety negative prompt, verifies every output with a fail-closed dual pixel safety classifier before display or save, and embeds a visible `"AI Generated"` corner mark plus PNG/IPTC provenance metadata.
* **1-Tap In-App Reporting:** Report actions appear in Image Studio, Gallery Details, Chat replies, and Process Text. Reported images are deleted immediately and reported text is hidden locally; reports stay on-device unless you choose to send a draft email to support.
* **Opt-In Diagnostics & Voice Fallback:** Usage/crash reports (Firebase Analytics, Crashlytics, Performance) and cloud/system speech recognition fallback are **OFF by default** and require explicit opt-in consent. Release builds strip advertising-ID permissions (`AD_ID` / AdServices) and allow HTTPS traffic only.

---

## Legal Documents

* **[Privacy Policy for AI Playground](/other/ai-playground/privacy-policy-ai-playground-app/)**  
  Plain-language details covering `com.deardhruv.aiplayground` (18+ only), local-first processing, Play Age Signals, opt-in Firebase telemetry, upcoming Firebase App Distribution, user-initiated network features, opt-in system speech fallback, on-device guard checks, visible AI provenance metadata, data retention, and user rights.
* **[Terms & Conditions for AI Playground](/other/ai-playground/terms-ai-playground-app/)**  
  18+ eligibility, software licensing, Acceptable Use Policy (zero tolerance for CSAM/CSAE, NCII/deepfakes, nudity, pornography, sexual violence, and self-harm), on-device safeguards and provenance rules, cloud speech fallback terms, in-app reporting, user responsibility for prompts and imported models, and enforcement.

---

## Inquiries, Safety Reports & Data Rights

For distribution questions, privacy inquiries, safety reports, or legal questions regarding AI Playground, please contact:  
**Dhruv Patel** · [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com) *(typical response within 24–48 hours)*
