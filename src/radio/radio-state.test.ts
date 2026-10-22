import { describe, expect, it } from 'vitest';
import {
  currentStation,
  initialRadioState,
  radioReducer,
  stationSearch,
  type RadioState,
} from './radio-state';
import { BANDS, FLAP_LENGTH } from './stations';

const start = (): RadioState => initialRadioState('');

describe('radioReducer', () => {
  it('wraps around in both directions when stepping', () => {
    const last = BANDS.air.stations.length - 1;
    const back = radioReducer(start(), { type: 'step', delta: -1 });
    expect(back.selected.air).toBe(last);
    const forward = radioReducer(back, { type: 'step', delta: 1 });
    expect(forward.selected.air).toBe(0);
  });

  it('ignores a repeated FM tune with no panel open', () => {
    const fm = radioReducer(start(), { type: 'switchBand', band: 'fm' });
    expect(radioReducer(fm, { type: 'tune', band: 'fm', index: 0 })).toBe(fm);
  });

  it('reprints the boarding pass on a repeated AIR tune', () => {
    const state = start();
    const reprint = radioReducer(state, {
      type: 'tune',
      band: 'air',
      index: 0,
    });
    expect(reprint.selected.air).toBe(0);
    expect(reprint.tuneCount).toBe(state.tuneCount + 1);
    expect(reprint.printCount).toBe(state.printCount + 1);
  });

  it('keeps the last station of each band across band switches', () => {
    let state = radioReducer(start(), { type: 'tune', band: 'air', index: 2 });
    state = radioReducer(state, { type: 'switchBand', band: 'fm' });
    state = radioReducer(state, { type: 'step', delta: 1 });
    state = radioReducer(state, { type: 'switchBand', band: 'air' });
    expect(currentStation(state).id).toBe('travelhouse');
    state = radioReducer(state, { type: 'switchBand', band: 'fm' });
    expect(currentStation(state).id).toBe('sybarite-feed');
  });

  it('does nothing when switching to the active band', () => {
    const state = start();
    expect(radioReducer(state, { type: 'switchBand', band: state.band })).toBe(
      state,
    );
  });

  it('toggles a panel and closes it on any tune', () => {
    const fm = radioReducer(start(), { type: 'switchBand', band: 'fm' });
    const open = radioReducer(fm, { type: 'togglePanel', panel: 'guide' });
    expect(open.panel).toBe('guide');
    expect(
      radioReducer(open, { type: 'togglePanel', panel: 'guide' }).panel,
    ).toBeNull();
    expect(
      radioReducer(open, { type: 'togglePanel', panel: 'about' }).panel,
    ).toBe('about');
    const tuned = radioReducer(open, { type: 'tune', band: 'fm', index: 0 });
    expect(tuned.panel).toBeNull();
    expect(tuned.tuneCount).toBe(open.tuneCount + 1);
  });

  it('closes a panel and ignores close when none is open', () => {
    const open = radioReducer(start(), {
      type: 'togglePanel',
      panel: 'contact',
    });
    const closed = radioReducer(open, { type: 'closePanel' });
    expect(closed.panel).toBeNull();
    expect(closed.printCount).toBe(open.printCount + 1);
    expect(radioReducer(closed, { type: 'closePanel' })).toBe(closed);
  });
});

describe('station URL', () => {
  it('starts on the station named in the query', () => {
    const state = initialRadioState('?station=ai-config');
    expect(state.band).toBe('fm');
    expect(currentStation(state).id).toBe('ai-config');
  });

  it('falls back to the default station for an unknown id', () => {
    expect(initialRadioState('?station=nope')).toEqual(start());
  });

  it('writes the current station and keeps other parameters', () => {
    const state = radioReducer(start(), {
      type: 'tune',
      band: 'air',
      index: 1,
    });
    const search = stationSearch(state, '?utm_source=cv&station=hotelplan');
    const params = new URLSearchParams(search);
    expect(params.get('station')).toBe('migros-ferien');
    expect(params.get('utm_source')).toBe('cv');
    expect(initialRadioState(search)).toMatchObject({
      band: 'air',
      selected: { air: 1 },
    });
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
