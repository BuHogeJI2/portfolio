import { DotDisplay } from './display/dot-display';
import { bindComposerGlyph, glyphSvg } from './field/glyph';
import { finishMorphs, morph, pathsBetween, pathsToGlyph } from './field/morph';
import { loadWave, saveWave } from './field/saved-wave';
import { SignalField } from './field/signal-field';
import { growNewCity } from './display/figures';
import { AnswerView } from './workspace/answer-view';
import {
  answers,
  type Answer,
  type Slug,
  type Project,
} from './workspace/answers';
import type { Action, LinkHandlers } from './workspace/links';
import { resolveQuestion, type ResponsePage } from './agent/run';

function get<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

document.querySelectorAll('[data-glyph]').forEach(slot => {
  slot.innerHTML = glyphSvg();
});

const phone = matchMedia('(max-width: 63.99rem)');
const title = document.title;
const hero = get('#hero');
const questions = get('#questions');
const workspace = get('#workspace');
const workspaceGlyph = get('.workspace-glyph');
const canvas = get<HTMLCanvasElement>('#field');
const figure = get<HTMLCanvasElement>('#display');

const field = new SignalField(canvas);
const savedWave = loadWave();
if (savedWave) field.restore(savedWave);

const waveTools = get('#wave-tools');
const openWave = get<HTMLButtonElement>('#open-wave');
const density = get<HTMLInputElement>('#density');
const reset = get('#reset');

function showFieldFacts(): void {
  get('#dot-count').textContent = field.dotCount.toLocaleString('en');
  density.value = String(field.columns);
  reset.hidden = !field.shape;
}
field.onChange = showFieldFacts;
showFieldFacts();

function setWaveOpen(open: boolean): void {
  openWave.setAttribute('aria-expanded', String(open));
  openWave.textContent = open ? 'Done' : 'Open the wave';
  waveTools.hidden = !open;
  hero.classList.toggle('wave-open', open);
  field.open(open);
  if (!open) saveWave(field.shape);
  showFieldFacts();
}
addEventListener('pagehide', () => saveWave(field.shape));
openWave.addEventListener('click', () =>
  setWaveOpen(openWave.getAttribute('aria-expanded') !== 'true'),
);
density.addEventListener('input', () =>
  field.setColumns(Number(density.value)),
);
get('#shuffle').addEventListener('click', () => field.shuffle());
reset.addEventListener('click', () => {
  field.reset();
  saveWave(undefined);
  showFieldFacts();
  openWave.focus({ preventScroll: true });
});

const display = new DotDisplay(figure, 'wave');
const parts = {
  question: get('#question'),
  controls: get('#controls'),
  step: get('#step'),
};
const handlers: LinkHandlers = { ask, act };
const answerView = new AnswerView(display, parts, handlers);

let current: ResponsePage | undefined;
let openedBefore = false;
let returnScroll = 0;
let afterClose: (() => void) | undefined;
let opener: HTMLElement | undefined;

const composer = get<HTMLFormElement>('#ask');
const input = get<HTMLTextAreaElement>('#query');
const caption = get('.caption');
const start = get('.start');
const others = get('.others');
const compact = matchMedia('(max-width: 47.99rem)');
const fieldContainer = get('.field');
const intro = get('.intro');
const header = get('.header');

function arrangeHome(): void {
  if (
    current ||
    !waveTools.hidden ||
    composer.contains(document.activeElement) ||
    input.value
  )
    return;

  const height =
    header.offsetHeight +
    intro.offsetHeight +
    fieldContainer.offsetHeight +
    start.offsetHeight;
  const spacing =
    parseFloat(getComputedStyle(hero).paddingTop) +
    parseFloat(getComputedStyle(fieldContainer).marginTop) +
    parseFloat(getComputedStyle(start).marginTop);
  const questionsFirst = phone.matches && height + spacing > innerHeight;

  if (questionsFirst && intro.nextElementSibling !== start) {
    fieldContainer.before(start);
  } else if (!questionsFirst && hero.lastElementChild !== start) {
    hero.append(start);
  }
}

function keepInputVisible(): void {
  if (document.activeElement !== input || !phone.matches) return;

  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const bottom = top + (viewport?.height ?? innerHeight);

  if (current) {
    const keyboard =
      viewport && viewport.scale === 1 ? innerHeight - viewport.height : 0;
    workspace.style.setProperty('--keyboard', Math.max(0, keyboard) + 'px');
  }

  const rect = composer.getBoundingClientRect();
  const minimum = top + (current ? get('.workspace-bar').offsetHeight : 0) + 8;
  const overflow = rect.bottom - bottom + 8;

  if (overflow > 0 || rect.top < minimum) {
    const container = current ? workspace : window;
    container.scrollBy({
      top: overflow > 0 ? overflow : rect.top - minimum,
      behavior: 'instant',
    });
  }
}

function resizeInput(): void {
  if (!CSS.supports('field-sizing', 'content')) {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  }
  keepInputVisible();
}

function updatePlaceholder(): void {
  input.placeholder = current
    ? 'Ask a follow-up'
    : compact.matches
      ? 'Ask about his work'
      : 'Explore projects, experience or ideas…';
  resizeInput();
}

bindComposerGlyph(input, get('#ask .glyph'));
window.visualViewport?.addEventListener('resize', keepInputVisible);
input.addEventListener('focus', keepInputVisible);
window.addEventListener('resize', () => {
  updatePlaceholder();
  arrangeHome();
});

const layout = new ResizeObserver(arrangeHome);
for (const part of [header, intro, fieldContainer, start]) layout.observe(part);
updatePlaceholder();

function act(action: Action): void {
  switch (action) {
    case 'grow-city':
      growNewCity();
      display.show('city', true);
      break;
    case 'open-wave':
      afterClose = () => {
        setWaveOpen(true);
        openWave.focus({ preventScroll: true });
      };
      goHome();
      break;
  }
}

input.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  composer.requestSubmit();
});

composer.addEventListener('submit', event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) {
    input.focus();
    return;
  }
  if (document.activeElement !== input)
    event.submitter?.focus({ preventScroll: true });
  input.value = '';
  resizeInput();
  submitQuestion(question);
});
input.addEventListener('input', () => {
  resizeInput();
  if (!current) field.type(input.value.length);
});

function questionButton({ slug, question }: Answer): HTMLLIElement {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `/explore/${slug}`;
  link.dataset.ask = slug;
  link.innerHTML =
    '<span></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" /></svg>';
  link.querySelector('span')!.textContent = question;
  item.append(link);
  return item;
}

questions.append(...answers.map(questionButton));
for (const part of [questions, composer]) {
  part.addEventListener('focusin', () => field.hold(true));
  part.addEventListener('focusout', () => field.hold(false));
}
questions.addEventListener('pointerover', () => field.hold(true));
questions.addEventListener('pointerleave', () =>
  field.hold(composer.contains(document.activeElement)),
);

// The browser would restore the old position after popstate and undo our own scrolling.
history.scrollRestoration = 'manual';

function syncBackground(): void {
  const covered = !!current && phone.matches;
  document.documentElement.classList.toggle('locked', covered);
  if (covered) {
    workspace.setAttribute('role', 'dialog');
    workspace.setAttribute('aria-modal', 'true');
  } else {
    workspace.removeAttribute('role');
    workspace.removeAttribute('aria-modal');
  }
  for (const part of [get('.header'), get('.skip'), get('.footer'), hero]) {
    part.inert = covered;
  }
}
phone.addEventListener('change', syncBackground);

function render(page: ResponsePage): void {
  current = page;
  updatePlaceholder();
  answerView.render(page, (history.state as HistoryState)?.project);
  document.title = page.slug ? page.question + ' – ' + title : title;
  get('#origin').textContent = 'Prepared answer';
  get('#others').replaceChildren(
    ...answers.filter(other => other.slug !== page.slug).map(questionButton),
  );
}

/** The first transition explains the idea. After that it should not be waited for. */
function setPace(): number {
  const pace = openedBefore ? 0.5 : 1;
  document.documentElement.style.setProperty('--pace', String(pace));
  return pace;
}

function openWorkspace(page: ResponsePage, animated: boolean): void {
  finishMorphs();
  const pace = setPace();
  openedBefore ||= animated;
  returnScroll = scrollY;
  const dots = animated ? field.screenDots() : [];
  setWaveOpen(false);
  field.hold(false);
  hero.classList.remove('returning');

  // Set before the first layout, or the texts would fade out instead of in.
  workspace.classList.toggle('entering', animated);
  const active = document.activeElement;
  opener =
    active instanceof HTMLElement && active !== document.body
      ? active
      : get('#headline');
  workspace.hidden = false;
  others.prepend(composer, caption);
  render(page);
  hero.classList.add('away');
  syncBackground();
  workspace.scrollTop = 0;
  if (!phone.matches) scrollTo({ top: 0, behavior: 'instant' });
  get('#question').focus({ preventScroll: true });
  field.sleep(true);
  if (!animated) return;

  workspaceGlyph.style.visibility = 'hidden';
  figure.style.visibility = 'hidden';
  display.hold();
  const glyphBox = workspaceGlyph.getBoundingClientRect();
  requestAnimationFrame(() => workspace.classList.remove('entering'));
  morph(pathsToGlyph(dots, glyphBox), { duration: 720 * pace }, () => {
    workspaceGlyph.style.visibility = '';
  });
  morph(
    pathsToGlyph(display.screenDots(), glyphBox),
    { duration: 720 * pace, wait: 520 * pace, reverse: true },
    () => {
      figure.style.visibility = '';
      display.release();
    },
  );
}

function switchPage(page: ResponsePage): void {
  finishMorphs();
  render(page);
  if (phone.matches) workspace.scrollTo({ top: 0, behavior: 'instant' });
  else scrollTo({ top: 0, behavior: 'instant' });
  get('#question').focus({ preventScroll: true });
}

function closeWorkspace(): void {
  finishMorphs();
  const dots = display.screenDots();
  start.prepend(composer, caption);
  const pace = setPace();
  current = undefined;
  document.title = title;
  workspace.hidden = true;
  hero.classList.remove('away');
  updatePlaceholder();
  arrangeHome();
  syncBackground();
  scrollTo({ top: returnScroll, behavior: 'instant' });

  field.sleep(false);

  const next = afterClose;
  afterClose = undefined;
  if (!next) {
    const target =
      opener === input && phone.matches
        ? composer.querySelector('button')
        : opener;
    target?.focus({ preventScroll: true });
  }
  hero.classList.add('returning');
  canvas.style.visibility = 'hidden';
  morph(
    pathsBetween(dots, field.screenDots()),
    { duration: 720 * pace },
    () => {
      canvas.style.visibility = '';
      next?.();
    },
  );
}
hero.addEventListener('animationend', event => {
  if (event.target === get('.start')) hero.classList.remove('returning');
});

type HistoryState = {
  /** How many steps back the home page is, when the visitor came from it. */
  home?: number;
  /** Keep the submitted wording out of the address, which may be logged. */
  question?: string;
  project?: Project;
} | null;

function followAddress(animated = true): void {
  if (/^\/explore\/problems\/?$/.test(location.pathname)) {
    history.replaceState({ home: history.state?.home }, '', '/explore/built');
  }

  const slug = location.pathname.match(/^\/explore\/([a-z]+)\/?$/)?.[1];
  const state = history.state as HistoryState;
  const saved = state?.question;
  const known = answers.find(answer => answer.slug === slug);
  const question =
    known || location.pathname === '/ask'
      ? (saved ?? known?.question)
      : undefined;
  if (question)
    showResponse(resolveQuestion(question, state?.project), animated);
  else if (current) closeWorkspace();
}

function showResponse(page: ResponsePage, animated = true): void {
  if (current) switchPage(page);
  else openWorkspace(page, animated);
}

function ask(slug: Slug): void {
  const answer = answers.find(item => item.slug === slug);
  if (answer) submitQuestion(answer.question);
}

function submitQuestion(question: string): void {
  const project =
    current?.control === 'tabs'
      ? answerView.project
      : current?.control === 'text'
        ? current.topic.project
        : undefined;
  const page = resolveQuestion(question, project);
  const address = page.slug ? '/explore/' + page.slug : '/ask';

  if (page.slug !== current?.slug || page.question !== current?.question) {
    const state = history.state as HistoryState;
    const home = current ? state?.home && state.home + 1 : 1;
    if (current?.control === 'tabs') {
      history.replaceState({ ...state, project }, '');
    }

    history.pushState(
      {
        home,
        question,
        project: page.control === 'text' ? page.topic.project : undefined,
      },
      '',
      address,
    );
  }
  showResponse(page);
}

function goHome(): void {
  if (!current) return;
  const home = (history.state as HistoryState)?.home;
  if (home) {
    history.go(-home);
    return;
  }
  history.replaceState(null, '', '/');
  followAddress();
}

addEventListener('popstate', () => followAddress());
get('#close').addEventListener('click', goHome);
document.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  const link = (event.target as HTMLElement).closest('a');
  if (link?.dataset.ask) {
    event.preventDefault();
    link.focus({ preventScroll: true });
    ask(link.dataset.ask as Slug);
  } else if (link && 'home' in link.dataset) {
    event.preventDefault();
    goHome();
  }
});
addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  if (current) goHome();
  else if (!waveTools.hidden) {
    setWaveOpen(false);
    openWave.focus();
  }
});

followAddress(false);
