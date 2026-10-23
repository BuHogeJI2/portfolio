import { BANDS, type BandId, type PanelId, type Station } from './stations';

export type RadioState = {
  band: BandId;
  selected: Record<BandId, number>;
  panel: PanelId | null;
  /** Grows on every tune that prints; a reprint of the same pass grows it too. */
  tuneCount: number;
  /** Grows whenever the printed output changes, so the paper feed animation restarts. */
  printCount: number;
};

export type RadioAction =
  | { type: 'tune'; band: BandId; index: number }
  | { type: 'step'; delta: number }
  | { type: 'switchBand'; band: BandId }
  | { type: 'togglePanel'; panel: PanelId }
  | { type: 'closePanel' };

export const DEFAULT_BAND: BandId = 'air';

export const DEFAULT_PANEL: PanelId = 'about';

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
  const same = band === state.band && next === state.selected[band];
  // FM has nothing to reprint; on AIR a repeated tune prints the boarding pass again.
  if (same && !state.panel && band === 'fm') return state;
  return {
    band,
    selected: { ...state.selected, [band]: next },
    panel: null,
    tuneCount: state.tuneCount + 1,
    printCount: state.printCount + 1,
  };
}

/** Applies one radio action; returns the same state object when nothing changes. */
export function radioReducer(
  state: RadioState,
  action: RadioAction,
): RadioState {
  switch (action.type) {
    case 'tune':
      return tune(state, action.band, action.index);
    case 'step':
      // Leaving a panel tunes in to the remembered station; nothing on the radio was lit to step from.
      return tune(
        state,
        state.band,
        state.selected[state.band] + (state.panel ? 0 : action.delta),
      );
    case 'switchBand':
      if (action.band === state.band && !state.panel) return state;
      return tune(state, action.band, state.selected[action.band]);
    case 'togglePanel':
      return {
        ...state,
        panel: state.panel === action.panel ? null : action.panel,
        printCount: state.printCount + 1,
      };
    case 'closePanel':
      if (!state.panel) return state;
      return { ...state, panel: null, printCount: state.printCount + 1 };
  }
}

export function currentStation(state: RadioState): Station {
  return BANDS[state.band].stations[state.selected[state.band]];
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
 * Without a valid station the radio opens on the ABOUT panel, so the visitor prints the first station.
 */
export function initialRadioState(search: string, pathname = '/'): RadioState {
  const id = new URLSearchParams(search).get(STATION_PARAM);
  const found = id ? findStation(id) : null;
  const state: RadioState = {
    band: DEFAULT_BAND,
    selected: { fm: 0, air: 0 },
    panel: legacyPanel(pathname) ?? (found ? null : DEFAULT_PANEL),
    tuneCount: 0,
    printCount: 0,
  };
  if (!found) return state;
  return {
    ...state,
    band: found.band,
    selected: { ...state.selected, [found.band]: found.index },
  };
}

/** Returns `search` with the station parameter set to the current station, keeping other parameters. */
export function stationSearch(state: RadioState, search: string): string {
  const params = new URLSearchParams(search);
  params.set(STATION_PARAM, currentStation(state).id);
  return `?${params.toString()}`;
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
