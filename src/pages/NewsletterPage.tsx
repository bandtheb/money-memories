import { useState } from 'react';
import { BEEHIIV_EMBED_CODE, BeehiivEmbed } from '../components/NewsletterSignup';
import { siteContent } from '../config';

function formatDate(iso: string) {
  if (!iso) return '';
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const ARCHIVE_URL = 'https://bearandthebull.beehiiv.com/';

const WHAT_YOU_GET = [
  {
    title: 'New episodes first',
    body: 'Every new Money Memories conversation, with the moments worth hearing.',
  },
  {
    title: 'Clips from the road',
    body: 'Short takes from conferences and ecosystems most people never see.',
  },
  {
    title: 'Sharp takes on money',
    body: 'Fintech, investing, and personal finance, explained without the jargon.',
  },
];

export default function NewsletterPage() {
  const issues = siteContent.newsletterIssues ?? [];
  const [visible, setVisible] = useState(9);

  return (
    <main className="subpage newsletter-page">
      <div className="page-header">
        <p className="hero-eyebrow">The Bear and the Bull newsletter</p>
        <h1>
          Money stories, <em>in your inbox</em>
        </h1>
        <p className="page-subtitle">
          Free, from host Ilona Limonta-Volkova. Unsubscribe anytime.
        </p>
      </div>
      <div className="container page-content">
        <div className="newsletter-page-form">
          {BEEHIIV_EMBED_CODE.trim() ? (
            <BeehiivEmbed code={BEEHIIV_EMBED_CODE} />
          ) : (
            <a href={`${ARCHIVE_URL}subscribe`} target="_blank" rel="noopener noreferrer" className="hero-btn hero-btn--primary">
              Subscribe for free →
            </a>
          )}
        </div>
        <ul className="newsletter-perks">
          {WHAT_YOU_GET.map((item) => (
            <li key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
        {issues.length === 0 ? (
          <p>
            <a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer" className="text-link">
              Read past issues →
            </a>
          </p>
        ) : null}
      </div>

      {issues.length > 0 ? (
        <section className="issues" aria-labelledby="issues-heading">
          <div className="section-heading section-heading-row">
            <h2 id="issues-heading">
              Recent <em>issues</em>
            </h2>
            <a href={ARCHIVE_URL} target="_blank" rel="noopener noreferrer" className="clips-all-link">
              Full archive →
            </a>
          </div>
          <ul className="issue-grid">
            {issues.slice(0, visible).map((issue) => (
              <li key={issue.link}>
                <a href={issue.link} target="_blank" rel="noopener noreferrer" className="issue-card">
                  <div className="issue-card-image">
                    {issue.image ? <img src={issue.image} alt="" loading="lazy" /> : null}
                  </div>
                  <p className="issue-card-date">{formatDate(issue.date)}</p>
                  <h3>{issue.title}</h3>
                  {issue.excerpt ? <p className="issue-card-excerpt">{issue.excerpt}</p> : null}
                </a>
              </li>
            ))}
          </ul>
          {visible < issues.length ? (
            <div className="load-more-wrap">
              <button type="button" className="hero-btn hero-btn--soft" onClick={() => setVisible((v) => v + 9)}>
                Show more issues
              </button>
            </div>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
