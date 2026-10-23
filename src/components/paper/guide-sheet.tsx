import { cx } from '@/lib/cx';
import { BAND_IDS, BANDS } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import { OutputHeading, PanelHead } from './sheet-parts';
import styles from './paper.module.css';

export function GuideSheet({ radio }: { radio: RadioController }) {
  const { actions } = radio;

  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <PanelHead kicker="PROGRAM GUIDE" onBack={actions.closePanel} />
      <OutputHeading>All stations</OutputHeading>
      {BAND_IDS.map(bandId => {
        const band = BANDS[bandId];
        const heading = `${band.name} · ${band.category}`;
        return (
          <section
            key={bandId}
            className={styles.guideBand}
            aria-label={heading}
          >
            <p className={styles.kicker}>{heading}</p>
            <ul className={styles.guideList}>
              {band.stations.map((station, i) => (
                <li key={station.id}>
                  <button
                    type="button"
                    className={styles.guideRow}
                    onClick={() => actions.pickFromGuide(bandId, i)}
                  >
                    <span>{station.freq}</span>
                    <span>{station.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </article>
  );
}
