import { useEffect, useReducer, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
  activeBand,
  activePanel,
  candidateStation,
  currentStation,
  initialRadioState,
  legacyPanel,
  radioReducer,
  stationSearch,
  type RadioState,
} from './radio-state';
import { BANDS, type BandId, type PanelId } from './stations';

type FocusJob = {
  target: 'output' | 'knob' | PanelId;
  reveal: 'output' | 'radio' | 'target';
};

const OUTPUT_HEADING = '[data-output-heading]';
const KNOB = '[data-knob]';
const REVEAL_GAP = 12;

function announce(state: RadioState): string {
  const { mode } = state;
  if (mode.type === 'idle') return 'Radio ready. Choose a band.';
  if (mode.type === 'band') {
    const band = BANDS[mode.band];
    return `${band.name} band, ${band.category.toLowerCase()}. Choose a project.`;
  }
  const station = currentStation(state);
  if (!station || state.tuneCount === 0) return '';
  const printed = station.band === 'air' ? '. Boarding pass printed.' : '';
  // Live regions ignore an unchanged string, so a reprint of the same pass alternates a trailing space.
  const nudge = state.tuneCount % 2 ? '' : ' ';
  return `${BANDS[station.band].name} band, ${station.freq}, ${station.title}${printed}${nudge}`;
}

// Scrolls only when the element is out of comfortable view, so desktop (paper beside the radio)
// never jumps while mobile (paper below the radio) brings the printout up.
function reveal(
  element: HTMLElement | null,
  smooth: boolean,
  needsScroll: (top: number) => boolean,
) {
  if (!element) return;
  const top = element.getBoundingClientRect().top;
  if (!needsScroll(top)) return;
  window.scrollTo({
    top: window.scrollY + top - REVEAL_GAP,
    behavior: smooth ? 'smooth' : 'auto',
  });
}

function revealCentered(element: HTMLElement | null, smooth: boolean) {
  if (!element) return;
  const box = element.getBoundingClientRect();
  if (box.top >= 0 && box.bottom <= window.innerHeight) return;
  window.scrollTo({
    top: window.scrollY + box.top - (window.innerHeight - box.height) / 2,
    behavior: smooth ? 'smooth' : 'auto',
  });
}

export function useRadio() {
  const [state, dispatch] = useReducer(radioReducer, undefined, () =>
    initialRadioState(window.location.search, window.location.pathname),
  );
  const [navCount, setNavCount] = useState(0);
  const reducedMotion = useReducedMotion();
  const radioRef = useRef<HTMLElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  // Only an old link (/about, /contact, /projects) asked for its panel; the default ABOUT stays put.
  const jobRef = useRef<FocusJob | null>(
    legacyPanel(window.location.pathname)
      ? { target: 'output', reveal: 'output' }
      : null,
  );

  useEffect(() => {
    const { pathname, search, hash } = window.location;
    const nextSearch = stationSearch(state, search);
    if (pathname === '/' && nextSearch === search) return;
    window.history.replaceState(
      window.history.state,
      '',
      `/${nextSearch}${hash}`,
    );
  }, [state]);

  useEffect(() => {
    const job = jobRef.current;
    if (!job) return;
    jobRef.current = null;
    const smooth = !reducedMotion;
    const radio = radioRef.current;
    const paper = paperRef.current;
    const selector =
      job.target === 'output'
        ? OUTPUT_HEADING
        : job.target === 'knob'
          ? KNOB
          : `[data-opener="${job.target}"]`;
    const root = job.target === 'output' ? paper : radio;
    const target = root?.querySelector<HTMLElement>(selector) ?? null;
    if (job.reveal === 'output') {
      reveal(paper, smooth, top => top < 0 || top > window.innerHeight * 0.5);
    } else if (job.reveal === 'radio') {
      reveal(radio, smooth, top => top < 0);
    } else {
      revealCentered(target, smooth);
    }
    target?.focus({ preventScroll: true });
  }, [state, navCount, reducedMotion]);

  const actions = {
    tune: (band: BandId, index: number) =>
      dispatch({ type: 'tune', band, index }),
    step: (delta: number) => dispatch({ type: 'step', delta }),
    pressBand: (band: BandId) => dispatch({ type: 'pressBand', band }),
    togglePanel: (panel: PanelId) => {
      if (panel !== activePanel(state))
        jobRef.current = { target: 'output', reveal: 'output' };
      dispatch({ type: 'togglePanel', panel });
    },
    closePanel: () => {
      const panel = activePanel(state);
      if (panel) jobRef.current = { target: panel, reveal: 'radio' };
      dispatch({ type: 'closePanel' });
    },
    pickFromGuide: (band: BandId, index: number) => {
      jobRef.current = { target: 'output', reveal: 'output' };
      dispatch({ type: 'tune', band, index });
    },
    backToDial: () => {
      jobRef.current = { target: 'knob', reveal: 'target' };
      setNavCount(count => count + 1);
    },
  };

  return {
    state,
    station: currentStation(state),
    candidate: candidateStation(state),
    bandId: activeBand(state),
    panel: activePanel(state),
    actions,
    reducedMotion,
    announcement: announce(state),
    radioRef,
    paperRef,
  };
}

export type RadioController = ReturnType<typeof useRadio>;
