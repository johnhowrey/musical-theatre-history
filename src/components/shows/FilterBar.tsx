// FilterBar — persistent filter + sort bar shared by Grid & List views.
// Editorial styling; matches the site's cream/ink aesthetic.
import {
  FACET_ERAS, FACET_DECADES, FACET_TYPES, typeLabel,
  type ShowsQuery, type SortKey,
} from './filters';

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: 'year:desc', label: 'Year — newest' },
  { key: 'year:asc', label: 'Year — oldest' },
  { key: 'title:asc', label: 'Title A → Z' },
  { key: 'title:desc', label: 'Title Z → A' },
  { key: 'performances:desc', label: 'Longest running' },
  { key: 'tony:desc', label: 'Most Tony wins' },
];

export function FilterBar({
  q, set, reset, count,
}: {
  q: ShowsQuery;
  set: (patch: Partial<ShowsQuery>) => void;
  reset: () => void;
  count: number;
}) {
  const hasFilters = q.q || q.era || q.decade || q.type || q.award || q.running;
  return (
    <div className="fb">
      <div className="fb-row fb-row--search">
        <input
          type="search"
          className="fb-search"
          placeholder="Search titles, composers, directors…"
          value={q.q}
          onChange={(e) => set({ q: e.target.value })}
          aria-label="Search shows"
        />
        <div className="fb-count">
          {count.toLocaleString()} <span>show{count === 1 ? '' : 's'}</span>
        </div>
      </div>
      <div className="fb-row fb-row--facets">
        <label className="fb-field">
          <span>Era</span>
          <select value={q.era} onChange={(e) => set({ era: e.target.value })}>
            <option value="">All</option>
            {FACET_ERAS.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </label>
        <label className="fb-field">
          <span>Decade</span>
          <select value={q.decade} onChange={(e) => set({ decade: e.target.value })}>
            <option value="">All</option>
            {FACET_DECADES.map((d) => (
              <option key={d} value={String(d)}>{d}s</option>
            ))}
          </select>
        </label>
        <label className="fb-field">
          <span>Type</span>
          <select value={q.type} onChange={(e) => set({ type: e.target.value })}>
            <option value="">All</option>
            {FACET_TYPES.map((t) => (
              <option key={t} value={t}>{typeLabel(t)}</option>
            ))}
          </select>
        </label>
        <label className="fb-field">
          <span>Award</span>
          <select value={q.award} onChange={(e) => set({ award: e.target.value as any })}>
            <option value="">Any</option>
            <option value="best">Best Musical</option>
            <option value="pulitzer">Pulitzer</option>
            <option value="tony">Any Tony win</option>
          </select>
        </label>
        <label className="fb-check">
          <input
            type="checkbox"
            checked={q.running}
            onChange={(e) => set({ running: e.target.checked })}
          />
          <span>Running now</span>
        </label>
        <div className="fb-spring" />
        <label className="fb-field fb-field--sort">
          <span>Sort</span>
          <select value={q.sort} onChange={(e) => set({ sort: e.target.value as SortKey })}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button className="fb-reset" onClick={reset} aria-label="Clear all filters">
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
