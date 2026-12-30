import { useLocation, type RouteObject } from 'react-router-dom';
import { caseIds, casePath, cases } from '@/content/work';
import App from '@/app';
import { useSyncExternalStore } from 'react';
import { RunPreview } from './run-preview';
import { rootRoute } from '@/routes';
import { suggestions } from '@/content/prepared';
import { projects, workflow, experience } from '@/content/records';
import { role } from '@/content/profile';

const answerPath = '/explore/built';
const { question, initial } = suggestions.built;
const selected = projects[initial];

const metadata = new Map([
  ['/', ['Dmitry Demidovich | Software Engineer', role]],

  [answerPath, [question, selected.text]],
  ['/explore/agents', [suggestions.agents.question, workflow.context.text]],
  [
    '/explore/experience',
    [suggestions.experience.question, experience.travel.text],
  ],
  [
    '/preview/answers',
    ['Answer states', 'Internal preview of simulated responses.'],
  ],
  [
    '/about',
    [
      'About | Dmitry Demidovich',
      'Experience and approach to building product interfaces.',
    ],
  ],
  [
    '/work',
    [
      'Work | Dmitry Demidovich',
      'Podcast feed, ai-config and travel search and booking.',
    ],
  ],
]);

for (const id of caseIds) {
  const item = cases[id];
  metadata.set(casePath(id), [
    item.name + ' | Dmitry Demidovich',
    item.outcome,
  ]);
}

export const paths = [...metadata.keys()];

// The prerendered pages all use the same initial service setting.
const subscribe = () => () => {};

function TrialLayout() {
  const { pathname, search } = useLocation();
  const mode = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(search).get('service'),
    () => null,
  );
  const path = pathname.replace(/\/+$/, '') || '/';
  const [title, description] =
    path === '/ask'
      ? ['Question', 'Ask about Dmitry’s work.']
      : (metadata.get(path) ?? [
          'Page not found',
          'This page is not part of the portfolio.',
        ]);

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {metadata.has(path) && !path.startsWith('/preview/') && (
        <link rel="canonical" href={`https://buhogeji.me${path}`} />
      )}
      <App
        preview={
          mode === 'unavailable' || mode === 'limited' ? mode : 'available'
        }
      />
    </>
  );
}

export const trialRoutes: RouteObject[] = [
  {
    ...rootRoute,
    element: <TrialLayout />,
    children: [
      { path: '/preview/answers', element: <RunPreview /> },
      ...rootRoute.children,
    ],
  },
];
