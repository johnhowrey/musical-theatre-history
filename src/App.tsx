import BroadwayMap from './components/BroadwayMap';
import MapV2 from './components/v2/MapV2';
import Shell from './components/Shell';
import Changelog from './components/Changelog';

// /          — Shell wrapping the current view. Shell reads pathname to pick.
// /grid      — Shell in grid-view mode.
// /list      — Shell in list-view mode.
// /v1        — original v1 map, kept as backup.
// /v2        — raw v2 map (no shell); iOS WKWebView uses this.
// /changelog — user-facing history of what's shipped.
export default function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (path === '/v2' || path.startsWith('/v2/')) return <MapV2 />;
  if (path === '/v1' || path.startsWith('/v1/')) return <BroadwayMap />;
  if (path === '/changelog' || path.startsWith('/changelog/')) return <Changelog />;
  // Shell handles /, /grid, /list itself.
  return <Shell />;
}
