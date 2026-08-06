// OverlayHost — renders ShowPage / CreatorPanel from URL params.
// Used by Grid and List views (map view renders its own inline). Reads the
// selected show from EITHER /show/{id} path (canonical, SEO) OR ?show= query.
import { useEffect, useState } from 'react';
import { SHOWS } from '@johnhowrey/broadway-data';
import { ShowPage } from '../v2/ShowPage';
import { CreatorPanel } from '../v2/panels';
import { readSelectedShow, readSelectedCreator, openShow, openCreator, closeOverlay } from '../../nav';

const CREDIT_FIELDS = ['composer', 'lyricist', 'bookWriter', 'director', 'choreographer'] as const;

function creatorShowsFor(name: string) {
  const n = name.toLowerCase();
  return SHOWS
    .filter(s => CREDIT_FIELDS.some(f => (s as any)[f]?.toLowerCase() === n))
    .sort((a, b) => a.year - b.year)
    .map(s => ({ id: s.id, title: s.title, year: s.year }));
}

export function OverlayHost() {
  const [selShow, setSelShow] = useState<string | null>(readSelectedShow);
  const [selCreator, setSelCreator] = useState<string | null>(readSelectedCreator);
  useEffect(() => {
    const on = () => {
      setSelShow(readSelectedShow());
      setSelCreator(readSelectedCreator());
    };
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  if (selCreator) {
    const shows = creatorShowsFor(selCreator);
    return (
      <>
        <div className="v2-backdrop" onClick={closeOverlay} />
        <CreatorPanel
          name={selCreator}
          shows={shows}
          onClose={closeOverlay}
          onShowClick={openShow}
        />
      </>
    );
  }

  if (selShow) {
    const s = SHOWS.find((x) => x.id === selShow);
    if (!s) return null;
    return (
      <ShowPage
        title={s.title}
        onClose={closeOverlay}
        onCreatorClick={openCreator}
        onNavShow={openShow}
        navs={[]}
      />
    );
  }
  return null;
}
