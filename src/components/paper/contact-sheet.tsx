import { useId } from 'react';
import { cx } from '@/lib/cx';
import { type ContactForm } from '@/contact/use-contact-form';
import { SOCIAL_LINKS } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import { OutputHeading, PanelHead } from './sheet-parts';
import styles from './paper.module.css';

type ContactSheetProps = {
  radio: RadioController;
  contact: ContactForm;
};

export function ContactSheet({ radio, contact }: ContactSheetProps) {
  const emailId = useId();
  const messageId = useId();
  const sending = contact.status === 'sending';

  return (
    <article className={cx(styles.sheet, styles.sleeve)}>
      <PanelHead
        kicker="CONTACT · REQUEST LINE"
        onBack={radio.actions.closePanel}
      />
      <OutputHeading>Call in.</OutputHeading>

      <form
        className={styles.form}
        onSubmit={contact.submit}
        aria-busy={sending}
      >
        <label className={styles.field} htmlFor={emailId}>
          <span className={styles.label}>YOUR EMAIL</span>
          <input
            id={emailId}
            type="email"
            name="email"
            autoComplete="email"
            required
            disabled={sending}
            value={contact.email}
            onChange={event => contact.setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className={styles.field} htmlFor={messageId}>
          <span className={styles.label}>YOUR REQUEST</span>
          <textarea
            id={messageId}
            name="message"
            rows={4}
            required
            disabled={sending}
            value={contact.message}
            onChange={event => contact.setMessage(event.target.value)}
            placeholder="What are you building?"
          />
        </label>
        <button type="submit" className={styles.go} disabled={sending}>
          {sending ? 'On the line…' : 'Send request'}
        </button>
        <p className={styles.formStatus} role="status">
          {contact.status === 'sent' &&
            'Request received. I will reply by email.'}
        </p>
        {contact.status === 'error' && (
          <p className={styles.formError} role="alert">
            The line is busy: the request was not sent. Try again, or use
            LinkedIn below.
          </p>
        )}
      </form>

      <div className={styles.contactRows}>
        {SOCIAL_LINKS.map(link => (
          <a
            key={link.href}
            className={styles.contactRow}
            href={link.href}
            target="_blank"
            rel="noreferrer"
          >
            <span>{link.label === 'CV' ? 'CV · PDF' : link.label}</span>
            <span aria-hidden="true">{link.label === 'CV' ? '↓' : '↗'}</span>
          </a>
        ))}
      </div>
    </article>
  );
}
