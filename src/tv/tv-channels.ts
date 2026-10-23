import {
  BANDS,
  type StationImage,
  type StationKind,
  type StationLink,
} from '@/radio/stations';

export type TvGroupId = 'about' | 'work' | 'pet';

export type TvBlock =
  | { type: 'image'; image: StationImage; portrait?: boolean }
  | { type: 'art'; kind: StationKind }
  | { type: 'qa'; question: string; answer: string }
  | { type: 'entry'; label: string; title: string; text: string }
  | { type: 'group'; title: string; items: string[] }
  | { type: 'text'; text: string }
  | { type: 'facts'; items: Array<[string, string]> }
  | { type: 'links'; links: StationLink[] };

export type TvChannel = {
  id: string;
  group: TvGroupId;
  name: string;
  title: string;
  blocks: TvBlock[];
};

/** Channel groups in the order they appear on the set; the titles match the radio's band legends. */
export const TV_GROUPS: Array<{ id: TvGroupId; title: string }> = [
  { id: 'about', title: 'ABOUT ME' },
  { id: 'work', title: BANDS.air.category },
  { id: 'pet', title: BANDS.fm.category },
];

const travelFacts: Array<[string, string]> = [
  ['ON BOARD', 'From launch'],
  ['CREW', 'Frontend'],
  ['WORKED ON', 'Search, filters, maps, booking'],
  [
    'STACK',
    'Next.js · TypeScript · GraphQL · Apollo · Styled Components · Bit.dev · Jest',
  ],
];

const sharedPlatform =
  'Hotelplan, Migros-Ferien and Travelhouse run on one shared stack and component tooling.';

function findStation(id: string) {
  return Object.values(BANDS)
    .flatMap(band => band.stations)
    .find(candidate => candidate.id === id);
}

function stationLinks(id: string): StationLink[] {
  return findStation(id)?.links ?? [];
}

function stationPicture(id: string): TvBlock[] {
  const station = findStation(id);
  if (!station) return [];
  if (station.image) return [{ type: 'image', image: station.image }];
  return [{ type: 'art', kind: station.kind }];
}

const personalChannels: TvChannel[] = [
  {
    id: 'prompt-helper',
    group: 'pet',
    name: 'PROMPT',
    title: 'prompt-helper',
    blocks: [
      ...stationPicture('prompt-helper'),
      {
        type: 'text',
        text: 'A small app for writing prompts for AI tools. You build a prompt from structured tags and copy the result. Everything works from the keyboard.',
      },
      {
        type: 'facts',
        items: [['STACK', 'React · TypeScript · Radix UI · Vite']],
      },
      { type: 'links', links: stationLinks('prompt-helper') },
    ],
  },
  {
    id: 'sybarite-feed',
    group: 'pet',
    name: 'SYBARITE',
    title: 'sybarite-feed',
    blocks: [
      ...stationPicture('sybarite-feed'),
      {
        type: 'text',
        text: 'A YouTube lecture channel, delivered as a podcast feed you can follow in any podcast app. The lectures are in Russian.',
      },
      { type: 'facts', items: [['STACK', 'Python · Cloudflare R2 · RSS']] },
      { type: 'links', links: stationLinks('sybarite-feed') },
    ],
  },
  {
    id: 'ai-config',
    group: 'pet',
    name: 'AI-CONFIG',
    title: 'ai-config',
    blocks: [
      ...stationPicture('ai-config'),
      {
        type: 'text',
        text: 'One repository with the skills and instructions I use with Claude Code and Codex, installed into both from the same source.',
      },
      {
        type: 'facts',
        items: [
          ['CONTAINS', 'Agent skills · shared instructions · install tool'],
        ],
      },
      { type: 'links', links: stationLinks('ai-config') },
    ],
  },
  {
    id: 'this-site',
    group: 'pet',
    name: 'THIS SITE',
    title: 'This site',
    blocks: [
      ...stationPicture('this-site'),
      {
        type: 'text',
        text: 'A radio instead of a CV. Every sound is synthesized in the browser with Web Audio; there are no audio files. The flap boards, the needle and the printing paper are plain CSS.',
      },
      {
        type: 'facts',
        items: [
          ['STACK', 'React · TypeScript · Vite · CSS Modules · Web Audio'],
        ],
      },
      { type: 'links', links: stationLinks('this-site') },
    ],
  },
];

const travelChannels: TvChannel[] = [
  {
    id: 'hotelplan',
    group: 'work',
    name: 'HOTELPLAN',
    title: 'Hotelplan',
    blocks: [
      ...stationPicture('hotelplan'),
      {
        type: 'text',
        text: 'The consumer site of a long-standing Swiss tour operator: package holidays, flights, hotels, transfers and extras. Destinations, dates, transport and rooms have to stay easy to compare, also on a phone.',
      },
      { type: 'facts', items: travelFacts },
      { type: 'text', text: sharedPlatform },
      { type: 'links', links: stationLinks('hotelplan') },
    ],
  },
  {
    id: 'migros-ferien',
    group: 'work',
    name: 'MIGROS-FERIEN',
    title: 'Migros-Ferien',
    blocks: [
      ...stationPicture('migros-ferien'),
      {
        type: 'text',
        text: 'A Swiss travel portal for package holidays, flights and hotels. A broad holiday offer that has to stay simple to search and compare.',
      },
      { type: 'facts', items: travelFacts },
      { type: 'text', text: sharedPlatform },
      { type: 'links', links: stationLinks('migros-ferien') },
    ],
  },
  {
    id: 'travelhouse',
    group: 'work',
    name: 'TRAVELHOUSE',
    title: 'Travelhouse',
    blocks: [
      ...stationPicture('travelhouse'),
      {
        type: 'text',
        text: 'Holidays, flights, hotels and rental cars for destinations worldwide. A wide range of products organized into paths that stay readable.',
      },
      { type: 'facts', items: travelFacts },
      { type: 'text', text: sharedPlatform },
      { type: 'links', links: stationLinks('travelhouse') },
    ],
  },
];

export const TV_CHANNELS: TvChannel[] = [
  {
    id: 'interview',
    group: 'about',
    name: 'INTERVIEW',
    title: 'The long interview',
    blocks: [
      {
        type: 'image',
        portrait: true,
        image: {
          src: '/images/photos/d_demidovich_profile.webp',
          width: 1122,
          height: 1402,
          alt: 'Dmitry Demidovich',
        },
      },
      {
        type: 'qa',
        question: 'What do you build?',
        answer:
          'Frontends for Swiss travel platforms: Hotelplan, Migros-Ferien and Travelhouse. I have been on them since they launched and have worked on every part: search, filters, maps and booking.',
      },
      {
        type: 'qa',
        question: 'Since when?',
        answer:
          'I started building production web interfaces in 2020, with React and TypeScript.',
      },
      {
        type: 'qa',
        question: 'And outside work?',
        answer:
          'Small tools I use myself: a prompt composer, a podcast feed made from a lecture channel, a shared kit for my coding agents, and this radio.',
      },
      {
        type: 'qa',
        question: 'How do you work with AI?',
        answer:
          'Claude Code and Codex write and review a lot of code with me. I keep the decisions and check what ships.',
      },
    ],
  },
  {
    id: 'timeline',
    group: 'about',
    name: 'TIMELINE',
    title: 'Timeline',
    blocks: [
      {
        type: 'entry',
        label: '2020',
        title: 'First production frontends',
        text: 'React, TypeScript and responsive interfaces.',
      },
      {
        type: 'entry',
        label: 'TRAVEL',
        title: 'Hotelplan, Migros-Ferien, Travelhouse',
        text: 'On board from launch: search, filters, maps and multi-step booking.',
      },
      {
        type: 'entry',
        label: 'TODAY',
        title: 'Travel by day, own tools on the side',
        text: 'prompt-helper, sybarite-feed, ai-config and this radio.',
      },
    ],
  },
  {
    id: 'toolbox',
    group: 'about',
    name: 'TOOLBOX',
    title: 'Toolbox',
    blocks: [
      {
        type: 'group',
        title: 'Interfaces',
        items: [
          'React',
          'Next.js',
          'TypeScript',
          'JavaScript',
          'HTML',
          'CSS',
          'Styled Components',
          'Tailwind CSS',
        ],
      },
      {
        type: 'group',
        title: 'Data and systems',
        items: [
          'GraphQL',
          'Apollo',
          'Storybook',
          'Bit.dev',
          'CSS Modules',
          'SCSS',
        ],
      },
      {
        type: 'group',
        title: 'Quality and delivery',
        items: ['Git', 'Vite', 'Webpack', 'ESLint', 'Jest', 'Figma'],
      },
      {
        type: 'group',
        title: 'AI-assisted work',
        items: ['Claude Code', 'Codex', 'Cursor'],
      },
    ],
  },
  ...travelChannels,
  ...personalChannels,
];

export const TV_CHANNEL_IDS = TV_CHANNELS.map(channel => channel.id);

export function channelIndex(id: string): number {
  return Math.max(0, TV_CHANNEL_IDS.indexOf(id));
}
