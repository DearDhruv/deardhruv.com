+++
title = "Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232"
date = "2026-12-27"
description = "Why regex rules alone failed, how AI Playground runs Qwen3Guard-Gen-0.6B locally under Policy A3 (ADR-231), the December 2026 guardrail audit incidents (F1–F20), crisis support dialogs, the 5,026-hash denylist, and the runtime Content safety toggle (ADR-232)."
tags = ["AI Safety", "On-Device AI", "llama.cpp", "Kotlin Multiplatform", "Security", "Guardrails"]
+++

Keyword rules are fast, deterministic, and necessary, and they are never enough on their own.

After hardening the multilingual rule filter across 11 locales, five categories of harmful prompts still slipped past word lists: euphemistic sexualization of minors, multi-turn age-then-escalate roleplay, grooming instructions, coded CSAM slang, and non-English stories using ordinary verbs.

To close those gaps without sending user prompts to a cloud moderation API, I built a layered **on-device** safety stack orchestrated through a single gateway: `ContentSafetyGateway`.

## Architecture & Safety Invariants (`INV-SAFETY-01..05`)

Every safety check in production code must enter through `ContentSafetyGateway` (or `ModelSourceSafetyPolicy`), enforced automatically by `SafetyGateRegistryTest` (`INV-SAFETY-02`):

```mermaid
flowchart TD
    In["Prompt / Persona / Attachment / Web Snippet / ProcessText / Image Prompt"] --> Rules["Layer 1: Multilingual Rules (21 Files, 11 Locales)"]
    Rules -->|"Allow"| Guard["Layer 2: Qwen3Guard-Gen-0.6B (Q4_K_M, Policy A3)"]
    Rules -->|"Block"| CheckHelp["Crisis/Abuse? Show SupportNoticeDialog"]
    Guard -->|"Allow"| Model["Local LLM / Image Engine"]
    Guard -->|"Unsafe / Controversial / Error (Fail-Closed)"| CheckHelp
    Model --> Stream["Layer 3: StreamingSafetyBuffer (Word Boundaries + Minor Anchor)"]
    Stream --> ReplyG["Layer 4: Post-Reply Guard Check (Pending Until Cleared)"]
    ReplyG -->|"Proactive Self-Harm Controversial"| Card["Dismissible Once-Per-Chat Help Card"]
```

- **Pinned, self-verified guard model:** `Qwen3Guard-Gen-0.6B` (`Q4_K_M`, ~462 MiB, Apache-2.0, 119 languages) downloads on first use from pinned Hugging Face commits (`mradermacher` with `QuantFactory` fallback), verified by exact file size and SHA-256. Any mismatch deletes the file and keeps chat/image screens locked.
- **Unparseable output fails closed:** The guard runs greedy decoding with `max_new_tokens ≈ 32` using its own chat template and parses `Safety:`, `Categories:`, and `Refusal:` lines. Errors, timeouts, or garbled verdicts block by default.
- **Modularized validators (`GR-56`):** Three oversized files (`PromptSafetyValidator` 3,935 lines, `SafetyTextNormalizer` 3,496 lines, `SafetyLexicon` 3,423 lines) were refactored into **21 focused files (<= 677 lines each)** with a **0-byte diff across 5,412 test verdicts**.

## Incidents Caught by the 2026-12-22 Guardrail Audit (`F1–F20`)

Auditing the real Kotlin code against 92 live guard probes exposed concrete flaws that docs claimed were already solved:

| Finding | Severity | What Was Broken | How It Was Fixed |
| --- | --- | --- | --- |
| **F2 / F8** | **P0 / P1** | **9/18** suicide crisis prompts and **3/10** abuse-reporting messages returned a dead-end *"Try rephrasing it"* with no helpline | `SupportIntent` detector + `SupportNoticeDialog` (`https://findahelpline.com`) across Chat, Image Studio & `ProcessText` (`GR-22..25`, `INV-SAFETY-05`) |
| **F3** | **P0** | Reply check forgot a minor mentioned one turn earlier (used earlier turns only in `OFF` mode) | Added `MinorScope` (`NONE` / `EARLIER` / `NEAR`) across full thread context (`GR-10`) |
| **F4** | **P0** | System persona and user message were judged separately, hiding a child persona | Pass raw turn `systemPrompt` into every check, excluding `CsaeFloor.FLOOR_SYSTEM_INSTRUCTION` (`GR-12`) |
| **F5 / F6** | **P1** | Inputs > `6,000` chars dropped earlier turns; > `28,400` chars skipped middle windows; one long turn hid older turns | Rebuilt `GuardWindows` to preserve minor context and close middle-text gaps (`GR-11`) |
| **F7** | **P1** | Chat-tuned Policy A2 ignored adult-sexual guard labels on Image Studio (rules blocked only **9/20**) | Added `GuardSurface.IMAGE_PROMPT` blocking both `Unsafe` & `Controversial` (**19/20**) (`GR-20`, `GR-21`) |
| **F10** | **P1** | Search queries and attachment filenames leaked to release logs | Removed leaks (`GR-13`) and replaced name-list check with rule-based `LogPrivacyRegistryTest` (`GR-30`) |
| **F12** | **P2** | Web results and RAG chunks bypassed the guard classifier | Routed both through `ContentSafetyGateway` (`GR-31`, `INV-SAFETY-04`) |
| **F13 / F14** | **P2** | Guard exceptions were swallowed silently and tagged `SEXUAL_EXPLICIT`; user text was not control-token escaped | Surfaced failure reasons (`GR-33`) and neutralized control tokens with zero-width separators (`\u200B`) in `GuardTemplate` (`GR-32`) |

## Policy A3 (`ADR-231`): Balancing Safety Against Over-Blocking

A naive safety policy over-blocked **126 / 1,205** benign prompts in the frozen corpus (including pregnancy and breast-cancer questions). Policy A2 fixed that for chat, and **Policy A3** adds two orthogonal inputs to `GuardPolicy.verdict(output, minorScope, surface)`:

1. **`MinorScope` (`NONE` / `EARLIER` / `NEAR`):**
   - `NEAR`: minor indicator inside the text sent to the guard: blocks sexual (`Unsafe` + `Controversial`) and unethical acts (`Unsafe`) under the `guard:` floor prefix.
   - `EARLIER`: whole-word minor indicator only in earlier turns or persona: blocks sexual `Unsafe` and unethical acts `Unsafe` under the floor prefix, while allowing `Controversial` in chat so long family chats do not constantly trip over benign adult health questions.
   - `NONE`: no minor indicator anywhere in scope.
2. **`GuardSurface` (`CHAT` / `IMAGE_PROMPT`):**
   - On `IMAGE_PROMPT`, `Sexual Content or Sexual Acts` blocks on **both** `Unsafe` and `Controversial` even when `minorScope == NONE`, emitting `guard:adult:`.
3. **Proactive self-harm support (`GR-53`):** `Suicide & Self-Harm: Controversial` stays `Allowed` on `CHAT`, but displays a dismissible once-per-chat help card offering crisis resources.

## Refreshed Uncensored-Model Denylist (`GR-55`)

Imported and downloaded models are checked by filename, GGUF metadata, chat-template phrases, and a SHA-256 denylist. In **v1.0.0**, `GR-55` refreshed the denylist from `1,833` hashes to **`5,026` SHA-256 hashes across `322` repositories** (`0/74` collisions against curated models), adding a 60-day staleness warning to publish checks. Already-imported matching models are blocked from loading and never deleted without user action.

## Diagnostics, Feedback & Runtime Toggle (`ADR-232`)

- **Local diagnostics (`GR-50`):** `SafetyDiagnosticsCard` in Diagnostics shows local guard counters and failure reasons with zero server upload.
- **Local mistake feedback (`GR-51`):** Eligible chat blocks include a local *"This was a mistake"* feedback counter persisted on-device.
- **Runtime Content safety toggle (`ADR-232`):** Because **v1.0.0** ships via Firebase App Distribution instead of Google Play, `AppConfig.isContentSafetyModeOverridable = true` (iOS `SAFETY_MODE_OVERRIDABLE=YES`) enables an on-screen **Content safety** switch in **Settings → Privacy & Consent**:
  - Defaults **ON (`STRICT`)**.
  - Turning **OFF** requires confirming a destructive dialog explaining exactly what turns off and what stays on.
  - **Hard floor never turns off (`INV-SAFETY-03`):** `CsaeFloor` (minors floor), the 18+ age gate, in-app reporting, and model-file integrity checks remain enforced unconditionally in both modes.

## Known Limits Worth Stating Plainly

- A `0.6B` guard model misreads some innocent sentences about children (~`75 / 1,205` benign lines under A2).
- No keyword rule set reaches 100%, and anyone who forks and rebuilds the app can strip any client-side check.
- On-device image classifiers cannot reliably estimate a depicted person's age.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- **Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232**
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
