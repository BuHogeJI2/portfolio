import { text } from 'node:stream/consumers';
import { readFile, writeFile } from 'node:fs/promises';
import { build, preview } from 'vite';
import tsPaths from 'vite-tsconfig-paths';

const outDir = '.tmp/trial/client';
const serverDir = '.tmp/trial/server';
const input = 'src/trial/client.tsx';

await build({
  envFile: false,
  build: { outDir, manifest: true, rollupOptions: { input } },
});
await build({
  configFile: false,
  envFile: false,
  plugins: [tsPaths()],
  esbuild: { jsx: 'automatic' },
  build: {
    outDir: serverDir,
    copyPublicDir: false,
    ssr: 'src/trial/render.tsx',
  },
});

const { render, paths, redirects, destination } = await import(
  '../.tmp/trial/server/render.js'
);
const manifest = JSON.parse(
  await readFile(`${outDir}/.vite/manifest.json`, 'utf8'),
);
const pages = new Map();

for (const path of paths) {
  const file = path === '/' ? 'index' : path.slice(1).replaceAll('/', '-');
  const stream = await render(path, manifest[input]);
  await writeFile(`${outDir}/${file}.html`, stream);
  pages.set(path, `/${file}.html`);
}

const notFound = await text(await render('/404', manifest[input]));

function servePage(request, response, next) {
  const { pathname, search } = new URL(`http://localhost${request.url}`);
  const path = pathname.replace(/\/+$/, '') || '/';

  if (path === '/ask') {
    response
      .writeHead(302, { Location: '/', 'Cache-Control': 'no-store' })
      .end();
    return;
  }

  if (Object.hasOwn(redirects, path)) {
    response
      .writeHead(308, { Location: destination(redirects[path], search) })
      .end();
    return;
  }

  if (pages.has(path)) {
    request.url = pages.get(path);
    return next();
  }

  if (/\.[^/]+$/.test(path) && !path.endsWith('.html')) return next();

  response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(notFound);
}

const server = await preview({
  configFile: false,
  appType: 'mpa',
  build: { outDir },
  preview: { host: '127.0.0.1' },
  plugins: [
    {
      name: 'trial-pages',
      configurePreviewServer(server) {
        server.middlewares.use(servePage);
      },
    },
  ],
});
server.printUrls();
