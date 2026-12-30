import { useCallback, useLayoutEffect, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useNavigationType,
  useOutletContext,
} from 'react-router-dom';
import { address, ask, visitFor, type Visit } from '@/agent/workspace';
import type { Availability } from '@/agent/question';
import { SignalHome } from '@/components/pages/home/signal-home';
import { Workspace } from '@/components/agent/workspace';
import { email } from '@/content/profile';

const visits = new Map<string, Visit>();

export function HomePage() {
  const location = useLocation();
  const action = useNavigationType();
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const key =
    typeof location.state === 'string' ? location.state : location.key;
  const saved = visits.get(key);
  const visit = visitFor(path, saved);
  if (!saved && action === 'PUSH' && visit.page !== 'home') visit.depth = 1;

  if (path === '/ask' && visit.page === 'home')
    return <Navigate to="/" replace />;
  return <Screen key={location.key} entryKey={key} initial={visit} />;
}

function Screen({ initial, entryKey }: { initial: Visit; entryKey: string }) {
  const navigate = useNavigate();
  const preview = useOutletContext<Availability | undefined>();
  const availability = preview ?? 'unavailable';
  const [visit, setVisit] = useState(initial);
  const [limited, setLimited] = useState(false);
  const close = useCallback(() => {
    if (initial.depth > 0) void navigate(-initial.depth);
    else void navigate('/', { replace: true });
  }, [navigate, initial.depth]);

  useLayoutEffect(() => {
    visits.set(entryKey, visit);
  }, [entryKey, visit]);

  useLayoutEffect(() => {
    if (initial.page !== 'home' || !initial.opener) return;
    const target = document.getElementById(initial.opener);
    const phone = matchMedia('(max-width: 63.99rem)').matches;
    const focus =
      phone && target instanceof HTMLTextAreaElement
        ? target.form?.querySelector('button')
        : target;
    focus?.focus({ preventScroll: true });
  }, [initial.page, initial.opener]);

  function update(changes: Partial<Visit>) {
    setVisit(previous => ({ ...previous, ...changes }));
  }

  function submit(text: string, opener?: string) {
    const next = ask(visit, text, availability);
    if (!next) return;
    if (next.page === 'ask' && availability === 'limited') {
      setLimited(true);
      return;
    }
    const key = crypto.getRandomValues(new Uint32Array(4)).join('-');
    visits.set(entryKey, { ...visit, opener: opener ?? 'query' });
    visits.set(key, next);
    const search =
      preview && preview !== 'available' ? '?service=' + preview : '';
    void navigate(address(next.page) + search, { state: key });
  }

  const notice = limited && (
    <p role="status">
      Try a prepared question, browse{' '}
      <Link className="underline" to="/projects">
        Work
      </Link>{' '}
      or{' '}
      <a className="underline" href={'mailto:' + email}>
        email Dmitry
      </a>
      .
    </p>
  );

  if (visit.page === 'home') {
    return (
      <SignalHome
        availability={availability}
        preview={Boolean(preview)}
        text={visit.draft}
        setText={draft => update({ draft })}
        onSubmit={submit}
        notice={notice}
      />
    );
  }
  return (
    <Workspace
      notice={notice}
      entryKey={entryKey}
      visit={visit}
      update={update}
      submit={submit}
      close={close}
      availability={availability}
      preview={Boolean(preview)}
    />
  );
}
