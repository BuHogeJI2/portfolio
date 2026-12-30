import { ReactElement } from 'react';
import { Container } from '@/components/base/container/container';
import {
  email,
  socialLinksData,
} from '@/components/pages/home/social-links/social-links.const';

const links = [
  { label: 'CV', href: '/files/cv_demidovich_2026.pdf' },
  ...socialLinksData,
  { label: 'Email', href: `mailto:${email}` },
];

export function Footer(): ReactElement {
  return (
    <footer className="pb-[calc(0.25rem+env(safe-area-inset-bottom))] pt-7 lg:pt-10">
      <Container>
        <ul
          aria-label="Contact"
          className="flex flex-wrap gap-x-[clamp(0.65rem,3vw,1rem)] text-sm md:gap-x-7 md:text-[0.9375rem]"
        >
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                className="inline-flex min-h-11 min-w-11 items-center hover:underline"
                href={href}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  );
}
