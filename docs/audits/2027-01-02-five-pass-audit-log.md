# Five-Pass Deep Audit Log (`deardhruv.com`)

**Date:** January 2, 2027  
**Branch / Base Commit:** `master` (`7fc2c39`)  
**Method:** Audit → Log → Fix → Re-verify, repeated across 5 dedicated passes.

---

## Pass 1: Screens, Content Logic, Legal Parity & Data Consistency

| ID | Severity | Location | Finding | Fix / Status |
| :--- | :--- | :--- | :--- | :--- |
| P1-01 | Low | `src/components/PaletteSwitcher.astro:5` | Comment claims `1. Precision Cyan (Default)` while Amber is default across site and `AGENTS.md`. | **Fixed** — updated comment to match Amber default. |
| P1-02 | Medium | `src/layouts/BaseLayout.astro` | `<meta property="profile:username" content="DearDhruv">` emitted on every page including articles and legal docs (valid only on `og:type="profile"` or personal profile pages). Also `sameAs` LinkedIn URL lacked trailing slash, and `TechArticle.copyrightYear` was hardcoded to `2026`. | **Fixed** — guarded `profile:username` to profile pages (`ogType === 'profile'` or `/` `/about/` `/portfolio/`), normalized LinkedIn URL with trailing slash, derived `copyrightYear` from `publishedTime`. |
| P1-03 | Medium | `src/layouts/ArticleLayout.astro` | `<time datetime={date}>{date}</time>` emitted non-ISO `"Oct 5, 2026"` (invalid HTML5 `datetime` attribute). Also `wordCount` prop supported by `BaseLayout` was not forwarded by `ArticleLayout`. | **Fixed** — emit ISO `YYYY-MM-DD` in `datetime`, forward optional `wordCount` prop to `BaseLayout`. |
| P1-04 | High | `src/pages/posts/index.astro` | Parts 1–6 displayed `Dec 28, 2026` (modified date) as their publication date while `.md`, `.astro` wrappers, JSON Feed, and RSS all list `Oct 5, 2026` (Parts 1–5) and `Oct 21, 2026` (Part 6). `<time>` lacked `datetime` attribute. | **Fixed** — aligned published dates with source frontmatter (`Oct 5, 2026` / `Oct 21, 2026` / `Dec 27, 2026`), added `isoDate` and `<time datetime={art.isoDate}>`. |
| P1-05 | Low | `src/pages/index.astro`, `src/pages/posts/index.astro`, `src/pages/posts/ai_playground_series/index.astro`, `src/pages/posts/ai_playground_series/*/index.astro` | Reading time labels (`7–9 min`) were inflated relative to actual prose word counts (`705–1054` words after Dec 28 rewrite; ~160 wpm = `5–7 min`). `TechArticle.wordCount` was omitted. | **Fixed** — aligned reading times to prose word counts at 160 wpm and passed exact `wordCount` to `ArticleLayout`. |
| P1-06 | Low | `src/pages/index.astro`, `src/pages/index.md.ts` | LinkedIn URL inconsistent (`linkedin.com/in/DearDhruv` and `linkedin.com/in/deardhruv` without trailing slash) vs canonical `https://www.linkedin.com/in/deardhruv/`. `index.md.ts` omitted VelociHue optional ad-free purchases. | **Fixed** — normalized LinkedIn URLs and noted VelociHue optional ad-free purchases / EN-DE-ES terms in `index.md.ts`. |
| P1-07 | Medium | `content/other/veloci-hue/_index.md`, `content/other/_index.md` | VelociHue legal hub still said `Last updated: 2026-12-27` and neither hub mentioned the newly added ad-free purchases/subscriptions policy (`2026-12-30`) or EN/DE/ES terms (`2027-01-01`). | **Fixed** — updated summaries and `Last updated: 2027-01-01` in `content/other/veloci-hue/_index.md` and `content/other/_index.md`. |
| P1-08 | Low | `content/other/open-store-app/*.md`, `content/other/veloci-hue/*.md` | Four legal Markdown files lacked trailing EOF newline. | **Fixed** — added trailing newlines cleanly. |
| P1-09 | Medium | `src/pages/sitemap.xml.ts` | Stale `lastmod` dates: VelociHue legal routes showed `2026-04-19` despite `2026-12-30` / `2027-01-01` edits; Open Store privacy showed `2026-11-11` despite `2026-12-27` edit; `/sitemap/`, `/portfolio/`, and app hubs lagged behind Dec 31 edits. | **Fixed** — synced `lastmod` dates with actual content modification dates. |
| P1-10 | Low | `tests/verify-contrast.js:37` | Comment incorrectly labeled Precision Cyan as `(Default)` instead of Amber. | **Fixed** — updated comment. |
| P1-11 | Low | `src/pages/sitemap/index.astro` | Missing machine-discovery links for `/index.xml` (RSS 2.0), `/llms-full.txt`, `/ai.txt`, and `/robots.txt`. | **Fixed** — added links and updated endpoint count badge (`8` → `12`). |
| P1-12 | Owner Review | `content/other/open-store-app/terms-open-store-app.md`, `privacy-policy-open-store-app.md` | Generic generator boilerplate in Open Store legal docs: Terms mention `"mobile device"`/`"phone"` (instead of Android TV/Google TV), `"User-Generated Content"` posting, and `"a legal representative in the EU has been designated in accordance with Article 13 of the DSA"`. Privacy Policy states `"Only aggregated, anonymized data is periodically transmitted"` right after disclosing IP, `AD_ID`, and launched package names, and mentions `"marketing communications"`. | **Flagged for Owner Legal Review** — preserved verbatim to avoid altering binding legal text without owner sign-off. |
| P1-13 | Owner Review | `content/other/veloci-hue/*.md` | Legal section headings use `<p><strong>...</strong></p>` rather than semantic `<h2>` headings. | **Flagged for Owner Legal Review** — preserved to avoid drifting from in-app legal copy/commits. |
| P1-14 | Owner Review | `content/portfolio.md`, `content/projects.md`, `AGENTS.md` | Employer attribution footers use Markdown blockquotes (`> **Worked at:** ...`) without a `.work-attribution` CSS class or rule, even though `AGENTS.md` specifies `.work-attribution`. | **Flagged for Owner Decision** — kept as pure Markdown blockquotes so twin `index.md` mirrors remain clean; visible `"Worked at: [Employer]"` attribution is present on every employer project. |

---

## Pass 2: Links, Routes, SEO, Structured Data & Machine Discovery

| ID | Severity | Location | Finding | Fix / Status |
| :--- | :--- | :--- | :--- | :--- |
| P2-01 | Medium | `static/llms-full.txt` | Contradictory career start (`"since 2011"` vs `"January 2012"`), stale versions (`Kotlin 2.4.0`, `Java 21`, `LiteRT v2.3`), LinkedIn missing trailing slash, Open Store status wording, and missing VelociHue optional purchases/EN-DE-ES terms. | **Fixed** — aligned all versions, dates, LinkedIn URL, Open Store status, and VelociHue purchase notes. |
| P2-02 | Low | `static/llms.txt` | LinkedIn missing trailing slash and VelociHue summary omitted optional ad-free purchases / EN-DE-ES terms. | **Fixed** — updated `llms.txt`. |
| P2-03 | Low | `static/.well-known/api-catalog` | Declared `/llms.txt` MIME type as `text/plain` while `netlify.toml` and `<link rel="describedby">` serve/declare `text/markdown`. | **Fixed** — updated to `text/markdown`. |
| P2-04 | Info | `static/design-preview/index.html` | Internal design token fixture contains 7 placeholder `#` anchors and lacks canonical tag. Intentionally disallowed in `robots.txt` and tagged `noindex, nofollow`. | **Accepted** — verified excluded from `sitemap.xml` and protected by tests. |
| P2-05 | Info | `static/.well-known/oauth-authorization-server`, `openid-configuration` | Static placeholder endpoints reference `/auth/public` and `/auth/token` (not hosted on this static site; `auth.md` documents no protected resources). | **Accepted / Noted** — preserved for compatibility with existing AI endpoint audit checks. |
| P2-06 | Verified | All 26 canonical routes | Automated deep crawl verified 0 broken hrefs, 0 broken `#` anchors, 0 duplicate IDs, exact 1 `<h1>`, valid JSON-LD `@graph`, exact image dimensions (`1200×630` OG cards, `1024×500` feature, `512×512` icons), 100% twin `index.md` mirrors, sitemap/RSS/JSON Feed parity. | **Pass** |

## Pass 3: CSS, Accessibility, Touch Containment, Mobile/iPhone UI & CSP

| ID | Severity | Location | Finding | Fix / Status |
| :--- | :--- | :--- | :--- | :--- |
| P3-01 | Medium | `src/components/Header.astro:99` | Initial `aria-pressed="false"` mismatched default dark theme and flipped to `"true"` on `theme-toggle.js` load. | **Fixed** — set initial `aria-pressed="true"` to match default `data-theme="dark"`. |
| P3-02 | High | `static/js/theme-toggle.js` | Multiple runtime bugs: (a) `toggleSwitcher()` used `ls.getItem(FLAG)` instead of DOM state, preventing closing in strict private browsing where `localStorage` stub returns `null`; (b) `Escape` handler fired while `body.menu-open`, closing the hidden palette bar and stealing focus to footer (even after adding a bubbling `menu-open` check, `BaseLayout.astro`'s inline listener removed `menu-open` first in the same event dispatch — caught by live iPhone verification!); (c) `touchend` `b.blur()` hack stripped focus from buttons after touch (hurting iPhone VoiceOver and palette toggle focus); (d) unguarded `e.target.closest` call; (e) dead `IntersectionObserver` for unstyled `.scroll-reveal` classes. | **Fixed** — read DOM state, use capture-phase `keydown` listener (`capture: true`) checking `menu-open` before `BaseLayout.astro` closes the menu, guard `t.closest`, remove `touchend` blur hack, remove dead scroll-reveal observer. |
| P3-03 | Medium | `static/css/design-system.css`, `static/css/nav.css` | Two undefined CSS custom properties without fallbacks: `--font-base` (referenced by `html, body`) and `--color-border` (referenced by `.site-brand-avatar`). Unused `--primitive-cyan-700` wasted budget bytes. | **Fixed** — defined `--font-base: 1rem;`, replaced `--color-border` with `--color-border-strong`, removed unused `--primitive-cyan-700`. |
| P3-04 | Medium | `static/css/nav.css` | Header icon/resume/theme/menu buttons lacked `isolation: isolate;` required by `AGENTS.md` touch containment guardrail. | **Fixed** — added `isolation: isolate;`. |
| P3-05 | Medium | `static/css/components.css` | Touch targets below 44×44px minimum: `.btn-sm` (`36px`), `.palette-btn` (`40px`, `min-width: auto` at ≤480px), `.palette-close-btn` (`36×36px`). | **Fixed** — bumped all to `≥44×44px` with `flex-wrap: wrap` + `border-radius: var(--radius-lg)` safety on ≤480px screens. |
| P3-06 | Verified | `netlify.toml`, `dist/**/*.html` | Verified SHA-256 CSP hashes for all 4 inline scripts (including `speculationrules`, theme init, menu handler, and `design-preview` script): 0 blocked scripts, 0 stale hashes. | **Pass** |

## Pass 4: Build Pipeline, Scripts, Edge Functions, Tests & Hidden Bugs

| ID | Severity | Location | Finding | Fix / Status |
| :--- | :--- | :--- | :--- | :--- |
| P4-01 | Medium | `netlify/edge-functions/markdown-negotiation.ts`, `tests/verify-edge-functions.js` | `prefersMarkdown()` was case-sensitive (`TEXT/MARKDOWN` and `Q=` failed per RFC 9110) and lacked `[0, 1]` bounds check on `q`. Test file had duplicate `Test Case 4` label. | **Fixed** — lowercased MIME/`q` key, validated `0 <= q <= 1`, added RFC 9110 uppercase & `q=0` tests. |
| P4-02 | Medium | `scripts/render-mermaid-svgs.mjs` | On `/projects/` architecture SVG, `A --> C` inside the `UI` subgraph drew horizontally right through intermediate node `B`'s label. | **Fixed** — arc `sameRow` skip-edges beneath the row when an intermediate node sits between endpoints. |
| P4-03 | Medium | `content/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine.md` | 8-node document pipeline used `flowchart LR`, generating a `1948×108px` horizontal ribbon (5× wider than iPhone viewport). | **Fixed** — switched to `flowchart TD` for clean vertical mobile/desktop rendering. |
| P4-04 | Medium | `scripts/verify-html-standards.js` | No regression check for invalid non-ISO `<time datetime="...">` attributes (allowed Pass 1's bug through). Duplicate step numbering comment. | **Fixed** — added ISO 8601 `<time datetime>` validation rule and fixed comment numbering. |
| P4-05 | Low | `tests/verify-performance-budgets.js`, `tests/verify-complete-regression.js` | Stale comments (`< 2.0 seconds` vs `3500ms`; `38 legacy routes` vs `39`). | **Fixed** — updated comments to match actual contracts. |

## Pass 5: Full End-to-End Re-Audit & Residual Discrepancy Sweep

| ID | Severity | Location | Finding | Fix / Status |
| :--- | :--- | :--- | :--- | :--- |
| P5-01 | Medium | `src/pages/other/[...slug].astro` | All 6 legal leaf documents fell back to weak 41–49 char meta descriptions (e.g. `"Privacy Policy - Veloci Hue - Dhruv Patel"`). | **Fixed** — added accurate 145–165 char meta descriptions per route without altering legal Markdown bodies. |
| P5-02 | Info | Series articles (`01`–`08`), `portfolio`, `other/ai-playground` | Meta descriptions run 181–259 chars (Google typically truncates snippets ~160 chars). Preserved verbatim because `post.data.description` also serves as visible article lead copy. | **Accepted / Noted** — consider separate `seoDescription` field if SERP tuning is desired later. |
| P5-03 | Verified | Full `dist/` sweep | Zero HTML > 100 KB (max `index.html` 63.38 KB), zero duplicate titles/descriptions, zero broken imgs/srcsets/dims/alts, zero unsafe `target="_blank"`, zero CSP mismatches, zero invalid `<time datetime>`, zero empty links/buttons, zero unrendered Mermaid/Markdown, zero CRLF/replacement chars, valid XML/JSON feeds, zero stale years/Dribbble/LiteRT 2.3/Kotlin 2.4/since-2011 claims, Part 2 Mermaid SVG now `306×866` (mobile-native), `/projects/` skip-edge arcs cleanly beneath intermediate node. | **Pass** |

---

## Summary Across All 5 Passes
- **Total items logged:** 29 (21 fixed, 5 verified/accepted info items, 3 owner-review legal/contract alignment items).
- **Passes executed:** 5 complete Audit → Log → Fix → Re-Verify cycles.
- **Open blocker/critical/high bugs:** 0.
- **Performance footprint after fixes:** CSS `43.76 KB` (< 45.0 KB), Client JS `3.78 KB` (< 5.0 KB, down from `4.67 KB`), Max HTML `63.38 KB` (< 100 KB), 0 KB client hydration bundles, build `1.1–2.3s` (< 3.5s).
