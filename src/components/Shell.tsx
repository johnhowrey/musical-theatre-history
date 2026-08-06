// Shell — v1 header + nav frame wrapping the current view.
// The site is a Broadway musical database with three views on the same data:
//   /       — map view (default)
//   /grid   — poster grid
//   /list   — sortable table
// Show/creator clicks open modals via URL params (?show= / ?creator=),
// which v2 map + grid + list all listen to via popstate.
import { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import MapV2 from './v2/MapV2';
import SearchBar from './map/SearchBar';
import { mapShows, mapCreators } from '../data';
import type { MapShow } from '../data';
import { openShow, openCreator } from '../nav';
import './shows/shows-view.css';
import './v2/show-page.css';
import './v2/v2-panels.css';

// Grid, List, OverlayHost, PeopleDirectory, StatsOverlay are lazy so their code
// (and the broadway-data chunk they pull in) doesn't ship in the initial bundle.
const GridView = lazy(() => import('./shows/GridView').then(m => ({ default: m.GridView })));
const ListView = lazy(() => import('./shows/ListView').then(m => ({ default: m.ListView })));
const OverlayHost = lazy(() => import('./shows/OverlayHost').then(m => ({ default: m.OverlayHost })));
const PeopleDirectory = lazy(() => import('./map/PeopleDirectory'));
const StatsOverlay = lazy(() => import('./map/StatsOverlay'));

type Modal = null | 'people' | 'stats';
type View = 'map' | 'grid' | 'list';

function ViewFallback() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh',
      color: 'rgba(26,26,26,0.5)', fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase',
    }}>Loading…</div>
  );
}

function readView(): View {
  if (typeof window === 'undefined') return 'map';
  const p = window.location.pathname;
  if (p === '/grid' || p.startsWith('/grid/')) return 'grid';
  if (p === '/list' || p.startsWith('/list/')) return 'list';
  // /show/{id} defaults to map view (with the ShowPage overlay on top).
  return 'map';
}

function goToView(v: View) {
  const path = v === 'map' ? '/' : `/${v}`;
  window.history.pushState(null, '', path + window.location.search);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export default function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [view, setView] = useState<View>(readView);

  useEffect(() => {
    const on = () => setView(readView());
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  const onRandom = useCallback(() => {
    setMenuOpen(false);
    const s = mapShows[Math.floor(Math.random() * mapShows.length)];
    if (s) openShow(s.id);
  }, []);

  const onSearchShow = useCallback((show: MapShow) => openShow(show.id), []);

  // Header SearchBar searches mapShows immediately, then upgrades to the FULL
  // database (~900 shows) once broadway-data has loaded — kept off the critical
  // render path so first paint doesn't wait for a 16MB chunk.
  const [searchShows, setSearchShows] = useState<MapShow[]>(mapShows);
  useEffect(() => {
    let alive = true;
    import('@johnhowrey/broadway-data').then((m) => {
      if (!alive) return;
      const known = new Set(mapShows.map((s) => s.id));
      const merged: MapShow[] = mapShows.slice();
      for (const s of m.SHOWS) {
        if (known.has(s.id)) continue;
        merged.push({ id: s.id, name: s.title, x: 0, y: 0, width: 0, height: 0 });
      }
      setSearchShows(merged);
    }).catch(() => { /* mapShows-only search still works */ });
    return () => { alive = false; };
  }, []);

  return (
    <div className="shell-app">
      <div className="map-header">
        <div className="header-nav">
          <h1>The Musical Theatre History Database</h1>
          <button className="header-menu-toggle" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            <span /><span /><span />
          </button>
          <div className={`header-nav-links${menuOpen ? ' open' : ''}`}>
            <div className="shell-viewswitch" role="tablist" aria-label="View">
              {(['map', 'grid', 'list'] as const).map(v => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  className={`shell-viewswitch-btn${view === v ? ' is-active' : ''}`}
                  onClick={() => { setMenuOpen(false); goToView(v); }}
                >{v === 'map' ? 'Map' : v === 'grid' ? 'Grid' : 'List'}</button>
              ))}
            </div>
            <button className="people-btn" onClick={() => { setModal('people'); setMenuOpen(false); }}>People</button>
            <button className="people-btn" onClick={() => { setModal('stats'); setMenuOpen(false); }}>Stats</button>
            <a className="people-btn" href="/changelog" onClick={() => setMenuOpen(false)}>What's new</a>
            <button className="header-action-btn" onClick={onRandom}>Random Show</button>
          </div>
        </div>
        <SearchBar
          shows={searchShows}
          creators={mapCreators}
          onSelectShow={onSearchShow}
          onSelectCreator={openCreator}
        />
      </div>
      <div className="shell-main">
        {view === 'map' && <MapV2 />}
        {view === 'grid' && (
          <Suspense fallback={<ViewFallback />}><GridView onOpenShow={openShow} /></Suspense>
        )}
        {view === 'list' && (
          <Suspense fallback={<ViewFallback />}><ListView onOpenShow={openShow} /></Suspense>
        )}
      </div>
      {view !== 'map' && (
        <Suspense fallback={null}><OverlayHost /></Suspense>
      )}
      {modal === 'people' && (
        <Suspense fallback={null}>
          <PeopleDirectory
            onCreatorClick={(name) => { setModal(null); openCreator(name); }}
            onClose={() => setModal(null)}
          />
        </Suspense>
      )}
      {modal === 'stats' && (
        <Suspense fallback={null}>
          <StatsOverlay
            onClose={() => setModal(null)}
            onShowClick={(name) => {
              setModal(null);
              const s = mapShows.find(m => m.name === name);
              if (s) openShow(s.id);
            }}
            favorites={new Set()}
          />
        </Suspense>
      )}
    </div>
  );
}
