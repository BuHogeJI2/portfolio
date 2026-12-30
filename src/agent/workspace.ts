import type { CaseId } from '../content/work';
import { suggestions, type Topic } from '../content/prepared';
import { experience, type WorkflowId } from '../content/records';
import { resolveQuestion, type Availability } from './question';

export const topics = Object.keys(suggestions) as Topic[];
export const lastYear = 2026;

export interface Visit {
  page: Topic | 'home' | 'ask';
  wording: string;
  draft: string;
  project?: CaseId;
  step: WorkflowId;
  year: number;
  city: number;
  expanded: boolean;
  depth: number;
  opener?: string;
}

export const address = (page: Visit['page']) => {
  if (page === 'home') return '/';
  if (page === 'ask') return '/ask';
  return '/explore/' + page;
};

export function visitFor(path: string, saved?: Visit): Visit {
  if (saved && address(saved.page) === path) return saved;
  const page = topics.find(topic => address(topic) === path) ?? 'home';
  return {
    page,
    wording: page === 'home' ? '' : suggestions[page].question,
    draft: '',
    project: page === 'built' ? suggestions.built.initial : undefined,
    step: suggestions.agents.initial,
    year: lastYear,
    city: 7,
    expanded: false,
    depth: 0,
  };
}

export function caseQuestion(id: CaseId): Visit {
  return { ...visitFor('/'), page: 'ask', project: id, depth: 1 };
}

export function ask(visit: Visit, text: string, availability: Availability) {
  const result = resolveQuestion(
    { text, project: visit.project, availability },
    new AbortController().signal,
  );
  if (result.kind === 'ignored') return;

  const prepared = result.kind === 'prepared';
  const page = prepared ? result.topic : 'ask';
  const next = visitFor(address(page));
  const project = prepared
    ? result.selected === 'config' || result.selected === 'podcast'
      ? result.selected
      : undefined
    : visit.project;
  if (
    visit.page === page &&
    visit.project === project &&
    visit.wording.trim() === text.trim()
  )
    return;

  return {
    ...next,
    page,
    project,
    wording: text,
    draft: prepared ? '' : text,
    expanded: prepared && Boolean(result.example),
    depth: visit.page === 'home' || visit.depth > 0 ? visit.depth + 1 : 0,
  } satisfies Visit;
}

export function careerAt(year: number) {
  const entries = suggestions.experience.choices;
  const current =
    entries.findLast(id => experience[id].from <= year) ?? entries[0];
  const overlapping = entries.filter(id => {
    const job = experience[id];
    return id !== current && 'to' in job && job.from <= year && job.to >= year;
  });
  const growth =
    (year - experience.cities.from + 1) /
    (experience.travel.from - experience.cities.from);
  return { current, overlapping, growth: Math.min(1, Math.max(0, growth)) };
}
