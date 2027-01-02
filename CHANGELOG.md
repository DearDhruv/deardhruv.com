# Changelog

All notable changes to the **deardhruv.com** platform and portfolio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.2.1] - 2027-01-02

### Five-Pass Audit, Bug Fixes & Legal Sync
* **VelociHue Legal Parity (`e07ba87`, `fb248ce`, `7fc2c39`)**: Covered optional ad-free purchases/subscriptions in Privacy Policy (`2026-12-30`) and Terms (`2027-01-01`, English, German, and Spanish). Synced legal hub pages (`content/other/_index.md`, `content/other/veloci-hue/_index.md`), `llms.txt`, `llms-full.txt`, and `index.md.ts`.
* **Content, SEO & Structured Data**: Fixed article publication dates on `/posts/` (`Oct 5` / `Oct 21` / `Dec 27, 2026`), aligned reading times with actual prose word counts (`5–7 min`) and added `TechArticle.wordCount`, fixed ISO 8601 `<time datetime>` attributes, guarded `profile:username` to profile pages, derived dynamic `copyrightYear`, normalized LinkedIn URLs (`https://www.linkedin.com/in/deardhruv/`), added meta descriptions for all 6 legal leaf routes, updated `/sitemap/` with 12 discovery endpoints, synced `sitemap.xml` `lastmod` timestamps, and fixed `api-catalog` MIME type for `/llms.txt` (`text/markdown`).
* **AI Grounding Fixes (`static/llms-full.txt`)**: Fixed contradictory career start (`since 2011` → `January 2012`), stale versions (`Kotlin 2.4.0` → `2.5.0`, `Java 21` → `25`, `LiteRT v2.3` → `2.5.0`), and Open Store release wording.
* **UI, Mobile, A11y & Runtime Hardening**: Fixed undefined `--font-base` and `--color-border` CSS variables, removed unused `--primitive-cyan-700`, added `isolation: isolate` on header buttons, bumped `.btn-sm`/`.palette-btn`/`.palette-close-btn` to `>= 44×44px`, fixed `Header.astro` initial `aria-pressed="true"`, fixed `theme-toggle.js` private-browsing toggle state, `menu-open` Escape collision, and iPhone VoiceOver `touchend` blur issue while removing dead `.scroll-reveal` observer (JS reduced `4.67 KB` → `3.78 KB`).
* **Edge Function, Mermaid & Validator Hardening**: Made `markdown-negotiation.ts` RFC 9110 case-insensitive with `0 <= q <= 1` bounds, curved `/projects/` Mermaid skip-edge arcs below intermediate nodes, switched Part 2's 8-node diagram from `LR` (`1948×108`) to `TD` (`306×866`) for mobile readability, and added ISO 8601 `<time datetime>` validation to `scripts/verify-html-standards.js`.
* **Audit Report**: Full 5-pass log recorded in `docs/audits/2027-01-02-five-pass-audit-log.md`.

---

## [2.2.0] - 2026-12-28

### Content & Product Parity
* **AI Playground Local Core Rebrand & Firebase Distribution (`v1.0.0`)**: Updated all pages, legal documents, schemas, and AI discovery feeds for `com.deardhruv.aiplayground` (`v1.0.0` / `261227002`, `18+` only) on Firebase App Distribution (`https://appdistribution.firebase.dev/i/a2446262425ddbc3`), removing old Google Play listing links and adding original `ai-playground-icon.svg` and `ai-playground-feature.png` artwork.
* **9-Part *Beyond the Model* Series Rewrite**: Expanded the engineering series from 6 parts to 9 featurewise parts (`01` through `09`, preserving all 6 original URLs) grounded in `Model-Playground` `v1.0.0` / `feature/1.0.1` (10 active Gradle modules, `llama.cpp v1.2.0`, LiteRT `2.5.0` / LiteRT-LM `0.21.0`, `mlx-swift-lm 2.31.3`, `SQLDelight 2.4.1` migrations `1-13`, Policy A3, `ADR-232`, `5,026` hashes / `322` repos, `29/32` guardrails).
* **VelociHue & Open Store Parity**: Synced product icons (`velocihue-icon.png`, `openstore-icon.png`), VelociHue (`v0.1.9` Stable, `v0.1.10` prepared, UMP consent, no ads on TV), and Open Store (`v1.0.8` Build `15` tagged on `main` / `tv:internal`, `v1.0.9` Build `16` in dev, no ads, Firebase Analytics incl. `AD_ID` + Crashlytics with **Share Usage Data** opt-out toggle).
* **Typography & Voice Cleanup**: Removed all em-dash (Unicode U+2014 / HTML entity) occurrences across site content, templates, static feeds, and living documentation.

### UI, Discovery & Verification
* **Card Header & Contrast Polish**: Fixed prose button contrast, 2x2 grid layout, mobile card header wrapping, and homepage copy density.
* **Machine Discovery & Sitemap Sync**: Updated `/sitemap/`, `/.well-known/mcp.json` (`part` range `1..9`), `/llms.txt`, `/llms-full.txt`, `/index.md`, and `/sitemap.xml` to cover all 26 canonical routes and 27 Markdown mirrors (99 total `dist/` artifacts).
* **Expanded Audit & Edge Tests**: Added Parts `07`–`09` to `tests/verify-edge-functions.js`, updated `scripts/audit.js` (178 checks) and `scripts/generate-quality-report.js`, and synchronized living repository docs under `docs/`.

---

## [2.1.0] - 2026-11-02

### Architecture & Framework
* **Astro Static Architecture**: Fully migrated from Hugo to Astro static site generation, producing pre-rendered, static HTML and JSON artifacts in `dist/`.
* **Zero-Framework Client Footprint**: Completely eliminated client-side hydration framework bundles (0 KB React/Vue/Svelte/Astro hydration). Total client JavaScript runtime footprint is bounded to ~4.36 KB (theme persistence, palette switching, and accessible mobile drawer).
* **Netlify Edge Function Markdown Negotiation**: Deployed `markdown-negotiation.ts` edge middleware supporting RFC-compliant content negotiation (`Accept: text/markdown`) with `x-agent-ready: true` headers across all canonical pages.
* **Build Speed Benchmark**: Full static build compiles 27 static pages and assets in ~425ms (well within the < 3,500ms budget).

### Design System & Visual Polish
* **Precision Technical Editorial Design System**: Implemented a cohesive design token architecture with fluid clamp scales, modular spacing, and clean surface elevations.
* **Warm Editorial Amber as Primary Palette**: Set Warm Editorial Amber as the default palette across root CSS, light mode, and client initialization.
* **Dynamic Palette Switcher**: Real-time switching between 4 WCAG 2.2 AA compliant engineering palettes: Precision Cyan, Terminal Emerald, Warm Editorial Amber, and Electric Indigo.
* **Dynamic Theme-Adaptive Code & Text Blocks**: Configured Astro Shiki to use semantic CSS variables (`theme: 'css-variables'`). Code syntax highlights, callouts, blockquotes, and Markdown tables adapt instantly to dark/light theme toggles and palette changes without page reloads.
* **Theme-Reactive Mermaid Flowcharts**: Embedded Mermaid architectural diagrams that dynamically re-render on theme/palette changes.
* **Button Padding & Margin Unification**: Standardized inner padding (`var(--space-2) var(--space-4)` / 8px 16px), external cluster margins (`gap: var(--space-3)` / 12px), icon gaps (8px), typography (sans-serif, 14px, 550 weight), and hover lift (`translateY(-2px)`) across all buttons, including topbar action buttons.
* **Modern Architectural 'DD' Brand Suite**: Deployed modern monochrome architectural 'DD' SVG, ICO, and PNG touch icon suites (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`).

### Navigation & UX
* **Anchor-Positioned Mobile Navigation**: Anchored the mobile navigation menu strictly to the topbar burger icon with a floating caret indicator and soft backdrop blur overlay (`backdrop-filter: blur(8px)`).
* **Touch Target & Accessibility Compliance**: All interactive buttons and toggles enforce WCAG 2.2 AA SC 2.5.8 minimum touch targets (&ge; 44&times;44px), unclipped 2px `:focus-visible` rings, and full `prefers-reduced-motion` neutralization.
* **Résumé Download Actions**: Restored standard download tray SVG icons on both topbar and hero résumé buttons.
* **Icon-Only Theme Toggle**: Streamlined the theme toggle button to display only the high-contrast sun/moon SVG icon without cramped text labels.

### Legal & Policies Hub
* **Central Directory (`/other/`)**: Created a dedicated, comprehensive Legal & Policies hub detailing local-first, privacy-by-design, and zero-telemetry architectural principles.
* **Application Policies & Terms**: Integrated complete Privacy Policies and Terms of Service for published applications and games:
  * **AI Playground**: Local on-device AI inference privacy policy and open weights licensing terms.
  * **Open Store**: Package distribution privacy disclosure and open-source terms.
  * **VelociHue**: Arcade game telemetry, Google Play Games integration, and fair play terms.
  * **Website Privacy (`deardhruv.com`)**: Disclosures certifying zero tracking cookies, zero third-party analytics, and encrypted static edge delivery.
* **Sub-Document Navigation**: Added breadcrumb navigation (`← Back to Legal & Policies`) and inquiry footers across all legal document pages.

### SEO, AI Discovery & Knowledge Graph
* **Comprehensive AI Grounding Datasets**: Expanded `/llms.txt`, `/llms-full.txt`, and root `/index.md` with complete technical FAQs, architecture deep dives, verified outcomes, and hiring manager Q&A.
* **RFC 9264 API Catalog & MCP Server**: Deployed machine discovery endpoints at `/.well-known/api-catalog` and `/.well-known/mcp.json` declaring AI agent capabilities and tools.
* **JSON-LD Entity Graph**: Structured data on all pages linking `Person` (`@DearDhruv`), `WebSite`, `TechArticle`, and `SoftwareApplication` schemas.
* **15+ Years Industry Experience Synchronization**: Updated total engineering experience claims across website copy, structured schemas, and AI discovery feeds.
* **Social Profiles Hygiene**: Removed deprecated Dribbble references and updated Google Play Developer Console links to the canonical dev ID URL (`id=5177092407740817842`).

### Security & Release Hardening
* **Zero-Leak Content Security Policy (CSP)**: Purged legacy/unused origins (`google-analytics.com`, `googletagmanager.com`, `cdnjs.cloudflare.com`) aligning directly with zero-cookie/zero-telemetry guarantees. Added strict defense-in-depth directives: `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'`, and `upgrade-insecure-requests`.
* **Cross-Origin Isolation & Defense**: Configured `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and `X-Permitted-Cross-Domain-Policies: none`.
* **Edge Function Defense-in-Depth**: Hardened Netlify edge function with path traversal rejection (`..`), null byte filtering (`\0`), malformed Accept header resilience, and graceful rewrite failure fallbacks.
* **Storage Sandbox Hardening**: Protected client theme initialization scripts (`theme-init.js`, `theme-toggle.js`, inline layout script) with defensive in-memory storage fallbacks for privacy-hardened browsers and sandboxed webviews where `localStorage` access throws.
* **HTML Cache-Control & 404 Routing**: Enforced `Cache-Control: public, max-age=0, must-revalidate` for HTML routes and added explicit 404 fallback routing in `netlify.toml`.
* **Repository Hygiene**: Hardened `.gitignore` against accidental credential leaks, environment files, logs, and operating system artifacts.

### Quality Assurance & Automated Testing
* **100% Pass Rate Across 10 Test Suites (`npm test`)**:
  1. `test:routes`: 39/39 legacy route parity.
  2. `test:assets`: 7/7 static discovery assets.
  3. `test:links`: 873/873 internal links verified with 0 broken links.
  4. `test:edge`: 80/80 Netlify edge function assertions (including path traversal and malformed header resilience).
  5. `test:contrast`: 14/14 WCAG 2.2 AA contrast pairs.
  6. `test:a11y`: Accessibility tokens and touch target compliance.
  7. `test:content`: Content loader validation across all Markdown files.
  8. `test:seo`: 265/265 SEO, social card, and structured data assertions.
  9. `test:interactive`: Clickable card containers and button prefix order.
  10. `test:employer`: Employer portfolio separation and attribution footer rules.
* **Continuous Audit Engine (`scripts/audit.js`)**: 176/176 checks passed (100.0%) across Health, SEO, Accessibility, Performance, Security, and AI modules.
* **Strict Performance Budgets**:
  * Uncompressed CSS: 44.64 KB (budget: < 45.0 KB).
  * Client JavaScript: 4.51 KB (budget: < 5.0 KB).
  * Maximum HTML Page: 98.13 KB (budget: < 100.0 KB).
