import type { Slug } from './answers';
import { element } from './dom';

export type Action = 'grow-city' | 'open-wave';

export type Link =
  | { label: string; href: string }
  | { label: string; ask: Slug }
  | { label: string; action: Action };

export type LinkHandlers = {
  ask: (slug: Slug) => void;
  act: (action: Action) => void;
};

function buildLink(link: Link, handlers: LinkHandlers): HTMLElement {
  if ('href' in link) {
    return element('a', { href: link.href, textContent: link.label });
  }
  const button = element('button', {
    type: 'button',
    className: 'action' in link ? 'tool' : 'link-button',
    textContent: link.label,
  });
  button.addEventListener('click', () => {
    if ('ask' in link) handlers.ask(link.ask);
    else handlers.act(link.action);
  });
  return button;
}

export function buildLinks(links: Link[], handlers: LinkHandlers): HTMLElement {
  return element(
    'div',
    { className: 'links' },
    ...links.map(link => buildLink(link, handlers)),
  );
}
