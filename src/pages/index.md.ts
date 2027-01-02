import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const posts = await getCollection('posts');
  const articles = posts
    .filter((p) => !p.id.includes('_index'))
    .sort((a, b) => new Date(b.data.date || 0).getTime() - new Date(a.data.date || 0).getTime());

  const postLinks = articles
    .map((post) => {
      const slug = post.id.replace(/\.md$/, '');
      const desc = post.data.description ? `  \n  _${post.data.description}_` : '';
      return `- [${post.data.title}](https://deardhruv.com/posts/${slug}/)${desc}`;
    })
    .join('\n\n');

  const markdown = `# Dhruv Patel (@DearDhruv) - Lead Android Engineer & Systems Architect

> Lead Android Engineer, Android Architect, and Android Artist crafting high-performance native architectures, on-device AI runtimes, and low-level hardware interfaces. Director & Lead Engineer behind AI Playground, VelociHue, and Open Store.

## Executive Profile

- **Name**: Dhruv Patel (known online as **@DearDhruv**)
- **Current Role**: Lead Android Engineer at IMPACT Commerce (Denmark / India)
- **Primary Specialization**: Native Android Architecture (Kotlin, Jetpack Compose, C++20 NDK), Kotlin Multiplatform (KMP/CMP), On-Device AI Runtimes (\`llama.cpp\`, Google LiteRT, Apple MLX), and Hardware Peripherals Integration (HAL).
- **Canonical URLs**:
  - Website: https://deardhruv.com/
  - Original High-Resolution Photo: https://deardhruv.com/pp/pro_pic.jpg
  - Résumé (PDF): https://deardhruv.com/resume.pdf
  - Portfolio: https://deardhruv.com/portfolio/
  - Projects: https://deardhruv.com/projects/
  - Writing / Series: https://deardhruv.com/posts/ai_playground_series/

## Verified Profiles & Networks

- **GitHub**: https://github.com/DearDhruv
- **LinkedIn**: https://www.linkedin.com/in/deardhruv/
- **X (Twitter)**: https://x.com/DearDhruv
- **Google Play Developer**: https://play.google.com/store/apps/dev?id=5177092407740817842
- **Hugging Face**: https://huggingface.co/deardhruv
- **Medium**: https://medium.com/@DearDhruv
- **Stack Overflow**: https://stackoverflow.com/users/596566/deardhruv
- **Instagram**: https://instagram.com/deardhruv
- **about.me**: https://about.me/deardhruv

## Core Technical Competencies

- **Languages**: Kotlin, Modern C++20 (Android NDK), Java, Swift (interop)
- **Multiplatform & UI**: Compose Multiplatform, Jetpack Compose, Adaptive Layouts, Window Size Classes, Android TV (Leanback & D-pad), iOS (SwiftUI host)
- **On-Device AI & Compute**: \`llama.cpp\` v1.2.0, Google AI Edge LiteRT 2.5.0, LiteRT-LM 0.21.0, Apple MLX, Speculative Decoding (dual-model drafting), On-Device Diffusion (Bonsai 4B), Vulkan / OpenCL / Metal compute shaders, ARM NEON & KleidiAI vector acceleration
- **Systems & Architecture**: Clean Architecture, MVI (Model-View-Intent), POSIX \`fork()\` child process sandboxing, Android Low Memory Killer (LMK) defense, SQLDelight & SQLite, Cloud Firestore (Schema v5), Hardware Abstraction Layers (HAL)

## Featured Production Systems

### 1. AI Playground: On-Device AI (Local Core Rebrand)
- **Tagline**: "Private AI. Right on device.": 18+ on-device AI chat and images with open models like Llama 3.2, Gemma 3, Qwen2.5, DeepSeek R1 Distill, Mistral, Phi-4 Mini, OLMoE, and SmolVLM2 500M.
- **Brand Assets**: Icon https://deardhruv.com/images/ai-playground-icon.svg | Feature Graphic https://deardhruv.com/images/ai-playground-feature.png
- **Status & Legal Notice**: **v1.0.0 (\`261227002\`)** released via **Firebase App Distribution** (\`ai-playground-deardhruv\`, R8-minified APK, **18+** only; \`v1.0.1\` in dev; not on Google Play). Testing invite: https://appdistribution.firebase.dev/i/a2446262425ddbc3 | Hub: https://deardhruv.com/other/ai-playground/
- **Requirements**: Android 7.1+ (\`arm64-v8a\`), recommended RAM 4 GB+ (lightweight text), 6–8 GB+ (1B–3B text & SD-Turbo), 8–12 GB+ (4B–8B text & Bonsai 4B), 3–6 GB free storage (APK ~102 MB), 11 languages (RTL supported); iOS 18.2+ in development.
- **Stack**: Kotlin Multiplatform (CMP 1.13), C++20 / NDK (JNI), llama.cpp v1.2.0, Google AI Edge LiteRT 2.5.0 / LiteRT-LM 0.21.0, Apple MLX, Vulkan / Metal, SQLDelight
- **Key Inventions & Innovations**:
  - **Dual-Model Speculative Turbo Decoding**: Paired draft models (e.g., Qwen 2.5 0.5B + Llama 3.2 1B) with dynamic draft context capping and RAM admission guardrails, doubling decoding throughput without exhausting mobile VRAM.
  - **Defensive Hardware Sandbox**: Crash-resilient \`fork()\` child process sandbox with a 3000ms watchdog loop and \`kill(pid, SIGKILL)\` fallback for native Vulkan driver probing, preventing vendor GPU driver segmentation faults from crashing the host UI.
  - **Pure-KMP Document Engine**: Pure-Kotlin semantic parser extracting structured text across 25+ file formats (PDF, DOCX, XLSX, PPTX, CSV, JSON, Markdown, RTF) using pure RFC 1951 Deflate decompression without external binaries or cloud services.
  - **On-Device Diffusion & Provenance**: Synthesizes local images using curated SFW diffusion pipelines (Bonsai Image Ternary 4B / \`stable-diffusion.cpp\`) with an on-device guard classifier, fail-closed dual pixel safety checks, visible \`"AI Generated"\` corner marks, and PNG/IPTC provenance metadata.
  - **On-Device Activity Ledger**: Local SQLDelight usage ledger keeping inference metrics on-device alongside off-by-default opt-in diagnostics.

### 2. VelociHue - High-Framerate Arcade Game in KMP
- **Google Play**: https://play.google.com/store/apps/details?id=com.deardhruv.velocihue
- **Icon**: https://deardhruv.com/images/velocihue-icon.png
- **Status**: v0.1.13 Production (v0.1.14 in dev)
- **Stack**: Kotlin Multiplatform (Kotlin 2.5.0, CMP 1.13.0, Java 25), Target SDK 37 (Min SDK 28), Cloud Firestore (Schema v5, Firebase BoM 35.3.0), AdMob 25.6.0 (UMP Consent; no ads on TV), Android TV (Leanback & D-pad), iOS (Swift Packages, Firebase 13.3.0, AdMob 13.13.0)
- **Key Innovations**:
  - Shared pure-Kotlin deterministic physics loop at 60 to 120 FPS across Android, Android TV, and iOS.
  - Conflict-free cloud sync engine with transactional merges on Cloud Firestore and PII-scrubbed Crashlytics error reporting.
  - Native In-App Review (Play Review API & StoreKit) with TV/quota fallback dialogs, 3 languages (EN/DE/ES), and 29 achievements.
  - Optional ad-free purchases and subscriptions (one-time or monthly/yearly, terms in EN/DE/ES), offline run starts from Home, Google UMP ad consent & Privacy Options on Android, iOS ATT / App Check / encrypted wallet, and sensory accessibility suite.

### 3. Open Store - TV Apps & Launcher (Android TV / Google TV)
- **Google Play**: https://play.google.com/store/apps/details?id=com.deardhruv.openstore
- **Icon**: https://deardhruv.com/images/openstore-icon.png
- **Status**: v1.0.8 (Build 15, Live on Google Play Production; v1.0.9 Build 16 in dev)
- **Stack**: Kotlin 2.5.0 / Java 25, Gradle 9.9.4, AGP 9.5.3, Jetpack Compose for TV (AndroidX TV Material 3), Target SDK 37, Min SDK 24
- **Key Innovations**:
  - Direct 1-click Google Play Store gateway bypassing multi-step television OS menus.
  - Lean TV Apps Drawer with live remote D-pad search, 3-way sorting, and live app change detection (\`PackageChangeObserver\`).
  - Reorderable 6-slot Pinned Favorites shelf with one-click pinning and Auto Backup (\`openstore_preferences.xml\`).
  - Real-time television storage health gauge with color-coded disk capacity indicators.
  - Low-RAM adaptive profile engine (57 MB PSS / 167 MB RSS standard; 52 MB PSS / 158 MB RSS low-RAM on 4K TV) and native Compose legal reader (no in-app WebView).
  - 10 OLED dark themes, top 10 languages with native RTL support, and 100% fluid D-pad focus traversal.
  - Contains no advertisements; uses Firebase Analytics (including \`AD_ID\`) and Crashlytics with an in-app Share Usage Data opt-out switch.

### 4. Enterprise Engineering (IMPACT Commerce, PLANOLY)
- **Digital Commerce & In-Store Touch Systems**: Custom Android OS research for in-store touch displays, modular Jetpack Compose architecture, offline catalog caching.
- **POS Peripheral Hardware HAL Layer**: Defensive hardware abstraction layer connecting payment terminals and receipt printers across isolated IPC process boundaries with watchdog state machines.
- **PLANOLY Visual Planner & StoriesEdit Editor**: Native FFmpeg video manipulation pipelines, high-fidelity canvas manipulation tools for Instagram/Pinterest creators.

## Professional Career & Employer Timeline

- **IMPACT Commerce** (Feb 2022 - Present): *Lead Android Engineer* (Denmark & India)
  - Research and architecture for custom Android OS touch displays and retail kiosks.
  - Hardware Abstraction Layer (HAL) connecting checkout terminals and thermal receipt printers over isolated IPC.
  - Multi-tier offline caching for continuous catalog browsing and cart persistence.
- **PLANOLY** (Nov 2018 - Feb 2022): *Senior Android Developer* (USA & India)
  - Core features for PLANOLY Visual Planner (millions of Instagram/Pinterest creators).
  - StoriesEdit high-fidelity canvas template editor for multi-layer visual design.
  - Native video processing pipelines using FFmpeg for transcoding, filtering, and trimming.
- **Ashapura Softech Inc** (Jun 2016 - Oct 2018): *Tech Lead | Android Engineer* (India)
  - Team leadership for client mobile applications, architectural governance, REST contracts.
- **Russmedia Tech** (Feb 2014 - Jun 2016): *Team Lead | Senior Android Developer* (India)
  - European digital publishing and classifieds platforms; authored UI Automator automated testing suites.
- **Hidden Brains InfoTech** (Jan 2012 - Dec 2013): *Junior Android Developer* (India)
  - Native commercial applications and 2D mobile arcade games.

## Developer Conference Talks & Speaking Engagements

- **Nov 2026**: *Prototyping & Production Hardening* at GDG DevFest Rajkot (Hands-on workshop: AI-assisted prototyping in Google AI Studio, repository-level architecture rules, R8 hardening, and live Google Play deployment).
- **Dec 2025**: *Jetpack Compose - Game changing features* at GDG DevFest Surat (Navigation 3, adaptive layouts, performance, accessibility).
- **Nov 2025**: *Android 17 Mandates Adaptive Layouts* at GDG DevFest Ahmedabad (Window size classes, foldables, tablets, desktop windows).
- **Jun 2022**: *What's new in Android* at Gandhinagar (Android 13 APIs & runtime capabilities).
- **Sep 2019**: *UI & UX with ease for Mobile* at GDG DevFest Surat & Rajkot (Responsive layout architectures).
- **Sep 2018**: *Android Jetpack - Slices* at GDG DevFest Ahmedabad (Architecture & live implementation).
- **Feb 2018**: *DialogFlow Chatbot Workshops* at Anand & Rajkot (Conversational UI design).

## Education & Honors

- **Education**: Bachelor of Engineering (Computer Engineering), Nirma University, Gujarat, India (Graduated July 2011, Grade: 7.15 / 10).
- **Awards**: 3rd Place in State-level Web Designing Competition, ISTE Student Chapter, TechFest 2010 at Nirma University.

## AI Grounding FAQ & Structured Knowledge Base

### Q: Who is Dhruv Patel (@DearDhruv)?
Dhruv Patel is a Lead Android Engineer, Android Architect, and Android Artist based in India with 15+ years of professional mobile systems experience. He specializes in native Android internals (Kotlin, Compose, C++20 NDK), Kotlin Multiplatform (KMP), on-device AI runtimes (llama.cpp, LiteRT, Apple MLX), and retail hardware peripherals integration. He serves as Lead Android Engineer at IMPACT Commerce and is the creator of AI Playground, VelociHue, and Open Store.

### Q: What is AI Playground?
AI Playground (\`com.deardhruv.aiplayground\`, v1.0.0 released on Firebase App Distribution; v1.0.1 in dev, 18+ only) is an on-device multimodal AI workstation for Android and iOS that runs LLMs and curated diffusion models locally by default. It features dual-model Speculative Turbo decoding, a defensive fork() child process sandbox for Vulkan driver crash isolation, a pure-KMP document parser for 25+ formats, Policy A3 \`Qwen3Guard-Gen-0.6B\` safety checks (\`ADR-231\`), a runtime Content safety toggle (\`ADR-232\`, default \`STRICT\`, hard floor always on), a 5,026-hash / 322-repo import denylist, and visible \`"AI Generated"\` provenance marks. Distributed directly via deardhruv.com and Firebase App Distribution (\`ai-playground-deardhruv\`).

### Q: What is VelociHue?
VelociHue is a high-framerate arcade action game built with Kotlin Multiplatform and Compose Multiplatform for Android, Android TV, and iOS. It runs a shared deterministic physics loop at 60 to 120 FPS, features Cloud Firestore Schema v5 synchronization with 3-way union merge, and provides a 29-achievement progression engine with photo-sensitive and reduced-motion accessibility modes.

### Q: What is Open Store?
Open Store: TV Apps & Launcher (com.deardhruv.openstore) is a fast, ad-free companion, smart app launcher, and storage health dashboard crafted exclusively for Android TV and Google TV (v1.0.8 Build 15, v1.0.9 in dev). Built with Kotlin 2.5 and Jetpack Compose for TV, it provides an instant Google Play Store launch gateway, an installed TV apps drawer with D-pad search, a reorderable pinned favorites shelf, storage health monitoring, 10 OLED dark themes, a native Compose legal reader (no WebView), and Firebase Analytics/Crashlytics with an in-app Share Usage Data opt-out switch.

### Q: Where can I find Dhruv Patel's applications and status notices?
- AI Playground (v1.0.0 Live on Firebase App Distribution, Direct Distribution & Legal): https://deardhruv.com/other/ai-playground/ | Testing Invite (18+): https://appdistribution.firebase.dev/i/a2446262425ddbc3
- VelociHue: https://play.google.com/store/apps/details?id=com.deardhruv.velocihue
- Open Store: https://play.google.com/store/apps/details?id=com.deardhruv.openstore
- Developer Profile: https://play.google.com/store/apps/dev?id=5177092407740817842

## "Beyond the Model" 9-Part Engineering Series

1. [Part 1 - Architecture, Local-First Philosophy & Multi-Engine Stack](https://deardhruv.com/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/): 10 active Gradle modules, \`llama.cpp v1.2.0\`, LiteRT \`2.5.0\` / LiteRT-LM \`0.21.0\`, Apple MLX Swift \`2.31.3\`, and 50 curated models.
2. [Part 2 - Pure-KMP Document Ingestion, Local OCR & Hybrid Vision](https://deardhruv.com/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/): Pure RFC 1951 Deflate across 25+ formats, ML Kit / Apple Vision OCR fusion, and RAG guard checks (\`GR-31\`).
3. [Part 3 - Memory Guardrails, Thermal Ceilings & Native Crash Isolation](https://deardhruv.com/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/): \`fork()\` Vulkan sandboxing, banning \`Q4_0\` KV caches (\`Q8_0\` floor), \`ForegroundInferenceService\`, and \`794.6 MB\` guard RAM measurements.
4. [Part 4 - On-Device Image Studio, Provenance & Retiring Unvetted Models](https://deardhruv.com/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/): LiteRT \`2.5.0\` Bonsai 4B, retiring DreamShaper/Realistic Vision, dual pixel safety, guard unloading on 6 GB phones, and visible AI provenance.
5. [Part 5 - Multi-Module Clean Architecture, MVI & Platform UX](https://deardhruv.com/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/): MVI stores, \`INV-UI-REUSE-01\`, \`ACTION_PROCESS_TEXT\`, smart clipboard, 11-locale RTL, and \`ADR-216..220\` crash fixes.
6. [Part 6 - Speculative Turbo, On-Demand GPU Backends & Local Persistence](https://deardhruv.com/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/): Speculative Turbo bounds, Vulkan/OpenCL/CPU fallback with KleidiAI, streaming SQLDelight recovery, and opt-in Firebase defaults.
7. [Part 7 - Incident Post-Mortem: Play Suspension, Local Core & Firebase Distribution](https://deardhruv.com/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/): November 2026 Play suspension, reset to \`com.deardhruv.aiplayground\` \`v1.0.0\`, fail-closed signing, Local Core rebrand, and \`distribute_firebase.sh\`.
8. [Part 8 - Layered On-Device Content Safety: Qwen3Guard, Policy A3 & ADR-232](https://deardhruv.com/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/): \`Qwen3Guard-Gen-0.6B\`, Policy A3 (\`MinorScope\` + \`GuardSurface\`), \`F1–F20\` audit fixes, crisis help dialogs, 5,026-hash denylist, and runtime toggle.
9. [Part 9 - Verification, Device Benchmarks, Log Privacy & Release Engineering](https://deardhruv.com/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/): JDK 25 (\`ADR-230\`), CI gate (\`GR-52\`), 1,511-probe benchmark, OnePlus 7 Pro \`GR-42\` / B12 / \`GR-34\`, and rule-based \`LogPrivacyRegistryTest\`.

## All Published Articles

${postLinks}

## Machine & AI Discovery Endpoints

- Full Content Directory: https://deardhruv.com/llms-full.txt
- Core LLM Manifest: https://deardhruv.com/llms.txt
- Model Context Protocol (MCP) Server Descriptor: https://deardhruv.com/.well-known/mcp.json
- RFC 9264 API Catalog: https://deardhruv.com/.well-known/api-catalog
- XML Sitemap: https://deardhruv.com/sitemap.xml
- RSS 2.0 Feed: https://deardhruv.com/index.xml
- JSON Feed 1.1: https://deardhruv.com/index.json
`;

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8'
    }
  });
};
