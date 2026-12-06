import Hero from '../components/Hero';
import FeaturedEpisode from '../components/FeaturedEpisode';
import EpisodeList from '../components/EpisodeList';
import ClipsSection from '../components/ClipsSection';
import NewsletterSignup from '../components/NewsletterSignup';
import HomeAboutStrip from '../components/HomeAboutStrip';

export default function HomePage() {
  return (
    <div className="home-shell">
      <Hero />
      <FeaturedEpisode />
      <ClipsSection />
      <EpisodeList />
      <NewsletterSignup />
      <HomeAboutStrip />
    </div>
  );
}
