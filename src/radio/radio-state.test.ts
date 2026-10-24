import { describe, expect, it } from 'vitest';
import {
  activeBand,
  activePanel,
  candidateStation,
  currentStation,
  initialRadioState,
  legacyPanel,
  legacyTvChannel,
  radioReducer,
  stationSearch,
  type RadioAction,
  type RadioState,
} from './radio-state';
import { BANDS, FLAP_LENGTH } from './stations';

const start = (): RadioState => initialRadioState('?station=hotelplan');

const run = (state: RadioState, ...actions: RadioAction[]): RadioState =>
  actions.reduce(radioReducer, state);

describe('tuning', () => {
  it('wraps around in both directions when stepping', () => {
    const last = BANDS.air.stations.length - 1;
    const back = run(start(), { type: 'step', delta: -1 });
    expect(back.remembered.air).toBe(last);
    const forward = run(back, { type: 'step', delta: 1 });
    expect(forward.remembered.air).toBe(0);
  });

  it('releases the lit FM project back to its band without printing', () => {
    const fm = run(start(), { type: 'tune', band: 'fm', index: 1 });
    const released = run(fm, { type: 'tune', band: 'fm', index: 1 });
    expect(released.mode).toEqual({ type: 'band', band: 'fm' });
    expect(released.printCount).toBe(fm.printCount);
    expect(released.tuneCount).toBe(fm.tuneCount);
    expect(candidateStation(released)?.id).toBe('sybarite-feed');
  });

  it('reprints the boarding pass on a repeated AIR tune', () => {
    const state = start();
    const reprint = run(state, { type: 'tune', band: 'air', index: 0 });
    expect(currentStation(reprint)?.id).toBe('hotelplan');
    expect(reprint.tuneCount).toBe(state.tuneCount + 1);
    expect(reprint.printCount).toBe(state.printCount + 1);
  });

  it('picks a project directly from any mode', () => {
    const about = initialRadioState('');
    const picked = run(about, { type: 'tune', band: 'fm', index: 2 });
    expect(picked.mode).toEqual({ type: 'station', band: 'fm' });
    expect(currentStation(picked)?.id).toBe('ai-config');
    expect(picked.tuneCount).toBe(1);
  });

  it('remembers the last project of each band', () => {
    const state = run(
      start(),
      { type: 'tune', band: 'air', index: 2 },
      { type: 'tune', band: 'fm', index: 1 },
      { type: 'pressBand', band: 'air' },
    );
    expect(candidateStation(state)?.id).toBe('travelhouse');
    expect(currentStation(state)).toBeNull();
  });
});

describe('band keys', () => {
  it('selects a band without choosing or printing a project', () => {
    const about = initialRadioState('');
    const air = run(about, { type: 'pressBand', band: 'air' });
    expect(air.mode).toEqual({ type: 'band', band: 'air' });
    expect(activePanel(air)).toBeNull();
    expect(currentStation(air)).toBeNull();
    expect(air.tuneCount).toBe(about.tuneCount);
    expect(air.printCount).toBe(about.printCount);
  });

  it('switches to the other band without printing', () => {
    const state = start();
    const fm = run(state, { type: 'pressBand', band: 'fm' });
    expect(fm.mode).toEqual({ type: 'band', band: 'fm' });
    expect(fm.printCount).toBe(state.printCount);
  });

  it('releases the band that is down, with or without a project', () => {
    const fromStation = run(start(), { type: 'pressBand', band: 'air' });
    expect(fromStation.mode).toEqual({ type: 'idle' });
    const fromBand = run(
      initialRadioState(''),
      { type: 'pressBand', band: 'fm' },
      { type: 'pressBand', band: 'fm' },
    );
    expect(fromBand.mode).toEqual({ type: 'idle' });
    expect(fromBand.tuneCount).toBe(0);
  });

  it('tunes in to the remembered project on the first step, then moves on', () => {
    const band = run(
      start(),
      { type: 'tune', band: 'air', index: 1 },
      { type: 'pressBand', band: 'air' },
      { type: 'pressBand', band: 'air' },
    );
    expect(band.mode).toEqual({ type: 'band', band: 'air' });
    const tuned = run(band, { type: 'step', delta: 1 });
    expect(currentStation(tuned)?.id).toBe('migros-ferien');
    const next = run(tuned, { type: 'step', delta: 1 });
    expect(currentStation(next)?.id).toBe('travelhouse');
  });
});

describe('top keys', () => {
  it('opens a panel, releases the band and prints the panel sheet', () => {
    const state = start();
    const guide = run(state, { type: 'togglePanel', panel: 'guide' });
    expect(activePanel(guide)).toBe('guide');
    expect(activeBand(guide)).toBeNull();
    expect(guide.printCount).toBe(state.printCount + 1);
    expect(guide.tuneCount).toBe(state.tuneCount);
  });

  it('turns off to idle without choosing a band or printing', () => {
    const about = initialRadioState('');
    const off = run(about, { type: 'togglePanel', panel: 'about' });
    expect(off.mode).toEqual({ type: 'idle' });
    expect(off.tuneCount).toBe(about.tuneCount);
    expect(off.printCount).toBe(about.printCount);
    const back = run(
      about,
      { type: 'togglePanel', panel: 'contact' },
      { type: 'closePanel' },
    );
    expect(back.mode).toEqual({ type: 'idle' });
    expect(run(back, { type: 'closePanel' })).toBe(back);
  });

  it('ignores the knob while idle or on a panel', () => {
    const about = initialRadioState('');
    expect(run(about, { type: 'step', delta: 1 })).toBe(about);
    const idle = run(about, { type: 'togglePanel', panel: 'about' });
    expect(run(idle, { type: 'step', delta: -1 })).toBe(idle);
  });
});

describe('first visit', () => {
  it('opens on ABOUT with nothing tuned or printed', () => {
    const state = initialRadioState('');
    expect(state.mode).toEqual({ type: 'panel', panel: 'about' });
    expect(state.tuneCount).toBe(0);
    expect(state.printCount).toBe(0);
  });
});

describe('station URL', () => {
  it('starts on the project named in the query', () => {
    const state = initialRadioState('?station=ai-config');
    expect(state.mode).toEqual({ type: 'station', band: 'fm' });
    expect(currentStation(state)?.id).toBe('ai-config');
  });

  it('falls back to the ABOUT panel for an unknown id', () => {
    expect(initialRadioState('?station=nope')).toEqual(initialRadioState(''));
  });

  it('writes the chosen project and keeps other parameters', () => {
    const state = run(start(), { type: 'tune', band: 'air', index: 1 });
    const search = stationSearch(state, '?utm_source=cv&station=hotelplan');
    const params = new URLSearchParams(search);
    expect(params.get('station')).toBe('migros-ferien');
    expect(params.get('utm_source')).toBe('cv');
    expect(currentStation(initialRadioState(search))?.id).toBe('migros-ferien');
  });

  it('removes the project when none is chosen', () => {
    const band = run(start(), { type: 'pressBand', band: 'fm' });
    expect(stationSearch(band, '?station=hotelplan&utm_source=cv')).toBe(
      '?utm_source=cv',
    );
    expect(stationSearch(band, '?station=hotelplan')).toBe('');
  });
});

describe('legacy paths', () => {
  it('opens the matching panel for paths of the previous site', () => {
    expect(activePanel(initialRadioState('', '/about'))).toBe('about');
    expect(activePanel(initialRadioState('', '/Contact/'))).toBe('contact');
    expect(activePanel(initialRadioState('', '/projects'))).toBe('guide');
  });

  it('sends the old skills page to the TV toolbox', () => {
    expect(legacyTvChannel('/skills/')).toBe('toolbox');
    expect(activePanel(initialRadioState('', '/skills'))).toBe('about');
    expect(legacyTvChannel('/about')).toBeNull();
  });

  it('ignores other paths', () => {
    expect(initialRadioState('', '/experience')).toEqual(initialRadioState(''));
    expect(legacyPanel('/')).toBeNull();
  });

  it('opens the panel and remembers the project from the query', () => {
    const state = initialRadioState('?station=travelhouse', '/contact');
    expect(activePanel(state)).toBe('contact');
    const air = run(state, { type: 'pressBand', band: 'air' });
    expect(candidateStation(air)?.id).toBe('travelhouse');
  });
});

describe('station data', () => {
  const stations = Object.values(BANDS).flatMap(band => band.stations);

  it('uses unique ids', () => {
    expect(new Set(stations.map(station => station.id)).size).toBe(
      stations.length,
    );
  });

  it('fits every display name on the flap board', () => {
    for (const station of stations) {
      expect(station.displayName.length).toBeLessThanOrEqual(FLAP_LENGTH);
    }
  });
});
