import { BANDS, PANELS } from '@/radio/stations';
import { useFlapText } from '@/radio/use-flap-text';
import { type RadioController } from '@/radio/use-radio';
import { Flaps } from './flaps';
import styles from './display.module.css';

export function Display({ radio }: { radio: RadioController }) {
  const { state, station, bandId, panel } = radio;

  if (panel) {
    const { lcdTitle, lcdDetail, lcdSide } = PANELS[panel];
    return <Lcd title={lcdTitle} detail={lcdDetail} side={lcdSide} />;
  }

  if (!bandId) {
    return <Lcd title="READY" detail="CHOOSE A BAND" side={'FM\nAIR'} />;
  }

  if (bandId === 'air') return <FlapBoard radio={radio} />;

  const band = BANDS.fm;
  if (!station) {
    return (
      <Lcd
        title={band.category}
        detail="FM · CHOOSE A PROJECT"
        side={`STEREO\n${band.stations.length} ON`}
      />
    );
  }

  return (
    <Lcd
      title={station.displayName}
      detail={`FM ${station.freq} · ${station.genre}`}
      side={`STEREO\n${state.remembered.fm + 1}/${band.stations.length}`}
    />
  );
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
  const { state, station, reducedMotion } = radio;
  const band = BANDS.air;
  const cells = useFlapText(
    station?.displayName ?? band.category,
    state.tuneCount,
    !reducedMotion,
  );

  return (
    <div className={styles.board}>
      <Flaps cells={cells} size="large" />
      <div className={styles.boardDetail}>
        {station ? (
          <>
            <span>
              AIR {station.freq} · {station.genre}
              <span className="visually-hidden"> · {station.title}</span>
            </span>
            <span>
              {state.remembered.air + 1}/{band.stations.length}
            </span>
          </>
        ) : (
          <>
            <span>AIR · CHOOSE A PROJECT</span>
            <span>{band.stations.length} ON</span>
          </>
        )}
      </div>
    </div>
  );
}
