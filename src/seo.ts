import { episodeHref, routeHref, type ParsedRoute, type StaticRoute } from './routing';
import { getEpisodeBySlug, siteContent } from './config';
import { episodeImages } from './data/episodeImages';

export const SITE_NAME = 'Money Memories';

export const DEFAULT_DESCRIPTION =
  'Money Memories is an NPR-distributed podcast exploring how culture, family and lived experience shape the way people understand, earn, spend and invest money.';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is Money Memories?',
    answer:
      'Money Memories is an NPR-distributed podcast exploring how culture, family and lived experience shape the way people understand, earn, spend and invest money.',
  },
  {
    question: 'Who hosts Money Memories?',
    answer:
      'Money Memories is hosted by investor, writer and media creator Ilona Limonta-Volkova. Ilona was born in Cuba, raised in Russia and the United States, and has worked across venture capital, institutional investing, fintech and financial journalism.',
  },
  {
    question: 'What topics does Money Memories cover?',
    answer:
      'The podcast covers personal finance, entrepreneurship, investing, immigration, identity, financial inclusion and the emotional experiences that influence people’s relationships with money.',
  },
  {
    question: 'Who appears on Money Memories?',
    answer:
      'Guests include founders, investors, executives, creators and community leaders who share personal stories about money, ambition, risk and building financial security.',
  },
  {
    question: 'Where can I listen to Money Memories?',
    answer:
      'Money Memories is available through NPR, Apple Podcasts, Spotify and other major podcast platforms.',
  },
  {
    question: 'Does Money Memories record live episodes?',
    answer:
      'Yes. Money Memories produces live conversations and events that bring together founders, investors, financial leaders and local communities.',
  },
  {
    question: 'How can I appear on Money Memories?',
    answer:
      'We consider founders, investors, executives, creators and community leaders whose experiences align with the themes of Money Memories. Guests are evaluated on a case-by-case basis, with priority given to distinctive personal stories about how culture, identity and lived experience shape our relationship with money. To be considered, send a brief introduction, your proposed story and why it would resonate with our audience. If you discovered the show through this page, include the word mango in your message.',
  },
  {
    question: 'How can I collaborate with Money Memories?',
    answer:
      'Money Memories works with select organizations on podcast episodes, live events, editorial partnerships and sponsorships that align with its audience and mission.',
  },
];

export const PAGE_META: Record<StaticRoute, { title: string; description: string }> = {
  home: {
    title: 'Money Memories | NPR Podcast About Money, Culture & Identity',
    description: DEFAULT_DESCRIPTION,
  },
  about: {
    title: 'About Ilona Limonta-Volkova | Money Memories Host',
    description:
      'Meet Ilona Limonta-Volkova, host of Money Memories, the NPR-distributed podcast making money conversations less taboo through stories of culture, identity and finance.',
  },
  newsletter: {
    title: 'Newsletter | Money Memories',
    description:
      'Subscribe to the free Bear and the Bull newsletter from Money Memories host Ilona Limonta-Volkova: new episodes, clips, and sharp takes on fintech, investing and personal finance.',
  },
  clips: {
    title: 'Clips | Money Memories Podcast',
    description:
      'Short video clips from Money Memories: conversations on money, culture and identity, recorded in studio and live at events like Fintech NerdCon.',
  },
  faq: {
    title: 'FAQ | Money Memories Podcast',
    description:
      'Answers about Money Memories: what the NPR podcast covers, who hosts it, where to listen, live events, guest applications and collaboration opportunities.',
  },
  blog: {
    title: 'Blog | Money Memories & Bear and the Bull',
    description:
      'Personal finance guides and insights from Money Memories and Bear and the Bull.',
  },
  'work-with-me': {
    title: 'Work With Money Memories | Collaborate & Sponsor',
    description:
      'Partner with Money Memories on podcast episodes, live events, editorial collaborations and sponsorships.',
  },
};

export function faqPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function podcastJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: 'https://moneymemoriespodcast.com/',
    image: 'https://moneymemoriespodcast.com/images/about-host.jpg',
    author: {
      '@type': 'Person',
      name: 'Ilona Limonta-Volkova',
    },
    genre: ['Personal Finance', 'Business', 'Society & Culture'],
    inLanguage: 'en-US',
    webFeed: 'https://feeds.lpm.org/moneymemoriespodcast',
  };
}

export const SITE_URL = 'https://moneymemoriespodcast.com';
const DEFAULT_IMAGE = '/images/about-host.jpg';

const HOST = {
  '@type': 'Person',
  name: 'Ilona Limonta-Volkova',
  url: `${SITE_URL}/about/`,
  sameAs: [
    'https://www.linkedin.com/in/ilona-limonta-volkova-a83009b1/',
    'https://www.instagram.com/ilonaonthemoney',
  ],
};

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image: string;
  type: 'website' | 'article';
  noindex?: boolean;
  jsonLd: object[];
}

function trimDescription(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}\u2026`;
}

function breadcrumb(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/** Everything a page needs in <head>, for both the prerendered HTML and in-app navigation. */
export function getPageMeta({ route, episodeSlug }: ParsedRoute): PageMeta {
  if (route === 'episode' && episodeSlug) {
    const episode = getEpisodeBySlug(episodeSlug);
    if (episode) {
      const path = episodeHref(episode.slug);
      const text = episode.description || episode.excerpt || DEFAULT_DESCRIPTION;
      const image = episodeImages[episode.slug] || DEFAULT_IMAGE;
      return {
        title: `${episode.title} | Money Memories Podcast`,
        description: trimDescription(text),
        path,
        image,
        type: 'article',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'PodcastEpisode',
            name: episode.title,
            description: text,
            url: `${SITE_URL}${path}`,
            datePublished: episode.date,
            image: `${SITE_URL}${image}`,
            ...(episode.audioFile
              ? {
                  associatedMedia: {
                    '@type': 'MediaObject',
                    contentUrl: episode.audioFile,
                  },
                }
              : {}),
            partOfSeries: {
              '@type': 'PodcastSeries',
              name: SITE_NAME,
              url: `${SITE_URL}/`,
            },
            author: HOST,
          },
          breadcrumb([
            { name: 'Episodes', path: '/' },
            { name: episode.title, path },
          ]),
        ],
      };
    }
  }

  if (route === 'episode' || route === 'not-found') {
    return {
      title: 'Page not found | Money Memories',
      description: DEFAULT_DESCRIPTION,
      path: '/404/',
      image: DEFAULT_IMAGE,
      type: 'website',
      noindex: true,
      jsonLd: [],
    };
  }

  const meta = PAGE_META[route as StaticRoute];
  const path = routeHref(route as StaticRoute);
  const jsonLd: object[] = [];

  if (route === 'home') {
    jsonLd.push(podcastJsonLd(), {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    });
  }
  if (route === 'faq') jsonLd.push(faqPageJsonLd());
  if (route === 'about') {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: { ...HOST, jobTitle: 'Host, Money Memories', image: `${SITE_URL}${DEFAULT_IMAGE}` },
    });
  }

  return {
    title: meta.title,
    description: meta.description,
    path,
    image: DEFAULT_IMAGE,
    type: 'website',
    jsonLd,
  };
}

export function allSitePaths() {
  return [
    ...(['home', 'about', 'clips', 'newsletter', 'faq', 'blog', 'work-with-me'] as StaticRoute[]).map(
      (route) => ({ path: routeHref(route), lastmod: siteContent.syncedAt.slice(0, 10) }),
    ),
    ...siteContent.episodes.map((ep) => ({ path: episodeHref(ep.slug), lastmod: ep.date })),
  ];
}
