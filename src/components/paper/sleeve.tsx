import { cx } from '@/lib/cx';
import { type Station } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import {
  BackToDial,
  LinkButtons,
  MoreOnTv,
  OutputHeading,
  Static,
} from './sheet-parts';
import { StationArt } from './station-art';
import styles from './paper.module.css';

type SleeveProps = {
  station: Station;
  radio: RadioController;
  onTv: (channelId: string) => void;
};

export function Sleeve({ station, radio, onTv }: SleeveProps) {
  const { actions } = radio;

  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <p className={styles.kicker}>PET PROJECT · FM {station.freq}</p>
      <OutputHeading>{station.title}</OutputHeading>
      <p className={styles.note}>{station.note}</p>
      <div className={styles.art}>
        <StationArt kind={station.kind} />
        <Static />
      </div>
      <LinkButtons links={station.links} />
      <p className={styles.stack}>{station.stack}</p>
      <MoreOnTv onClick={() => onTv(station.id)} />
      <BackToDial onClick={actions.backToDial} />
    </article>
  );
}
