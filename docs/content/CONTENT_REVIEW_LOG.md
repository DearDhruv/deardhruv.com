# Content Review Log & Editorial Audit

This log documents editorial audits, verified content updates, and peer review checks for each page across deardhruv.com.

---

## Site-Wide Editorial Audit: Authentic First-Person Voice (2026-11-01)

### 1. Visitor Journey & Page Role Integrity
- **Homepage (`/`):** Functions as a crisp, fast-signal entry point. Leads with a human first-person statement (*"I'm an Android and multiplatform engineer. I work on the parts of software that get interesting when they hit real device constraints..."*). No long resume wall.
- **About (`/about/`):** Explains Dhruv's personal engineering philosophy using concrete examples (e.g. Vulkan driver crash isolation with `fork()` and SIGKILL, local SQLite boundaries, multiplatform D-pad navigation) rather than generic values. Removed synthetic "Core Values" and fake quotes.
- **Portfolio (`/portfolio/`):** Optimized for technical recruiters and engineering directors. Categorized competencies into 5 structured domains without vanity labels like "Expert". Separates hands-on systems architecture from engineering leadership.
- **Projects (`/projects/`):** Structured as problem-first case studies: Problem $\to$ Constraints & Trade-Offs $\to$ Architecture $\to$ Key Decisions $\to$ Verified Outcomes.
- **Posts & Series (`/posts/`):** In-depth engineering logs preserving all code blocks, C++20 NDK bindings, RFC 1951 Deflate decompression, and speculative decoding benchmarks.

---

## 2. Fact Ledger Review Status

| Domain | Claim Count | Verified | Needs Confirmation | Disallowed / Omitted |
|---|---|---|---|---|
| Identity & Roles | 4 | 4 | 0 | 0 |
| AI Playground | 8 | 8 | 0 | 0 |
| VelociHue | 4 | 4 | 0 | 0 |
| Enterprise & Commerce | 3 | 3 | 0 | 0 (Confidentiality honored) |
| Social & Profiles | 10 | 10 | 0 | 0 |
| **Total** | **29** | **29** | **0** | **0** |

---

## 3. Review Questions for Dhruv (Non-Blocking)

All published copy is 100% verified against repository evidence and approved facts. The following optional points can be updated whenever Dhruv desires:
1. **Speaking Engagements:** If there are specific recent conference talk recordings or slide decks to link in the Community section of About, URLs can be added to `content/about.md`.
2. **Current Project Releases:** When new AI Playground releases ship on **Firebase App Distribution** (currently `v1.0.0` / `261227002`, `v1.0.1` in dev, **18+** only), update `content/other/ai-playground/_index.md` and the 9-part series under `content/posts/ai_playground_series/`.

---

## 4. Edited Content Source Files

- [`src/pages/index.astro`](../../src/pages/index.astro) (Hero lead, domains, project teasers, contact CTA)
- [`src/components/Footer.astro`](../../src/components/Footer.astro) (Authentic engineering notebook line)
- [`content/about.md`](../../content/about.md) (Concrete problem-solving tenets, removed hollow core values)
- [`content/portfolio.md`](../../content/portfolio.md) (Categorized skills, hands-on vs leadership separation)
- [`content/projects.md`](../../content/projects.md) (Problem-first case studies, hardware constraints)
- [`content/posts/_index.md`](../../content/posts/_index.md) (Clean notes intro)
- [`content/posts/ai_playground_series/_index.md`](../../content/posts/ai_playground_series/_index.md) (9-part featurewise series overview)
- [`src/pages/posts/index.astro`](../../src/pages/posts/index.astro) (Synchronized series cards)
- [`src/pages/posts/ai_playground_series/index.astro`](../../src/pages/posts/ai_playground_series/index.astro) (Synchronized series parts 1 to 9)
- [`content/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone.md`](../../content/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone.md) (Part 1 rewrite)
- [`content/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine.md`](../../content/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine.md) (Part 2 rewrite)
- [`content/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt.md`](../../content/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt.md) (Part 3 rewrite)
- [`content/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone.md`](../../content/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone.md) (Part 4 rewrite)
- [`content/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app.md`](../../content/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app.md) (Part 5 rewrite)
- [`content/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge.md`](../../content/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge.md) (Part 6 rewrite)
- [`content/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core.md`](../../content/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core.md) (Part 7: suspension post-mortem & Local Core relaunch)
- [`content/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3.md`](../../content/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3.md) (Part 8: Qwen3Guard, Policy A3 & ADR-232)
- [`content/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store.md`](../../content/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store.md) (Part 9: verification, benchmarks & log privacy)
- [`src/layouts/BaseLayout.astro`](../../src/layouts/BaseLayout.astro) (JSON-LD knowsAbout enrichment)
