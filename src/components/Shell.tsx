// Shell — v1 header + nav frame wrapping the current view.
// The site is a Broadway musical database with three views on the same data:
//   /       — map view (default)
//   /grid   — poster grid
//   /list   — sortable table
// Show/creator clicks open modals via URL params (?show= / ?creator=),
// which v2 map + grid + list all listen to via popstate.
import { useCallback, useEffect, useState } from 'react';
import MapV2 from './v2/MapV2';
import SearchBar from './map/SearchBar';
import PeopleDirectory from './map/PeopleDirectory';
import StatsOverlay from './map/StatsOverlay';
import { mapShows, mapCreators } from '../data';
import type { MapShow } from '../data';
import { GridView } from './shows/GridView';
import { ListView } from './shows/ListView';
import { OverlayHost } from './shows/OverlayHost';
import './shows/shows-view.css';
import './v2/show-page.css';
import './v2/v2-panels.css';

type Modal = null | 'people' | 'stats';
type View = 'map' | 'grid' | 'list';

function navTo(qs: string) {
  const url = `${window.location.pathname}?${qs}`;
  window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
const openShow = (id: string) => navTo(`show=${encodeURIComponent(id)}`);
const openCreator = (name: string) => navTo(`creator=${encodeURIComponent(name)}`);

function readView(): View {
  if (typeof window === 'undefined') return 'map';
  const p = window.location.pathname;
  if (p === '/grid' || p.startsWith('/grid/')) return 'grid';
  if (p === '/list' || p.startsWith('/list/')) return 'list';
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
          shows={mapShows}
          creators={mapCreators}
          onSelectShow={onSearchShow}
          onSelectCreator={openCreator}
        />
      </div>
      <div className="shell-main">
        {view === 'map' && <MapV2 />}
        {view === 'grid' && <GridView onOpenShow={openShow} />}
        {view === 'list' && <ListView onOpenShow={openShow} />}
      </div>
      {view !== 'map' && <OverlayHost />}
      {modal === 'people' && (
        <PeopleDirectory
          onCreatorClick={(name) => { setModal(null); openCreator(name); }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'stats' && (
        <StatsOverlay
          onClose={() => setModal(null)}
          onShowClick={(name) => {
            setModal(null);
            const s = mapShows.find(m => m.name === name);
            if (s) openShow(s.id);
          }}
          favorites={new Set()}
        />
      )}
    </div>
  );
}
