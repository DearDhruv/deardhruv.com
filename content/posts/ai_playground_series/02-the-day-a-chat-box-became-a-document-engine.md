+++
title = "Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision"
date = "2026-10-05"
description = "How :features:attachment parses 25+ document formats in pure Kotlin Multiplatform using RFC 1951 Deflate, fuses offline OCR with vision models, and guard-checks extracted chunks before they reach an LLM."
tags = ["Kotlin Multiplatform", "Document Parsing", "RAG", "OCR", "Vision", "On-Device AI"]
+++

The moment you add an "Attach file" button to a local chat app, it stops being a chat client and becomes an ingestion engine. Mobile users expect to attach spreadsheets, Word files, slide decks, logs, CSVs, screenshots, and receipts without uploading anything to a parser API.

In **AI Playground v1.0.0**, document ingestion and visual extraction live in `:features:attachment` and shared vision utilities, implemented cleanly for offline execution on Android and iOS, and now wired directly into `ContentSafetyGateway` so untrusted text hidden inside a file cannot bypass safety screening.

## Pure-KMP Document Parsing (`:features:attachment`)

Rather than pulling heavy native office libraries or cloud document APIs into the APK, I built a non-destructive pure-Kotlin Multiplatform pipeline supporting **25+ format capabilities** across **16 format processors**:

- **Plain text & markup:** `TXT`, `LOG`, `MD`, `CSV`, `TSV`, `JSON`, `XML`, `YAML`
- **Office & OpenDocument:** `DOCX`, `DOC`, `XLSX`, `XLS`, `PPTX`, `PPT`, `ODT`, `ODS`, `ODP`, `RTF`

### Core Pipeline Stages

```mermaid
flowchart LR
    File["User File / Uri"] --> Magic["Magic-Byte & Identity Hash"]
    Magic --> Gate["Intake & Size Guard"]
    Gate --> Unzip["Pure RFC 1951 Deflate / ZIP"]
    Unzip --> Parse["16 Format Processors (Semantic Blocks)"]
    Parse --> Chunk["Budgeted Context Chunks"]
    Chunk --> Safety["ContentSafetyGateway (Rules + Guard)"]
    Safety --> Prompt["Prompt Builder"]
```

1. **Magic-byte inspection & identity hashing:** Extensions lie. The parser inspects headers before committing to a format processor and hashes files so duplicate attachments stay traceable without logging raw filenames in release builds (`GR-13`).
2. **Pure RFC 1951 Deflate decompression:** Modern Office (`.docx`, `.xlsx`, `.pptx`) and OpenDocument (`.odt`, `.ods`, `.odp`) files are ZIP archives. A pure-KMP inflater handles decompression identically on Android and iOS with zero platform binary bloat.
3. **Structured semantic block extraction:** Instead of dumping raw XML tags into a small 1B–3B model's context window, processors emit clean headings, paragraphs, table rows, and slide text.
4. **Defensive error isolation:** Corrupted, encrypted, or oversized files fail gracefully with localized reasons rather than crashing the chat session or spiking heap usage.

## On-Device Hybrid OCR & Vision Understanding

Vision on phones is expensive. Not every device has enough RAM for a multimodal VLM like `SmolVLM2 500M` or `SmolVLM2 2.2B`, and not every loaded model even supports image tokens.

AI Playground combines offline OCR with native vision routing:

- **Android OCR:** Google ML Kit text recognition (on-device).
- **iOS OCR:** Apple Vision (`VNRecognizeTextRequest`).
- **Deterministic routing (`ImageIntentRouter`):** Decides whether an attached image needs OCR text extraction, direct multimodal vision tokens, or both.
- **2D reading-order clustering (`OcrTextNormalizer`):** Groups bounding boxes into spatial bands so receipts, invoices, and multi-column screenshots read naturally instead of jumbling lines across columns.
- **Non-duplicative fusion (`OcrVisionHybridSynthesizer`):** Merges OCR text and vision understanding without stuffing duplicate copies into limited mobile context budgets.
- **Zero-vision leakage isolation:** Text-only models never receive raw image-token placeholders, preventing crashes or hallucinated references.
- **RAM-tier decode bounds (`ImageProcessingMemoryBounds`):** Scales bitmap decode dimensions to available memory before allocating pixel buffers.
- **Visual safety check on attachments:** Chat vision attachments also pass the fail-closed on-device image safety classifier before being sent (`ChatSendValidator` rejects flagged attachments with `RESTRICTED_CONTENT`).

## Closing the Document & Web RAG Safety Gap (`GR-31`)

During the **2026-12-22 guardrail audit**, finding **F5** and **F12** exposed two subtle risks in document handling:

1. Document chunks and optional live web search snippets were previously checked by word rules only, and document chunks ran against the weaker `validateText` tier instead of the chat tier.
2. Text longer than ~28,400 characters skipped middle windows in the guard classifier, meaning harmful content buried at offset `10,000–30,000` in a `66,000`-character attachment could be retrieved into the prompt unseen.

In **v1.0.0**, I fixed both:

- **Full-coverage guard checks:** Attachments, RAG chunks, and web search snippets that actually reach the model now pass through `ContentSafetyGateway` (`INV-SAFETY-04`).
- **Graceful exclusion on guard failure:** If the guard fails while checking an attached document, that document is left out of the prompt while the user's safe message still proceeds.
- **Log privacy (`GR-13`):** Attachment filenames and full paths are stripped from release logs across `ChatSendValidator`, `ChatAttachmentManager`, and rejection notices in `ChatStore`.

## Practical Engineering Takeaways

- Keep parsing pure and stateless whenever possible: sharing `:features:attachment` across Android and iOS eliminates a whole class of parity bugs.
- Treat attached files and web snippets as **untrusted prompt inputs**, not passive data.
- Bound bitmap decoding and XML expansion *before* allocating memory; Android's Low Memory Killer does not wait for `OutOfMemoryError`.

## Series Navigation

- [Part 1: Architecture, Local-First Philosophy & Multi-Engine Stack](/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/)
- **Part 2: Pure-KMP Document Ingestion, Local OCR & Hybrid Vision**
- [Part 3: Memory Guardrails, Thermal Ceilings & Native Crash Isolation](/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/)
- [Part 4: On-Device Image Studio, Provenance & Retiring Unvetted Models](/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/)
- [Part 5: Multi-Module Clean Architecture, MVI & Platform UX](/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/)
- [Part 6: Speculative Turbo, On-Demand GPU Backends & Local Persistence](/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/)
- [Part 7: Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/)
- [Part 8: Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/)
- [Part 9: Verification, Device Benchmarks, Log Privacy & Release Engineering](/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/)

**Project:** AI Playground (`com.deardhruv.aiplayground`)  
**Availability & Legal:** [AI Playground: Direct Distribution & Legal](/other/ai-playground/)
