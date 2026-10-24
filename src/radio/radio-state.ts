import { BANDS, type BandId, type PanelId, type Station } from './stations';

/**
 * What the radio has on. `band` is a band key down with no project chosen yet; `station` is a
 * chosen project of that band, whose index lives in `RadioState.remembered`.
 */
export type RadioMode =
  | { type: 'idle' }
  | { type: 'panel'; panel: PanelId }
  | { type: 'band'; band: BandId }
  | { type: 'station'; band: BandId };

export type RadioState = {
  mode: RadioMode;
  /** The last project of each band; the knob starts from it when a band key is down. */
  remembered: Record<BandId, number>;
  /** Grows on every tune that prints; a reprint of the same pass grows it too. */
  tuneCount: number;
  /** Grows whenever a new sheet prints, so its animation restarts. Clearing the paper never grows it. */
  printCount: number;
};

export type RadioAction =
  | { type: 'tune'; band: BandId; index: number }
  | { type: 'step'; delta: number }
  | { type: 'pressBand'; band: BandId }
  | { type: 'togglePanel'; panel: PanelId }
  | { type: 'closePanel' };

export const DEFAULT_PANEL: PanelId = 'about';

const IDLE: RadioMode = { type: 'idle' };

const STATION_PARAM = 'station';

// Paths of the previous multi-page site, kept so old links still open the matching part of the radio.
const LEGACY_PANELS: Record<string, PanelId> = {
  '/about': 'about',
  '/contact': 'contact',
  '/projects': 'guide',
};

// The old skills page now lives on the TV's toolbox channel.
const LEGACY_TV_CHANNELS: Record<string, string> = {
  '/skills': 'toolbox',
};

function wrap(index: number, length: number): number {
  return ((index % length) + length) % length;
}

function tune(state: RadioState, band: BandId, index: number): RadioState {
  const next = wrap(index, BANDS[band].stations.length);
  const same =
    state.mode.type === 'station' &&
    state.mode.band === band &&
    next === state.remembered[band];
  // A lit FM preset works like a latching key and pops back out; on AIR it prints the pass again.
  if (same && band === 'fm') return { ...state, mode: { type: 'band', band } };
  return {
    mode: { type: 'station', band },
    remembered: { ...state.remembered, [band]: next },
    tuneCount: state.tuneCount + 1,
    printCount: state.printCount + 1,
  };
}

/** Applies one radio action; returns the same state object when nothing changes. */
export function radioReducer(
  state: RadioState,
  action: RadioAction,
): RadioState {
  const { mode } = state;
  switch (action.type) {
    case 'tune':
      return tune(state, action.band, action.index);
    case 'step':
      // Without a band key down there is nothing to tune.
      if (mode.type === 'band')
        return tune(state, mode.band, state.remembered[mode.band]);
      if (mode.type === 'station')
        return tune(
          state,
          mode.band,
          state.remembered[mode.band] + action.delta,
        );
      return state;
    case 'pressBand':
      // A band key latches like a real one: pressing it again releases it.
      if (activeBand(state) === action.band) return { ...state, mode: IDLE };
      return { ...state, mode: { type: 'band', band: action.band } };
    case 'togglePanel':
      if (activePanel(state) === action.panel) return { ...state, mode: IDLE };
      return {
        ...state,
        mode: { type: 'panel', panel: action.panel },
        printCount: state.printCount + 1,
      };
    case 'closePanel':
      return mode.type === 'panel' ? { ...state, mode: IDLE } : state;
  }
}

/** The band whose key is down, with or without a chosen project. */
export function activeBand(state: RadioState): BandId | null {
  const { mode } = state;
  return mode.type === 'band' || mode.type === 'station' ? mode.band : null;
}

export function activePanel(state: RadioState): PanelId | null {
  return state.mode.type === 'panel' ? state.mode.panel : null;
}

/** The chosen project, or null when none is on the paper. */
export function currentStation(state: RadioState): Station | null {
  const { mode } = state;
  if (mode.type !== 'station') return null;
  return BANDS[mode.band].stations[state.remembered[mode.band]];
}

/** The project the knob tunes in to while a band key is down and nothing is chosen yet. */
export function candidateStation(state: RadioState): Station | null {
  const { mode } = state;
  if (mode.type !== 'band') return null;
  return BANDS[mode.band].stations[state.remembered[mode.band]];
}

function findStation(id: string): { band: BandId; index: number } | null {
  for (const band of Object.values(BANDS)) {
    const index = band.stations.findIndex(station => station.id === id);
    if (index !== -1) return { band: band.id, index };
  }
  return null;
}

/**
 * Builds the starting state from `?station=<id>` and from a path of the previous site, ignoring unknown values.
 * Without a valid station the radio opens on the ABOUT panel, so the visitor prints the first project.
 */
export function initialRadioState(search: string, pathname = '/'): RadioState {
  const id = new URLSearchParams(search).get(STATION_PARAM);
  const found = id ? findStation(id) : null;
  const panel = legacyPanel(pathname);
  const remembered = { fm: 0, air: 0 };
  if (found) remembered[found.band] = found.index;
  const mode: RadioMode = panel
    ? { type: 'panel', panel }
    : found
      ? { type: 'station', band: found.band }
      : { type: 'panel', panel: DEFAULT_PANEL };
  return { mode, remembered, tuneCount: 0, printCount: 0 };
}

/** Returns `search` with the station parameter set to the chosen project, or removed without one; keeps other parameters. */
export function stationSearch(state: RadioState, search: string): string {
  const params = new URLSearchParams(search);
  const station = currentStation(state);
  if (station) params.set(STATION_PARAM, station.id);
  else params.delete(STATION_PARAM);
  const query = params.toString();
  return query ? `?${query}` : '';
}

function normalizePath(pathname: string): string {
  return pathname.toLowerCase().replace(/\/+$/, '');
}

export function legacyPanel(pathname: string): PanelId | null {
  return LEGACY_PANELS[normalizePath(pathname)] ?? null;
}

export function legacyTvChannel(pathname: string): string | null {
  return LEGACY_TV_CHANNELS[normalizePath(pathname)] ?? null;
}
