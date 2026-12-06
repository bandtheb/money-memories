import { useMemo, useState } from 'react';
import { siteContent, getEpisodeNumber } from '../config';
import { episodeHref } from '../routing';
import type { Episode } from '../types';

type SortOrder = 'newest' | 'oldest';
const PAGE_SIZE = 12;

function formatDate(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function truncate(text: string, max = 170) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

function EpisodeRow({ episode, number }: { episode: Episode; number: number }) {
  return (
    <li className="episode-card">
      <a href={episodeHref(episode.slug)} className="episode-card-link">
        <span className="episode-card-num" aria-hidden="true">
          {String(number).padStart(3, '0')}
        </span>
        <div className="episode-card-body">
          <p className="episode-card-meta">
            Episode {number}
            {episode.duration ? ` · ${episode.duration}` : ''} · {formatDate(episode.date)}
          </p>
          <h3 className="episode-card-title">{episode.title}</h3>
          {episode.excerpt ? (
            <p className="episode-card-excerpt">{truncate(episode.excerpt)}</p>
          ) : null}
        </div>
        <span className="row-arrow" aria-hidden="true">
          →
        </span>
      </a>
    </li>
  );
}

export default function EpisodeList() {
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const episodes = useMemo(() => {
    const list = siteContent.episodes.slice(1);
    if (sortOrder === 'oldest') list.reverse();
    return list;
  }, [sortOrder]);

  return (
    <section id="episodes" className="episode-grid-section">
      <div className="section-heading section-heading-row">
        <h2>
          All <em>episodes</em>
        </h2>
        <div className="episode-sort" role="group" aria-label="Sort episodes">
          {(['newest', 'oldest'] as SortOrder[]).map((order) => (
            <button
              key={order}
              type="button"
              className={sortOrder === order ? 'active' : undefined}
              onClick={() => {
                setSortOrder(order);
                setVisible(PAGE_SIZE);
              }}
            >
              {order === 'newest' ? 'Newest' : 'Oldest'}
            </button>
          ))}
        </div>
      </div>
      <ul className="episode-grid">
        {episodes.slice(0, visible).map((episode) => (
          <EpisodeRow key={episode.id} episode={episode} number={getEpisodeNumber(episode.id)} />
        ))}
      </ul>
      {visible < episodes.length ? (
        <div className="load-more-wrap">
          <button
            type="button"
            className="hero-btn hero-btn--soft"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Load more episodes ({episodes.length - visible} more)
          </button>
        </div>
      ) : null}
    </section>
  );
}
