import type { APIRoute } from 'astro';

const SITE_URL = 'https://deardhruv.com';

const routes = [
  { path: '/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'weekly', priority: '1.0' },
  { path: '/portfolio/', lastmod: '2026-12-31T17:24:41+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/projects/', lastmod: '2026-12-28T17:11:31+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/posts/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'weekly', priority: '0.9' },
  { path: '/posts/ai_playground_series/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'weekly', priority: '0.85' },
  { path: '/posts/ai_playground_series/01-i-wanted-the-model-to-stay-on-the-phone/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/02-the-day-a-chat-box-became-a-document-engine/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/03-the-model-was-fine-the-phone-wasnt/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/04-i-put-an-image-generator-inside-the-phone/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/05-at-some-point-i-stopped-building-a-chat-app/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/06-pushing-mobile-hardware-to-the-edge/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/07-the-suspension-and-the-relaunch-as-local-core/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/08-layered-on-device-content-safety-and-guard-policy-a3/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/posts/ai_playground_series/09-testing-benchmarks-and-shipping-outside-the-store/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/about/', lastmod: '2026-12-28T16:58:32+05:30', changefreq: 'monthly', priority: '0.8' },
  { path: '/sitemap/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'monthly', priority: '0.5' },
  { path: '/other/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/ai-playground/', lastmod: '2026-12-31T17:24:41+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/ai-playground/privacy-policy-ai-playground-app/', lastmod: '2026-12-27T18:23:04+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/ai-playground/terms-ai-playground-app/', lastmod: '2026-12-28T16:58:32+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/open-store-app/', lastmod: '2026-12-31T17:24:41+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/open-store-app/privacy-policy-open-store-app/', lastmod: '2026-12-27T01:17:29+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/open-store-app/terms-open-store-app/', lastmod: '2026-11-11T18:37:40+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/veloci-hue/', lastmod: '2027-01-02T16:30:00+05:30', changefreq: 'yearly', priority: '0.4' },
  { path: '/other/veloci-hue/privacy-policy-veloci-hue-game/', lastmod: '2026-12-30T23:11:01+05:30', changefreq: 'yearly', priority: '0.3' },
  { path: '/other/veloci-hue/terms-veloci-hue/', lastmod: '2027-01-01T11:38:03+05:30', changefreq: 'yearly', priority: '0.3' }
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
