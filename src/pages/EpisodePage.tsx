import EpisodePlayer from '../components/EpisodePlayer';
import { getEpisodeBySlug, getEpisodeNumber, siteContent } from '../config';
import { episodeHref, routeHref } from '../routing';
import { episodeImages } from '../data/episodeImages';
import NotFoundPage from './NotFoundPage';

const LISTEN_LINKS = [
  { label: 'NPR', href: 'https://www.npr.org/podcasts/947650726/money-memories' },
  { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/us/podcast/money-memories/id1522819765' },
  { label: 'Spotify', href: 'https://open.spotify.com/show/7FX0Ck4qvvaAwpxd0YJTTO' },
];

function formatDate(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

interface EpisodePageProps {
  slug: string;
}

export default function EpisodePage({ slug }: EpisodePageProps) {
  const episode = getEpisodeBySlug(slug);
  if (!episode) return <NotFoundPage />;

  const episodeNumber = getEpisodeNumber(episode.id);
  const photo = episodeImages[episode.slug];
  const index = siteContent.episodes.findIndex((ep) => ep.id === episode.id);
  const more = siteContent.episodes.filter((_, i) => i !== index).slice(Math.max(0, index - 1), Math.max(0, index - 1) + 3);
  const description = episode.description || episode.excerpt;

  return (
    <article className="subpage episode-page">
      <nav className="episode-page-back" aria-label="Breadcrumb">
        <a href={routeHref('home')} className="text-link">
          ← All episodes
        </a>
      </nav>
      <div className="container episode-page-content">
        {photo ? (
          <img className="episode-page-photo" src={photo} alt={`${episode.title}, Money Memories episode ${episodeNumber}`} />
        ) : null}
        <p className="episode-page-meta">
          Episode {episodeNumber}
          {episode.duration ? ` · ${episode.duration}` : ''}
        </p>
        <h1 className="episode-page-title">{episode.title}</h1>
        <p className="episode-page-date">
          <time dateTime={episode.date}>{formatDate(episode.date)}</time> · Hosted by Ilona Limonta-Volkova
        </p>
        {episode.audioFile ? (
          <EpisodePlayer src={episode.audioFile} title={episode.title} />
        ) : (
          <p className="episode-page-unavailable">Audio unavailable for this episode.</p>
        )}
        {description ? (
          <section aria-labelledby="about-episode">
            <h2 id="about-episode" className="episode-page-subhead">
              About this episode
            </h2>
            <p className="episode-page-description">{description}</p>
          </section>
        ) : null}
        <p className="episode-page-listen">
          Listen on{' '}
          {LISTEN_LINKS.map((link, i) => (
            <span key={link.label}>
              {i > 0 ? (i === LISTEN_LINKS.length - 1 ? ' or ' : ', ') : null}
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                {link.label}
              </a>
            </span>
          ))}
          .
        </p>

        {more.length ? (
          <section className="episode-page-more" aria-labelledby="more-episodes">
            <h2 id="more-episodes" className="episode-page-subhead">
              More episodes
            </h2>
            <ul>
              {more.map((ep) => (
                <li key={ep.id}>
                  <a href={episodeHref(ep.slug)}>
                    <span className="episode-card-meta">{formatDate(ep.date)}</span>
                    <span className="episode-page-more-title">{ep.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
