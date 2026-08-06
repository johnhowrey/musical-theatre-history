// api/sitemap.ts — generates sitemap.xml on request from the current SHOWS list.
// Vercel rewrite maps /sitemap.xml → /api/sitemap so search engines fetch a
// live sitemap that always reflects the latest catalogue.
import { SHOWS } from '@johnhowrey/broadway-data';

type Res = { status: (n: number) => Res; setHeader: (k: string, v: string) => void; send: (b: string) => void };

const SITE = 'https://musicaltheatrehistory.com';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function handler(_req: unknown, res: Res) {
  const today = new Date().toISOString().slice(0, 10);
  const urls: string[] = [];

  // Top-level views.
  for (const p of ['/', '/grid', '/list', '/changelog']) {
    urls.push(
      `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
    );
  }

  // Every show.
  for (const s of SHOWS) {
    const loc = `${SITE}/show/${esc(s.id)}`;
    urls.push(
      `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
