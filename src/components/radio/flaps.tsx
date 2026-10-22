import { cx } from '@/lib/cx';
import { type FlapCell } from '@/radio/use-flap-text';
import styles from './flaps.module.css';

type FlapsProps = {
  cells: FlapCell[];
  size: 'small' | 'large';
};

export function Flaps({ cells, size }: FlapsProps) {
  return (
    <span className={cx(styles.flaps, styles[size])} aria-hidden="true">
      {cells.map((cell, i) => (
        <span key={i} className={cx(styles.flap, cell.spinning && styles.spin)}>
          {cell.char}
        </span>
      ))}
    </span>
  );
}
