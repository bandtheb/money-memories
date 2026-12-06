import { siteContent, getEpisodeNumber } from '../config';
import { episodeHref } from '../routing';
import type { Episode } from '../types';
import { episodeImages } from '../data/episodeImages';

function formatDate(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function truncate(text: string, max = 220) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export default function FeaturedEpisode() {
  const episode: Episode = siteContent.featuredEpisode ?? siteContent.episodes[0];
  if (!episode) return null;

  const number = getEpisodeNumber(episode.id);
  const photo = episodeImages[episode.slug];

  return (
    <section className="featured-episode" aria-labelledby="featured-episode-heading">
      <div className="section-heading">
        <h2 id="featured-episode-heading">
          One place for <em>money stories</em>
        </h2>
        <p className="section-lede">
          Founders, investors, and community leaders on their earliest money memories, and how
          culture, family, and identity shaped everything after.
        </p>
      </div>
      <a href={episodeHref(episode.slug)} className="featured-card">
        <div
          className={`featured-card-art${photo ? ' featured-card-art--photo' : ''}`}
          aria-hidden="true"
          style={photo ? { backgroundImage: `url(${photo})` } : undefined}
        >
          <span className="featured-card-badge">New</span>
          <span className="featured-card-num">No. {number}</span>
        </div>
        <div className="featured-card-body">
          <p className="featured-card-meta">
            Latest episode
            {episode.duration ? ` · ${episode.duration}` : ''}
          </p>
          <h3 className="featured-card-title">{episode.title}</h3>
          {episode.excerpt ? (
            <p className="featured-card-excerpt">{truncate(episode.excerpt, 240)}</p>
          ) : null}
          <p className="featured-card-date">{formatDate(episode.date)}</p>
        </div>
        <span className="row-arrow" aria-hidden="true">
          →
        </span>
      </a>
    </section>
  );
}
