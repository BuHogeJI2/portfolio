import type { ExperienceId, ProjectId, WorkflowId } from './records';

export const suggestions = {
  built: {
    question: 'What has Dmitry built?',
    aliases: ['projects', 'show me his projects', 'what has he built'],
    control: 'tabs',
    initial: 'podcast' satisfies ProjectId,
    choices: ['podcast', 'config'] satisfies ProjectId[],
  },
  agents: {
    question: 'How does he work with agents?',
    aliases: ['how does dmitry work with agents'],
    control: 'steps',
    initial: 'context' satisfies WorkflowId,
    choices: [
      'context',
      'plan',
      'scope',
      'review',
      'verify',
    ] satisfies WorkflowId[],
  },
  experience: {
    question: 'What is his experience?',
    aliases: ['experience', 'what is his background'],
    control: 'years',
    initial: 'travel' satisfies ExperienceId,
    choices: ['telecom', 'cities', 'travel'] satisfies ExperienceId[],
  },
} as const;

export type Topic = keyof typeof suggestions;
