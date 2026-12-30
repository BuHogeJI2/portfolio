import { describe, expect, it } from 'vitest';
import { suggestions } from '../content/prepared';
import { illustration, stepNumber } from './blocks/prepared';
import {
  address,
  ask,
  careerAt,
  caseQuestion,
  lastYear,
  visitFor,
  type Visit,
} from './workspace';

const home = visitFor('/');
const built = visitFor('/explore/built');
const followUp = 'How does it handle failures?';

describe('prepared visits', () => {
  it('keeps the original question separate from the public destination', () => {
    const wording = 'Show me HIS projects!';
    const project = ask(home, wording, 'unavailable')!;
    expect(project).toMatchObject({
      wording,
      draft: '',
      project: 'podcast',
      depth: 1,
    });
    expect(address(project.page)).toBe('/explore/built');
    expect(visitFor(address(project.page))).toEqual(built);
    expect(ask(project, wording, 'unavailable')).toBeUndefined();
    expect(ask(home, '   ', 'available')).toBeUndefined();
  });

  it('opens the podcast example locally and preserves the previous visit', () => {
    const project = { ...ask(home, 'projects', 'limited')!, draft: followUp };
    const next = ask(project, followUp, 'limited')!;
    expect(next).toMatchObject({
      page: 'built',
      expanded: true,
      depth: 2,
      draft: '',
    });
    expect(visitFor('/explore/built', project)).toMatchObject({
      draft: followUp,
      expanded: false,
      depth: 1,
    });
    expect(illustration(next)).toBe('podcast');
  });

  it('changes the context with the project and clears it on a new topic', () => {
    const config: Visit = { ...built, project: 'config' };
    expect(illustration(config)).toBe('config');
    const unmatched = ask(config, followUp, 'unavailable')!;
    expect(unmatched).toMatchObject({
      page: 'ask',
      project: 'config',
      expanded: false,
    });
    expect(illustration(unmatched)).toBeUndefined();
    const agents = ask(unmatched, suggestions.agents.question, 'unavailable')!;
    expect(agents).toMatchObject({
      page: 'agents',
      project: undefined,
      depth: 0,
    });
    expect(ask(agents, 'projects', 'unavailable')?.project).toBe('podcast');
  });

  it('restores a free question only from the same history entry in memory', () => {
    const question = 'A private draft with #hash and ?query';
    const visit = ask(home, question, 'available')!;
    expect(address(visit.page)).toBe('/ask');
    expect(visitFor('/ask', visit)).toMatchObject({
      wording: question,
      draft: question,
    });
    expect(visitFor('/ask')).toEqual(home);
    expect(visitFor('/explore/built', visit)).toEqual(built);
  });

  it('restores selections without changing the address or replaying a question', () => {
    const saved: Visit = {
      ...visitFor('/explore/experience'),
      year: 2018,
      city: 45,
    };
    const path = address(saved.page);
    expect(visitFor(path, saved)).toEqual(saved);
    expect(illustration(saved)).toBe('city');
    expect(visitFor(path).year).toBe(lastYear);
    expect(illustration(visitFor(path))).toBe('travel');
    expect(illustration({ ...saved, year: 2014 })).toBe('antenna');
  });

  it('pairs each workflow step with its position and illustration', () => {
    const visit = visitFor('/explore/agents');
    const figures = suggestions.agents.choices.map((step, index) => {
      expect(stepNumber(step)).toBe('Step ' + (index + 1) + ' of 5');
      return illustration({ ...visit, step });
    });
    expect(figures).toEqual(['config', 'plan', 'talk', 'review', 'verify']);
  });
});

describe('career timeline', () => {
  it('keeps overlapping roles visible at both boundaries', () => {
    for (const year of [2017, 2018]) {
      expect(careerAt(year)).toMatchObject({
        current: 'cities',
        overlapping: ['telecom'],
      });
    }
    expect(careerAt(2019).overlapping).toEqual([]);
    expect(careerAt(2021)).toMatchObject({
      current: 'travel',
      overlapping: ['cities'],
    });
    expect(careerAt(lastYear).overlapping).toEqual([]);
  });

  it('grows the city throughout the selected period', () => {
    expect(
      [2016, 2017, 2018, 2019, 2020, 2021].map(year => careerAt(year).growth),
    ).toEqual([0, 0.25, 0.5, 0.75, 1, 1]);
  });
});

describe('case questions', () => {
  it.each(['podcast', 'config', 'travel'] as const)(
    'opens %s without a submission and keeps the case as the return destination',
    id => {
      const visit = caseQuestion(id);
      expect(visit).toMatchObject({
        page: 'ask',
        project: id,
        draft: '',
        wording: '',
        depth: 1,
      });
      expect(ask(visit, '', 'available')).toBeUndefined();
      const follow = ask(visit, followUp, 'unavailable')!;
      expect(follow.depth).toBe(2);
      expect(follow.project).toBe(id);
      expect(follow.expanded).toBe(id === 'podcast');
      expect(follow.page).toBe(id === 'podcast' ? 'built' : 'ask');
      expect(visitFor('/ask')).toEqual(home);
    },
  );

  it('switches from a project to the travel timeline on an explicit question', () => {
    const next = ask(
      caseQuestion('config'),
      'Travel search and booking',
      'unavailable',
    )!;
    expect(next.page).toBe('experience');
    expect(illustration(next)).toBe('travel');
    expect(next.project).toBeUndefined();
  });
});
