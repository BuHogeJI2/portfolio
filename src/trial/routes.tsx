import { useLocation, type RouteObject } from 'react-router-dom';
import { ActionLink } from '@/components/base/action-link/action-link';
import { Container } from '@/components/base/container/container';
import { PageIntro } from '@/components/base/page-intro/page-intro';
import { featuredProject as project } from '@/components/pages/projects/project.const';
import { rootRoute } from '@/routes';

const casePath = `/work/${project.id}`;
const answerPath = '/explore/built';
const question = 'What has Dmitry built?';

const metadata = new Map([
  [
    '/',
    [
      'Dmitry Demidovich | Software Engineer',
      'Software engineer building web platforms, developer tools and agentic systems.',
    ],
  ],
  [casePath, [`${project.title} | Dmitry Demidovich`, project.summary]],
  [answerPath, [question, project.contribution]],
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

function TrialLayout() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const [title, description] = metadata.get(path) ?? [
    'Page not found',
    'This page is not part of the portfolio.',
  ];

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {metadata.has(path) && (
        <link rel="canonical" href={`https://buhogeji.me${path}`} />
      )}
      {rootRoute.element}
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

function PreparedAnswer() {
  return (
    <Container>
      <PageIntro
        eyebrow="Prepared answer"
        title={question}
        description={`Dmitry worked on ${project.title}. ${project.contribution}`}
        actions={
          <ActionLink to={casePath}>Read the {project.title} case</ActionLink>
        }
      />
    </Container>
  );
}

export const trialRoutes: RouteObject[] = [
  {
    ...rootRoute,
    element: <TrialLayout />,
    children: [
      { path: casePath, element: <ProjectCase /> },
      { path: answerPath, element: <PreparedAnswer /> },
      ...rootRoute.children,
    ],
  },
];
