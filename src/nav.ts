// nav.ts — canonical URL helpers.
//
// A show has TWO valid URLs:
//   /show/{id}          — canonical (SEO / shares); shows over the map view
//   {view}?show={id}    — internal (grid/list open the same show as an overlay
//                         without leaving the view)
//
// Everything that opens a show goes through openShow(). Everything that reads
// the currently-selected show reads readSelectedShow(). This keeps the URL
// form consistent across the app.

export function readSelectedShow(): string | null {
  if (typeof window === 'undefined') return null;
  const p = window.location.pathname;
  if (p.startsWith('/show/')) {
    const id = p.slice('/show/'.length).replace(/\/$/, '');
    return id || null;
  }
  return new URLSearchParams(window.location.search).get('show');
}

export function readSelectedCreator(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('creator');
}

/** Pick a URL for opening a show. Preserves the current view when the user
 *  is on grid/list (so opening a show doesn't kick them back to the map). */
export function urlForShow(id: string): string {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (path === '/grid' || path.startsWith('/grid/')) return `/grid?show=${encodeURIComponent(id)}`;
  if (path === '/list' || path.startsWith('/list/')) return `/list?show=${encodeURIComponent(id)}`;
  // Map view (default): use canonical /show/{id}.
  return `/show/${encodeURIComponent(id)}`;
}

export function openShow(id: string): void {
  const url = urlForShow(id);
  window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function openCreator(name: string): void {
  // Creator overlay always uses ?creator= on the current view (no canonical
  // creator route yet).
  const path = window.location.pathname;
  const isShowPath = path.startsWith('/show/');
  const base = isShowPath ? '/' : path;
  const url = `${base}?creator=${encodeURIComponent(name)}`;
  window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** Close the current overlay (both ?show= and /show/{id} + ?creator=). */
export function closeOverlay(): void {
  const path = window.location.pathname;
  const p = new URLSearchParams(window.location.search);
  p.delete('show');
  p.delete('creator');
  const qs = p.toString();
  // Bounce /show/{id} back to home when closing.
  const base = path.startsWith('/show/') ? '/' : path;
  const url = `${base}${qs ? '?' + qs : ''}`;
  window.history.pushState(null, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
