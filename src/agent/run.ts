import { type SourceCatalog, resolveSource } from '../content/sources';
import { protocolVersion, runEvent, type RunEvent } from './events';

interface RunMetadata {
  runId: string;
  origin: 'live' | 'fixture';
  contentVersion: string;
}

export interface Run extends RunMetadata {
  readonly events: readonly RunEvent[];
  readonly status:
    | 'running'
    | 'completed'
    | 'failed'
    | 'stopped'
    | 'interrupted'
    | 'incompatible';
  readonly localStop: boolean;
  readonly closed: boolean;
}

export function startRun(metadata: RunMetadata): Run {
  return {
    ...metadata,
    events: [],
    status: 'running',
    localStop: false,
    closed: false,
  };
}

type Action =
  | { type: 'receive'; event: unknown }
  | { type: 'stop' }
  | { type: 'disconnect' };

function follows(previous: RunEvent | undefined, event: RunEvent) {
  switch (event.type) {
    case 'run.started':
      return !previous;
    case 'tool.started':
      return previous?.type === 'run.started';
    case 'tool.succeeded':
    case 'tool.failed':
    case 'tool.cancelled':
      return (
        previous?.type === 'tool.started' &&
        previous.payload.callId === event.payload.callId
      );
    case 'run.completed':
      return (
        previous?.type === 'tool.succeeded' &&
        event.payload.sourceIds.every(id =>
          previous.payload.sourceIds.includes(id),
        )
      );
    case 'run.failed':
      return (
        previous?.type === 'tool.failed' &&
        previous.payload.code === event.payload.code
      );
    case 'run.cancelled':
      return previous?.type === 'tool.cancelled';
  }
}

function interrupt(
  run: Run,
  reason: 'interrupted' | 'incompatible' = 'interrupted',
): Run {
  return {
    ...run,
    status: run.localStop ? 'stopped' : reason,
    closed: true,
  };
}

function belongsToCancellation(type: RunEvent['type']) {
  // Start events can still be in transit when the visitor presses Stop.
  return (
    type === 'run.started' ||
    type === 'tool.started' ||
    type === 'tool.cancelled' ||
    type === 'run.cancelled'
  );
}

export function reduceRun(
  run: Run,
  action: Action,
  catalog: SourceCatalog,
): Run {
  if (run.closed) return run;
  if (action.type === 'stop')
    return { ...run, status: 'stopped', localStop: true };
  if (action.type === 'disconnect') return interrupt(run);

  const raw = action.event;
  if (
    raw &&
    typeof raw === 'object' &&
    'runId' in raw &&
    raw.runId !== run.runId
  )
    return run;

  if (run.contentVersion !== catalog.version) {
    return { ...run, status: 'incompatible', closed: true };
  }

  const parsed = runEvent.safeParse(raw);
  if (!parsed.success) return interrupt(run, 'incompatible');

  const event = parsed.data;
  if (event.seq <= run.events.length) return run;
  if (run.localStop && !belongsToCancellation(event.type)) return run;
  if (event.seq !== run.events.length + 1) return interrupt(run);
  if (!follows(run.events.at(-1), event)) return interrupt(run, 'incompatible');

  if (
    'sourceIds' in event.payload &&
    event.payload.sourceIds.some(id => !resolveSource(catalog, id))
  ) {
    return { ...run, status: 'incompatible', closed: true };
  }

  const events = [...run.events, event];
  switch (event.type) {
    case 'run.completed':
      return { ...run, events, status: 'completed', closed: true };
    case 'run.failed':
      return { ...run, events, status: 'failed', closed: true };
    case 'run.cancelled':
      return { ...run, events, status: 'stopped', closed: true };
    default:
      return { ...run, events };
  }
}

export function presentRun(run: Run, catalog: SourceCatalog) {
  const fallback = {
    status: 'unavailable',
    action: 'prepared-topics',
  } as const;
  if (
    run.status === 'incompatible' ||
    run.contentVersion !== catalog.version ||
    run.events.some(event => event.v !== protocolVersion)
  )
    return fallback;

  const consultedIds = run.events.flatMap(event =>
    event.type === 'tool.succeeded' ? event.payload.sourceIds : [],
  );
  const consulted = consultedIds.map(id => resolveSource(catalog, id));
  if (!consulted.every(source => source !== undefined)) return fallback;

  const last = run.events.at(-1);
  const completed = last?.type === 'run.completed' ? last.payload : undefined;
  const sources = new Map(consulted.map(source => [source.id, source]));
  const citations = completed?.sourceIds.map(id => sources.get(id)) ?? [];
  if (!citations.every(source => source !== undefined)) return fallback;

  return {
    status: run.status,
    origin: run.origin,
    output: completed?.output,
    citations,
    action:
      last?.type === 'run.failed'
        ? 'show-projects'
        : run.status === 'interrupted'
          ? 'retry'
          : undefined,
    activity: {
      events: run.events,
      consulted,
      localStop: run.localStop,
      cancellationConfirmed: last?.type === 'run.cancelled',
    },
  };
}
