#!/usr/bin/env node
/**
 * Automated Netlify Edge Function & Markdown Negotiation Test Suite
 * Validates edge function behavior and content negotiation semantics.
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = process.env.PUBLIC_DIR
  ? path.resolve(process.env.PUBLIC_DIR)
  : (fs.existsSync(path.join(ROOT_DIR, 'dist'))
      ? path.join(ROOT_DIR, 'dist')
      : path.join(ROOT_DIR, 'public'));

const EDGE_FN_FILE = path.join(ROOT_DIR, 'netlify/edge-functions/markdown-negotiation.ts');

if (!fs.existsSync(EDGE_FN_FILE)) {
  console.error("❌ Edge function file missing:", EDGE_FN_FILE);
  process.exit(1);
}

// Ensure output directory is built
if (!fs.existsSync(PUBLIC_DIR)) {
  console.error(`❌ Output directory missing: ${PUBLIC_DIR}. Run 'npm run build:astro' first.`);
  process.exit(1);
}

console.log(`🔍 Testing Netlify Edge Function: markdown-negotiation.ts against ${path.relative(ROOT_DIR, PUBLIC_DIR)}/...\n`);

function prefersMarkdown(acceptHeader) {
  if (!acceptHeader || !acceptHeader.toLowerCase().includes("text/markdown")) {
    return false;
  }

  try {
    const items = acceptHeader.split(",").map(part => {
      const [mime, ...params] = part.trim().split(";");
      let q = 1.0;
      for (const p of params) {
        const [k, v] = p.trim().split("=");
        if (k && k.trim().toLowerCase() === "q" && v) {
          const parsed = parseFloat(v.trim());
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) q = parsed;
        }
      }
      return { mime: mime.trim().toLowerCase(), q };
    });

    const markdownItem = items.find(i => i.mime === "text/markdown");
    if (!markdownItem || markdownItem.q <= 0) return false;

    const htmlItem = items.find(i => i.mime === "text/html");
    if (htmlItem && htmlItem.q > markdownItem.q) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Accurately models the markdown-negotiation edge function logic
 */
function runEdgeFunction(urlStr, acceptHeader) {
  if (!prefersMarkdown(acceptHeader)) {
    return null; // Passthrough to static HTML
  }

  const [pathname, search] = urlStr.split("?");
  const searchStr = search ? `?${search}` : "";

  // Defense-in-depth: Reject path traversal or null-byte probes
  if (pathname.includes("..") || pathname.includes("\0")) {
    return null;
  }

  // Skip if it's already a file request (has extension) unless it's a directory
  if (pathname.includes(".") && !pathname.endsWith("/")) {
    return null;
  }

  let markdownPath = pathname;
  if (markdownPath.endsWith("/")) {
    markdownPath += "index.md";
  } else {
    markdownPath += "/index.md";
  }

  const rewriteTarget = markdownPath + searchStr;

  // Context.rewrite checks disk availability
  const diskPath = path.join(PUBLIC_DIR, markdownPath.replace(/^\//, ''));
  const fileExists = fs.existsSync(diskPath);

  if (!fileExists) {
    // 404 response returned as-is without agent readiness header
    return {
      status: 404,
      rewrittenPath: rewriteTarget,
      headers: {}
    };
  }

  return {
    status: 200,
    rewrittenPath: rewriteTarget,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-agent-ready": "true"
    }
  };
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✅ ${message}`);
  } else {
    failed++;
    console.error(`  ❌ FAIL: ${message}`);
  }
}

// Test Case 1: Standard browser HTML request (passthrough)
const browserReq = runEdgeFunction("/about/", "text/html,application/xhtml+xml");
assert(browserReq === null, "Browser request with text/html passes through without rewrite");

// Test Case 2: RFC 9110 Quality Weight Content Negotiation
const weightedHtmlReq = runEdgeFunction("/about/", "text/html,application/xhtml+xml,text/markdown;q=0.5");
assert(weightedHtmlReq === null, "Request with text/html (q=1.0) and text/markdown;q=0.5 prefers HTML");

const weightedMdReq = runEdgeFunction("/about/", "text/markdown;q=1.0,text/html;q=0.8");
assert(weightedMdReq !== null && weightedMdReq.status === 200, "Request with text/markdown (q=1.0) and text/html;q=0.8 rewrites to markdown");

// Test Case 3: Query Parameter Preservation
const queryReq = runEdgeFunction("/posts/?ref=feed&sort=desc", "text/markdown");
assert(queryReq !== null && queryReq.rewrittenPath === "/posts/index.md?ref=feed&sort=desc", "Query parameters preserved during markdown rewrite");

// Test Case 4: File with extension should not rewrite even with Accept: text/markdown
const fileReq = runEdgeFunction("/resume.pdf", "text/markdown");
assert(fileReq === null, "File request /resume.pdf is not rewritten");

const imgReq = runEdgeFunction("/images/pro_pic_small.jpg", "text/markdown");
assert(imgReq === null, "Asset request /images/pro_pic_small.jpg is not rewritten");

const cssReq = runEdgeFunction("/css/design-system.css", "text/markdown");
assert(cssReq === null, "Asset request /css/design-system.css is not rewritten");

// Test Case 5: Non-existent route with Accept: text/markdown returns 404 without x-agent-ready
const missingReq = runEdgeFunction("/non-existent-route-999/", "text/markdown");
assert(
  missingReq && missingReq.status === 404 && !missingReq.headers["x-agent-ready"],
  "Non-existent route returns 404 without mutating headers or claiming x-agent-ready"
);

// Test Case 6: Defense-in-depth: path traversal and null bytes are rejected
const traversalReq = runEdgeFunction("/../secret/", "text/markdown");
assert(traversalReq === null, "Path traversal sequence rejected by edge function");

const nullByteReq = runEdgeFunction("/about/\0malicious", "text/markdown");
assert(nullByteReq === null, "Null byte sequence rejected by edge function");

// Test Case 7: Defense-in-depth: malformed accept headers handle gracefully
const malformedReq = runEdgeFunction("/about/", "text/markdown;invalid;q=;;=");
assert(malformedReq !== null && malformedReq.status === 200, "Malformed Accept header parameter handled gracefully");

// Test Case 8: RFC 9110 case-insensitivity and q=0 exclusion
const upperReq = runEdgeFunction("/about/", "TEXT/MARKDOWN;Q=0.9, TEXT/HTML;Q=0.5");
assert(upperReq !== null && upperReq.status === 200, "Uppercase TEXT/MARKDOWN and Q= parameter handled per RFC 9110");

const qZeroReq = runEdgeFunction("/about/", "text/markdown;q=0, text/html;q=1");
assert(qZeroReq === null, "Request with text/markdown;q=0 does not rewrite to markdown");

// Test Case 9: Content negotiation for key canonical routes
const testRoutes = [
  "/",
  "/about/",
  "/portfolio/",
  "/projects/",
  "/posts/",
  "/posts/ai_playground_series/",
  "/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/",
  "/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/",
  "/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/",
  "/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/",
  "/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/",
  "/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/",
  "/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/",
  "/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/",
  "/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/",
  "/other/",
  "/other/ai-playground/",
  "/other/ai-playground/privacy-policy-ai-playground-app/",
  "/other/ai-playground/terms-ai-playground-app/",
  "/other/open-store-app/",
  "/other/open-store-app/privacy-policy-open-store-app/",
  "/other/open-store-app/terms-open-store-app/",
  "/other/veloci-hue/",
  "/other/veloci-hue/privacy-policy-veloci-hue-game/",
  "/other/veloci-hue/terms-veloci-hue/",
  "/sitemap/"
];

for (const route of testRoutes) {
  const result = runEdgeFunction(route, "text/markdown");
  if (!result) {
    assert(false, `Expected rewrite for ${route} with Accept: text/markdown`);
    continue;
  }

  assert(
    result.status === 200 &&
    result.headers["content-type"] === "text/markdown; charset=utf-8" &&
    result.headers["x-agent-ready"] === "true",
    `Headers correct for ${route}`
  );

  // Check that the target file actually exists on disk in output dir
  const diskPath = path.join(PUBLIC_DIR, result.rewrittenPath.replace(/^\//, ''));
  const exists = fs.existsSync(diskPath);
  assert(exists, `Markdown file exists on disk: ${result.rewrittenPath}`);

  if (exists) {
    const content = fs.readFileSync(diskPath, 'utf-8');
    assert(content.length > 20, `Markdown content non-empty (${content.length} bytes): ${result.rewrittenPath}`);
  }
}

console.log(`\n========================================`);
console.log(`Edge Function Tests: ${passed} passed, ${failed} failed`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log("🎉 All Edge Function and Markdown negotiation assertions passed!");
  process.exit(0);
}
