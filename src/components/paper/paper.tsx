import { useLayoutEffect } from 'react';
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
  // The first output is already on the table; later ones print (AIR, panels) or settle (FM sleeves).
  const motion =
    state.printCount === 0
      ? undefined
      : !state.panel && station.band === 'fm'
        ? styles.settle
        : styles.feed;

  // On short desktop windows the paper column scrolls by itself; each new sheet starts at its top.
  useLayoutEffect(() => {
    paperRef.current?.scrollTo({ top: 0 });
  }, [state.printCount, paperRef]);

  return (
    <section ref={paperRef} className={styles.paper} aria-label="Printout">
      {/* A new key remounts the sheet, which replays its animation for every print. */}
      <div key={state.printCount} className={motion}>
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
