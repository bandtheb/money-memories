import { useEffect, useRef } from 'react';

// Paste the embed code from beehiiv (Subscribers > Subscribe forms > Get embed code)
// between the backticks below. Until it's filled in, the section shows a
// "Subscribe" button that opens the newsletter's own signup page.
export const BEEHIIV_EMBED_CODE = `<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="f5f823b7-e78d-44c7-bfb2-b0579ac02ad3"></script>`;

export const NEWSLETTER_URL = 'https://bearandthebull.beehiiv.com/subscribe';

export function BeehiivEmbed({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    host.innerHTML = '';
    const template = document.createElement('template');
    template.innerHTML = code.trim();
    Array.from(template.content.childNodes).forEach((node) => {
      if (node instanceof HTMLScriptElement) {
        const script = document.createElement('script');
        Array.from(node.attributes).forEach((a) => script.setAttribute(a.name, a.value));
        script.text = node.text;
        host.appendChild(script);
      } else {
        host.appendChild(node.cloneNode(true));
      }
    });
  }, [code]);

  return <div ref={ref} className="newsletter-embed" />;
}

export default function NewsletterSignup() {
  const hasEmbed = BEEHIIV_EMBED_CODE.trim().length > 0;

  return (
    <section id="newsletter" className="newsletter" aria-labelledby="newsletter-heading">
      <div className="newsletter-card">
        <div className="newsletter-copy">
          <p className="hero-eyebrow">The Bear and the Bull newsletter</p>
          <h2 id="newsletter-heading">
            Money stories, <em>in your inbox</em>
          </h2>
          <p>
            New episodes, clips from the road, and sharp takes on fintech, investing, and personal
            finance. Free, and you can unsubscribe anytime.
          </p>
        </div>
        <div className="newsletter-action">
          {hasEmbed ? (
            <div className="newsletter-embed-wrap">
              <BeehiivEmbed code={BEEHIIV_EMBED_CODE} />
              <p className="nl-popup-help">
                Trouble signing up?{' '}
                <a href={NEWSLETTER_URL} target="_blank" rel="noopener noreferrer">
                  Subscribe on beehiiv
                </a>
              </p>
            </div>
          ) : (
            <a
              href={NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn hero-btn--primary"
            >
              Subscribe for free →
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
