import type { Availability } from '../question';
import { reduceRun, startRun, type Run } from '../run';
import { demoSources, traces } from './h1';

function fixture(runId: string, events: unknown[]) {
  const initial = startRun({
    runId,
    origin: 'fixture',
    contentVersion: demoSources.version,
  });
  return events.reduce<Run>(
    (state, event) => reduceRun(state, { type: 'receive', event }, demoSources),
    initial,
  );
}

const pending = fixture('r3', traces.cancel.slice(0, 2));

export const scenarios = {
  textOnly: fixture('r1', traces.success),
  missing: fixture('r2', traces.missing),
  stopped: reduceRun(pending, { type: 'stop' }, demoSources),
  interrupted: reduceRun(pending, { type: 'disconnect' }, demoSources),
  unsupportedBlock: { type: 'custom', id: 'unregistered' },
  availability: ['unavailable', 'limited'] satisfies Availability[],
};
