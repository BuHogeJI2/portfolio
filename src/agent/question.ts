import { cases, type CaseId } from '../content/work';
import { suggestions, type Topic } from '../content/prepared';
import { projects, type ExampleId, type RecordId } from '../content/records';

export const questionLimit = 200;

export interface Question {
  text: string;
  project?: CaseId;
}

export type Availability = 'available' | 'unavailable' | 'limited';

interface Submission extends Question {
  availability: Availability;
  pending?: Question;
}

interface Selection {
  topic: Topic;
  selected: RecordId;
  example?: ExampleId;
}

function normalize(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[?.! ]+$/, '');
}

const matches = new Map<string, Selection>();
for (const topic of Object.keys(suggestions) as Topic[]) {
  const { question, aliases, initial } = suggestions[topic];
  for (const text of [question, ...aliases]) {
    matches.set(normalize(text), { topic, selected: initial });
  }
}

matches.set('travel search and booking', {
  topic: 'experience',
  selected: 'travel',
});
matches.set('podcast feed', { topic: 'built', selected: 'podcast' });
matches.set('ai-config', { topic: 'built', selected: 'config' });
const podcastFailure: Selection = {
  topic: 'built',
  selected: 'podcast',
  example: projects.podcast.exampleId,
};
matches.set('how does the podcast feed handle failures', podcastFailure);

function preparedSelection(
  text: string,
  project?: CaseId,
): Selection | undefined {
  const key = normalize(text);
  if (project === 'podcast' && key === 'how does it handle failures') {
    return podcastFailure;
  }
  return matches.get(key);
}

export function resolveQuestion(input: Submission, signal: AbortSignal) {
  const { text, project, pending, availability } = input;
  if (signal.aborted || !text.trim() || text.length > questionLimit) {
    return { kind: 'ignored' } as const;
  }
  if (project !== undefined && !Object.hasOwn(cases, project)) {
    return { kind: 'ignored' } as const;
  }
  if (
    pending &&
    pending.project === project &&
    pending.text.trim() === text.trim()
  ) {
    return { kind: 'ignored' } as const;
  }

  const selection = preparedSelection(text, project);
  if (selection) return { kind: 'prepared', text, ...selection } as const;

  if (availability !== 'available') {
    return { kind: 'fallback', reason: availability, text, project } as const;
  }

  return {
    kind: 'live-request',
    text,
    contextIds: project ? [project] : [],
    signal,
  } as const;
}
