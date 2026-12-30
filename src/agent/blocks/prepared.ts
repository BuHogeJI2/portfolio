import { suggestions } from '../../content/prepared';
import { experience, type WorkflowId } from '../../content/records';
import type { FigureName } from '../../visual-engine/display/figures';
import { careerAt, type Visit } from '../workspace';

const workflowFigures = {
  context: 'config',
  plan: 'plan',
  scope: 'talk',
  review: 'review',
  verify: 'verify',
} satisfies Record<WorkflowId, FigureName>;

export function illustration(visit: Visit): FigureName | undefined {
  switch (visit.page) {
    case 'built':
      return visit.project;
    case 'agents':
      return workflowFigures[visit.step];
    case 'experience': {
      const { current } = careerAt(visit.year);
      if (current === 'cities') return 'city';
      return current === 'travel' ? 'travel' : 'antenna';
    }
  }
}

export function careerLabel(id: keyof typeof experience) {
  const entry = experience[id];
  const end = 'to' in entry ? entry.to : 'present';
  return entry.label + ' · ' + entry.from + '–' + end;
}

export function stepNumber(step: WorkflowId) {
  const steps = suggestions.agents.choices;
  return 'Step ' + (steps.indexOf(step) + 1) + ' of ' + steps.length;
}
