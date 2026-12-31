+++
title = "Part 5: Multi-Module Clean Architecture, MVI & Platform UX"
date = "2026-10-05"
description = "Structuring AI Playground as a 10-module Compose Multiplatform MVI platform with INV-UI-REUSE-01 primitives, ACTION_PROCESS_TEXT, smart clipboard, 11-locale RTL parity, and real-world Compose, Markdown, and OEM ROM crash fixes."
tags = ["Kotlin Multiplatform", "Compose Multiplatform", "MVI", "Clean Architecture", "Android", "UX"]
+++

At some point I stopped building a chat screen and started maintaining a multiplatform mobile platform. Keeping state predictable across streaming tokens, model downloads, safety locks, voice input, image generation, and system-wide intents forced strict boundaries.

## Clean Architecture + MVI Boundaries

Every feature module (`:features:chat`, `:features:discover`, `:features:settings`, `:features:diagnostics`, `:features:attachment`, `:features:navigation`) exposes explicit contracts, unidirectional state stores (`ChatStore`, `DiscoverStore`, `SettingsStore`), and pure domain use cases backed by `:shared` repositories.

- **Navigation parity (`INV-NAV-01`):** Uses a `ModalNavigationDrawer` with a top app bar hamburger button (`≡`), with no persistent bottom tab bar competing with keyboard height or chat scroll area.
- **Reusable UI system (`INV-UI-REUSE-01`):** Standardized primitives live in `:shared` (`PlaygroundEmptyState`, `PlaygroundSheetHeader`, `PlaygroundKeyValueRow`, `PlaygroundBadge`, `PlaygroundConfirmationDialog`, `PlaygroundDialog`, `PlaygroundBottomSheet`, `PlaygroundButton`, `PlaygroundChip`, `PlaygroundCard`). Ad-hoc duplicates across features are forbidden by invariant checks.
- **Design tokens (`INV-UI-01`):** Shared `Spacing.kt` enforces `48.dp` minimum touch targets, `24.dp` card radii, and capsule (`CircleShape` / `100.dp`) pills and buttons.

## System Integration & Productivity Features

- **System-Wide Text Selection (`ACTION_PROCESS_TEXT`, `ADR-215`):** Highlighting text in Chrome, Gmail, Notes, or any app opens AI Playground in a floating translucent bottom sheet (`ProcessTextBottomSheet.kt`) with 5 quick actions (*Summarize*, *Explain*, *Translate*, *Polish*, *Ask AI*), streaming generation, safety screening (`ProcessTextGuardFlow`), crisis help dialog (`GR-25`), and optional in-place text replacement when editable.
- **Smart Clipboard Pill (`ADR-215`):** Detects copied text (`>= 20` characters) on launch or resume and surfaces a one-tap pill above the input bar to explain, summarize, translate, or dismiss without manual pasting.
- **Personas & Thinking Blocks:** Customizable system prompts (General, Coding, Creative, Concise) plus `<think>` reasoning trace rendering driven by a single source of truth (`ModelCapabilities`).
- **Multi-Format Export:** Export threads to Markdown, Plain Text, HTML, JSON, or CSV, automatically omitting safety-flagged or pending-check messages (`GR-42`).
- **Two-Tier Native In-App Review:** Uses Google Play In-App Review on Android and StoreKit `SKStoreReviewController` on iOS during positive milestones (with quota exhaustion fallback), kept ready behind platform guards.
- **Voice Input & STT Reality:** Uses native `SpeechRecognizer` on Android (13+ on-device preferred) and `SFSpeechRecognizer` on iOS, plus multilingual TTS with script detection. **Cloud/system speech fallback is OFF by default** and requires explicit opt-in consent. The local `:whisper-stt` module exists in the repo but remains **deferred to `v2.0.0`** (earlier `v1.7.x` docs listed `v1.8.0`).

## 11-Locale Internationalization & RTL (`INV-I18N-01`)

All user-facing text lives in synchronized resource trees across both Compose Multiplatform and Android `res/` for **11 locales**: English (`en`), Arabic (`ar`, native RTL), German (`de`), Spanish (`es`), French (`fr`), Hindi (`hi`), Italian (`it`), Japanese (`ja`), Portuguese Brazil (`pt-BR`), Turkish (`tr`), and Simplified Chinese (`zh-CN`).

Safety lexicons, crisis-support dialogs (`GR-05` / `GR-23`), lock cards, and store metadata share this same 11-locale standard.

## Real-World UI & Platform Crash Fixes

Shipping across custom Android ROMs and bleeding-edge Compose releases surfaced bugs unit tests never invent on their own:

1. **Missing browser / share / DocumentsUI crashes (`ADR-220`, `INV-INTENT-01`):** De-Googled and stripped OEM ROMs throw `ActivityNotFoundException` or `SecurityException` on external links, file sharing, or SAF pickers. Every outbound intent now routes through `openUriSafely` (`UriHandlerUtils.kt`), `AndroidFileSharer`, and defensive `FilePicker` wrappers with localized toast fallbacks.
2. **Compose 1.12 `RectManager` lookahead desync (`ADR-216`):** Fixed layout lookahead crashes and KMP regex portability issues when migrating across Compose versions.
3. **Syntax highlighter trailing-escape crash (`ADR-217`):** Streaming incomplete code blocks ending in a dangling `\` crashed a third-party syntax highlighter; `CodeHighlightHelper.kt` now isolates tokenization failures with a plain-text fallback.
4. **Markdown streaming placeholder collision (`ADR-218`):** Appending a mutating `" ▏"` cursor suffix to streamed Markdown broke the parser's `startsWith` prefix check on *every single token*, restarting AST parsing and crashing cached inline widgets. Removing the mutating suffix fixed both correctness and frame pacing.
5. **Zero-restart configuration changes:** Activity configuration changes handle theme, font scale, and orientation cleanly without dropping active native model handles.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- [Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/)
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- **Part 5: Multi-Module Clean Architecture, MVI & Platform UX**
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
