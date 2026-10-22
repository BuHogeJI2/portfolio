import { type RadioSound } from '@/audio/use-radio-audio';
import { Equalizer } from '@/components/radio/radio';
import { cx } from '@/lib/cx';
import styles from './sound-pill.module.css';

export function SoundPill({
  sound,
  className,
}: {
  sound: RadioSound;
  className?: string;
}) {
  return (
    <div className={cx(styles.wrap, className)}>
      <button
        type="button"
        className={cx(styles.pill, sound.on && styles.on)}
        aria-pressed={sound.on}
        onClick={sound.toggle}
      >
        <Equalizer playing={sound.on && !sound.issue} />
        {sound.on
          ? sound.issue
            ? 'RETRY SOUND'
            : 'SOUND ON'
          : 'TAP FOR SOUND'}
      </button>
      {sound.issue && (
        <p className={styles.hint}>
          Sound is blocked by the browser. Press to retry.
        </p>
      )}
    </div>
  );
}
