// Short video clips shown on the home page and the Clips page.
// To add a clip: copy one entry, fill it in, and set ONE video source:
//   youtubeId: the part after "shorts/" in a YouTube Shorts link, or
//   videoUrl:  a direct .mp4 link from any video host.
// Leave both empty and the card shows "Coming soon".
// Set sponsored: true for any clip a brand paid for (shows a "Paid partnership" tag).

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
  poster?: string; // optional thumbnail image path, e.g. ./images/clips/gil-akos.jpg
  sponsored?: boolean;
  sponsorName?: string;
  episodeSlug?: string; // link to the full episode, if there is one
  sample?: boolean; // placeholder card, remove once real clips are in
}

export const clips: Clip[] = [
  {
    id: 'gil-akos-nerdcon-2026',
    title: 'Live from Fintech NerdCon with Gil Akos',
    guest: 'Gil Akos',
    event: 'Fintech NerdCon 2026',
    category: 'Fintech NerdCon',
    date: '2026-11-18',
  },
  {
    id: 'sample-1',
    title: 'Sample: a founder on their first paycheck',
    guest: 'Guest name',
    event: 'Fintech NerdCon 2026',
    category: 'Fintech NerdCon',
    date: '2026-11-18',
    sample: true,
  },
  {
    id: 'sample-2',
    title: 'Sample: what my parents taught me about debt',
    guest: 'Guest name',
    category: 'Interviews',
    date: '2026-11-01',
    sample: true,
  },
  {
    id: 'sample-3',
    title: 'Sample: one money habit in 60 seconds',
    guest: 'Ilona Limonta-Volkova',
    category: 'Money tips',
    date: '2026-10-20',
    sample: true,
  },
];
