import { describe, expect, it } from 'vitest';
import {
  currentStation,
  initialRadioState,
  legacyPanel,
  legacyTvChannel,
  radioReducer,
  stationSearch,
  type RadioState,
} from './radio-state';
import { BANDS, FLAP_LENGTH } from './stations';

const start = (): RadioState => initialRadioState('?station=hotelplan');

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

describe('first visit', () => {
  it('opens on ABOUT with nothing tuned or printed', () => {
    const state = initialRadioState('');
    expect(state.panel).toBe('about');
    expect(state.tuneCount).toBe(0);
    expect(state.printCount).toBe(0);
  });

  it.each(['about', 'contact', 'guide'] as const)(
    'tunes in to the remembered station on the first step from %s',
    panel => {
      let state = radioReducer(start(), {
        type: 'tune',
        band: 'air',
        index: 1,
      });
      state = radioReducer(state, { type: 'togglePanel', panel });
      const tuned = radioReducer(state, { type: 'step', delta: 1 });
      expect(tuned.panel).toBeNull();
      expect(currentStation(tuned).id).toBe('migros-ferien');
      const next = radioReducer(tuned, { type: 'step', delta: 1 });
      expect(currentStation(next).id).toBe('travelhouse');
    },
  );

  it('tunes in when the band of the open panel is pressed', () => {
    const state = initialRadioState('');
    const tuned = radioReducer(state, { type: 'switchBand', band: state.band });
    expect(tuned.panel).toBeNull();
    expect(tuned.tuneCount).toBe(1);
    expect(currentStation(tuned).id).toBe('hotelplan');
  });
});

describe('station URL', () => {
  it('starts on the station named in the query', () => {
    const state = initialRadioState('?station=ai-config');
    expect(state.band).toBe('fm');
    expect(currentStation(state).id).toBe('ai-config');
  });

  it('falls back to the ABOUT panel for an unknown id', () => {
    expect(initialRadioState('?station=nope')).toEqual(initialRadioState(''));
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

describe('legacy paths', () => {
  it('opens the matching panel for paths of the previous site', () => {
    expect(initialRadioState('', '/about').panel).toBe('about');
    expect(initialRadioState('', '/Contact/').panel).toBe('contact');
    expect(initialRadioState('', '/projects').panel).toBe('guide');
  });

  it('sends the old skills page to the TV toolbox', () => {
    expect(legacyTvChannel('/skills/')).toBe('toolbox');
    expect(initialRadioState('', '/skills').panel).toBe('about');
    expect(legacyTvChannel('/about')).toBeNull();
  });

  it('ignores other paths', () => {
    expect(initialRadioState('', '/experience')).toEqual(initialRadioState(''));
    expect(legacyPanel('/')).toBeNull();
  });

  it('combines a station query with a legacy path', () => {
    const state = initialRadioState('?station=travelhouse', '/contact');
    expect(currentStation(state).id).toBe('travelhouse');
    expect(state.panel).toBe('contact');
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
