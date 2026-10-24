import { useRef, type PointerEvent } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cx } from '@/lib/cx';
import {
  BAND_IDS,
  BANDS,
  dialPercent,
  FM_SCALE,
  type Station,
} from '@/radio/stations';
import { useFlapText } from '@/radio/use-flap-text';
import { type RadioController } from '@/radio/use-radio';
import { Flaps } from './flaps';
import styles from './dial-glass.module.css';

const DESKTOP = '(min-width: 1100px)';
const SWIPE_DISTANCE = 40;
const SWIPE_DOMINANCE = 2;

const TICKS = Array.from(
  {
    length:
      FM_SCALE.majors[FM_SCALE.majors.length - 1] - FM_SCALE.majors[0] + 1,
  },
  (_, i) => FM_SCALE.majors[0] + i,
);

export function DialGlass({ radio }: { radio: RadioController }) {
  if (!radio.bandId) return <StationIndex radio={radio} />;
  return radio.bandId === 'fm' ? (
    <FmScale radio={radio} />
  ) : (
    <AirRegister radio={radio} />
  );
}

// Shown while no band key is down: the glass lists what each band plays.
function StationIndex({ radio }: { radio: RadioController }) {
  return (
    <div className={cx(styles.glass, styles.index)}>
      {BAND_IDS.map(bandId => {
        const band = BANDS[bandId];
        return (
          <section
            key={bandId}
            className={styles.indexBand}
            aria-label={`${band.name} · ${band.category}`}
          >
            <p className={styles.indexHead} aria-hidden="true">
              {band.name} · {band.category}
            </p>
            <ul className={styles.indexList}>
              {band.stations.map((station, i) => (
                <li key={station.id}>
                  <button
                    type="button"
                    className={styles.indexRow}
                    onClick={() => radio.actions.pickFromGuide(bandId, i)}
                  >
                    <span className={styles.indexFreq}>{station.freq}</span>
                    {station.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

type Swipe = { id: number; x: number; y: number };

function FmScale({ radio }: { radio: RadioController }) {
  const { station, actions } = radio;
  const band = BANDS.fm;
  // Desktop has preset keys for the same stations; on mobile the names on the dial are the keys.
  const presetsShown = useMediaQuery(DESKTOP);
  const pointers = useRef(new Set<number>());
  const swipe = useRef<Swipe | null>(null);

  // A second finger means pinch zoom, not a swipe, so it cancels the gesture.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.isPrimary) pointers.current.clear();
    pointers.current.add(event.pointerId);
    swipe.current =
      pointers.current.size === 1
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    pointers.current.delete(event.pointerId);
    if (!start || start.id !== event.pointerId) return;
    swipe.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (
      Math.abs(dx) > SWIPE_DISTANCE &&
      Math.abs(dx) > Math.abs(dy) * SWIPE_DOMINANCE
    ) {
      actions.step(dx < 0 ? 1 : -1);
    }
  };

  const onPointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    swipe.current = null;
  };

  return (
    <div
      className={cx(styles.glass, styles.scale)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {TICKS.map(freq => (
        <span
          key={freq}
          className={cx(
            styles.tick,
            FM_SCALE.majors.includes(freq) && styles.major,
          )}
          style={{ left: `${dialPercent(String(freq))}%` }}
        />
      ))}
      {FM_SCALE.majors.map(freq => (
        <span
          key={freq}
          className={cx(styles.majorLabel, 'desktop-only')}
          style={{ left: `${dialPercent(String(freq))}%` }}
          aria-hidden="true"
        >
          {freq}
        </span>
      ))}
      {band.stations.map((item, i) => (
        <button
          key={item.id}
          type="button"
          tabIndex={presetsShown ? -1 : undefined}
          aria-hidden={presetsShown || undefined}
          aria-pressed={presetsShown ? undefined : station?.id === item.id}
          aria-label={item.title}
          className={cx(
            styles.stationLabel,
            station?.id === item.id && styles.current,
          )}
          style={{ left: `${dialPercent(item.freq)}%` }}
          onClick={() => actions.tune('fm', i)}
        >
          {item.shortName}
        </button>
      ))}
      {/* No needle until a project is chosen, so the dial never looks tuned to one. */}
      {station && (
        <span
          className={styles.needle}
          style={{ left: `${dialPercent(station.freq)}%` }}
        />
      )}
      <span className={cx(styles.unit, 'desktop-only')} aria-hidden="true">
        MHz
      </span>
    </div>
  );
}

function AirRegister({ radio }: { radio: RadioController }) {
  const { station } = radio;
  const band = BANDS.air;
  return (
    <div className={cx(styles.glass, styles.register)}>
      <div className={styles.registerHead} aria-hidden="true">
        <span>AIR · {band.category}</span>
        <span className={styles.registerHint}>TAP TO PRINT</span>
      </div>
      {band.stations.map((item, i) => (
        <RegisterRow
          key={item.id}
          radio={radio}
          station={item}
          index={i}
          active={station?.id === item.id}
        />
      ))}
    </div>
  );
}

type RegisterRowProps = {
  radio: RadioController;
  station: Station;
  index: number;
  active: boolean;
};

function RegisterRow({ radio, station, index, active }: RegisterRowProps) {
  const { state, actions, reducedMotion } = radio;
  const cells = useFlapText(
    station.displayName,
    active ? state.tuneCount : 0,
    active && !reducedMotion,
  );

  return (
    <button
      type="button"
      className={cx(styles.row, active && styles.on)}
      aria-pressed={active}
      aria-label={`${station.freq} ${station.title}${active ? ', print the pass again' : ''}`}
      onClick={() => actions.tune('air', index)}
    >
      <span className={cx(styles.rowLamp, active && styles.on)} />
      <span>{station.freq}</span>
      <span className={styles.rowName}>
        <Flaps cells={cells} size="small" />
        <span className={styles.plainName} aria-hidden="true">
          {station.displayName}
        </span>
      </span>
      <span className={cx(styles.airport, 'desktop-only')}>ZRH</span>
    </button>
  );
}
