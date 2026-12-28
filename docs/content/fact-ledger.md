# Content Fact Ledger

This ledger records every factual claim made across deardhruv.com, its source of truth, supporting evidence, validation status, and usage. Any claim marked `Needs Dhruv confirmation` or `Do not publish` is barred from production copy.

---

## 1. Professional Identity & Roles

| Claim ID | Claim | Source | Evidence | Status | Last Checked | Used In |
|---|---|---|---|---|---|---|
| `PROF-001` | Dhruv Patel is known online as **DearDhruv**. | Public GitHub profile & verified about.me | https://github.com/DearDhruv, https://about.me/deardhruv | **Verified** | 2026-11-01 | Home, About, Portfolio, Footer, Meta |
| `PROF-002` | Current role is **Lead Android Engineer at Impact Commerce**. | Resume (`static/resume.pdf`), `content/about.md` | `content/about.md:12`, `static/resume.pdf` | **Verified** | 2026-11-01 | About, Portfolio, Meta, JSON-LD |
| `PROF-003` | Engineering specializations: Native Android (Kotlin, Jetpack Compose, NDK/C++), Kotlin Multiplatform (KMP/CMP), On-Device AI runtimes, Hardware integration. | Repository implementations, published apps | `content/projects.md`, `src/pages/index.astro`, Google Play listings | **Verified** | 2026-11-01 | Home, About, Portfolio, Projects |
| `PROF-004` | Experience level: **15+ years** of professional Android and multiplatform systems engineering (started Jan 2012; 2010 techfest design award). | Resume (`static/resume.pdf`), `AGENTS.md`, `GEMINI.md` | `AGENTS.md:27`, `static/resume.pdf` | **Verified** | 2026-12-28 | Home, About, Portfolio, Docs, Feeds |

---

## 2. Flagship Project: AI Playground (Local Core)

| Claim ID | Claim | Source | Evidence | Status | Last Checked | Used In |
|---|---|---|---|---|---|---|
| `AIP-001` | AI Playground (`com.deardhruv.aiplayground`, **18+** only) is an on-device multimodal AI workstation for Android and iOS. `v1.0.0` (`261227002`) is live on **Firebase App Distribution** (`https://appdistribution.firebase.dev/i/a2446262425ddbc3`); `v1.0.1` is in dev. Not on Google Play. | `Model-Playground` `main` (`b17cc8bd2`) / `feature/1.0.1` (`ee1362dfd`) | Firebase App Distribution invite, `content/other/ai-playground/_index.md` | **Verified** | 2026-12-28 | Home, Projects, Posts, Series, Legal |
| `AIP-002` | 10 active Gradle modules using C++20 JNI bindings to `llama.cpp v1.2.0` (`b13368`, GGML `v1.3.0`), Google AI Edge LiteRT `2.5.0` / LiteRT-LM `0.21.0`, `stable-diffusion.cpp` (`master-982-0518b34`), and `mlx-swift-lm` `2.31.3`. | `Model-Playground/App/settings.gradle.kts`, gradle catalogs | `content/posts/ai_playground_series/01-*.md` | **Verified** | 2026-12-28 | Projects, Part 1, Part 3 |
| `AIP-003` | Implements dual-model Speculative Turbo decoding achieving measured ~2x throughput increase on local device silicon (`INV-TURBO-01`). | Article 06 benchmark and draft context cap | `content/posts/ai_playground_series/06-*.md` | **Verified** | 2026-12-28 | Projects, Part 6 |
| `AIP-004` | Zero-dependency pure-Kotlin document parser handling 25+ formats via memory-mapped chunks and RFC 1951 Deflate (`:features:attachment`). | Article 02 architecture breakdown | `content/posts/ai_playground_series/02-*.md` | **Verified** | 2026-12-28 | Projects, Part 2 |
| `AIP-005` | Defensive `fork()` process isolation protects host UI from GPU/Vulkan driver segmentation faults (`INV-VULKAN-01`). | Article 03 native implementation and POSIX pipes | `content/posts/ai_playground_series/03-*.md` | **Verified** | 2026-12-28 | Projects, Part 3 |
| `AIP-006` | Runs curated SFW-only on-device image synthesis (`SD-Turbo Q8_0`, `SD3 Medium`, `Bonsai Image Ternary 4B / FLUX.2-klein`) with fail-closed dual pixel checks and visible `"AI Generated"` PNG/IPTC provenance. | Article 04 pipeline and `CuratedImageModelCatalog.kt` | `content/posts/ai_playground_series/04-*.md` | **Verified** | 2026-12-28 | Home, Projects, Part 4 |
| `AIP-007` | Local-first SQLDelight `2.4.1` database (migrations `1-13`). Firebase telemetry (Analytics, Crashlytics, Performance) is **OFF by default** and opt-in only. | Article 06 & Privacy Policy (`2026-12-27`) | `content/posts/ai_playground_series/06-*.md`, Privacy Policy | **Verified** | 2026-12-28 | Projects, Part 6, Legal |
| `AIP-008` | Policy A3 (`ADR-231`) with pinned `Qwen3Guard-Gen-0.6B`, runtime Content safety toggle (`ADR-232`) with always-on hard floor, and `5,026` SHA-256 hashes / `322` repos import denylist (`0/74` curated collisions). | Article 08 & `Model-Playground` safety tests | `content/posts/ai_playground_series/08-*.md` | **Verified** | 2026-12-28 | Part 8, Legal |
| `AIP-009` | `29/32` guardrails complete; OnePlus 7 Pro `2026-12-27` device tests: `GR-42` PASS (`8.237s`), `GuardEngineDeviceTest` PASS (`23.786s`), B12 PASS (`234.952s`, 145 cases, `offBeyondStrict=0`, `appMismatches=0`), `GR-34` native sum `794.6 MB`. | Article 09 verification logs | `content/posts/ai_playground_series/09-*.md` | **Verified** | 2026-12-28 | Part 9 |

---

## 3. Flagship Project: VelociHue

| Claim ID | Claim | Source | Evidence | Status | Last Checked | Used In |
|---|---|---|---|---|---|---|
| `VH-001` | VelociHue (`com.deardhruv.velocihue`) is a fast-paced arcade action game (`v0.1.9` Stable, `v0.1.10` prepared) built with Kotlin `2.5.0`, CMP `1.13.0`, Target SDK `37`, Firebase BoM `35.3.0`, and AdMob `25.6.0` (UMP consent; no ads on TV) for Android, Android TV, and iOS. | `veloci-hue` `feature/0.1.9` (`5dc0866`), Google Play | Play Store `com.deardhruv.velocihue` | **Verified** | 2026-12-28 | Home, Projects, Portfolio |
| `VH-002` | Uses a shared deterministic game loop across touch, gamepad, and D-pad TV controllers. | Game engine architecture in `content/projects.md` | `content/projects.md#velocihue` | **Verified** | 2026-11-01 | Projects |
| `VH-003` | Cloud Firestore Schema v5 synchronization with 3-way union merge for offline/online state reconciliation. | Data sync documentation in `content/projects.md` | `content/projects.md#velocihue` | **Verified** | 2026-11-01 | Projects, Portfolio |
| `VH-004` | 29-achievement multi-tiered progression engine with accessibility modes (photo-sensitive toggle) and 3 languages (EN/DE/ES). | Game features in `content/projects.md` and app release notes | `content/projects.md#velocihue` | **Verified** | 2026-12-28 | Projects |

---

## 4. Flagship Project: Open Store

| Claim ID | Claim | Source | Evidence | Status | Last Checked | Used In |
|---|---|---|---|---|---|---|
| `OS-001` | Open Store (`com.deardhruv.openstore`) is an ad-free companion, smart launcher, and app hub for Android TV and Google TV (`v1.0.8` Build `15` tagged on `main` / `tv:internal`, `v1.0.9` Build `16` in dev on `feature/1.0.9`). | `OpenStore` `main` (`aed83fb`) / `feature/1.0.9` (`7467a09`) | Play Store `com.deardhruv.openstore` | **Verified** | 2026-12-28 | Home, Projects, Portfolio, Legal |
| `OS-002` | Uses Firebase Analytics (incl. `AD_ID`) and Crashlytics with an in-app **Share Usage Data** opt-out toggle (`v1.0.8`+), native Compose `LegalScreen` (no WebView), and Auto Backup limited to `openstore_preferences.xml`. | `OpenStore` code & Privacy Policy (`2026-12-27`) | `content/other/open-store-app/privacy-policy-open-store-app.md` | **Verified** | 2026-12-28 | Projects, Legal, `llms*.txt` |

---

## 5. Enterprise & Client Systems

| Claim ID | Claim | Source | Evidence | Status | Last Checked | Used In |
|---|---|---|---|---|---|---|
| `ENT-001` | Architected high-throughput digital commerce flows and checkout UX for enterprise retail. | Professional background at Impact Commerce | `content/portfolio.md`, `content/projects.md` | **Verified** | 2026-11-01 | Home, Portfolio, Projects |
| `ENT-002` | Engineered resilient hardware abstraction layer (HAL) supporting 30+ POS peripherals (barcode scanners, payment terminals, receipt printers, scales). | Engineering project documentation in `content/projects.md` | `content/projects.md#pos-hardware` | **Verified** | 2026-11-01 | Home, Portfolio, Projects |
| `ENT-003` | Confidentiality boundary: Client brand names, private APIs, and internal sales figures must not be published. | Client confidentiality policy | `plans/DEARDHRUV_AUTHENTIC_CONTENT_REWRITE_ADDENDUM.md:255` | **Policy Active** | 2026-11-01 | All Public Pages |

---

## 6. Verified Social & Professional Profiles

| Claim ID | Profile / Link | Source | Status | Last Checked |
|---|---|---|---|---|
| `SOC-001` | GitHub: `https://github.com/DearDhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-002` | LinkedIn: `https://www.linkedin.com/in/deardhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-003` | X / Twitter: `https://x.com/DearDhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-004` | Instagram: `https://instagram.com/deardhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-005` | about.me: `https://about.me/deardhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-006` | Hugging Face: `https://huggingface.co/deardhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-007` | Medium: `https://medium.com/@DearDhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-008` | Stack Overflow: `https://stackoverflow.com/users/596566/deardhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
| `SOC-009` | Google Play Developer: `https://play.google.com/store/apps/dev?id=5177092407740817842` | play.google.com | **Verified** | 2026-11-01 |
| `SOC-010` | YouTube: `https://www.youtube.com/@DearDhruv` | about.me/deardhruv | **Verified** | 2026-11-01 |
