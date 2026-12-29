import type { FigureName } from '../display/figures';
import type { Link } from './links';

export type Slug = 'built' | 'agents' | 'experience';

export type Project = 'podcast' | 'config';

export type Step = {
  project?: Project;
  label: string;
  meta: string;
  title: string;
  text?: string;
  facts?: [term: string, text: string][];
  example?: { label: string; text: string; links: Link[] };
  figure: FigureName;
  links?: Link[];
  /** First year of this step on the timeline. */
  from?: number;
};

export type Answer = {
  slug: Slug;
  question: string;
  control: 'tabs' | 'steps' | 'years';
  steps: Step[];
};

export const LAST_YEAR = 2026;

export const CV = '/files/cv_demidovich_2026.pdf';
export const AI_CONFIG = 'https://github.com/BuHogeJI2/ai-config';
export const PODCAST = 'https://github.com/BuHogeJI2/sybarite-feed';

export const DOWNLOAD_CHECK =
  'When a download fails, the feed tries up to three short episodes it has published before. If one downloads, the feed counts a failed attempt for the new video. If none do, it stops without using up the video’s retries.';
export const DOWNLOAD_SOURCE = {
  label: 'See the download check',
  href:
    PODCAST +
    '/blob/9fe0b3f14482013b0fa1223279e3742450060766/sybarite_feed/run.py#L99-L115',
};

export const answers: Answer[] = [
  {
    slug: 'built',
    question: 'What has Dmitry built?',
    control: 'tabs',
    steps: [
      {
        project: 'podcast',
        label: 'Podcast feed',
        meta: 'Own project, Python and GitHub Actions',
        title: 'YouTube lectures as a podcast',
        facts: [
          [
            'Problem',
            'More than a thousand lectures lived only on YouTube, out of reach for podcast apps.',
          ],
          [
            'Contribution',
            'Dmitry built a pipeline to publish the audio and distinguish a failed episode from a loss of access.',
          ],
          [
            'Result',
            'Over 1,000 episodes in one open feed, with the author’s consent.',
          ],
        ],
        figure: 'podcast',
        example: {
          label: 'How failed downloads are handled',
          text: DOWNLOAD_CHECK,
          links: [DOWNLOAD_SOURCE],
        },
        links: [
          { label: 'Listen', href: 'https://sibarit.org' },
          { label: 'Source', href: PODCAST },
        ],
      },
      {
        project: 'config',
        label: 'ai-config',
        meta: 'Own project, Python',
        title: 'One rulebook, two agents',
        facts: [
          [
            'Problem',
            'Claude Code and Codex each read their own rules, and the copies drift apart.',
          ],
          [
            'Contribution',
            'Dmitry wrote an installer that distributes shared instructions and skills to both tools.',
          ],
          ['Result', 'A workflow change can be maintained in one place.'],
        ],
        figure: 'config',
        links: [
          { label: 'See it at work', ask: 'agents' },
          { label: 'Source', href: AI_CONFIG },
        ],
      },
    ],
  },
  {
    slug: 'agents',
    question: 'How does he work with agents?',
    control: 'steps',
    steps: [
      {
        label: 'Context',
        meta: '01 / 05 · Engineering workflow',
        title: 'Share the working context',
        text: 'Dmitry keeps project conventions, instructions and reusable skills together so Claude Code and Codex can start from the same decisions.',
        figure: 'config',
        links: [{ label: 'Explore ai-config', href: AI_CONFIG }],
      },
      {
        label: 'Plan',
        meta: '02 / 05 · Engineering workflow',
        title: 'Define what success looks like',
        text: 'Before changing code, Dmitry clarifies constraints, compares approaches and agrees on observable acceptance criteria with the agent.',
        figure: 'plan',
        links: [
          {
            label: 'Read an implementation plan',
            href: PODCAST + '/blob/master/docs/plans/review-fixes.md',
          },
        ],
      },
      {
        label: 'Scope',
        meta: '03 / 05 · Engineering workflow',
        title: 'Delegate a bounded task',
        text: 'Dmitry decides which decisions to keep and which work to delegate. Each task has a clear scope, an expected result and a way to check it.',
        figure: 'talk',
      },
      {
        label: 'Review',
        meta: '04 / 05 · Engineering workflow',
        title: 'Get an independent review',
        text: 'When a change warrants a second opinion, Dmitry asks another agent to challenge assumptions. He checks the findings against the code before acting.',
        figure: 'review',
        example: {
          label: 'Example · Cookie validation',
          text: 'During a podcast feed review, Codex identified a risk of cookie values reaching logs. The fix validates each line before the downloader reads it and reports only the line number.',
          links: [
            {
              label: 'View the fix',
              href:
                PODCAST + '/commit/20d7ad4939ee6c5b5bedc076cf91c69ab950ad1f',
            },
            {
              label: 'Read the tests',
              href: PODCAST + '/blob/master/tests/test_cookies.py',
            },
          ],
        },
      },
      {
        label: 'Verify',
        meta: '05 / 05 · Engineering workflow',
        title: 'Check the result before shipping',
        text: 'Dmitry runs the relevant checks, inspects the behavior and compares it with the original goal. He makes the final call on what ships.',
        figure: 'verify',
      },
    ],
  },
  {
    slug: 'experience',
    question: 'What is his experience?',
    control: 'years',
    steps: [
      {
        label: '2014',
        from: 2014,
        meta: 'IP TelCom, 2014 to 2018',
        title: 'Telecom',
        text: 'A technician who found and fixed faults for clients, and studied communications at the same time.',
        figure: 'antenna',
      },
      {
        label: '2017',
        from: 2017,
        meta: '3ddcity.com, 2017 to 2021',
        title: 'Cities from rules',
        text: 'Dmitry wrote rules instead of drawing houses. Change a few numbers, and a whole city block builds itself again.',
        figure: 'city',
        links: [{ label: 'Grow another city', action: 'grow-city' }],
      },
      {
        label: '2021',
        from: 2021,
        meta: 'GP Solutions, since 2021',
        title: 'Search and booking',
        text: 'Search forms, filters, maps and hotel pages for large travel sites. React, Next.js, TypeScript and GraphQL.',
        figure: 'travel',
      },
      {
        label: 'Now',
        from: LAST_YEAR,
        meta: 'GP Solutions, front-end developer',
        title: 'A new stack, page by page',
        text: 'With his team, Dmitry moves a large travel site to one shared codebase that serves several brands. The old site keeps working all the time.',
        figure: 'move',
        links: [{ label: 'CV (PDF)', href: CV }],
      },
    ],
  },
];
