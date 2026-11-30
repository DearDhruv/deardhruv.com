+++
title = "AI Playground - Legal & Privacy"
description = "Legal documentation, terms of service, AI safety policies, and privacy disclosures for the AI Playground mobile application."
+++

This section contains the legal documentation, acceptable use rules, availability status, and privacy disclosures for **AI Playground**, an on-device generative AI application developed by Dhruv Patel ([@DearDhruv](https://github.com/DearDhruv)).

> **Availability & Mitigation Status (In Progress):** AI Playground's previous Google Play listing (`com.deardhruv.llmplayground`) is currently suspended and temporarily unavailable for new downloads. Active engineering work is underway to strengthen platform safety, age compliance, and transparency across every feature before returning to Google Play cleanly as a refreshed **18+** release:
> * **18+ Age Assurance:** Transitioning to an exclusive **18+ Mature Audience** release with a non-skippable age-verification gate and Google Play Age Signals API integration.
> * **Curated-Only Image Studio & Visual Safety:** Restricting local diffusion exclusively to vetted SFW curated models (blocking unvetted custom image checkpoints), closing prompt-constraint gaps, and retaining fail-closed dual pixel safety checks.
> * **Synthetic Media Provenance:** Embedding a visible `"AI Generated"` corner badge alongside W3C PNG metadata (`DigitalSourceType`) on generated images.
> * **Expanded Text & Import Guardrails:** Hardening prompt/streaming filtering across additional non-Latin scripts and encodings, guarding Hugging Face model card screening, and preserving immutable system guardrails across long sessions.
> * **Network & Voice Clarity:** Requiring explicit opt-in consent before falling back to system speech recognition when on-device STT is unavailable, matching our off-by-default diagnostic telemetry.

AI Playground runs AI model inference locally on your device's CPU, GPU, and NPU hardware via `llama.cpp`, Google AI Edge LiteRT-LM, MediaPipe, `stable-diffusion.cpp`, and Apple MLX. Your prompts, chat history, documents, and generated images stay on your device by default. Optional user-initiated network features and off-by-default Firebase telemetry are disclosed transparently in our Privacy Policy. Existing local installations continue working cleanly for on-device tasks.

*Last updated: 2026-11-30*

---

## Legal Documents

* **[Privacy Policy for AI Playground](/other/ai-playground/privacy-policy-ai-playground-app/)**  
  Plain-language details on what stays on your device, optional opt-in Firebase Analytics/Crashlytics/Performance disclosures, user-initiated network features, on-device safety checks and local report storage, data retention, and user rights.
* **[Terms & Conditions for AI Playground](/other/ai-playground/terms-ai-playground-app/)**  
  Software licensing, Acceptable Use Policy and prohibited content rules, on-device AI safety safeguards and limitations, in-app reporting, user responsibility for prompts and imported models, AI output disclaimers, and enforcement.

---

## Inquiries & Data Rights

For privacy inquiries, safety reports, or legal questions regarding AI Playground, please contact:  
**Dhruv Patel** · [dhruv.time@gmail.com](mailto:dhruv.time@gmail.com)
