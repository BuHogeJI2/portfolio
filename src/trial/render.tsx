import { prerenderToNodeStream } from 'react-dom/static';
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router-dom';
import { trialRoutes } from './routes';

export { redirects, destination } from '@/content/redirects';
export { paths } from './routes';

const handler = createStaticHandler(trialRoutes);

interface Entry {
  file: string;
  css: string[];
}

export async function render(path: string, entry: Entry) {
  const context = await handler.query(
    new Request(new URL(path, 'http://localhost')),
  );
  if (context instanceof Response) {
    throw new Error(`Unexpected response for ${path}: ${context.status}`);
  }

  const router = createStaticRouter(handler.dataRoutes, context);
  const errors: unknown[] = [];
  const { prelude } = await prerenderToNodeStream(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#f2f1ec" />
        <meta name="robots" content="noindex" />
        {entry.css.map(file => (
          <link key={file} rel="stylesheet" href={`/${file}`} />
        ))}
      </head>
      <body>
        <div id="root">
          <StaticRouterProvider
            router={router}
            context={context}
            hydrate={false}
          />
        </div>
        <script type="module" src={`/${entry.file}`} />
      </body>
    </html>,
    {
      onError(error) {
        errors.push(error);
      },
    },
  );

  if (errors.length) {
    throw new AggregateError(errors, `Could not prerender ${path}`);
  }

  return prelude;
}
