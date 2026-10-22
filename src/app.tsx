import { useRadioAudio } from '@/audio/use-radio-audio';
import { SoundPill } from '@/components/page/sound-pill';
import { Paper } from '@/components/paper/paper';
import { Radio } from '@/components/radio/radio';
import { useContactForm } from '@/contact/use-contact-form';
import { cx } from '@/lib/cx';
import { SOCIAL_LINKS } from '@/radio/stations';
import { useRadio } from '@/radio/use-radio';
import styles from './app.module.css';

export function App() {
  const radio = useRadio();
  const contact = useContactForm();
  const sound = useRadioAudio(radio.state);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>BUHOGEJI FM / AIR · ON AIR SINCE 2020</p>
        <h1 className={styles.name}>Dmitry Demidovich</h1>
        <p className={styles.tagline}>
          Frontend engineer. Travel platforms on one band, my own tools on the
          other.
        </p>
      </header>

      <SoundPill sound={sound} className={cx(styles.sound, 'desktop-only')} />

      <main className={styles.main}>
        <Radio radio={radio} sound={sound} />
        <Paper radio={radio} contact={contact} />
      </main>

      {/* After main in the DOM so mobile tab order matches the visual order; desktop moves it up with grid areas. */}
      <nav className={styles.links} aria-label="Elsewhere">
        {SOCIAL_LINKS.map(link => (
          <a
            key={link.href}
            className={styles.link}
            href={link.href}
            target="_blank"
            rel="noreferrer"
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="visually-hidden" role="status" aria-live="polite">
        {radio.announcement}
      </div>
    </div>
  );
}
