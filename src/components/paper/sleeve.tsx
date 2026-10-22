import { cx } from '@/lib/cx';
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
  radio: RadioController;
  onTv: (channelId: string) => void;
};

export function Sleeve({ radio, onTv }: SleeveProps) {
  const { station, actions } = radio;

  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <p className={styles.kicker}>NOW PLAYING · FM {station.freq}</p>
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
