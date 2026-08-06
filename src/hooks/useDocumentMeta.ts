// useDocumentMeta — updates <title>, meta description, canonical, OG tags
// while the SPA is running. Google (and increasingly other crawlers) execute
// JS and pick up post-hydration meta, so we mirror the server-side per-show
// meta (from api/show-page.ts) client-side on view changes.
import { useEffect } from 'react';

const SITE = 'https://musicaltheatrehistory.com';
const DEFAULT_TITLE = 'Musical Theatre History Database — Broadway shows & the people who made them';
const DEFAULT_DESC = 'Browse 900+ Broadway musicals as an interactive subway map, poster grid, or sortable database.';
const DEFAULT_OG = `${SITE}/og-default.png`;

interface Meta {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
}

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function useDocumentMeta(meta: Meta | null) {
  useEffect(() => {
    const title = meta?.title || DEFAULT_TITLE;
    const description = meta?.description || DEFAULT_DESC;
    const image = meta?.image || DEFAULT_OG;
    const url = meta?.url || `${SITE}${typeof window !== 'undefined' ? window.location.pathname : '/'}`;
    const type = meta?.type || 'website';

    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[property="og:type"]', 'content', type);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', image);
  }, [meta?.title, meta?.description, meta?.image, meta?.url, meta?.type]);
}
