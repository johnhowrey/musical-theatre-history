import { lazy, Suspense } from 'react';
import Shell from './components/Shell';
import NotFound from './components/NotFound';

// Route-level code splitting: the map (Shell) is the primary entry point and
// stays in the initial bundle; secondary routes load on demand.
const MapV2 = lazy(() => import('./components/v2/MapV2'));
const BroadwayMap = lazy(() => import('./components/BroadwayMap'));
const Changelog = lazy(() => import('./components/Changelog'));

function Fallback() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#FAF6E8',
      color: 'rgba(26,26,26,0.5)',
      fontSize: 14,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      fontFamily: "'ff-tisa-sans-web-pro', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    }}>Loading…</div>
  );
}

// Route table. Shell handles the three main views (/, /grid, /list) plus the
// canonical /show/:id per-show URLs (which social scrapers hit via
// api/show-page.ts serving proper meta tags; Shell then opens the ShowPage
// overlay on hydration).
export default function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';

  // Legacy / iOS-shell / static routes first (all lazy).
  if (path === '/v2' || path.startsWith('/v2/'))
    return <Suspense fallback={<Fallback />}><MapV2 /></Suspense>;
  if (path === '/v1' || path.startsWith('/v1/'))
    return <Suspense fallback={<Fallback />}><BroadwayMap /></Suspense>;
  if (path === '/changelog' || path.startsWith('/changelog/'))
    return <Suspense fallback={<Fallback />}><Changelog /></Suspense>;

  // Everything the Shell owns: home, grid, list, and canonical show URLs.
  if (
    path === '/' ||
    path === '/grid' || path.startsWith('/grid/') ||
    path === '/list' || path.startsWith('/list/') ||
    path.startsWith('/show/')
  ) return <Shell />;

  return <NotFound />;
}
