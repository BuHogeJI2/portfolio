import { ReactElement } from 'react';
import { NavLink } from 'react-router-dom';
import { Container } from '@/components/base/container/container';
import { BrandMark } from './brand-mark';

const linkStyles =
  'inline-flex min-h-11 min-w-11 items-center justify-center hover:underline aria-[current=page]:underline';

export function Navbar(): ReactElement {
  return (
    <header className="pt-[env(safe-area-inset-top)]">
      <Container>
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-1 border-b border-content lg:min-h-20">
          <NavLink
            to="/"
            className="inline-flex min-h-11 items-center gap-3 font-display text-[1.0625rem] font-semibold leading-none tracking-[-0.015em] max-[352px]:gap-2 max-[352px]:text-[0.9375rem]"
          >
            <BrandMark />
            Dmitry Demidovich
          </NavLink>
          <nav
            aria-label="Main"
            className="flex flex-wrap gap-x-[clamp(0.875rem,4vw,2.25rem)] max-[352px]:gap-x-1"
          >
            <NavLink to="/projects" className={linkStyles}>
              Work
            </NavLink>
            <NavLink to="/about" className={linkStyles}>
              About
            </NavLink>
          </nav>
        </div>
      </Container>
    </header>
  );
}
