import { siteContent } from '../config';

const FEATURED_IN = ['NPR', 'Forbes', 'Entrepreneur', "Reader's Digest", 'Business Insider', 'MarketWatch'];

export default function Hero() {
  const episodeCount = siteContent.episodes.length;

  return (
    <>
      <section id="home" className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-eyebrow">An NPR-distributed podcast</p>
            <h1 className="hero-title">
              The podcast that makes money conversations <em>less taboo</em>
            </h1>
            <p className="hero-subtitle">
              Independent conversations on money, culture, and identity with host Ilona
              Limonta-Volkova. One memory at a time.
            </p>
            <div className="hero-actions">
              <a
                href={siteContent.site.nprUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-btn hero-btn--primary"
              >
                Listen on NPR →
              </a>
              <a href="#episodes" className="hero-btn hero-btn--soft">
                Browse episodes →
              </a>
            </div>
          </div>

          <div className="hero-collage">
            <figure className="hero-tile hero-tile--wide">
              <img src="./images/about-host.jpg" alt="Host Ilona Limonta-Volkova" />
            </figure>
            <figure className="hero-tile">
              <img src="./images/hero-host.jpg" alt="" />
            </figure>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-num">
                  {siteContent.site.downloads}
                  <em>+</em>
                </span>
                <span className="hero-stat-label">Downloads</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-num">
                  {episodeCount}
                  <em>+</em>
                </span>
                <span className="hero-stat-label">Episodes and conversations</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="featured-in" aria-label="As featured in">
        <p className="featured-in-label">Host featured in</p>
        <ul className="featured-in-list">
          {FEATURED_IN.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
