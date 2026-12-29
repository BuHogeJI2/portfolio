import type { ResponsePage } from '../agent/run';
import type { DotDisplay } from '../display/dot-display';
import { setCityGrowth } from '../display/figures';
import { LAST_YEAR, type Answer, type Project, type Step } from './answers';
import { element } from './dom';
import { buildLinks, type LinkHandlers } from './links';

/** Fills the workspace with one prepared answer and keeps its figure in step. */
export class AnswerView {
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)');
  private answer!: Answer;
  private index = -1;
  private markControl: (index: number) => void = () => {};
  private setYear?: (year: number) => void;

  constructor(
    private readonly display: DotDisplay,
    private readonly parts: {
      question: HTMLElement;
      controls: HTMLElement;
      step: HTMLElement;
    },
    private readonly handlers: LinkHandlers,
  ) {}

  get project(): Project | undefined {
    return this.answer.steps[this.index]?.project;
  }

  render(answer: ResponsePage, project?: Project): void {
    this.parts.question.textContent = answer.question;
    if (answer.control === 'text') {
      const { text, links, figure } = answer.topic;
      this.parts.controls.replaceChildren();
      this.parts.controls.className = 'controls';
      this.parts.step.replaceChildren(
        element('p', { className: 'run-text', textContent: text }),
        buildLinks(links, this.handlers),
      );
      this.display.show(figure);
      return;
    }
    this.answer = answer;
    this.index = -1;
    this.setYear = undefined;
    this.parts.controls.className = `controls ${answer.control}`;
    this.parts.step.ariaBusy = 'false';
    this.parts.controls.replaceChildren(
      ...(answer.control === 'years' ? this.buildYears() : this.buildButtons()),
    );
    if (this.setYear) this.goToYear(LAST_YEAR);
    else {
      const selected = answer.steps.findIndex(step => step.project === project);
      this.go(Math.max(0, selected));
    }
  }

  private go(index: number): void {
    this.markControl(index);
    if (index === this.index) return;
    const first = this.index < 0;
    this.index = index;
    const step = this.answer.steps[index];
    this.parts.step.replaceChildren(...this.buildStep(step));
    this.display.show(step.figure);
    if (!first && !this.motion.matches) {
      this.parts.step.animate(
        [{ opacity: 0, translate: '0 0.5rem' }, { opacity: 1 }],
        { duration: 220, easing: 'ease-out' },
      );
    }
  }

  private buildStep(step: Step): Node[] {
    const nodes: Node[] = [
      element('p', { className: 'step-meta', textContent: step.meta }),
      element('h3', {
        className: step.text ? '' : 'compact',
        textContent: step.title,
      }),
    ];
    if (step.text) {
      nodes.push(
        element('p', { className: 'step-text', textContent: step.text }),
      );
    }
    if (step.facts) {
      nodes.push(
        element(
          'dl',
          { className: 'facts' },
          ...step.facts.map(([term, text]) =>
            element(
              'div',
              {},
              element('dt', { textContent: term }),
              element('dd', { textContent: text }),
            ),
          ),
        ),
      );
    }
    if (step.example) {
      nodes.push(
        element(
          'details',
          {},
          element('summary', { textContent: step.example.label }),
          element('p', { textContent: step.example.text }),
          buildLinks(step.example.links, this.handlers),
        ),
      );
    }
    if (step.links) nodes.push(buildLinks(step.links, this.handlers));
    return nodes;
  }

  private goToYear(year: number): void {
    const { steps } = this.answer;
    const index = steps.findLastIndex(step => year >= (step.from ?? 0));
    if (steps[index].figure === 'city') {
      const share = (year - steps[index].from! + 1) / 4;
      setCityGrowth(share, index !== this.index || this.motion.matches);
      this.display.refresh();
    }
    this.setYear?.(year);
    this.go(index);
  }

  private buildButtons(): Node[] {
    const buttons = this.answer.steps.map((step, index) => {
      const button = element(
        'button',
        { type: 'button' },
        element('span', { textContent: step.label }),
      );
      button.addEventListener('click', () => this.go(index));
      return button;
    });
    this.markControl = index =>
      buttons.forEach((button, k) => {
        button.ariaPressed = String(k === index);
        button.classList.toggle('passed', k < index);
      });
    return buttons;
  }

  private buildYears(): Node[] {
    const first = this.answer.steps[0].from!;
    const year = element('output', { className: 'year' });
    const slider = element('input', {
      type: 'range',
      min: String(first),
      max: String(LAST_YEAR),
      ariaLabel: 'Year',
    });
    const marks = element('div', { className: 'marks', ariaHidden: 'true' });
    for (const step of this.answer.steps) {
      const mark = element('span', { textContent: step.label });
      const place = (step.from! - first) / (LAST_YEAR - first);
      mark.style.setProperty('--place', String(place));
      marks.append(mark);
    }
    slider.addEventListener('input', () => this.goToYear(Number(slider.value)));
    this.markControl = () => {};
    this.setYear = value => {
      slider.value = String(value);
      year.textContent = String(value);
    };
    return [year, element('div', { className: 'ruler' }, slider, marks)];
  }
}
