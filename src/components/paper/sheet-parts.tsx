import { useId } from 'react';
import { cx } from '@/lib/cx';
import { type StationLink } from '@/radio/stations';
import styles from './paper.module.css';

export function OutputHeading({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <h2
      className={cx(styles.title, className)}
      tabIndex={-1}
      data-output-heading
    >
      {children}
    </h2>
  );
}

export function LinkButtons({ links }: { links: StationLink[] }) {
  return (
    <div className={styles.links}>
      {links.map(link => (
        <a
          key={link.href}
          className={cx(styles.go, link.secondary && styles.ghost)}
          href={link.href}
          target="_blank"
          rel="noreferrer"
        >
          {link.label} ↗
        </a>
      ))}
    </div>
  );
}

export function BackToDial({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className={cx(styles.back, 'mobile-only')}
      onClick={onClick}
    >
      ↑ Back to the dial
    </button>
  );
}

export function MoreOnTv({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className={styles.tv} onClick={onClick}>
      <span className={styles.tvIcon} aria-hidden="true" />
      More on TV
    </button>
  );
}

export function PanelHead({
  kicker,
  onBack,
}: {
  kicker: string;
  onBack: () => void;
}) {
  return (
    <div className={styles.panelHead}>
      <span className={styles.kicker}>{kicker}</span>
      <button type="button" className={styles.back} onClick={onBack}>
        ← Back to radio
      </button>
    </div>
  );
}

export function Static() {
  const filterId = useId();
  return (
    <svg
      className={styles.static}
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <filter id={filterId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="2"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} />
    </svg>
  );
}
