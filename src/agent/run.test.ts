import { describe, expect, it } from 'vitest';
import { demoSources, traces } from './__fixtures__/h1';
import { presentRun, reduceRun, startRun, type Run } from './run';

function begin(runId = 'r1') {
  return startRun({
    runId,
    origin: 'fixture',
    contentVersion: demoSources.version,
  });
}

function receive(run: Run, event: unknown) {
  return reduceRun(run, { type: 'receive', event }, demoSources);
}

const replay = (events: unknown[], runId?: string) =>
  events.reduce<Run>(receive, begin(runId));
const view = (run: Run) => presentRun(run, demoSources);
const fallback = { status: 'unavailable', action: 'prepared-topics' };
const completed = {
  v: 1,
  runId: 'r1',
  seq: 4,
  type: 'run.completed',
  payload: { output: 'Demo uses SQLite.', sourceIds: [] },
};

describe('H1 consumer', () => {
  it('renders the final output once and resolves reviewed source IDs', () => {
    const run = replay(traces.success);
    expect(view(run)).toMatchObject({
      status: 'completed',
      origin: 'fixture',
      output: 'Demo uses SQLite.',
      citations: [
        { id: 'demo.readme', label: 'Demo README', href: '/demo/readme' },
      ],
    });
    expect(run.events).toHaveLength(4);
    expect(run.events.at(-1)?.payload).not.toHaveProperty('elapsedMs');
    expect(receive(run, completed)).toBe(run);
    expect(reduceRun(run, { type: 'disconnect' }, demoSources)).toBe(run);
  });

  it('offers available projects for NOT_FOUND without retrying', () => {
    expect(view(replay(traces.missing, 'r2'))).toMatchObject({
      status: 'failed',
      action: 'show-projects',
      citations: [],
    });
  });

  it('separates local Stop, cancellation acknowledgement and late results', () => {
    const active = replay(traces.cancel.slice(0, 2), 'r3');
    const stopped = reduceRun(active, { type: 'stop' }, demoSources);
    expect(view(stopped)).toMatchObject({
      status: 'stopped',
      activity: { localStop: true, cancellationConfirmed: false },
    });
    const late = {
      ...completed,
      runId: 'r3',
      seq: 3,
      type: 'tool.succeeded',
      payload: { callId: 'c1', sourceIds: ['demo.readme'] },
    };
    expect(receive(stopped, late)).toBe(stopped);
    const disconnected = reduceRun(
      stopped,
      { type: 'disconnect' },
      demoSources,
    );
    expect(view(disconnected)).toMatchObject({
      status: 'stopped',
      activity: { cancellationConfirmed: false },
    });
    const confirmed = traces.cancel.slice(2).reduce<Run>(receive, stopped);
    expect(view(confirmed)).toMatchObject({
      status: 'stopped',
      activity: { cancellationConfirmed: true },
    });
    expect(receive(confirmed, { ...late, seq: 5 })).toBe(confirmed);
    expect(confirmed.events).toHaveLength(4);
  });

  it.each([
    ['r1', traces.success],
    ['r2', traces.missing],
  ] as const)(
    'closes stopped run %s on disconnect after a late terminal event',
    (id, events) => {
      const active = replay(events.slice(0, 3), id);
      const stopped = reduceRun(active, { type: 'stop' }, demoSources);
      const late = receive(stopped, events[3]);
      expect(late).toBe(stopped);

      const closed = reduceRun(late, { type: 'disconnect' }, demoSources);
      expect(closed.closed).toBe(true);
      expect(view(closed)).toMatchObject({
        status: 'stopped',
        output: undefined,
        action: undefined,
        activity: { localStop: true, cancellationConfirmed: false },
      });
      expect(reduceRun(closed, { type: 'disconnect' }, demoSources)).toBe(
        closed,
      );
    },
  );

  it.each([0, 1])(
    'confirms cancellation when Stop follows %i events',
    count => {
      const active = replay(traces.cancel.slice(0, count), 'r3');
      let run = reduceRun(active, { type: 'stop' }, demoSources);
      for (const event of traces.cancel.slice(count)) {
        run = receive(run, event);
        expect(run.status).toBe('stopped');
      }

      expect(view(run)).toMatchObject({
        activity: {
          events: traces.cancel,
          localStop: true,
          cancellationConfirmed: true,
        },
      });
    },
  );

  it.each([
    {
      type: 'tool.succeeded',
      payload: { callId: 'c1', sourceIds: ['demo.readme'] },
      unexpected: true,
    },
    { type: 'tool.cancelled', payload: { callId: 'other' } },
  ])('keeps Stop unconfirmed after invalid $type', invalid => {
    const active = replay(traces.cancel.slice(0, 2), 'r3');
    const stopped = reduceRun(active, { type: 'stop' }, demoSources);
    const closed = receive(stopped, { v: 1, runId: 'r3', seq: 3, ...invalid });

    expect(closed.closed).toBe(true);
    expect(view(closed)).toEqual(view(stopped));
    expect(receive(closed, traces.cancel[2])).toBe(closed);
  });

  it('still withholds stopped runs on content changes or withdrawal', () => {
    const active = replay(traces.success.slice(0, 3));
    const stopped = reduceRun(active, { type: 'stop' }, demoSources);
    const closed = receive(stopped, null);
    expect(view(closed).status).toBe('stopped');
    expect(presentRun(closed, { ...demoSources, version: 'demo-2' })).toEqual(
      fallback,
    );
    expect(presentRun(closed, { ...demoSources, labels: new Map() })).toEqual(
      fallback,
    );
  });

  it('ignores stale runs and duplicates, but closes on a gap or early EOF', () => {
    const started = receive(begin(), traces.success[0]);
    expect(receive(started, traces.cancel[1])).toBe(started);
    expect(receive(started, traces.success[0])).toBe(started);
    for (const interrupted of [
      receive(started, traces.success[2]),
      reduceRun(started, { type: 'disconnect' }, demoSources),
    ]) {
      expect(view(interrupted)).toMatchObject({
        status: 'interrupted',
        action: 'retry',
      });
      expect(receive(interrupted, traces.success[1])).toBe(interrupted);
    }
  });

  it('rejects unknown versions, raw fields, unknown tools and out-of-order outcomes', () => {
    const first = receive(begin(), traces.success[0]);
    const tool = {
      v: 1,
      runId: 'r1',
      seq: 2,
      type: 'tool.started',
      payload: { callId: 'c1', toolId: 'lookupProject' },
    };
    for (const invalid of [
      { ...tool, v: 2 },
      { ...tool, arguments: {} },
      { ...tool, payload: { ...tool.payload, result: 'unsafe' } },
      { ...tool, payload: { ...tool.payload, toolId: 'unknown' } },
      { ...completed, seq: 2 },
      { ...tool, seq: 1.5 },
    ]) {
      const rejected = receive(first, invalid);
      expect(view(rejected)).toEqual(fallback);
      expect(rejected.events).toEqual(first.events);
    }
  });

  it('requires a matching call and known consulted sources', () => {
    const running = replay(traces.success.slice(0, 2));
    const result = { v: 1, runId: 'r1', seq: 3, type: 'tool.succeeded' };
    for (const payload of [
      { callId: 'other', sourceIds: [] },
      { callId: 'c1', sourceIds: ['missing'] },
    ]) {
      expect(view(receive(running, { ...result, payload }))).toEqual(fallback);
    }
    const empty = receive(running, {
      ...result,
      payload: { callId: 'c1', sourceIds: [] },
    });
    expect(view(receive(empty, traces.success[3]))).toEqual(fallback);
  });
});

describe('Back restores the stored run using current public evidence', () => {
  const run = replay(traces.success);

  it('changes only the href and never stores the URL in the run', () => {
    const updated = presentRun(run, {
      ...demoSources,
      urls: new Map([['demo.readme', '/changed']]),
    });
    const original = view(run);
    if (original.status === 'unavailable') throw new Error('Missing fixture');
    const changed = {
      id: 'demo.readme',
      label: 'Demo README',
      href: '/changed',
    };
    expect(updated).toEqual({
      ...original,
      citations: [changed],
      activity: { ...original.activity, consulted: [changed] },
    });
    expect(JSON.stringify(run)).not.toContain('/demo/readme');
  });

  it('uses a public label in the answer and Inspector after revoking the URL', () => {
    const source = { id: 'demo.readme', label: 'Current title' };
    const result = presentRun(run, {
      ...demoSources,
      labels: new Map([[source.id, source.label]]),
      urls: new Map(),
    });
    if (result.status === 'unavailable')
      throw new Error('Public record was hidden');
    expect(result.citations).toEqual([source]);
    expect(result.activity.consulted).toEqual([source]);
  });

  it('withholds the entire result when an uncited but consulted record disappears', () => {
    const uncited = replay([...traces.success.slice(0, 3), completed]);
    expect(view(uncited)).toMatchObject({
      status: 'completed',
      citations: [],
      activity: { consulted: [{ id: 'demo.readme' }] },
    });
    expect(presentRun(uncited, { ...demoSources, labels: new Map() })).toEqual(
      fallback,
    );
  });

  it.each(['', '  '])(
    'withholds cited and uncited evidence with label %j',
    label => {
      const catalog = {
        ...demoSources,
        labels: new Map([['demo.readme', label]]),
      };
      const uncited = replay([...traces.success.slice(0, 3), completed]);

      expect(presentRun(run, catalog)).toEqual(fallback);
      expect(presentRun(uncited, catalog)).toEqual(fallback);
      const pending = replay(traces.success.slice(0, 2));
      const rejected = reduceRun(
        pending,
        { type: 'receive', event: traces.success[2] },
        catalog,
      );
      expect(view(rejected)).toEqual(fallback);
    },
  );

  it('checks protocol and content versions independently', () => {
    expect(presentRun(run, { ...demoSources, version: 'demo-2' })).toEqual(
      fallback,
    );
    const incompatible = {
      ...run,
      events: run.events.map(event => ({ ...event, v: 2 })),
    };
    // @ts-expect-error Simulate incompatible events retained across a version change.
    expect(view(incompatible)).toEqual(fallback);
  });
});
