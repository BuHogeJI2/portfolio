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
  const { state, station, band, actions, radioRef } = radio;
  const index = state.selected[state.band];
  const count = band.stations.length;
  const knobAngle = -KNOB_SWEEP / 2 + (index / (count - 1)) * KNOB_SWEEP;
  const zoneMode = state.panel ? 'panel' : state.band;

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
      <div className={styles.rimLabel}>
        <span>PROGRAM</span>
        {sound.on && (
          <span className={cx(styles.soundHint, 'mobile-only')}>
            {sound.issue
              ? 'Sound blocked. Tap SOUND to retry.'
              : 'No sound? Check volume / Silent mode'}
          </span>
        )}
      </div>
      <div className={styles.rim}>
        <span className={styles.rimBase} />
        {PANEL_IDS.map(id => (
          <button
            key={id}
            type="button"
            data-opener={id}
            className={cx(styles.rimKey, state.panel === id && styles.on)}
            aria-pressed={state.panel === id}
            onClick={() => actions.togglePanel(id)}
          >
            <span className={styles.rimTitle}>
              {PANELS[id].title.toUpperCase()}
            </span>
            <span className={styles.rimHint}>{PANELS[id].hint}</span>
          </button>
        ))}
        <button
          type="button"
          className={cx(styles.rimKey, sound.on && styles.on, 'mobile-only')}
          aria-pressed={sound.on}
          onClick={sound.toggle}
        >
          <span className={styles.rimTitle}>
            <Equalizer playing={sound.on && !sound.issue} />
            SOUND
          </span>
          <span className={styles.rimHint}>
            {sound.on ? (sound.issue ? 'retry' : 'on') : 'off'}
          </span>
        </button>
      </div>

      <div className={styles.receiver}>
        <div className={styles.face}>
          <div className={styles.bands}>
            <span className={cx(styles.faceLabel, 'desktop-only')}>BAND</span>
            {BAND_IDS.map(id => (
              <button
                key={id}
                type="button"
                className={cx(styles.band, state.band === id && styles.on)}
                aria-pressed={state.band === id}
                onClick={() => actions.switchBand(id)}
              >
                <span className={styles.lamp} />
                {BANDS[id].label}
              </button>
            ))}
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

          {state.band === 'fm' && (
            <div className={cx(styles.presets, 'desktop-only')}>
              {band.stations.map((preset, i) => (
                <button
                  key={preset.id}
                  type="button"
                  className={cx(styles.key, i === index && styles.down)}
                  aria-pressed={i === index}
                  aria-label={preset.title}
                  onClick={() => actions.tune('fm', i)}
                >
                  <span className={styles.keyFreq}>
                    {i + 1} · {preset.freq}
                  </span>
                  <span className={styles.keyName}>{preset.shortName}</span>
                </button>
              ))}
            </div>
          )}

          <div className={styles.tuner}>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Previous station"
              onClick={() => actions.step(-1)}
            >
              <ArrowIcon direction="left" />
            </button>
            <button
              type="button"
              data-knob
              className={styles.knob}
              style={{ transform: `rotate(${knobAngle}deg)` }}
              aria-label={`Tuning knob, now ${station.title}. Press for the next station or use arrow keys.`}
              onClick={() => actions.step(1)}
              onKeyDown={onKnobKey}
            >
              <span className={styles.knobCap} />
              <span className={styles.knobMark} />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Next station"
              onClick={() => actions.step(1)}
            >
              <ArrowIcon direction="right" />
            </button>
            <span
              className={cx(styles.tuneLabel, 'desktop-only')}
              aria-hidden="true"
            >
              TUNE
              <br />← →
            </span>
          </div>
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
