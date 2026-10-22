import { PANELS } from '@/radio/stations';
import { useFlapText } from '@/radio/use-flap-text';
import { type RadioController } from '@/radio/use-radio';
import { Flaps } from './flaps';
import styles from './display.module.css';

export function Display({ radio }: { radio: RadioController }) {
  const { state, station, band } = radio;
  const index = state.selected[state.band];
  const panel = state.panel ? PANELS[state.panel] : null;

  if (panel) {
    return (
      <Lcd
        title={panel.lcdTitle}
        detail={`STILL TUNED · ${band.name} ${station.freq}`}
        side={panel.lcdSide}
      />
    );
  }

  if (state.band === 'fm') {
    return (
      <Lcd
        title={station.displayName}
        detail={`FM ${station.freq} · ${station.genre}`}
        side={`STEREO\n${index + 1}/${band.stations.length}`}
      />
    );
  }

  return <FlapBoard radio={radio} />;
}

function Lcd({
  title,
  detail,
  side,
}: {
  title: string;
  detail: string;
  side: string;
}) {
  return (
    <div className={styles.lcd}>
      <div className={styles.lcdMain}>
        <div className={styles.lcdTitle}>{title}</div>
        <div className={styles.lcdDetail}>{detail}</div>
      </div>
      <div className={styles.lcdSide}>{side}</div>
    </div>
  );
}

function FlapBoard({ radio }: { radio: RadioController }) {
  const { state, station, band, reducedMotion } = radio;
  const cells = useFlapText(
    station.displayName,
    state.tuneCount,
    !reducedMotion,
  );
  const index = state.selected[state.band];

  return (
    <div className={styles.board}>
      <Flaps cells={cells} size="large" />
      <div className={styles.boardDetail}>
        <span>
          AIR {station.freq} · {station.genre}
          <span className="visually-hidden"> · {station.title}</span>
        </span>
        <span>
          {index + 1}/{band.stations.length}
        </span>
      </div>
    </div>
  );
}
