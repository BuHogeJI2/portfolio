import {
  projects,
  experience,
  examples,
  type ProjectId,
  type Evidence,
} from './records';

export type CaseId = ProjectId | 'travel';

const credit = { textAuthor: 'agent', codeAuthor: 'not-recorded' } as const;

interface Case extends Evidence {
  slug: string;
  name: string;
  role: string;
  outcome: string;
  problem: string;
  contribution: string;
  decision: string;
  detail: string;
  constraint: string;
}

export const cases = {
  podcast: {
    ...credit,
    slug: 'podcast-feed',
    name: projects.podcast.label,
    role: projects.podcast.role,
    outcome: projects.podcast.result,
    problem: projects.podcast.problem,
    contribution: projects.podcast.text,
    decision: 'Should a failed download count as a retry?',
    detail: examples['podcast.retry'].text,
    constraint:
      'If all the older downloads fail too, the problem may affect the whole feed. Stopping here preserves the new video’s retry budget.',
    source: 'podcast.retry',
  },
  config: {
    ...credit,
    slug: 'ai-config',
    name: projects.config.label,
    role: projects.config.role,
    outcome:
      'Dmitry can update one rule for both Claude Code and Codex while keeping separate instructions for each.',
    problem: projects.config.problem,
    contribution: projects.config.text,
    decision: 'What can the two agents share?',
    detail:
      'Claude Code can read shared rules through a link. Codex reads one global instruction file, so the installer combines the shared rules with the Codex rules in AGENTS.md.',
    constraint:
      'A linked skill follows edits in the repository. A change to the Codex instructions needs another install and a new session.',
    source: 'config.install',
  },
  travel: {
    ...credit,
    slug: 'travel',
    name: experience.travel.title,
    role: 'GP Solutions · Since April 2021',
    outcome:
      'Travellers can narrow the results by date and price and explore where to stay on a map.',
    problem:
      'A booking platform brings flights, hotels and package holidays together. Travellers need to compare a large number of offers across destinations.',
    contribution:
      'Dmitry designed and built search, filtering and sorting interfaces. He worked with the backend team and travel APIs to display prices and availability.',
    decision: 'Where does a map help?',
    detail:
      'A sorted list helps compare prices. A map lets travellers check which accommodation is close to the places they want to visit.',
    constraint:
      'The booking platform is a team project. The CV describes Dmitry’s interface work. Client code and screens are private.',
    source: 'cv',
  },
} as const satisfies Record<CaseId, Case>;

export const caseIds = Object.keys(cases) as CaseId[];
export const casePath = (id: CaseId) => '/work/' + cases[id].slug;

export const supportingWork = [
  {
    ...credit,
    name: 'SIGNAL',
    type: 'Portfolio · In progress',
    text: 'This portfolio answers prepared questions locally. The agent harness for live answers is still in development.',
    href: '/explore/built',
    action: 'Explore a question',
  },
  {
    ...credit,
    name: 'Prompt Helper',
    type: 'Developer tool',
    text: 'Insert paired tags, edit the text between them and copy the finished prompt.',
    href: 'https://github.com/BuHogeJI2/prompt-helper',
    action: 'Source',
  },
  {
    ...credit,
    name: 'Learn',
    type: 'Personal notes',
    text: 'Dmitry’s notes on how browsers and software systems work, in English and Russian.',
    href: 'https://learn.buhogeji.me/',
    action: 'Read',
  },
];
