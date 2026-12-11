import { useState } from 'react';

// Signups go to a Google Form ("Money Memories newsletter signups"), which
// writes every response into the Google Sheet "Money Memories email signups".
const FORM_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSe1agtPn2s2f5FgoXHdc3kgbndmBdPUnGdvASv9BWWHyWX_vw/formResponse';
const EMAIL_FIELD = 'entry.418834984';
const SOURCE_FIELD = 'entry.94040448';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function EmailSignupForm({
  source,
  onSuccess,
}: {
  source: string;
  onSuccess?: () => void;
}) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setStatus('sending');
    const body = new URLSearchParams();
    body.set(EMAIL_FIELD, value);
    body.set(SOURCE_FIELD, `${source} (${window.location.pathname})`);
    try {
      // Google Forms doesn't send CORS headers, so the response is opaque.
      // A network failure still throws, which is the case we can report.
      await fetch(FORM_ACTION, { method: 'POST', mode: 'no-cors', body });
      setStatus('done');
      setMessage("You're in. Thanks for subscribing!");
      setEmail('');
      onSuccess?.();
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again in a moment.');
    }
  }

  if (status === 'done') {
    return (
      <p className="signup-success" role="status">
        {message}
      </p>
    );
  }

  return (
    <form className="signup-form" onSubmit={submit} noValidate>
      <label className="signup-label" htmlFor={`signup-email-${source}`}>
        Email address
      </label>
      <div className="signup-row">
        <input
          id={`signup-email-${source}`}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'error') setStatus('idle');
          }}
          required
        />
        <button type="submit" className="hero-btn hero-btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      {status === 'error' ? (
        <p className="signup-error" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  );
}
