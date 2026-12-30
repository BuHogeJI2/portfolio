import { useLocation, type RouteObject } from 'react-router-dom';
import { ActionLink } from '@/components/base/action-link/action-link';
import { Container } from '@/components/base/container/container';
import { PageIntro } from '@/components/base/page-intro/page-intro';
import { featuredProject as project } from '@/components/pages/projects/project.const';
import App from '@/app';
import { useSyncExternalStore } from 'react';
import { RunPreview } from './run-preview';
import { rootRoute } from '@/routes';
import { suggestions } from '@/content/prepared';
import { projects, workflow, experience } from '@/content/records';
import { role } from '@/content/profile';

const casePath = `/work/${project.id}`;
const answerPath = '/explore/built';
const { question, initial } = suggestions.built;
const selected = projects[initial];

const metadata = new Map([
  ['/', ['Dmitry Demidovich | Software Engineer', role]],
  [casePath, [`${project.title} | Dmitry Demidovich`, project.summary]],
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
    '/projects',
    [
      'Work | Dmitry Demidovich',
      'Selected travel platforms and booking interfaces.',
    ],
  ],
  [
    '/skills',
    ['Skills | Dmitry Demidovich', 'Capabilities and development tools.'],
  ],
  [
    '/contact',
    [
      'Contact | Dmitry Demidovich',
      'Get in touch with Dmitry about a project.',
    ],
  ],
]);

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

function ProjectCase() {
  return (
    <Container className="space-y-6">
      <PageIntro
        eyebrow="Case study"
        title={project.title}
        description={project.summary}
      />
      <p className="max-w-prose">{project.challenge}</p>
      <p className="max-w-prose">{project.contribution}</p>
      <ActionLink to={answerPath}>{question}</ActionLink>
    </Container>
  );
}

export const trialRoutes: RouteObject[] = [
  {
    ...rootRoute,
    element: <TrialLayout />,
    children: [
      { path: casePath, element: <ProjectCase /> },
      { path: '/preview/answers', element: <RunPreview /> },
      ...rootRoute.children,
    ],
  },
];
