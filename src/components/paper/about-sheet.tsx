import { cx } from '@/lib/cx';
import { type RadioController } from '@/radio/use-radio';
import { MoreOnTv, OutputHeading, PanelHead } from './sheet-parts';
import styles from './paper.module.css';

type AboutSheetProps = {
  radio: RadioController;
  onTv: (channelId: string) => void;
};

export function AboutSheet({ radio, onTv }: AboutSheetProps) {
  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <PanelHead kicker="ABOUT ME · TALK" onBack={radio.actions.closePanel} />
      <div className={styles.host}>
        <img
          className={styles.hostPhoto}
          src="/images/photos/d_demidovich_profile.webp"
          width={1122}
          height={1402}
          alt="Dmitry Demidovich"
        />
        <div>
          <OutputHeading>Your host</OutputHeading>
          <p className={styles.kicker}>DMITRY DEMIDOVICH</p>
        </div>
      </div>
      <p className={styles.talk}>
        Hi, I'm Dmitry. I've been building frontends since 2020. Most of that
        work is Swiss travel platforms: search, filters, maps and booking. I
        also build small tools — a prompt composer, a podcast feed, a kit for my
        coding agents. This radio is one of them.
      </p>
      <p className={styles.signOff}>Pick a band and turn the knob.</p>
      <MoreOnTv onClick={() => onTv('interview')} />
    </article>
  );
}
