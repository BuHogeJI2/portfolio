import { type Station } from '@/radio/stations';
import { type RadioController } from '@/radio/use-radio';
import {
  BackToDial,
  LinkButtons,
  MoreOnTv,
  OutputHeading,
} from './sheet-parts';
import styles from './paper.module.css';

type TicketProps = {
  station: Station;
  radio: RadioController;
  onTv: (channelId: string) => void;
};

export function Ticket({ station, radio, onTv }: TicketProps) {
  const { actions } = radio;

  return (
    <article className={styles.ticket}>
      <div className={styles.ticketBar}>
        <span>CLIENT WORK · AIR</span>
        <span className={styles.ticketPass}>BOARDING PASS</span>
      </div>
      <div className={styles.ticketBody}>
        <div className={styles.route}>
          <div>
            <div className={styles.label}>FROM</div>
            <div className={styles.routeFrom}>YOU</div>
          </div>
          <svg
            className={styles.plane}
            width="28"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 16.5 21 10c1-.4 1.5-1.6.8-2.3-.6-.6-1.6-.6-2.4-.2L14 10 6 6 4 7l5.5 4.5L5 13l-2-1-1 1 2.5 3.5z" />
          </svg>
          <div className={styles.routeTo}>
            <div className={styles.label}>TO</div>
            <OutputHeading className={styles.routeTitle}>
              {station.title}
            </OutputHeading>
          </div>
        </div>
        <p className={styles.note}>{station.note}</p>
        {station.image && (
          <div className={styles.shot}>
            <img
              src={station.image.src}
              width={station.image.width}
              height={station.image.height}
              alt={station.image.alt}
              decoding="async"
            />
          </div>
        )}
        <dl className={styles.facts}>
          <div>
            <dt className={styles.label}>CHANNEL</dt>
            <dd>{station.freq}</dd>
          </div>
          <div>
            <dt className={styles.label}>CREW</dt>
            <dd>Frontend</dd>
          </div>
          <div>
            <dt className={styles.label}>ON BOARD</dt>
            <dd>From launch</dd>
          </div>
        </dl>
        <p className={styles.stack}>{station.stack}</p>
        <MoreOnTv onClick={() => onTv(station.id)} />
      </div>
      <div className={styles.tear} />
      <div className={styles.stub}>
        <div className={styles.barcode} aria-hidden="true" />
        <LinkButtons links={station.links} />
      </div>
      <div className={styles.stubBack}>
        <BackToDial onClick={actions.backToDial} />
      </div>
    </article>
  );
}
