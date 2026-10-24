import { type KeyboardEvent } from 'react';
import { type RadioSound } from '@/audio/use-radio-audio';
import { cx } from '@/lib/cx';
import { BAND_IDS, BANDS, PANEL_IDS, PANELS } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import { DialGlass } from './dial-glass';
import { Display } from './display';
import styles from './radio.module.css';

type RadioProps = {
  radio: RadioController;
  sound: RadioSound;
};

const KNOB_SWEEP = 270;

export function Radio({ radio, sound }: RadioProps) {
  const { state, station, candidate, bandId, panel, actions, radioRef } = radio;
  const band = bandId ? BANDS[bandId] : null;
  const index = bandId ? state.remembered[bandId] : 0;
  const knobAngle = band
    ? -KNOB_SWEEP / 2 + (index / (band.stations.length - 1)) * KNOB_SWEEP
    : -KNOB_SWEEP / 2;
  const zoneMode = bandId ?? 'panel';
  const tuneIn = candidate ? `Tune in to ${candidate.title}` : null;
  const knobLabel = station
    ? `Tuning knob, now ${station.title}. Press for the next station or use arrow keys.`
    : candidate
      ? `Tuning knob. Press to tune in to ${candidate.title}.`
      : 'Tuning knob. Choose a band first.';

  const onKnobKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      actions.step(1);
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      actions.step(-1);
    }
  };

  return (
    <section ref={radioRef} className={styles.radio} aria-label="Radio">
      <div className={styles.rim}>
        <span className={styles.rimBase} />
        {PANEL_IDS.map(id => (
          <button
            key={id}
            type="button"
            data-opener={id}
            className={cx(styles.rimKey, panel === id && styles.on)}
            aria-pressed={panel === id}
            onClick={() => actions.togglePanel(id)}
          >
            {PANELS[id].title.toUpperCase()}
          </button>
        ))}
        <button
          type="button"
          className={cx(styles.rimKey, sound.on && styles.on, 'mobile-only')}
          aria-pressed={sound.on}
          onClick={sound.toggle}
        >
          <Equalizer playing={sound.on && !sound.issue} />
          {sound.on && sound.issue ? 'RETRY' : 'SOUND'}
        </button>
      </div>
      <div className={styles.receiver}>
        <div className={styles.face}>
          <div className={styles.bands}>
            <span className={cx(styles.faceLabel, 'desktop-only')}>BAND</span>
            {BAND_IDS.map(id => {
              const on = bandId === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={cx(styles.band, on && styles.on)}
                  aria-pressed={on}
                  onClick={() => actions.pressBand(id)}
                >
                  <span className={styles.bandCap}>
                    <span className={styles.lamp} />
                    {BANDS[id].name}
                  </span>
                  <span className={styles.legend}>{BANDS[id].category}</span>
                </button>
              );
            })}
            <span
              className={cx(styles.faceLabel, styles.model, 'desktop-only')}
            >
              MODEL BHG-26 · TWO BANDS
            </span>
          </div>

          <div className={styles.grille}>
            <span className={styles.badge}>BUHOGEJI</span>
          </div>

          <div className={styles.zone} data-mode={zoneMode}>
            <div className={styles.displaySlot}>
              <Display radio={radio} />
            </div>
            <div className={styles.glassSlot}>
              <DialGlass radio={radio} />
            </div>
          </div>

          {band?.id === 'fm' && (
            <div className={cx(styles.presets, 'desktop-only')}>
              {band.stations.map((preset, i) => {
                const down = station?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={cx(styles.key, down && styles.down)}
                    aria-pressed={down}
                    aria-label={preset.title}
                    onClick={() => actions.tune('fm', i)}
                  >
                    <span className={styles.keyFreq}>
                      {i + 1} · {preset.freq}
                    </span>
                    <span className={styles.keyName}>{preset.shortName}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className={styles.tuner} data-off={!band || undefined}>
            <button
              type="button"
              className={styles.arrow}
              aria-label={tuneIn ?? 'Previous station'}
              aria-disabled={!band || undefined}
              onClick={() => actions.step(-1)}
            >
              <ArrowIcon direction="left" />
            </button>
            <button
              type="button"
              data-knob
              className={styles.knob}
              style={{ transform: `rotate(${knobAngle}deg)` }}
              aria-label={knobLabel}
              aria-disabled={!band || undefined}
              onClick={() => actions.step(1)}
              onKeyDown={onKnobKey}
            >
              <span className={styles.knobCap} />
              <span className={styles.knobMark} />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label={tuneIn ?? 'Next station'}
              aria-disabled={!band || undefined}
              onClick={() => actions.step(1)}
            >
              <ArrowIcon direction="right" />
            </button>
            <span
              className={cx(styles.tuneLabel, 'desktop-only')}
              aria-hidden="true"
            >
              {band ? (
                <>
                  TUNE
                  <br />← →
                </>
              ) : (
                <>
                  BAND
                  <br />
                  FIRST
                </>
              )}
            </span>
          </div>
          {sound.on && (
            <p className={cx(styles.soundHint, 'mobile-only')}>
              {sound.issue
                ? 'Sound blocked. Tap RETRY.'
                : 'No sound? Check volume / Silent mode'}
            </p>
          )}
        </div>
        <span className={styles.slot} aria-hidden="true" />
      </div>
    </section>
  );
}

export function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span
      className={cx(styles.eq, playing && styles.playing)}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
    </span>
  );
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  );
}
