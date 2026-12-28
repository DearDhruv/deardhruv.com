# URL and Route Manifest (Release Preservation Contract)

**Primary Constraint:** Preserve every existing published URL, article path, legal page path, document URL, static asset URL, and machine-readable endpoint.

## 1. Frozen Legacy & Canonical Route Inventory

| Route Path | Type | HTTP Status | Content Type | Source File | Description |
|---|---|---|---|---|---|
| `/` | HTML | 200 | text/html | `src/pages/index.astro` | Homepage |
| `/about/` | HTML | 200 | text/html | `content/about.md` | Profile and background |
| `/about-us/` | Alias | 200 (Redirect) | text/html | `src/pages/about-us/index.astro` | Legacy alias |
| `/about-hugo/` | Alias | 200 (Redirect) | text/html | `src/pages/about-hugo/index.astro` | Legacy alias |
| `/contact/` | Alias | 200 (Redirect) | text/html | `src/pages/contact/index.astro` | Legacy alias |
| `/portfolio/` | HTML | 200 | text/html | `content/portfolio.md` | Work and impact overview |
| `/projects/` | HTML | 200 | text/html | `content/projects.md` | Technical project case studies |
| `/posts/` | HTML | 200 | text/html | `src/pages/posts/index.astro` | Technical writing index |
| `/posts/ai_playground_series/` | HTML | 200 | text/html | `src/pages/posts/ai_playground_series/index.astro` | Beyond the Model 9-part series hub |
| `/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/` | HTML | 200 | text/html | `content/posts/ai_playground_series/01-*.md` | Part 1: Architecture & Multi-Engine Stack |
| `/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/` | HTML | 200 | text/html | `content/posts/ai_playground_series/02-*.md` | Part 2: Pure-KMP Document Ingestion & Vision |
| `/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/` | HTML | 200 | text/html | `content/posts/ai_playground_series/03-*.md` | Part 3: Memory Guardrails & Native Crash Isolation |
| `/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/` | HTML | 200 | text/html | `content/posts/ai_playground_series/04-*.md` | Part 4: Image Studio, Provenance & Retiring Unvetted Models |
| `/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/` | HTML | 200 | text/html | `content/posts/ai_playground_series/05-*.md` | Part 5: 10-Module Clean Architecture, MVI & UX |
| `/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/` | HTML | 200 | text/html | `content/posts/ai_playground_series/06-*.md` | Part 6: Speculative Turbo, GPU Backends & Persistence |
| `/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/` | HTML | 200 | text/html | `content/posts/ai_playground_series/07-*.md` | Part 7: Play Suspension, Local Core & Firebase Distribution |
| `/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/` | HTML | 200 | text/html | `content/posts/ai_playground_series/08-*.md` | Part 8: Qwen3Guard, Policy A3 & ADR-232 |
| `/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/` | HTML | 200 | text/html | `content/posts/ai_playground_series/09-*.md` | Part 9: Verification, Benchmarks & Release Engineering |
| `/sitemap/` | HTML | 200 | text/html | `src/pages/sitemap/index.astro` | Hierarchical sitemap page |
| `/sitemap.xml` | XML | 200 | application/xml | `src/pages/sitemap.xml.ts` | XML sitemap (26 canonical routes) |
| `/resume.pdf` | PDF | 200 | application/pdf | `static/resume.pdf` | Résumé download |
| `/other/` | HTML | 200 | text/html | `content/other/_index.md` | Policy section index |
| `/other/ai-playground/` | HTML | 200 | text/html | `content/other/ai-playground/_index.md` | AI Playground distribution, Local Core & legal index |
| `/other/ai-playground/privacy-policy-ai-playground-app/` | HTML | 200 | text/html | `content/other/ai-playground/privacy-policy-ai-playground-app.md` | AI Playground privacy policy |
| `/other/ai-playground/terms-ai-playground-app/` | HTML | 200 | text/html | `content/other/ai-playground/terms-ai-playground-app.md` | AI Playground terms (18+ only) |
| `/other/open-store-app/` | HTML | 200 | text/html | `content/other/open-store-app/_index.md` | Open Store App legal index |
| `/other/open-store-app/privacy-policy-open-store-app/` | HTML | 200 | text/html | `content/other/open-store-app/privacy-policy-open-store-app.md` | Open Store App privacy policy |
| `/other/open-store-app/terms-open-store-app/` | HTML | 200 | text/html | `content/other/open-store-app/terms-open-store-app.md` | Open Store App terms |
| `/other/veloci-hue/` | HTML | 200 | text/html | `content/other/veloci-hue/_index.md` | VelociHue legal index |
| `/other/veloci-hue/privacy-policy-veloci-hue-game/` | HTML | 200 | text/html | `content/other/veloci-hue/privacy-policy-veloci-hue-game.md` | VelociHue privacy policy |
| `/other/veloci-hue/terms-veloci-hue/` | HTML | 200 | text/html | `content/other/veloci-hue/terms-veloci-hue.md` | VelociHue terms |
| `/index.json` | JSON | 200 | application/feed+json | `src/pages/index.json.ts` | JSON Feed |
| `/index.xml` | XML | 200 | application/rss+xml | `src/pages/index.xml.ts` | RSS Feed |
| `/index.md` | Markdown | 200 | text/markdown | `src/pages/index.md.ts` | Markdown content negotiation root |
| `/feed.json` | Rewrite | 200 | application/feed+json | `netlify.toml` | JSON Feed rewrite to `/index.json` |
| `/llms.txt` | Text | 200 | text/markdown | `static/llms.txt` | AI agent summary |
| `/llms-full.txt` | Text | 200 | text/markdown | `static/llms-full.txt` | AI agent full knowledge base |
| `/ai.txt` | Text | 200 | text/plain | `static/ai.txt` | AI crawler permissions |
| `/robots.txt` | Text | 200 | text/plain | `static/robots.txt` | Crawler rules & sitemap link |
| `/auth.md` | Markdown | 200 | text/markdown | `static/auth.md` | Agent authentication docs |
| `/.well-known/api-catalog` | JSON | 200 | application/linkset+json | `static/.well-known/api-catalog` | RFC 9264 API Catalog |
| `/.well-known/mcp.json` | JSON | 200 | application/json | `static/.well-known/mcp.json` | MCP manifest (parts `1..9`) |
| `/.well-known/oauth-protected-resource` | JSON | 200 | application/json | `static/.well-known/...` | OAuth protected resource metadata |
| `/.well-known/oauth-authorization-server` | JSON | 200 | application/json | `static/.well-known/...` | OAuth authorization metadata |
| `/.well-known/openid-configuration` | JSON | 200 | application/json | `static/.well-known/...` | OIDC metadata |

## 2. Preservation Rules
1. Never rename or move existing Markdown articles or change their slugs.
2. Never remove legacy aliases (`/about-us/`, `/about-hugo/`, `/contact/`).
3. Retain `/portfolio/` and `/projects/` as distinct URLs.
4. Keep `/resume.pdf` intact and downloadable.
5. Retain all legal pages under `/other/...`.
6. Keep Edge Function content negotiation on `/*` for `Accept: text/markdown` and emit a twin `index.md` for every canonical route (26/26).
