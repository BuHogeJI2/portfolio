import { type ContactForm } from '@/contact/use-contact-form';
import { type RadioController } from '@/radio/use-radio';
import { AboutSheet } from './about-sheet';
import { ContactSheet } from './contact-sheet';
import { GuideSheet } from './guide-sheet';
import { Sleeve } from './sleeve';
import { Ticket } from './ticket';
import styles from './paper.module.css';

type PaperProps = {
  radio: RadioController;
  contact: ContactForm;
  onTv: (channelId: string) => void;
};

export function Paper({ radio, contact, onTv }: PaperProps) {
  const { state, station, paperRef } = radio;

  return (
    <section ref={paperRef} className={styles.paper} aria-label="Printout">
      {/* A new key remounts the sheet, which replays the feed animation for every print. */}
      <div key={state.printCount} className={styles.feed}>
        {state.panel === 'about' && <AboutSheet radio={radio} onTv={onTv} />}
        {state.panel === 'contact' && (
          <ContactSheet radio={radio} contact={contact} />
        )}
        {state.panel === 'guide' && <GuideSheet radio={radio} />}
        {!state.panel && station.band === 'fm' && (
          <Sleeve radio={radio} onTv={onTv} />
        )}
        {!state.panel && station.band === 'air' && (
          <Ticket radio={radio} onTv={onTv} />
        )}
      </div>
    </section>
  );
}
