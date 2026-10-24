import { cx } from '@/lib/cx';
import { BANDS, type BandId } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import { OutputHeading } from './sheet-parts';
import styles from './paper.module.css';

const HOW_TO_PICK: Record<BandId, string> = {
  fm: 'Turn the knob, or tap a name on the dial.',
  air: 'Turn the knob, or tap a flight on the board.',
};

// What lies in the tray while nothing is printed: no sheet, only a hint for the next step.
export function BlankSlip({ radio }: { radio: RadioController }) {
  const { bandId, actions } = radio;
  const band = bandId ? BANDS[bandId] : null;

  return (
    <article className={cx(styles.sheet, styles.blank)}>
      <p className={styles.kicker}>
        {band ? `${band.name} · ${band.category}` : 'READY'}
      </p>
      <OutputHeading>
        {band ? 'Choose a project' : 'Choose a band'}
      </OutputHeading>
      <p className={styles.note}>
        {bandId
          ? HOW_TO_PICK[bandId]
          : `${BANDS.fm.name} plays ${BANDS.fm.category.toLowerCase()}. ${BANDS.air.name} plays ${BANDS.air.category.toLowerCase()}.`}
      </p>
      <div className={styles.links}>
        <button
          type="button"
          className={cx(styles.go, styles.ghost)}
          onClick={() => actions.togglePanel('guide')}
        >
          Browse projects
        </button>
      </div>
    </article>
  );
}
