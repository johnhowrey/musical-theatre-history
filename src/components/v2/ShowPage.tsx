// ShowPage — full-page immersive detail view.
// Replaces the right-slide ShowPanel. Editorial/magazine layout with a big
// edge-to-edge hero image, oversized display serif title, and asymmetric
// two-column body. Designed to show off the rich broadway-data enrichment
// (trivia/excerpts, notable cast, songs, tony categories, etc.).
//
// Aesthetic: Editorial Vignelli + Playbill + Criterion Channel.
// Typography: Fraunces (display serif) + ff-tisa-sans-web-pro (body).
import { useState, useEffect, useMemo } from 'react';
import {
  getShowLinks, getLicensingUrl, showDetails, SHOWS, searchShows,
  fetchShowInfo, fetchShowImages, getCreatorColor,
} from '../../data';
import type { AffiliateLink } from '../../data';
import type { ShowNav } from './panels';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

function findShow(title: string) {
  let m = SHOWS.find(s => s.title.toLowerCase() === title.toLowerCase());
  if (m) return m;
  const r = searchShows(title);
  if (r.length === 1) return r[0];
  const stripped = title.replace(/^(The|A|An)\s+/i, '').toLowerCase();
  m = SHOWS.find(s => s.title.replace(/^(The|A|An)\s+/i, '').toLowerCase() === stripped);
  return m || null;
}

function fmtDate(d?: string | null) {
  if (!d) return undefined;
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function fmtDateShort(d?: string | null) {
  if (!d) return undefined;
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function CreatorChip({ label, name, onClick }: { label: string; name: string; onClick: (n: string) => void }) {
  const color = getCreatorColor(name) || '#231F20';
  return (
    <div className="sp-credit">
      <span className="sp-credit-role">{label}</span>
      <button className="sp-credit-name" onClick={() => onClick(name)} style={{ ['--c' as string]: color }}>
        <span className="sp-credit-dot" style={{ background: color }} />
        {name}
      </button>
    </div>
  );
}

export function ShowPage({
  title, onClose, onCreatorClick, onNavShow, navs, onFlag,
}: {
  title: string;
  onClose: () => void;
  onCreatorClick: (name: string) => void;
  onNavShow: (id: string) => void;
  navs: ShowNav[];
  onFlag?: () => void;
}) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const db = findShow(title);
  const sd = showDetails?.[title];
  const synopsis = db?.description || db?.synopsis || sd?.synopsis || null;
  const heroSeed = db?.thumbnail || sd?.thumbnail || null;

  useEffect(() => {
    setImages([]); setThumb(heroSeed);
    fetchShowImages(title).then(setImages).catch(() => {});
    if (!heroSeed) fetchShowInfo(title).then(d => d?.thumbnail && setThumb(d.thumbnail)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  // ESC closes
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);

  const links = getShowLinks(title);
  const lic = getLicensingUrl(title);
  const byCat: Record<string, AffiliateLink[]> = {};
  for (const l of links) (byCat[l.category] ||= []).push(l);

  const credits: Array<[string, string | undefined]> = [
    ['Music', db?.composer], ['Lyrics', db?.lyricist], ['Book', db?.bookWriter],
    ['Director', db?.director], ['Choreographer', db?.choreographer],
  ];
  const activeCredits = credits.filter(([, v]) => v);

  const excerpts = (db as any)?.excerpts as Array<{ source: string; quote: string }> | undefined;
  const originalCast = (db as any)?.originalCast as Array<{ role: string; personId?: string; name?: string }> | undefined;
  const notableCast = (db as any)?.notableCast as string[] | undefined;
  const songs = (db as any)?.songs as string[] | undefined;
  const themes = (db as any)?.themes as string[] | undefined;
  const tonyCategories = (db as any)?.tonyCategories as Array<{ category: string; won: boolean; nominee?: string }> | undefined;
  const history = (db as any)?.history as string | undefined;

  const heroColor = useMemo(() => {
    for (const [, v] of activeCredits) {
      const c = v && getCreatorColor(v);
      if (c) return c;
    }
    return '#1A1A1A';
  }, [activeCredits]);

  const isRunning = sd?.status === 'running' || db?.closingDate === null;

  useDocumentMeta({
    title: `${db?.title || title}${db?.year ? ` (${db.year})` : ''} — Musical Theatre History Database`,
    description: synopsis || [
      db?.composer && `Music by ${db.composer}`,
      db?.director && `directed by ${db.director}`,
      db?.theatre && `at ${db.theatre}`,
      db?.year && `(${db.year})`,
    ].filter(Boolean).join(', ') || `A Broadway ${db?.type || 'production'}.`,
    image: thumb || undefined,
    url: db?.id ? `https://musicaltheatrehistory.com/show/${encodeURIComponent(db.id)}` : undefined,
    type: 'article',
  });

  return (
    <div className="sp-root" role="dialog" aria-label={`${title} details`}>
      <button className="sp-back" onClick={onClose}>
        <span className="sp-back-arrow">←</span> Back to map
      </button>
      {onFlag && (
        <button className="sp-flag" onClick={onFlag} aria-label="Flag missing or wrong info">
          🚩 Flag info
        </button>
      )}

      {/* HERO */}
      <header
        className="sp-hero"
        style={{
          backgroundImage: thumb ? `url(${thumb})` : undefined,
          backgroundColor: thumb ? '#111' : heroColor,
        }}
        data-has-image={thumb ? 'yes' : 'no'}
      >
        <div className="sp-hero-scrim" />
        <div className="sp-hero-inner">
          <div className="sp-hero-eyebrow">
            {db?.year && <span>{db.year}</span>}
            {db?.type && <span className="sp-hero-type">{db.type === 'musical' ? 'Musical' : db.type}</span>}
            {db?.wonBestMusical && <span className="sp-badge">Best Musical</span>}
            {db?.pulitzer && <span className="sp-badge">Pulitzer</span>}
            {isRunning && <span className="sp-badge sp-badge--run">Running</span>}
          </div>
          <h1 className="sp-title">{db?.title || title}</h1>
          {db?.theatre && <div className="sp-hero-theatre">at {db.theatre}</div>}
        </div>
      </header>

      {/* BODY */}
      <div className="sp-body">
        <main className="sp-main">
          {synopsis && (
            <section className="sp-section sp-lede">
              <p>{synopsis}</p>
            </section>
          )}

          {activeCredits.length > 0 && (
            <section className="sp-section sp-credits">
              {activeCredits.map(([label, name]) => (
                <CreatorChip key={label} label={label} name={name!} onClick={onCreatorClick} />
              ))}
            </section>
          )}

          {db?.funFact && (
            <section className="sp-section">
              <blockquote className="sp-quote">
                <p>{db.funFact}</p>
                <cite>Fun fact</cite>
              </blockquote>
            </section>
          )}

          {excerpts && excerpts.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Notes &amp; trivia</h2>
              <div className="sp-excerpts">
                {excerpts.map((e, i) => (
                  <blockquote key={i} className="sp-quote sp-quote--excerpt">
                    <p>{e.quote}</p>
                    <cite>— {e.source}</cite>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {history && (
            <section className="sp-section">
              <h2 className="sp-h2">Backstory</h2>
              <p className="sp-para">{history}</p>
            </section>
          )}

          {originalCast && originalCast.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Original cast</h2>
              <dl className="sp-cast">
                {originalCast.map((c, i) => (
                  <div key={i} className="sp-cast-row">
                    <dt>{c.role}</dt>
                    <dd>{c.name || c.personId}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {notableCast && notableCast.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Notable cast</h2>
              <ul className="sp-taglist">
                {notableCast.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </section>
          )}

          {songs && songs.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Songs <span className="sp-h2-count">{songs.length}</span></h2>
              <ol className="sp-songs">
                {songs.map((s, i) => <li key={i}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>)}
              </ol>
            </section>
          )}

          {themes && themes.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Themes</h2>
              <ul className="sp-taglist">
                {themes.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </section>
          )}

          {tonyCategories && tonyCategories.length > 0 && (
            <section className="sp-section">
              <h2 className="sp-h2">Tony Awards</h2>
              <div className="sp-tonys">
                {tonyCategories.map((t, i) => (
                  <div key={i} className={`sp-tony ${t.won ? 'sp-tony--won' : ''}`}>
                    <span className="sp-tony-mark">{t.won ? '★' : '·'}</span>
                    <span className="sp-tony-cat">{t.category}</span>
                    {t.nominee && <span className="sp-tony-nom">{t.nominee}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {images.length > 0 && (
            <section className="sp-section sp-section--gallery">
              <h2 className="sp-h2">Gallery</h2>
              <div className="sp-gallery">
                {images.map((u, i) => (
                  <button key={i} className="sp-gallery-item" onClick={() => setLightbox(i)}>
                    <img src={u} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside className="sp-aside">
          {/* Prev/next on each involved creator line */}
          {navs.length > 0 && (
            <section className="sp-aside-sec">
              <h3 className="sp-aside-h3">On the line</h3>
              <div className="sp-navs">
                {navs.map(n => (
                  <div className="sp-nav-row" key={n.creator} style={{ ['--c' as string]: n.color }}>
                    <button
                      className="sp-nav-name"
                      onClick={() => onCreatorClick(n.creator)}
                    >
                      <span className="sp-nav-dot" style={{ background: n.color }} />
                      {n.creator}
                    </button>
                    <div className="sp-nav-arrows">
                      <button
                        className="sp-nav-arrow"
                        disabled={!n.prev}
                        onClick={() => n.prev && onNavShow(n.prev.id)}
                        title={n.prev?.title}
                        aria-label="Previous show"
                      >‹</button>
                      <button
                        className="sp-nav-arrow"
                        disabled={!n.next}
                        onClick={() => n.next && onNavShow(n.next.id)}
                        title={n.next?.title}
                        aria-label="Next show"
                      >›</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Production facts */}
          <section className="sp-aside-sec">
            <h3 className="sp-aside-h3">Production</h3>
            <dl className="sp-facts">
              {fmtDate(db?.openingDate) && (
                <div><dt>Opened</dt><dd>{fmtDate(db?.openingDate)}</dd></div>
              )}
              {db?.closingDate && (
                <div><dt>Closed</dt><dd>{fmtDateShort(db.closingDate)}</dd></div>
              )}
              {db?.previews && (
                <div><dt>Previews</dt><dd>{db.previews.toLocaleString()}</dd></div>
              )}
              {db?.performances && (
                <div><dt>Performances</dt><dd>{db.performances.toLocaleString()}</dd></div>
              )}
              {db?.season && (
                <div><dt>Season</dt><dd>{db.season}</dd></div>
              )}
              {db?.producer && (
                <div><dt>Producer</dt><dd>{db.producer}</dd></div>
              )}
              {db?.tonyWins ? (
                <div><dt>Tony wins</dt><dd>{db.tonyWins}{db.tonyNominations ? ` / ${db.tonyNominations} nom.` : ''}</dd></div>
              ) : null}
              {db?.castRecording && <div><dt>Recording</dt><dd>Cast album</dd></div>}
              {db?.filmAdaptation && <div><dt>Film</dt><dd>Adapted</dd></div>}
              {db?.outcome && (
                <div><dt>Outcome</dt><dd className="sp-cap">{db.outcome}</dd></div>
              )}
            </dl>
          </section>

          {/* Links */}
          {(byCat.music || byCat.research || lic || db?.wikiUrl || (db as any)?.ibdbUrl) && (
            <section className="sp-aside-sec">
              <h3 className="sp-aside-h3">Elsewhere</h3>
              <div className="sp-links">
                {db?.wikiUrl && <a href={db.wikiUrl} target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>}
                {(db as any)?.ibdbUrl && <a href={(db as any).ibdbUrl} target="_blank" rel="noopener noreferrer">IBDB ↗</a>}
                {byCat.music?.map(l => <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}
                {byCat.research?.map(l => <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}
                {lic && <a href={lic.url} target="_blank" rel="noopener noreferrer">License · {lic.publisher} ↗</a>}
              </div>
            </section>
          )}
        </aside>
      </div>

      {lightbox !== null && images[lightbox] && (
        <div className="sp-lightbox" onClick={() => setLightbox(null)}>
          <button className="sp-lightbox-close" aria-label="Close">✕</button>
          <img src={images[lightbox]} alt="" />
        </div>
      )}
    </div>
  );
}
