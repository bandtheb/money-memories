import { routeHref } from '../routing';
import { siteContent } from '../config';

export default function HomeAboutStrip() {
  return (
    <section className="home-about" aria-labelledby="home-about-heading">
      <div className="home-about-inner">
        <div className="home-about-top">
          <div className="home-about-copy">
            <h2 id="home-about-heading">
              Money is personal. Meet your host, <em>Ilona</em>.
            </h2>
            <p>
              Money is complicated. The conversations around it are often avoided, the language can
              feel exclusive, and the stakes are deeply personal. At Money Memories, we try to make
              it less taboo.
            </p>
            <p>
              I&apos;m Ilona Limonta-Volkova. Born in Cuba, raised in Russia and the United States,
              I&apos;ve worked across venture capital, institutional investing, fintech, and
              financial journalism.
            </p>
          </div>
          <a href={routeHref('about')} className="hero-btn hero-btn--primary">
            More about the show →
          </a>
        </div>
        <div className="home-about-stats">
          <div>
            <span className="stat-num">{siteContent.site.downloads}+</span>
            <span className="stat-label">Downloads across platforms</span>
          </div>
          <div>
            <span className="stat-num">{siteContent.episodes.length}</span>
            <span className="stat-label">Episodes in the archive</span>
          </div>
          <div>
            <span className="stat-num">4</span>
            <span className="stat-label">Languages spoken by your host</span>
          </div>
        </div>
      </div>
    </section>
  );
}
