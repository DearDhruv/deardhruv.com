import type { APIRoute } from 'astro';

const SITE_URL = 'https://deardhruv.com';

const routes = [
  { path: '/', lastmod: '2026-12-28T14:21:00+05:30', changefreq: 'weekly', priority: '1.0' },
  { path: '/portfolio/', lastmod: '2026-12-28T14:21:00+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/projects/', lastmod: '2026-12-28T14:21:00+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/posts/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/posts/ai_playground_series/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'weekly', priority: '0.85' },
  { path: '/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/', lastmod: '2026-12-28T15:05:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/about/', lastmod: '2026-12-28T14:58:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/sitemap/', lastmod: '2026-11-11T18:30:00+05:30', changefreq: 'monthly', priority: '0.5' },
  { path: '/other/', lastmod: '2026-12-28T14:58:00+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/ai-playground/', lastmod: '2026-12-28T14:21:00+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/ai-playground/privacy-policy-ai-playground-app/', lastmod: '2026-12-27T17:50:00+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/ai-playground/terms-ai-playground-app/', lastmod: '2026-12-27T17:50:00+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/open-store-app/', lastmod: '2026-12-28T14:58:00+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/open-store-app/privacy-policy-open-store-app/', lastmod: '2026-11-11T18:30:00+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/open-store-app/terms-open-store-app/', lastmod: '2026-11-11T18:30:00+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/veloci-hue/', lastmod: '2026-04-19T00:00:00+00:00', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/veloci-hue/privacy-policy-veloci-hue-game/', lastmod: '2026-04-19T00:00:00+00:00', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/veloci-hue/terms-veloci-hue/', lastmod: '2026-04-19T00:00:00+00:00', changefreq: 'yearly', priority: '0.3' }
];

export const GET: APIRoute = () => {
  const xml = `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${routes.map(r => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};
