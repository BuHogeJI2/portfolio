import { useState } from 'react';
import { useRadioAudio } from '@/audio/use-radio-audio';
import { SoundPill } from '@/components/page/sound-pill';
import { Paper } from '@/components/paper/paper';
import { RetroTv } from '@/components/tv/retro-tv';
import { Radio } from '@/components/radio/radio';
import { useContactForm } from '@/contact/use-contact-form';
import { cx } from '@/lib/cx';
import { legacyTvChannel } from '@/radio/radio-state';
import { SOCIAL_LINKS } from '@/radio/stations';
import { useRadio } from '@/radio/use-radio';
import styles from './app.module.css';

export function App() {
  const radio = useRadio();
  const contact = useContactForm();
  const [tvChannel, setTvChannel] = useState(() =>
    legacyTvChannel(window.location.pathname),
  );
  const sound = useRadioAudio(radio.state, tvChannel !== null);

  const tuneTv = (channelId: string) => {
    if (tvChannel) sound.tv.channel();
    else sound.tv.on();
    setTvChannel(channelId);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>BUHOGEJI FM / AIR · ON AIR SINCE 2020</p>
        <h1 className={styles.name}>Dmitry Demidovich</h1>
        <p className={styles.tagline}>
          Frontend engineer. Client work on Swiss travel platforms, and a few
          pet projects.
        </p>
      </header>

      <SoundPill sound={sound} className={cx(styles.sound, 'desktop-only')} />

      <main className={styles.main}>
        <Radio radio={radio} sound={sound} />
        <Paper radio={radio} contact={contact} onTv={tuneTv} />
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

      <RetroTv
        channelId={tvChannel}
        onChannel={tuneTv}
        onPowerOff={sound.tv.off}
        onClose={() => setTvChannel(null)}
      />

      <div className="visually-hidden" role="status" aria-live="polite">
        {radio.announcement}
      </div>
    </div>
  );
}
