// OverlayHost — renders ShowPage / CreatorPanel from URL params (?show, ?creator).
// Used by Grid and List views so clicking a station/creator opens the same
// full-page ShowPage / side-panel CreatorPanel the map uses.
// MapV2 renders its own overlays inline (it also computes prev/next navs from
// map geometry); this OverlayHost keeps navs empty since grid/list don't have
// a canonical "next on the line" ordering.
import { useEffect, useState, useCallback } from 'react';
import { SHOWS } from '@johnhowrey/broadway-data';
import { ShowPage } from '../v2/ShowPage';
import { CreatorPanel } from '../v2/panels';
import { getCreatorColor } from '../../data';

function readParams() {
  if (typeof window === 'undefined') return { show: null, creator: null };
  const p = new URLSearchParams(window.location.search);
  return { show: p.get('show'), creator: p.get('creator') };
}

function close() {
  const p = new URLSearchParams(window.location.search);
  p.delete('show');
  p.delete('creator');
  const qs = p.toString();
  const url = `${window.location.pathname}${qs ? '?' + qs : ''}`;
  window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function nav(kv: Record<string, string | null>) {
  const p = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(kv)) {
    if (v == null) p.delete(k);
    else p.set(k, v);
  }
  const qs = p.toString();
  window.history.pushState(null, '', `${window.location.pathname}${qs ? '?' + qs : ''}`);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const CREDIT_FIELDS = ['composer', 'lyricist', 'bookWriter', 'director', 'choreographer'] as const;

function creatorShowsFor(name: string) {
  const n = name.toLowerCase();
  return SHOWS
    .filter(s => CREDIT_FIELDS.some(f => (s as any)[f]?.toLowerCase() === n))
    .sort((a, b) => a.year - b.year)
    .map(s => ({ id: s.id, title: s.title, year: s.year }));
}

export function OverlayHost() {
  const [{ show, creator }, setParams] = useState(readParams);
  useEffect(() => {
    const on = () => setParams(readParams());
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  const openShow = useCallback((id: string) => nav({ show: id, creator: null }), []);
  const openCreator = useCallback((name: string) => nav({ creator: name, show: null }), []);

  if (creator) {
    const shows = creatorShowsFor(creator);
    // A dot for known creators; if the name isn't on the palette, CreatorPanel
    // still renders — just without a colored header.
    void getCreatorColor(creator);
    return (
      <>
        <div className="v2-backdrop" onClick={close} />
        <CreatorPanel
          name={creator}
          shows={shows}
          onClose={close}
          onShowClick={openShow}
        />
      </>
    );
  }

  if (show) {
    const s = SHOWS.find((x) => x.id === show);
    if (!s) return null;
    return (
      <ShowPage
        title={s.title}
        onClose={close}
        onCreatorClick={openCreator}
        onNavShow={openShow}
        navs={[]}
      />
    );
  }
  return null;
}
