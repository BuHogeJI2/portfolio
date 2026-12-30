import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { Visit } from '@/agent/workspace';

export const visits = new Map<string, Visit>();
const openers = new Map<string, string>();

export function remember(visit: Visit) {
  const key = crypto.getRandomValues(new Uint32Array(4)).join('-');
  visits.set(key, visit);
  return key;
}

export function useWorkspaceOpener(id: string) {
  const { key } = useLocation();

  useLayoutEffect(() => {
    if (openers.get(key) === id) {
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  }, [key, id]);

  return () => {
    openers.set(key, id);
  };
}
