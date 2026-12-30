import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { presentRun, reduceRun, startRun, type Run } from '@/agent/run';
import { resolveBlock } from '@/agent/blocks';
import { Container } from '@/components/base/container/container';
import { email } from '@/content/profile';
import { catalog } from '@/content/public';
import { projects } from '@/content/records';

const cases = {
  pending: 'In progress',
  success: 'With sources',
  text: 'Text only',
  unsupported: 'Unsupported block',
  stopped: 'Stopped',
  interrupted: 'Interrupted',
  failed: 'Not found',
  limited: 'Usage limit',
  unavailable: 'Offline',
};
type Case = keyof typeof cases;

function receive(run: Run, type: string, payload: object) {
  const event = {
    v: 1,
    runId: run.runId,
    seq: run.events.length + 1,
    type,
    payload,
  };
  return reduceRun(run, { type: 'receive', event }, catalog);
}

const callId = 'sample';
const partialText = 'Dmitry built a pipeline that downloads lecture audio';

function fixture(name: Case, attempt: number) {
  const initial = startRun({
    runId: 'preview-' + attempt,
    origin: 'fixture',
    contentVersion: catalog.version,
  });
  const started = receive(initial, 'run.started', {});
  const pending = receive(started, 'tool.started', {
    callId,
    toolId: 'lookupProject',
  });
  if (name === 'pending') return pending;
  if (name === 'interrupted')
    return reduceRun(pending, { type: 'disconnect' }, catalog);
  if (name === 'stopped') {
    const stopped = reduceRun(pending, { type: 'stop' }, catalog);
    return receive(
      receive(stopped, 'tool.cancelled', { callId }),
      'run.cancelled',
      {},
    );
  }
  if (name === 'failed') {
    const code = 'NOT_FOUND';
    return receive(
      receive(pending, 'tool.failed', { callId, code }),
      'run.failed',
      { code },
    );
  }
  return complete(pending, name);
}

function complete(pending: Run, name: Case) {
  const sourceIds = [projects.podcast.source];
  const found = receive(pending, 'tool.succeeded', { callId, sourceIds });
  return receive(found, 'run.completed', {
    output: projects.podcast.text,
    sourceIds: name === 'text' ? [] : sourceIds,
  });
}

const eventLabels = {
  'run.started': 'Question received',
  'tool.started': 'Look up the selected project',
  'tool.succeeded': 'Project found',
  'tool.cancelled': 'Lookup cancelled',
  'tool.failed': 'Project not found',
  'run.completed': 'Answer complete',
  'run.failed': 'Request failed',
  'run.cancelled': 'Cancellation confirmed',
};

const button =
  'min-h-11 border border-control px-3 text-sm hover:bg-accent aria-pressed:bg-accent';

export function RunPreview() {
  const [name, setName] = useState<Case>('pending');
  const attempt = useRef(1);
  const [run, setRun] = useState(() => fixture('pending', 1));
  const [expanded, setExpanded] = useState(false);
  const view = presentRun(run, catalog);
  const offline = name === 'unavailable';
  const limited = name === 'limited';
  const block =
    name === 'success' || name === 'unsupported'
      ? resolveBlock(
          { type: name === 'success' ? 'project' : 'unknown', id: 'podcast' },
          catalog,
        )
      : undefined;

  function select(next: Case) {
    setExpanded(false);
    setRun(fixture(next, ++attempt.current));
    setName(next);
  }

  function finish() {
    setRun(complete(run, 'success'));
    setName('success');
  }

  function stop() {
    const stopped = reduceRun(run, { type: 'stop' }, catalog);
    setRun(reduceRun(stopped, { type: 'disconnect' }, catalog));
    setName('stopped');
  }

  if (view.status === 'unavailable')
    return <Link to="/">Prepared questions</Link>;
  const partial = view.status === 'stopped' || view.status === 'interrupted';

  return (
    <Container className="space-y-6">
      <p className="eyebrow">
        Internal preview · Simulated responses · No live requests
      </p>
      <h1 className="text-4xl">Answer states</h1>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(cases) as Case[]).map(id => (
          <button
            key={id}
            type="button"
            className={button}
            aria-pressed={id === name}
            onClick={() => select(id)}
          >
            {cases[id]}
          </button>
        ))}
      </div>
      <section className="max-w-prose space-y-3">
        <h2 className="text-2xl">How does the podcast feed work?</h2>
        <div role="status">
          {offline ? (
            'Live answers are unavailable.'
          ) : limited ? (
            'Live answer limit reached.'
          ) : (
            <>
              {view.status === 'running' && <p>Looking up Podcast feed…</p>}
              {partial && (
                <p>
                  {view.status === 'stopped' ? 'Stopped' : 'Answer interrupted'}{' '}
                  · Incomplete
                </p>
              )}
              {view.status === 'failed' && (
                <p>That project could not be found.</p>
              )}
            </>
          )}
          {!offline && view.status !== 'failed' && (
            <p>
              {partial || view.status === 'running'
                ? partialText + '…'
                : view.output}
            </p>
          )}
          {block?.type === 'project' && (
            <Link className="underline" to="/explore/built">
              Explore Podcast feed
            </Link>
          )}
          {view.action === 'show-projects' && (
            <Link className="underline" to="/explore/built">
              See projects
            </Link>
          )}
        </div>
        {!offline &&
          view.citations.map(source => (
            <a className="underline" key={source.id} href={source.href}>
              {source.label}
            </a>
          ))}
        {!offline && !limited && (
          <div className="flex flex-wrap gap-3">
            {view.status === 'running' && (
              <>
                <button type="button" className={button} onClick={stop}>
                  Stop
                </button>
                <button type="button" className={button} onClick={finish}>
                  Finish simulation
                </button>
              </>
            )}
            {partial && (
              <button
                type="button"
                className={button}
                onClick={() => select('pending')}
              >
                Retry
              </button>
            )}
            <button
              type="button"
              className={button}
              aria-expanded={expanded}
              aria-controls="activity"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Hide run details' : 'View run details'}
            </button>
          </div>
        )}
        <div id="activity" hidden={!expanded || offline || limited}>
          <h3 className="text-lg">Agent activity · Simulation</h3>
          <ol className="list-inside list-decimal">
            {view.activity.events.map(event => (
              <li key={event.seq}>{eventLabels[event.type]}</li>
            ))}
          </ol>
          {view.activity.localStop && !view.activity.cancellationConfirmed && (
            <p>Stopped locally. Server cancellation unconfirmed.</p>
          )}
          {view.status === 'interrupted' && (
            <p>Connection closed before the answer finished.</p>
          )}
          {view.activity.consulted.map(source => (
            <p key={source.id}>
              Consulted{' '}
              <a href={source.href} className="underline">
                {source.label}
              </a>
            </p>
          ))}
        </div>
        <div className="flex flex-wrap gap-6 underline">
          <Link to="/">Prepared questions</Link>
          <Link to="/projects">Work</Link>
          <a href={'mailto:' + email}>Email</a>
        </div>
      </section>
    </Container>
  );
}
