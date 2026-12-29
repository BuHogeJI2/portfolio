import { answers, type Answer, type Project } from '../workspace/answers';
import { findTopic } from './topics';

export type ResponsePage =
  | Answer
  | {
      slug?: never;
      question: string;
      control: 'text';
      topic: ReturnType<typeof findTopic>;
    };

const shortcuts: Record<string, Answer['slug']> = {
  projects: 'built',
  'show me his projects': 'built',
  'what has he built': 'built',
  'how does dmitry work with agents': 'agents',
  experience: 'experience',
  'what is his background': 'experience',
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[?.!\s]+$/, '');
}

export function resolveQuestion(
  question: string,
  project?: Project,
): ResponsePage {
  const key = normalize(question);
  const answer = answers.find(
    item => item.slug === shortcuts[key] || normalize(item.question) === key,
  );
  if (answer) return { ...answer, question };
  return { question, control: 'text', topic: findTopic(question, project) };
}
