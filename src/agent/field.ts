import type { Run } from './run';
import { questionLimit, type Availability } from './question';

interface FieldInput {
  focused: boolean;
  text: string;
  availability: Availability;
  run?: Run;
}

function activity(run?: Run) {
  if (!run || run.origin !== 'live') return 'idle';
  if (run.status !== 'running') return run.status;
  const event = run.events.at(-1);
  if (!event) return 'idle';
  return event.type === 'tool.started' ? 'tool' : 'processing';
}

export function fieldState({ focused, text, availability, run }: FieldInput) {
  const glyph = !focused ? 'rest' : text.length ? 'typing' : 'waiting';
  const hint =
    availability === 'available' ? (focused ? 'live' : null) : availability;
  const remaining = questionLimit - text.length;
  return {
    glyph,
    hint,
    activity: activity(run),
    remaining,
    canSubmit: Boolean(text.trim()) && remaining >= 0,
  } as const;
}
