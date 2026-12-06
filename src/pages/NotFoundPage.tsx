import { routeHref } from '../routing';

export default function NotFoundPage() {
  return (
    <div className="subpage">
      <div className="page-header">
        <h1>
          Page not <em>found</em>
        </h1>
        <p className="page-subtitle">That page has moved or no longer exists.</p>
      </div>
      <div className="container page-content">
        <p>
          <a href={routeHref('home')} className="text-link">
            Browse all episodes →
          </a>
        </p>
      </div>
    </div>
  );
}
