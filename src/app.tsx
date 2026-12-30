import {
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatches,
} from 'react-router-dom';
import type { Availability } from '@/agent/question';
import { Navbar } from '@/components/base/navbar/navbar';
import { Footer } from '@/components/base/footer/footer';

export default function App({ preview }: { preview?: Availability }) {
  const signalHome = useMatches().some(match => match.handle === 'signal');
  const { pathname } = useLocation();
  const home = signalHome && pathname === '/';
  return (
    <div className="flex min-h-svh flex-col">
      {!preview && pathname === '/ask' && (
        <meta name="robots" content="noindex" />
      )}
      <a
        data-skip
        href={home ? '#query' : '#main'}
        className="sr-only z-10 bg-content text-canvas focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:p-3"
      >
        {home ? 'Skip to the question field' : 'Skip to content'}
      </a>
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className={
          signalHome
            ? 'grid flex-1 grid-cols-1 overflow-x-clip outline-none'
            : 'flex-1 pt-8 outline-none md:pt-12 lg:pt-16'
        }
      >
        <Outlet context={preview} />
      </main>
      <Footer signalHome={signalHome} />
      <ScrollRestoration />
    </div>
  );
}
