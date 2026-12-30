import { Navigate, useLocation, type RouteObject } from 'react-router-dom';
import App from '@/app';
import { HomePage } from '@/pages/index';
import { AboutPage } from '@/pages/about';
import { WorkPage } from '@/pages/work';
import { ErrorPage } from '@/pages/404';
import { topics, address } from '@/agent/workspace';
import { caseIds, casePath } from '@/content/work';
import { RouteErrorPage } from '@/pages/route-error';
import { redirects, destination } from '@/content/redirects';

function LegacyRoute({ target }: { target: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={destination(target, search, hash)} replace />;
}

const pages: RouteObject[] = [
  { index: true, element: <HomePage />, handle: 'signal' },
  ...topics.map(topic => ({
    path: address(topic),
    element: <HomePage />,
    handle: 'signal',
  })),
  { path: '/ask', element: <HomePage />, handle: 'signal' },
  { path: '/about', element: <AboutPage /> },
  { path: '/work', element: <WorkPage /> },
  ...caseIds.map(id => ({ path: casePath(id), element: <WorkPage id={id} /> })),
  ...Object.entries(redirects).map(([path, target]) => ({
    path,
    element: <LegacyRoute target={target} />,
  })),
  { path: '*', element: <ErrorPage /> },
];

export const rootRoute = {
  path: '/',
  element: <App />,
  errorElement: <RouteErrorPage />,
  children: pages,
} satisfies RouteObject;
