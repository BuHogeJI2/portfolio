import { cx } from '@/lib/cx';
import { BAND_IDS, BANDS } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import { OutputHeading, PanelHead } from './sheet-parts';
import styles from './paper.module.css';

export function GuideSheet({ radio }: { radio: RadioController }) {
  const { state, actions } = radio;

  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <PanelHead kicker="PROGRAM GUIDE" onBack={actions.closePanel} />
      <OutputHeading>All stations</OutputHeading>
      {BAND_IDS.map(bandId => (
        <section
          key={bandId}
          className={styles.guideBand}
          aria-label={BANDS[bandId].label}
        >
          <p className={styles.kicker}>{BANDS[bandId].label}</p>
          <ul className={styles.guideList}>
            {BANDS[bandId].stations.map((station, i) => {
              const tuned =
                state.band === bandId && state.selected[bandId] === i;
              return (
                <li key={station.id}>
                  <button
                    type="button"
                    className={cx(styles.guideRow, tuned && styles.on)}
                    aria-current={tuned ? 'true' : undefined}
                    onClick={() => actions.pickFromGuide(bandId, i)}
                  >
                    <span>{station.freq}</span>
                    <span>{station.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </article>
  );
}
