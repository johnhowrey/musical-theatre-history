// NotFound — 404 page for unknown routes.
export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      background: '#FAF6E8',
      color: '#1A1A1A',
      fontFamily: "'ff-tisa-sans-web-pro', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    }}>
      <div style={{ maxWidth: 520, textAlign: 'center' }}>
        <div style={{
          fontFamily: "'Fraunces', Georgia, serif",
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 0.9,
          letterSpacing: '-0.04em',
          margin: '0 0 8px',
          color: '#1A1A1A',
        }}>404</div>
        <h1 style={{
          fontFamily: "'Fraunces', Georgia, serif",
          fontWeight: 500,
          fontStyle: 'italic',
          fontSize: 28,
          margin: '0 0 24px',
          letterSpacing: '-0.01em',
        }}>Out of print</h1>
        <p style={{ fontSize: 17, lineHeight: 1.55, margin: '0 0 32px', color: 'rgba(26,26,26,0.7)' }}>
          Nothing lives at this URL. The show you're looking for might be under a different id, or the link is old.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="/" style={buttonStyle(true)}>Open the map</a>
          <a href="/grid" style={buttonStyle(false)}>Browse the grid</a>
          <a href="/list" style={buttonStyle(false)}>Browse the list</a>
        </div>
      </div>
    </div>
  );
}

function buttonStyle(primary: boolean): React.CSSProperties {
  return {
    padding: '11px 20px',
    border: '1px solid #1A1A1A',
    background: primary ? '#1A1A1A' : 'transparent',
    color: primary ? '#FAF6E8' : '#1A1A1A',
    textDecoration: 'none',
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    borderRadius: 3,
    display: 'inline-block',
  };
}
