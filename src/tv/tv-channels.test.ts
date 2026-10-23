import { describe, expect, it } from 'vitest';
import { legacyTvChannel } from '@/radio/radio-state';
import { BANDS } from '@/radio/stations';
import { TV_CHANNEL_IDS, TV_CHANNELS, TV_GROUPS } from './tv-channels';

describe('TV channels', () => {
  it('has a channel for every station, so each printout can open its story', () => {
    for (const station of Object.values(BANDS).flatMap(band => band.stations)) {
      expect(TV_CHANNEL_IDS).toContain(station.id);
    }
  });

  it('has the channels the about panel and old links open', () => {
    expect(TV_CHANNEL_IDS).toContain('interview');
    expect(TV_CHANNEL_IDS).toContain(legacyTvChannel('/skills'));
  });

  it('uses unique ids', () => {
    expect(new Set(TV_CHANNEL_IDS).size).toBe(TV_CHANNEL_IDS.length);
  });

  it('keeps each group together in the group order, so zapping walks the list top to bottom', () => {
    const order = TV_GROUPS.map(group => group.id);
    const seen = TV_CHANNELS.map(channel => order.indexOf(channel.group));
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(new Set(seen).size).toBe(order.length);
  });
});
