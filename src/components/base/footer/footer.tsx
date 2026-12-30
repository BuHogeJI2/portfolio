import { ReactElement } from 'react';
import { Container } from '@/components/base/container/container';
import { email, socialLinksData } from '@/content/profile';
import { sourceUrls } from '@/content/sources';

const links = [
  { label: 'CV', href: sourceUrls.cv },
  ...socialLinksData,
  { label: 'Email', href: `mailto:${email}` },
];

export function Footer({
  signalHome = false,
}: {
  signalHome?: boolean;
}): ReactElement {
  return (
    <footer
      className={
        signalHome
          ? 'pb-[calc(0.25rem+env(safe-area-inset-bottom))] pt-6 lg:pt-9'
          : 'pb-[calc(0.25rem+env(safe-area-inset-bottom))] pt-7 lg:pt-10'
      }
    >
      <Container>
        <ul
          aria-label="Contact"
          className={
            signalHome
              ? 'flex flex-wrap gap-x-[clamp(1rem,4.5vw,1.75rem)] text-[0.9375rem] max-[352px]:gap-x-3 max-[352px]:text-sm'
              : 'flex flex-wrap gap-x-[clamp(0.65rem,3vw,1rem)] text-sm md:gap-x-7 md:text-[0.9375rem]'
          }
        >
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                className={
                  signalHome
                    ? 'relative inline-flex min-h-11 items-center underline after:absolute after:inset-y-0 after:left-1/2 after:min-w-11 after:-translate-x-1/2 hover:no-underline'
                    : 'inline-flex min-h-11 min-w-11 items-center hover:underline'
                }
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
