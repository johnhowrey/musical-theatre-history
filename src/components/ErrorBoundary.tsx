// ErrorBoundary — catches runtime rendering errors and shows a graceful
// fallback instead of a blank white screen.
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally not logged — most viewers don't need the noise. In future
    // we can pipe this to Sentry or a lightweight custom endpoint.
  }

  render() {
    if (this.state.error) {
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
            <h1 style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 900,
              fontSize: 40,
              lineHeight: 1,
              margin: '0 0 20px',
              letterSpacing: '-0.02em',
            }}>Something broke.</h1>
            <p style={{ fontSize: 17, lineHeight: 1.55, margin: '0 0 28px', color: 'rgba(26,26,26,0.7)' }}>
              A rendering error hit the page. Refreshing usually clears it. If it keeps happening, let me know.
            </p>
            <button
              onClick={() => { this.setState({ error: null }); window.location.reload(); }}
              style={{
                padding: '12px 24px',
                border: '1px solid #1A1A1A',
                background: '#1A1A1A',
                color: '#FAF6E8',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                borderRadius: 3,
              }}>
              Reload the page
            </button>
            <p style={{ marginTop: 32, fontSize: 12, color: 'rgba(26,26,26,0.4)' }}>
              <a href="/" style={{ color: 'inherit' }}>← Back home</a>
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
