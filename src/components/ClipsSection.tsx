import { useEffect, useMemo, useState } from 'react';
import { clips, type Clip, type ClipCategory } from '../data/clips';
import { episodeHref, routeHref } from '../routing';

const CATEGORIES: Array<'All' | ClipCategory> = ['All', 'Fintech NerdCon', 'Interviews', 'Money tips'];

function hasVideo(clip: Clip) {
  return Boolean(clip.youtubeId || clip.videoUrl);
}

function posterFor(clip: Clip) {
  if (clip.poster) return clip.poster;
  if (clip.youtubeId) return `https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg`;
  return undefined;
}

function ClipCard({ clip, onOpen }: { clip: Clip; onOpen: (clip: Clip) => void }) {
  const playable = hasVideo(clip);
  const poster = posterFor(clip);

  return (
    <li className="clip-card">
      <button
        type="button"
        className="clip-card-button"
        onClick={() => playable && onOpen(clip)}
        disabled={!playable}
        aria-label={playable ? `Play clip: ${clip.title}` : `${clip.title} (coming soon)`}
      >
        <div className={`clip-frame${poster ? '' : ' clip-frame--empty'}`}>
          {poster ? <img src={poster} alt="" loading="lazy" /> : null}
          <div className="clip-tags">
            {clip.event ? <span className="clip-tag">{clip.event}</span> : null}
            {clip.sponsored ? <span className="clip-tag clip-tag--paid">Paid partnership</span> : null}
          </div>
          {playable ? (
            <span className="clip-play" aria-hidden="true">
              ▶
            </span>
          ) : (
            <span className="clip-soon">{clip.sample ? 'Sample card' : 'Coming soon'}</span>
          )}
        </div>
        <p className="clip-guest">{clip.guest}</p>
        <h3 className="clip-title">{clip.title}</h3>
      </button>
    </li>
  );
}

function ClipPlayer({ clip, onClose }: { clip: Clip; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="clip-modal" role="dialog" aria-modal="true" aria-label={clip.title} onClick={onClose}>
      <div className="clip-modal-inner" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="clip-modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="clip-modal-video">
          {clip.youtubeId ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${clip.youtubeId}?autoplay=1&rel=0`}
              title={clip.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video src={clip.videoUrl} poster={clip.poster} controls autoPlay playsInline />
          )}
        </div>
        <div className="clip-modal-meta">
          <p className="clip-guest">
            {clip.guest}
            {clip.event ? ` · ${clip.event}` : ''}
          </p>
          <h3 className="clip-title">{clip.title}</h3>
          {clip.description ? <p className="clip-description">{clip.description}</p> : null}
          {clip.sponsored ? (
            <p className="clip-disclosure">
              Paid partnership{clip.sponsorName ? ` with ${clip.sponsorName}` : ''}.
            </p>
          ) : null}
          {clip.episodeSlug ? (
            <a href={episodeHref(clip.episodeSlug)} className="text-link" onClick={onClose}>
              Listen to the full episode →
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function ClipsSection({ full = false }: { full?: boolean }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [open, setOpen] = useState<Clip | null>(null);

  const list = useMemo(() => {
    const sorted = [...clips].sort((a, b) => b.date.localeCompare(a.date));
    const filtered = category === 'All' ? sorted : sorted.filter((c) => c.category === category);
    return full ? filtered : filtered.slice(0, 8);
  }, [category, full]);

  return (
    <section id="clips" className={`clips-section${full ? ' clips-section--full' : ''}`}>
      <div className="section-heading section-heading-row">
        <div>
          {full ? (
            <h1>
              Short <em>clips</em>
            </h1>
          ) : (
            <h2>
              Short <em>clips</em>
            </h2>
          )}
          <p className="section-lede">
            The best minute of each conversation, from the studio and live on stage.
          </p>
        </div>
        {!full ? (
          <a href={routeHref('clips')} className="clips-all-link">
            See all clips →
          </a>
        ) : null}
      </div>

      <div className="clip-filters" role="group" aria-label="Filter clips">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={category === c ? 'active' : undefined}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {list.length ? (
        <ul className={full ? 'clip-grid' : 'clip-row'}>
          {list.map((clip) => (
            <ClipCard key={clip.id} clip={clip} onOpen={setOpen} />
          ))}
        </ul>
      ) : (
        <p className="clip-empty">No clips in this category yet.</p>
      )}

      {open ? <ClipPlayer clip={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}
