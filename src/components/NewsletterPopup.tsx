import { useEffect, useState } from 'react';
import { BEEHIIV_EMBED_CODE, BeehiivEmbed, NEWSLETTER_URL } from './NewsletterSignup';
import type { Route } from '../routing';

const STORAGE_KEY = 'mm-newsletter-popup-dismissed';
const SHOW_AFTER_MS = 2500;
const HIDE_FOR_DAYS = 14;

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(STORAGE_KEY) || 0);
    return at > 0 && Date.now() - at < HIDE_FOR_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage blocked: the popup may show again on the next visit, which is fine.
  }
}

export default function NewsletterPopup({ route }: { route: Route }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (route === 'newsletter' || recentlyDismissed()) return;
    const timer = window.setTimeout(() => setOpen(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
    // Only decide once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function close() {
    rememberDismissal();
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="nl-popup" role="dialog" aria-modal="true" aria-labelledby="nl-popup-title" onClick={close}>
      <div className="nl-popup-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="nl-popup-close" onClick={close} aria-label="Close">
          ×
        </button>
        <div className="nl-popup-art" aria-hidden="true">
          <img src="./images/money-memories-logo.png" alt="" />
        </div>
        <div className="nl-popup-body">
          <p className="hero-eyebrow">The Bear and the Bull newsletter</p>
          <h2 id="nl-popup-title">
            Never miss a <em>beat</em>
          </h2>
          <p className="nl-popup-text">
            New Money Memories episodes, clips from the road, and sharp takes on fintech and
            investing. Free, straight to your inbox.
          </p>
          <div className="nl-popup-form">
            {BEEHIIV_EMBED_CODE.trim() ? (
              <BeehiivEmbed code={BEEHIIV_EMBED_CODE} />
            ) : (
              <a href={NEWSLETTER_URL} target="_blank" rel="noopener noreferrer" className="hero-btn hero-btn--primary">
                Subscribe for free →
              </a>
            )}
          </div>
          <p className="nl-popup-help">
            Trouble signing up?{' '}
            <a href={NEWSLETTER_URL} target="_blank" rel="noopener noreferrer" onClick={rememberDismissal}>
              Subscribe on beehiiv
            </a>
          </p>
          <button type="button" className="nl-popup-skip" onClick={close}>
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}
