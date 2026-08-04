// filters.ts — URL-driven filter + sort state shared by Grid & List views.
// Filters and sort persist in the URL query string so the page is shareable
// and the browser back/forward buttons work naturally.
import { useEffect, useMemo, useState, useCallback } from 'react';
import { SHOWS, ERAS } from '@johnhowrey/broadway-data';
import type { BroadwayShow as Show } from '@johnhowrey/broadway-data';

export type SortKey =
  | 'year:desc'
  | 'year:asc'
  | 'title:asc'
  | 'title:desc'
  | 'performances:desc'
  | 'tony:desc';

export type Award = '' | 'best' | 'pulitzer' | 'tony';

export interface ShowsQuery {
  q: string;
  era: string;
  decade: string;   // '1970' = 1970-1979
  type: string;     // matches Show['type']
  award: Award;
  running: boolean;
  sort: SortKey;
}

const DEFAULTS: ShowsQuery = {
  q: '',
  era: '',
  decade: '',
  type: '',
  award: '',
  running: false,
  sort: 'year:desc',
};

const DECADES: number[] = (() => {
  const out: number[] = [];
  const min = Math.min(...SHOWS.map(s => s.year));
  const max = Math.max(...SHOWS.map(s => s.year));
  for (let d = Math.floor(min / 10) * 10; d <= max; d += 10) out.push(d);
  return out;
})();

const TYPES = ['musical', 'revival', 'revue', 'play-with-music', 'concert', 'special'] as const;

// -----------------------------------------------------------------------------

function readQuery(): ShowsQuery {
  if (typeof window === 'undefined') return DEFAULTS;
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get('q') || DEFAULTS.q,
    era: p.get('era') || DEFAULTS.era,
    decade: p.get('decade') || DEFAULTS.decade,
    type: p.get('type') || DEFAULTS.type,
    award: (p.get('award') as Award) || DEFAULTS.award,
    running: p.get('running') === 'true',
    sort: (p.get('sort') as SortKey) || DEFAULTS.sort,
  };
}

function writeQuery(q: Partial<ShowsQuery>, replace = true): void {
  if (typeof window === 'undefined') return;
  const p = new URLSearchParams(window.location.search);
  // Preserve ?show= / ?creator= but manage our filter/sort keys.
  const merged = { ...readQuery(), ...q };
  for (const [k, v] of Object.entries(merged)) {
    if (v === DEFAULTS[k as keyof ShowsQuery] || v === '' || v === false) {
      p.delete(k);
    } else {
      p.set(k, String(v));
    }
  }
  const qs = p.toString();
  const url = `${window.location.pathname}${qs ? '?' + qs : ''}`;
  if (replace) window.history.replaceState(null, '', url);
  else window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// -----------------------------------------------------------------------------

export function useShowsQuery() {
  const [state, setState] = useState<ShowsQuery>(readQuery);
  useEffect(() => {
    const on = () => setState(readQuery());
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  const set = useCallback((patch: Partial<ShowsQuery>) => {
    setState(prev => ({ ...prev, ...patch }));
    writeQuery(patch);
  }, []);
  const reset = useCallback(() => {
    setState(DEFAULTS);
    writeQuery(DEFAULTS);
  }, []);
  return { q: state, set, reset };
}

// -----------------------------------------------------------------------------

const stripArticle = (s: string) => s.replace(/^(The|A|An)\s+/i, '');

export function useFilteredShows(q: ShowsQuery): Show[] {
  return useMemo(() => {
    const qLower = q.q.toLowerCase().trim();
    let out = SHOWS.slice();
    if (q.type) out = out.filter(s => s.type === q.type);
    if (q.era) out = out.filter(s => s.era === q.era);
    if (q.decade) {
      const d = parseInt(q.decade, 10);
      out = out.filter(s => s.year >= d && s.year < d + 10);
    }
    if (q.award === 'best') out = out.filter(s => s.wonBestMusical);
    else if (q.award === 'pulitzer') out = out.filter(s => (s as any).pulitzer);
    else if (q.award === 'tony') out = out.filter(s => (s.tonyWins || 0) > 0);
    if (q.running) out = out.filter(s => s.closingDate === null || (s as any).status === 'running');
    if (qLower) {
      out = out.filter(s => {
        if (s.title.toLowerCase().includes(qLower)) return true;
        if ((s.altTitles || []).some(t => t.toLowerCase().includes(qLower))) return true;
        for (const f of ['composer', 'lyricist', 'bookWriter', 'director', 'choreographer'] as const) {
          const v = (s as any)[f] as string | undefined;
          if (v && v.toLowerCase().includes(qLower)) return true;
        }
        return false;
      });
    }
    // sort
    const [key, dir] = q.sort.split(':') as [string, 'asc' | 'desc'];
    const mult = dir === 'asc' ? 1 : -1;
    out.sort((a, b) => {
      if (key === 'year') return mult * (a.year - b.year);
      if (key === 'title') return mult * stripArticle(a.title).localeCompare(stripArticle(b.title));
      if (key === 'performances') return mult * ((a.performances || 0) - (b.performances || 0));
      if (key === 'tony') return mult * ((a.tonyWins || 0) - (b.tonyWins || 0));
      return 0;
    });
    return out;
  }, [q]);
}

// -----------------------------------------------------------------------------

export const FACET_ERAS = ERAS;
export const FACET_DECADES = DECADES;
export const FACET_TYPES = TYPES;

export function typeLabel(t: string): string {
  if (t === 'play-with-music') return 'Play with music';
  return t.charAt(0).toUpperCase() + t.slice(1);
}
