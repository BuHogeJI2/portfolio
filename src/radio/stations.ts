export type BandId = 'fm' | 'air';

export type PanelId = 'about' | 'contact' | 'guide';

export type StationKind = 'prompt' | 'feed' | 'code' | 'self' | 'travel';

export type StationLink = {
  label: string;
  href: string;
  secondary?: boolean;
};

export type StationImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Station = {
  id: string;
  band: BandId;
  freq: string;
  /** Upper-case name for the LCD and the split-flap displays; at most `FLAP_LENGTH` characters. */
  displayName: string;
  shortName: string;
  title: string;
  genre: string;
  note: string;
  stack: string;
  kind: StationKind;
  links: StationLink[];
  image?: StationImage;
};

export type Band = {
  id: BandId;
  name: string;
  /** What the band plays, printed next to its key: the section name used across the site. */
  category: string;
  stations: Station[];
};

export type Panel = {
  id: PanelId;
  title: string;
  lcdTitle: string;
  lcdDetail: string;
  lcdSide: string;
};

export const FLAP_LENGTH = 13;

export const FM_SCALE = {
  min: 87.5,
  max: 108.5,
  majors: [88, 92, 96, 100, 104, 108],
};

const travelStack = 'Next.js · TypeScript · GraphQL · Apollo';

export const BANDS: Record<BandId, Band> = {
  fm: {
    id: 'fm',
    name: 'FM',
    category: 'PET PROJECTS',
    stations: [
      {
        id: 'prompt-helper',
        band: 'fm',
        freq: '91.4',
        displayName: 'PROMPT-HELPER',
        shortName: 'PROMPT',
        title: 'prompt-helper',
        genre: 'TOOL',
        note: 'Compose AI prompts from structured tags. Keyboard first.',
        stack: 'React · TypeScript · Radix UI · Vite',
        kind: 'prompt',
        links: [
          { label: 'Open the app', href: 'https://prompts.buhogeji.me' },
          {
            label: 'Source',
            href: 'https://github.com/BuHogeJI2/prompt-helper',
            secondary: true,
          },
        ],
      },
      {
        id: 'sybarite-feed',
        band: 'fm',
        freq: '96.8',
        displayName: 'SYBARITE-FEED',
        shortName: 'SYBARITE',
        title: 'sybarite-feed',
        genre: 'PODCAST · RU',
        note: 'A YouTube lecture channel, delivered as a podcast. In Russian.',
        stack: 'Python · Cloudflare R2 · RSS',
        kind: 'feed',
        links: [
          { label: 'Listen', href: 'https://sibarit.org' },
          {
            label: 'Source',
            href: 'https://github.com/BuHogeJI2/sybarite-feed',
            secondary: true,
          },
        ],
      },
      {
        id: 'ai-config',
        band: 'fm',
        freq: '101.5',
        displayName: 'AI-CONFIG',
        shortName: 'AI-CONFIG',
        title: 'ai-config',
        genre: 'AGENTS',
        note: 'Skills and instructions for Claude Code and Codex, from one repo.',
        stack: 'Agent skills · install tool',
        kind: 'code',
        links: [
          { label: 'Source', href: 'https://github.com/BuHogeJI2/ai-config' },
        ],
      },
      {
        id: 'this-site',
        band: 'fm',
        freq: '106.2',
        displayName: 'THIS SITE',
        shortName: 'THIS SITE',
        title: 'This site',
        genre: 'PORTFOLIO',
        note: 'The radio you are holding.',
        stack: 'React · TypeScript · Vite · Web Audio',
        kind: 'self',
        links: [
          { label: 'Source', href: 'https://github.com/BuHogeJI2/portfolio' },
        ],
      },
    ],
  },
  air: {
    id: 'air',
    name: 'AIR',
    category: 'CLIENT WORK',
    stations: [
      {
        id: 'hotelplan',
        band: 'air',
        freq: '119.10',
        displayName: 'HOTELPLAN',
        shortName: 'HOTELPLAN',
        title: 'Hotelplan',
        genre: 'TRAVEL',
        note: 'Swiss tour operator. Search, filters, maps and booking.',
        stack: travelStack,
        kind: 'travel',
        links: [{ label: 'hotelplan.ch', href: 'https://www.hotelplan.ch' }],
        image: {
          src: '/images/projects/hotelplan.webp',
          width: 1600,
          height: 862,
          alt: 'Hotelplan homepage',
        },
      },
      {
        id: 'migros-ferien',
        band: 'air',
        freq: '124.70',
        displayName: 'MIGROS-FERIEN',
        shortName: 'MIGROS-FERIEN',
        title: 'Migros-Ferien',
        genre: 'TRAVEL',
        note: 'Package holidays, flights and hotels.',
        stack: travelStack,
        kind: 'travel',
        links: [
          { label: 'migros-ferien.ch', href: 'https://migros-ferien.ch/' },
        ],
        image: {
          src: '/images/projects/migros-ferien.webp',
          width: 1600,
          height: 863,
          alt: 'Migros-Ferien homepage',
        },
      },
      {
        id: 'travelhouse',
        band: 'air',
        freq: '131.30',
        displayName: 'TRAVELHOUSE',
        shortName: 'TRAVELHOUSE',
        title: 'Travelhouse',
        genre: 'TRAVEL',
        note: 'Holidays, flights, hotels and rental cars.',
        stack: travelStack,
        kind: 'travel',
        links: [{ label: 'travelhouse.ch', href: 'https://travelhouse.ch/' }],
        image: {
          src: '/images/projects/travelhouse.webp',
          width: 1600,
          height: 860,
          alt: 'Travelhouse homepage',
        },
      },
    ],
  },
};

export const BAND_IDS: BandId[] = ['fm', 'air'];

export const PANELS: Record<PanelId, Panel> = {
  about: {
    id: 'about',
    title: 'About',
    lcdTitle: 'ABOUT ME',
    lcdDetail: 'CHOOSE A BAND',
    lcdSide: 'ON\nAIR',
  },
  contact: {
    id: 'contact',
    title: 'Contact',
    lcdTitle: 'CONTACT',
    lcdDetail: 'REQUEST LINE',
    lcdSide: 'LINES\nOPEN',
  },
  guide: {
    id: 'guide',
    title: 'Guide',
    lcdTitle: 'GUIDE',
    lcdDetail: 'SELECT A STATION',
    lcdSide: `${BANDS.fm.stations.length + BANDS.air.stations.length}\nSTATIONS`,
  },
};

export const PANEL_IDS: PanelId[] = ['about', 'contact', 'guide'];

export const SOCIAL_LINKS: StationLink[] = [
  { label: 'GitHub', href: 'https://github.com/BuHogeJI2' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/d-demidovich/' },
  {
    label: 'Upwork',
    href: 'https://www.upwork.com/freelancers/~0172bfbb89bd2d6d6b',
  },
  { label: 'CV', href: '/files/cv_demidovich_2026.pdf' },
];

export function dialPercent(freq: string): number {
  return (
    ((parseFloat(freq) - FM_SCALE.min) / (FM_SCALE.max - FM_SCALE.min)) * 100
  );
}
