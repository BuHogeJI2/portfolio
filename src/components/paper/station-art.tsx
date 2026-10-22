import { type StationKind } from '@/radio/stations';
import styles from './station-art.module.css';

export function StationArt({ kind }: { kind: StationKind }) {
  switch (kind) {
    case 'prompt':
      return (
        <div className={styles.prompt} aria-hidden="true">
          <div className={styles.chips}>
            <span className={styles.chipOn}>task</span>
            <span className={styles.chip}>context</span>
            <span className={styles.chip}>example</span>
            <span className={styles.chip}>criteria</span>
          </div>
          <pre className={styles.code}>
            {'<task>\n  play something to code to\n</task>'}
          </pre>
          <span className={styles.copy}>Quick copy</span>
        </div>
      );
    case 'feed':
      return (
        <div className={styles.feed} aria-hidden="true">
          <span className={styles.feedLabel}>PODCAST · RU · DAILY</span>
          <span className={styles.feedTitle} lang="ru">
            Записки воинствующего сибарита
          </span>
        </div>
      );
    case 'code':
      return (
        <pre className={styles.terminal} aria-hidden="true">
          <span className={styles.dollar}>$</span> scripts/ai-config install
          {'\n'}
          <span className={styles.ok}>✓</span> ~/.claude/skills{'\n'}
          <span className={styles.ok}>✓</span> ~/.agents/skills{'\n'}
          <span className={styles.ok}>✓</span> one repo, two agents
        </pre>
      );
    case 'self':
      return (
        <div className={styles.self} aria-hidden="true">
          <div className={styles.miniRadio}>
            <div className={styles.miniGrille} />
            <div className={styles.miniBand} />
            <div className={styles.miniLcd} />
            <div className={styles.miniKnob} />
          </div>
        </div>
      );
    case 'travel':
      return null;
  }
}
