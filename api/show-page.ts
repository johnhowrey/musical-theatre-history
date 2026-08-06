// api/show-page.ts — serves per-show HTML for /show/:id URLs.
// Returns the standard SPA shell BUT with meta tags rewritten for the specific
// show so social scrapers (iMessage / Slack / Twitter / Facebook / Google Bot
// pre-render) see a proper title, description, og:image, and canonical URL.
// Real browsers hit this too; the SPA then reads window.location.pathname and
// opens the ShowPage overlay for that show.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SHOWS } from '@johnhowrey/broadway-data';

type Req = { method?: string; query?: Record<string, string | undefined>; url?: string };
type Res = {
  status: (n: number) => Res;
  setHeader: (k: string, v: string) => void;
  send: (body: string) => void;
};

const SITE = 'https://musicaltheatrehistory.com';
const DEFAULT_OG = `${SITE}/og-default.png`;

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function truncate(s: string, max = 200): string {
  if (s.length <= max) return s;
  return s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

let SHELL_HTML: string | null = null;
function getShell(): string {
  if (SHELL_HTML) return SHELL_HTML;
  // Vite outputs index.html into dist/. Vercel serverless functions run
  // alongside the dist output.
  const candidates = [
    join(process.cwd(), 'public', 'index.html'),
    join(process.cwd(), 'dist', 'index.html'),
    join(process.cwd(), 'index.html'),
  ];
  for (const p of candidates) {
    try { SHELL_HTML = readFileSync(p, 'utf8'); return SHELL_HTML; } catch { /* try next */ }
  }
  // Last resort — a minimal shell so the SPA still boots.
  SHELL_HTML = '<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Musical Theatre History Database</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>';
  return SHELL_HTML;
}

export default function handler(req: Req, res: Res) {
  const id = req.query?.id || '';
  const show = SHOWS.find(s => s.id === id);

  const title = show
    ? `${show.title}${show.year ? ` (${show.year})` : ''} — Musical Theatre History Database`
    : 'Show not found — Musical Theatre History Database';
  const description = show
    ? truncate(
        show.description || show.synopsis ||
        [
          show.composer && `Music by ${show.composer}`,
          show.director && `directed by ${show.director}`,
          show.theatre && `at ${show.theatre}`,
          show.year && `(${show.year})`,
        ].filter(Boolean).join(', ') ||
        `A Broadway ${show.type || 'production'}.`
      )
    : 'This show is not in the database.';
  const image = (show?.thumbnail) || DEFAULT_OG;
  const canonical = show ? `${SITE}/show/${show.id}` : `${SITE}/`;

  let html = getShell();

  // Rewrite the meta tags. We match tags by property/name so we don't rely on
  // specific whitespace/order in the source file.
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}">`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(canonical)}">`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}">`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}">`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(canonical)}">`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(image)}">`)
    .replace(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="article">`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}">`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(description)}">`)
    .replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(image)}">`);

  // JSON-LD structured data for Google Knowledge Graph.
  if (show) {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'TheaterEvent',
      name: show.title,
      startDate: show.openingDate || `${show.year}-01-01`,
      ...(show.closingDate ? { endDate: show.closingDate } : {}),
      location: show.theatre
        ? { '@type': 'PerformingArtsTheater', name: show.theatre }
        : undefined,
      description,
      image: image,
      url: canonical,
      ...(show.composer ? { composer: { '@type': 'Person', name: show.composer } } : {}),
      ...(show.director ? { director: { '@type': 'Person', name: show.director } } : {}),
    };
    const ldTag = `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
    html = html.replace('</head>', `  ${ldTag}\n  </head>`);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Cache per-show HTML at the edge for a day; SPA still hydrates fresh data.
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(show ? 200 : 404).send(html);
}
