// ListView — dense sortable table of shows.
// Editorial index style: display-serif titles, thin rules, tabular numerics.
import { useMemo } from 'react';
import type { BroadwayShow as Show } from '@johnhowrey/broadway-data';
import { useShowsQuery, useFilteredShows, typeLabel, type SortKey } from './filters';
import { FilterBar } from './FilterBar';
import { getCreatorColor } from '../../data';

interface Col {
  key: string;
  label: string;
  sort?: SortKey;
  sortAlt?: SortKey; // alternate sort direction on second click
  align?: 'left' | 'right';
  className?: string;
}

const COLS: Col[] = [
  { key: 'thumb', label: '' },
  { key: 'title', label: 'Title', sort: 'title:asc', sortAlt: 'title:desc' },
  { key: 'year', label: 'Year', sort: 'year:desc', sortAlt: 'year:asc', align: 'right' },
  { key: 'composer', label: 'Composer' },
  { key: 'director', label: 'Director' },
  { key: 'theatre', label: 'Theatre' },
  { key: 'perfs', label: 'Performances', sort: 'performances:desc', align: 'right' },
  { key: 'tony', label: 'Tony', sort: 'tony:desc', align: 'right' },
];

export function ListView({ onOpenShow }: { onOpenShow: (id: string) => void }) {
  const { q, set, reset } = useShowsQuery();
  const shows = useFilteredShows(q);
  const displayed = useMemo(() => shows.slice(0, 800), [shows]);

  const [sortKey, sortDir] = q.sort.split(':');

  const clickHeader = (col: Col) => {
    if (!col.sort) return;
    const [ck] = col.sort.split(':');
    if (ck === sortKey) {
      // toggle direction
      const newSort = sortDir === 'asc' ? `${ck}:desc` : `${ck}:asc`;
      set({ sort: newSort as SortKey });
    } else {
      set({ sort: (col.sortAlt || col.sort) as SortKey });
    }
  };

  return (
    <div className="sv-root">
      <FilterBar q={q} set={set} reset={reset} count={shows.length} />
      {displayed.length === 0 ? (
        <div className="sv-empty">
          <p>No shows match those filters.</p>
          <button onClick={reset}>Clear filters</button>
        </div>
      ) : (
        <div className="lv-table-wrap">
          <table className="lv-table">
            <thead>
              <tr>
                {COLS.map((c) => {
                  const active = c.sort && c.sort.split(':')[0] === sortKey;
                  return (
                    <th
                      key={c.key}
                      className={`lv-th${c.sort ? ' lv-th--sortable' : ''}${active ? ' lv-th--active' : ''}${c.align === 'right' ? ' lv-th--right' : ''}`}
                      onClick={c.sort ? () => clickHeader(c) : undefined}
                      aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                    >
                      {c.label}
                      {active && <span className="lv-th-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {displayed.map((s) => (
                <ShowRow key={s.id} show={s} onOpen={onOpenShow} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {shows.length > displayed.length && (
        <div className="sv-more">Showing first {displayed.length.toLocaleString()} of {shows.length.toLocaleString()} — refine filters to narrow down.</div>
      )}
    </div>
  );
}

function ShowRow({ show, onOpen }: { show: Show; onOpen: (id: string) => void }) {
  const composerColor = show.composer ? getCreatorColor(show.composer) : null;
  return (
    <tr className="lv-row" onClick={() => onOpen(show.id)}>
      <td className="lv-td lv-td--thumb">
        {show.thumbnail ? (
          <img src={show.thumbnail} alt="" loading="lazy" />
        ) : (
          <span className="lv-td-nothumb">{show.title.charAt(0)}</span>
        )}
      </td>
      <td className="lv-td lv-td--title">
        <span className="lv-title">{show.title}</span>
        {show.wonBestMusical && <span className="lv-flag">★</span>}
        {show.type !== 'musical' && <span className="lv-type">{typeLabel(show.type)}</span>}
      </td>
      <td className="lv-td lv-td--right">{show.year}</td>
      <td className="lv-td">
        {show.composer && (
          <span className="lv-creator">
            {composerColor && <span className="lv-dot" style={{ background: composerColor }} />}
            {show.composer}
          </span>
        )}
      </td>
      <td className="lv-td">{show.director || ''}</td>
      <td className="lv-td lv-td--dim">{show.theatre || ''}</td>
      <td className="lv-td lv-td--right lv-td--num">{show.performances ? show.performances.toLocaleString() : ''}</td>
      <td className="lv-td lv-td--right lv-td--num">{show.tonyWins || ''}</td>
    </tr>
  );
}
