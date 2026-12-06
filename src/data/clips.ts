// Short video clips shown on the home page and the Clips page.
// To add a clip: copy one entry, fill it in, and set ONE video source:
//   videoUrl:  a .mp4 file in public/clips (e.g. ./clips/my-clip.mp4) or a link from a video host, or
//   youtubeId: the part after "shorts/" in a YouTube Shorts link.
// Leave both empty and the card shows "Coming soon".
// Set sponsored: true for any clip a brand paid for (shows a "Paid partnership" tag).
// Clips are sorted newest first by date; clips with the same date keep the order below.

export type ClipCategory = 'Fintech NerdCon' | 'Interviews' | 'Money tips';

export interface Clip {
  id: string;
  title: string;
  guest: string;
  event?: string;
  category: ClipCategory;
  date: string; // YYYY-MM-DD
  youtubeId?: string;
  videoUrl?: string;
  poster?: string;
  description?: string;
  sponsored?: boolean;
  sponsorName?: string;
  episodeSlug?: string;
  sample?: boolean;
}

const NERDCON = {
  guest: 'Gil Akos, founder of Astra',
  event: 'Fintech NerdCon 2026',
  category: 'Fintech NerdCon' as ClipCategory,
  date: '2026-11-18',
};

export const clips: Clip[] = [
  {
    ...NERDCON,
    id: 'gil-akos-money-offline',
    title: 'Why money still works offline',
    description: 'Why money is the last thing on the internet that still works offline.',
    videoUrl: './clips/gil-akos-money-offline.mp4',
    poster: './clips/gil-akos-money-offline.jpg',
  },
  {
    ...NERDCON,
    id: 'gil-akos-ach-clock',
    title: 'Trillions still move on 1970s rails',
    description:
      'How trillions still move on ACH, a 1970s batch clock, and why real-time payments could add 2% to US GDP.',
    videoUrl: './clips/gil-akos-ach-clock.mp4',
    poster: './clips/gil-akos-ach-clock.jpg',
  },
  {
    ...NERDCON,
    id: 'gil-akos-payments-cloud',
    title: 'What a payments cloud actually does',
    description: 'What a payments cloud does and how companies launch instant payments in 60 days.',
    videoUrl: './clips/gil-akos-payments-cloud.mp4',
    poster: './clips/gil-akos-payments-cloud.jpg',
  },
  {
    ...NERDCON,
    id: 'gil-akos-startup-advice',
    title: 'There is no generic startup advice',
    description: 'The only startup advice that matters: there is no generic startup advice.',
    videoUrl: './clips/gil-akos-startup-advice.mp4',
    poster: './clips/gil-akos-startup-advice.jpg',
  },
];
