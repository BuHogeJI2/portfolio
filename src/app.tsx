import { Paper } from '@/components/paper/paper';
import { Radio } from '@/components/radio/radio';
import { useContactForm } from '@/contact/use-contact-form';
import { SOCIAL_LINKS } from '@/radio/stations';
import { useRadio } from '@/radio/use-radio';
import styles from './app.module.css';

export function App() {
  const radio = useRadio();
  const contact = useContactForm();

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

      <main className={styles.main}>
        <Radio radio={radio} />
        <Paper radio={radio} contact={contact} />
      </main>

      <div className="visually-hidden" role="status" aria-live="polite">
        {radio.announcement}
      </div>
    </div>
  );
}
