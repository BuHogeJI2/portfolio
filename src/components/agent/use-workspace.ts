import { useLayoutEffect, type RefObject } from 'react';

const positions = new Map<string, number>();

function mobileDialog(panel: HTMLElement, enabled: boolean) {
  panel.toggleAttribute('data-dialog', enabled);
  const root = document.documentElement;
  root.classList.toggle('workspace-locked', enabled);
  if (enabled) {
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
  } else {
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
  }
  for (const node of document.querySelectorAll<HTMLElement>(
    '#root header, #root footer, #root a[data-skip]',
  )) {
    node.inert = enabled;
  }
}

function containFocus(event: KeyboardEvent, panel: HTMLElement) {
  const elements = Array.from(
    panel.querySelectorAll<HTMLElement>(
      'a[href],button:not(:disabled),input,summary,textarea',
    ),
  ).filter(node => node.getClientRects().length);
  const first = elements[0];
  const last = elements.at(-1);
  if (!first || !last) return;
  if (
    event.shiftKey &&
    (document.activeElement === first ||
      document.activeElement === panel.querySelector('h1'))
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function useWorkspace(
  ref: RefObject<HTMLElement | null>,
  key: string,
  close: () => void,
  composing: boolean,
) {
  useLayoutEffect(() => {
    const panel = ref.current!;
    const mobile = matchMedia('(max-width: 63.99rem)');
    const viewport = window.visualViewport;

    function sync() {
      mobileDialog(panel, mobile.matches);
      if (mobile.matches) panel.scrollTop = positions.get(key) ?? 0;
    }
    function keyboard() {
      const height =
        viewport && viewport.scale === 1 ? innerHeight - viewport.height : 0;
      panel.style.setProperty('--keyboard', Math.max(0, height) + 'px');
    }
    function handle(event: KeyboardEvent) {
      if (event.isComposing || event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'Tab' && mobile.matches) containFocus(event, panel);
    }
    sync();
    keyboard();
    panel
      .querySelector<HTMLElement>(composing ? 'textarea' : 'h1')
      ?.focus({ preventScroll: true });
    const save = () => {
      if (mobile.matches) positions.set(key, panel.scrollTop);
    };
    panel.addEventListener('scroll', save);
    document.addEventListener('keydown', handle);
    mobile.addEventListener('change', sync);
    viewport?.addEventListener('resize', keyboard);
    return () => {
      save();
      panel.removeEventListener('scroll', save);
      document.removeEventListener('keydown', handle);
      mobile.removeEventListener('change', sync);
      viewport?.removeEventListener('resize', keyboard);
      mobileDialog(panel, false);
    };
  }, [ref, key, close, composing]);
}
