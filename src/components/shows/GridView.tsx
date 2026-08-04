// GridView — poster tile grid of shows.
// Shows with thumbnails get image-forward cards; shows without get a
// deliberately typographic "type poster" fallback using their primary
// creator's line color.
import { useMemo } from 'react';
import type { BroadwayShow as Show } from '@johnhowrey/broadway-data';
import { useShowsQuery, useFilteredShows, typeLabel } from './filters';
import { FilterBar } from './FilterBar';
import { getCreatorColor } from '../../data';

function primaryCreator(s: Show): string | undefined {
  return s.composer || s.lyricist || s.bookWriter || s.director;
}

function ShowTile({ show, onOpen }: { show: Show; onOpen: (id: string) => void }) {
  const creator = primaryCreator(show);
  const color = (creator && getCreatorColor(creator)) || '#1A1A1A';
  const thumb = show.thumbnail;
  return (
    <button
      className="gv-tile"
      onClick={() => onOpen(show.id)}
      style={{ ['--c' as string]: color }}
    >
      <div className="gv-tile-media" data-has-image={thumb ? 'yes' : 'no'} style={{ backgroundColor: color }}>
        {thumb ? (
          <img src={thumb} alt={show.title} loading="lazy" />
        ) : (
          <span className="gv-tile-typoposter">{show.title}</span>
        )}
        {show.wonBestMusical && <span className="gv-tile-badge">Best Musical</span>}
      </div>
      <div className="gv-tile-body">
        <div className="gv-tile-year">{show.year}</div>
        <div className="gv-tile-title">{show.title}</div>
        {creator && (
          <div className="gv-tile-creator">
            <span className="gv-dot" style={{ background: color }} />
            {creator}
          </div>
        )}
      </div>
    </button>
  );
}

export function GridView({ onOpenShow }: { onOpenShow: (id: string) => void }) {
  const { q, set, reset } = useShowsQuery();
  const shows = useFilteredShows(q);
  const displayed = useMemo(() => shows.slice(0, 600), [shows]); // safety cap

  return (
    <div className="sv-root">
      <FilterBar q={q} set={set} reset={reset} count={shows.length} />
      {displayed.length === 0 ? (
        <div className="sv-empty">
          <p>No shows match those filters.</p>
          <button onClick={reset}>Clear filters</button>
        </div>
      ) : (
        <div className="gv-grid">
          {displayed.map((s) => (
            <ShowTile key={s.id} show={s} onOpen={onOpenShow} />
          ))}
        </div>
      )}
      {shows.length > displayed.length && (
        <div className="sv-more">Showing first {displayed.length.toLocaleString()} of {shows.length.toLocaleString()} — refine filters to narrow down.</div>
      )}
    </div>
  );
}

export function _ignore() { return typeLabel; }
