import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Navbar } from '@/components/base/navbar/navbar';
import { Footer } from '@/components/base/footer/footer';

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-10 bg-content text-canvas focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:p-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1 pt-8 outline-none md:pt-12 lg:pt-16"
      >
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}
