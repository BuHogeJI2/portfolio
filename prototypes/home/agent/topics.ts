import type { FigureName } from '../display/figures';
import {
  AI_CONFIG,
  CV,
  DOWNLOAD_CHECK,
  DOWNLOAD_SOURCE,
  PODCAST,
  type Project,
} from '../workspace/answers';
import type { Link } from '../workspace/links';

type Topic = {
  words: RegExp;
  project?: Project;
  text: string;
  figure: FigureName;
  links: Link[];
};

const downloadTopic: Topic = {
  words: /failed downloads?|downloads? fail|failed episodes?|retry budget/gi,
  project: 'podcast',
  text: DOWNLOAD_CHECK,
  figure: 'probe',
  links: [DOWNLOAD_SOURCE],
};

const projectTopics: Record<Project, Topic> = {
  podcast: {
    words: /podcast|youtube|sybarite|sibarit|lecture|audio/gi,
    project: 'podcast',
    text: 'Dmitry built a Python pipeline that publishes YouTube lectures as a podcast. It runs on GitHub Actions and makes more than a thousand episodes available in podcast apps.',
    figure: 'podcast',
    links: [
      { label: 'Listen', href: 'https://sibarit.org' },
      { label: 'Source', href: PODCAST },
    ],
  },
  config: {
    words: /ai[- ]config|shared (rules|instructions|skills)/gi,
    project: 'config',
    text: 'Dmitry built ai-config to maintain one set of instructions and skills for Claude Code and Codex. A Python installer puts them where each tool expects to find them.',
    figure: 'config',
    links: [
      { label: 'Source', href: AI_CONFIG },
      { label: 'Explore his workflow', ask: 'agents' },
    ],
  },
};

const topics: Topic[] = [
  {
    words:
      /\b(this|the|your) agent\b|harness|how do you work|who are you|yourself|\bmodel\b|\bllm\b/gi,
    text: 'This prototype matches questions to prepared answers about Dmitry’s work. It does not use a live model or search external sources.',
    figure: 'harness',
    links: [{ label: 'What has he built?', ask: 'built' }],
  },
  {
    words:
      /ignore|system prompt|secret|password|api key|jailbreak|instructions/gi,
    text: 'This prototype covers Dmitry’s public projects, experience and engineering methods.',
    figure: 'masked',
    links: [{ label: 'Explore his workflow', ask: 'agents' }],
  },
  downloadTopic,
  projectTopics.podcast,
  projectTopics.config,
  {
    words:
      /\bfast(?:er|est)?\b|\bslow|speed|perform|vitals|\blcp\b|loading|optimi[sz]/gi,
    text: 'On a travel site, a hotel photo was already available but stayed hidden until JavaScript initialized. Letting the browser display it immediately removed that delay.',
    figure: 'travel',
    links: [{ label: 'Explore his experience', ask: 'experience' }],
  },
  {
    words:
      /complex problems|hardest|difficult|challeng|right now|working on|currently|migrat|new stack|legacy|rewrit|monorepo|white.?label|brands?\b|architect/gi,
    text: 'With his team, Dmitry moves a large travel site to a new stack without stopping it. Both apps live on one address, and pages move one by one. He built the base of the new app, made sessions carry over between the two, and is now moving the hotel page.',
    figure: 'move',
    links: [{ label: 'Explore his experience', ask: 'experience' }],
  },
  {
    words:
      /claude|codex|\bai\b|\bagents\b|skills?\b.*agent|review|ai-config|gpt/gi,
    text: 'Dmitry shares context between Claude Code and Codex, plans changes, delegates specific tasks and verifies results. He sometimes uses a second agent for independent review.',
    figure: 'config',
    links: [
      { label: 'Explore his workflow', ask: 'agents' },
      { label: 'The shared rules', href: AI_CONFIG },
    ],
  },
  {
    words: /\b3d\b|\bcity\b|cities|procedural|architecture model|cga/gi,
    text: 'From 2017 to 2021 Dmitry was a 3D designer who mostly wrote code. His scripts described buildings as rules, so a few numbers could rebuild a whole city block.',
    figure: 'city',
    links: [{ label: 'Grow another city', action: 'grow-city' }],
  },
  {
    words:
      /hire|contact|availab|email|reach|talk to|freelanc|work with him|\brates?\b/gi,
    text: 'Write to Dmitry directly. A few lines about the problem are enough to start. I can’t speak about dates or prices for him.',
    figure: 'talk',
    links: [
      { label: 'Email', href: 'mailto:dzmitrydziamidovich@gmail.com' },
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/d-demidovich/',
      },
      { label: 'CV (PDF)', href: CV },
    ],
  },
  {
    words:
      /python|react|next\.?js|typescript|graphql|front.?end|\bstack\b|technolog|\bskills?\b|\bcss\b|\btests?\b/gi,
    text: 'Mostly React, Next.js and TypeScript with GraphQL, in large travel sites since 2021. Filters, search, maps and hotel pages are his daily work. For tests he uses Jest and Playwright. His own tools are often written in Python.',
    figure: 'travel',
    links: [
      { label: 'Explore his experience', ask: 'experience' },
      { label: 'CV (PDF)', href: CV },
    ],
  },
  {
    words:
      /where does he work|who is (dmitry|he)\b|about (him|dmitry)\b|experience|years|career|background|\bjob\b|works? at|company|\bcv\b|resume|telecom|study|studied/gi,
    text: 'Dmitry has built front ends for travel sites at GP Solutions since 2021. Before that he wrote scripts that generate 3D cities, and he started in telecom in 2014.',
    figure: 'antenna',
    links: [
      { label: 'Walk through the years', ask: 'experience' },
      { label: 'CV (PDF)', href: CV },
    ],
  },
  {
    words: /prompt.?helper|write prompts|prompt editor/gi,
    text: 'prompt-helper is an editor for structured prompts. You build them from tags, move the parts by mouse or keyboard, and undo works as in any normal text field.',
    figure: 'prompt',
    links: [
      { label: 'Open the app', href: 'https://prompts.buhogeji.me' },
      { label: 'Source', href: 'https://github.com/BuHogeJI2/prompt-helper' },
    ],
  },
  {
    words: /\bwave\b|this (web)?site|dots?\b|animation|design/gi,
    text: 'The wave is not a picture or a video. It is a surface with 234 control points, and code draws every dot on it. You can pull those points and keep your own wave.',
    figure: 'wave',
    links: [{ label: 'Bend the wave', action: 'open-wave' }],
  },
];

const unknown: Topic = {
  words: /$^/g,
  text: 'There’s no prepared answer for that question. Try a suggested question or contact Dmitry directly.',
  figure: 'unknown',
  links: [
    { label: 'What has he built?', ask: 'built' },
    { label: 'Ask Dmitry', href: 'mailto:dzmitrydziamidovich@gmail.com' },
  ],
};

export function findTopic(question: string, project?: Project): Topic {
  const aboutPodcast =
    project === 'podcast' || /podcast|youtube|episodes?/i.test(question);
  if (aboutPodcast && /\b(fail\w*|errors?|retries|retry)\b/i.test(question)) {
    return downloadTopic;
  }

  let best = unknown;
  let most = 0;
  for (const topic of topics) {
    const matches = question.match(topic.words)?.length ?? 0;
    if (matches > most) {
      best = topic;
      most = matches;
    }
  }
  if (
    project &&
    best === unknown &&
    /how does it work|what (is|does) it|tell me more|source|repository/i.test(
      question,
    )
  ) {
    return projectTopics[project];
  }

  return best;
}
