import { useLayoutEffect } from 'react';
import { type ContactForm } from '@/contact/use-contact-form';
import { type RadioController } from '@/radio/use-radio';
import { AboutSheet } from './about-sheet';
import { BlankSlip } from './blank-slip';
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
  const { state, station, panel, paperRef } = radio;
  const printed = Boolean(station || panel);
  // The blank slip keeps one key, so moving between idle and a band only changes its words.
  const sheetKey = printed ? `print-${state.printCount}` : 'blank';
  // The first output is already on the table. Later ones each arrive their own way: AIR passes print,
  // FM sleeves settle, panel cards flip down.
  const motion = !printed
    ? styles.clear
    : state.printCount === 0
      ? undefined
      : panel
        ? styles.card
        : station?.band === 'fm'
          ? styles.settle
          : styles.feed;

  // On short desktop windows the paper column scrolls by itself; each new sheet starts at its top.
  useLayoutEffect(() => {
    paperRef.current?.scrollTo({ top: 0 });
  }, [sheetKey, paperRef]);

  return (
    <section ref={paperRef} className={styles.paper} aria-label="Printout">
      {/* A new key remounts the sheet, which replays its animation for every print. */}
      <div key={sheetKey} className={motion}>
        {panel === 'about' && <AboutSheet radio={radio} onTv={onTv} />}
        {panel === 'contact' && (
          <ContactSheet radio={radio} contact={contact} />
        )}
        {panel === 'guide' && <GuideSheet radio={radio} />}
        {station?.band === 'fm' && (
          <Sleeve station={station} radio={radio} onTv={onTv} />
        )}
        {station?.band === 'air' && (
          <Ticket station={station} radio={radio} onTv={onTv} />
        )}
        {!printed && <BlankSlip radio={radio} />}
      </div>
    </section>
  );
}
