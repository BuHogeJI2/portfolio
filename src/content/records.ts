import type { SourceId } from './sources';

type Author = 'dmitry' | 'agent' | 'both' | 'not-recorded';

export interface Evidence {
  source: SourceId;
  textAuthor: Author;
  codeAuthor: Author;
  links?: readonly SourceId[];
  note?: string;
}

interface Entry extends Evidence {
  label: string;
  title: string;
  text: string;
  exampleId?: ExampleId;
}

interface Project extends Entry {
  role: string;
  stack: readonly string[];
  problem: string;
  result: string;
}

interface Employment extends Entry {
  from: number;
  to?: number;
}

const credit = { textAuthor: 'agent', codeAuthor: 'not-recorded' } as const;

export const projects = {
  podcast: {
    ...credit,
    source: 'podcast.repo',
    exampleId: 'podcast.retry',
    links: ['podcast.listen'],
    label: 'Podcast feed',
    title: 'YouTube lectures as a podcast',
    role: 'Personal project',
    stack: ['Python', 'GitHub Actions'],
    problem:
      'Listeners needed a way to follow a YouTube lecture series in a podcast app.',
    text: 'Dmitry built a pipeline that downloads lecture audio and updates the podcast feed each day.',
    result:
      'Listeners can subscribe once and receive new episodes in their podcast app.',
  },
  config: {
    ...credit,
    source: 'config.repo',
    label: 'ai-config',
    title: 'Shared instructions for two coding agents',
    role: 'Personal project',
    stack: ['Python'],
    problem:
      'Keeping separate copies of the same rules in Claude Code and Codex made it easy for them to drift.',
    text: 'Dmitry built an installer that generates instructions and links reusable skills for both agents.',
    result:
      'He can change a shared rule in one place and keep instructions specific to each agent.',
  },
} as const satisfies Record<string, Project>;

export const examples = {
  'podcast.retry': {
    ...credit,
    source: 'podcast.retry',
    label: 'Download check',
    title: 'How failed downloads are handled',
    text: 'After a failed download, the feed tries up to three of the shortest episodes it has already published. If one downloads, the new video uses a retry. If none download, the run stops without charging a retry to that video.',
  },
  'podcast.cookies': {
    ...credit,
    source: 'podcast.fix',
    links: ['podcast.plan', 'podcast.tests'],
    label: 'Review example',
    title: 'Cookie validation',
    text: 'A Codex review found that a malformed cookie could expose its value in a log. The feed now checks each line before starting the downloader and identifies a bad line by number.',
  },
} as const satisfies Record<string, Entry>;

export const workflow = {
  context: {
    ...credit,
    source: 'config.repo',
    label: 'Context',
    title: 'Share the working context',
    text: 'Dmitry gives Claude Code and Codex shared conventions, instructions and skills through ai-config.',
  },
  plan: {
    ...credit,
    source: 'podcast.plan',
    label: 'Plan',
    title: 'Decide what to check',
    text: 'Dmitry and the agent compare options, agree on the scope and define how to verify the result.',
  },
  scope: {
    ...credit,
    source: 'workflow',
    label: 'Scope',
    title: 'Delegate one task',
    text: 'Dmitry sets the boundaries of a change and identifies the decisions he wants to make himself.',
  },
  review: {
    ...credit,
    source: 'podcast.plan',
    exampleId: 'podcast.cookies',
    label: 'Review',
    title: 'Ask for an independent review',
    text: 'For a second opinion, Dmitry asks another agent to challenge the change. He checks the findings against the code.',
  },
  verify: {
    ...credit,
    source: 'workflow',
    label: 'Verify',
    title: 'Check the result',
    text: 'Dmitry compares the result with the original goal, reviews the checks and decides what ships.',
  },
} as const satisfies Record<string, Entry>;

export const experience = {
  telecom: {
    ...credit,
    source: 'cv',
    label: 'IP TelCom',
    title: 'Telecom technician',
    from: 2014,
    to: 2018,
    text: 'Dmitry worked with clients to identify and fix communications faults.',
  },
  cities: {
    ...credit,
    source: 'cv',
    label: '3ddcity.com',
    title: 'Procedural cities',
    from: 2017,
    to: 2021,
    text: 'Dmitry wrote CGA scripts that generated 3D buildings. Changing the parameters produced different cityscapes.',
  },
  travel: {
    ...credit,
    source: 'cv',
    label: 'GP Solutions',
    title: 'Travel search and booking',
    from: 2021,
    text: 'Since April 2021, Dmitry has worked on travel interfaces at GP Solutions, including search, filtering, sorting and map-based discovery for booking journeys.',
  },
} as const satisfies Record<string, Employment>;

export const records = { ...projects, ...examples, ...workflow, ...experience };
export type RecordId = keyof typeof records;
export type ExampleId = keyof typeof examples;
export type ProjectId = keyof typeof projects;
export type WorkflowId = keyof typeof workflow;
export type ExperienceId = keyof typeof experience;
export type ContentRecord = Project | Employment | Entry;
