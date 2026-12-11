import EmailSignupForm from './EmailSignupForm';

export default function NewsletterSignup() {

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
          <EmailSignupForm source="Homepage section" />
        </div>
      </div>
    </section>
  );
}
