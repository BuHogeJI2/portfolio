import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { revealHome } from '@/visual-engine/transition';
import { SignalField } from '@/visual-engine/field/signal-field';
import {
  loadWave,
  maxColumns,
  minColumns,
  saveWave,
} from '@/visual-engine/field/wave';
import styles from './signal-home.module.css';

interface WaveEditorProps {
  fieldRef: RefObject<SignalField | null>;
  surface: RefObject<HTMLDivElement | null>;
}

const directions = new Map([
  ['ArrowLeft', [-1, 0]],
  ['ArrowRight', [1, 0]],
  ['ArrowUp', [0, -1]],
  ['ArrowDown', [0, 1]],
]);

export function WaveEditor({ fieldRef, surface }: WaveEditorProps) {
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [facts, setFacts] = useState({ count: 0, columns: 0, edited: false });

  useLayoutEffect(() => {
    const host = surface.current!;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      host.setAttribute('hidden', '');
      return;
    }
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const wave = new SignalField(canvas, ctx);
    fieldRef.current = wave;
    const saved = loadWave();
    if (saved) wave.restore(saved);

    const leave = revealHome(canvas, wave);
    wave.onChange = () => {
      setFacts({
        count: wave.dotCount,
        columns: wave.columns,
        edited: Boolean(wave.shape),
      });
    };
    wave.onChange();
    const save = () => {
      if (wave.shape) saveWave(wave.shape);
    };
    window.addEventListener('pagehide', save);
    return () => {
      leave();
      save();
      window.removeEventListener('pagehide', save);
      fieldRef.current = null;
      wave.dispose();
      canvas.remove();
    };
  }, [fieldRef, surface]);

  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.isComposing) return;
      toggle.current?.click();
      toggle.current?.focus({ preventScroll: true });
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  function toggleEditor() {
    const wave = fieldRef.current;
    if (!wave) return;
    if (open) saveWave(wave.shape);
    wave.open(!open);
    setOpen(!open);
  }

  function reset() {
    fieldRef.current?.reset();
    saveWave(undefined);
    toggle.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div
        className={styles.field}
        ref={surface}
        data-open={open}
        role={open ? 'group' : undefined}
        tabIndex={open ? 0 : undefined}
        aria-label={
          open
            ? 'Wave mesh. Select a point with arrow keys. Hold Shift and use arrows to pull it.'
            : undefined
        }
        onFocus={() => fieldRef.current?.selectHandle(true)}
        onBlur={() => fieldRef.current?.selectHandle(false)}
        onKeyDown={event => {
          const direction = directions.get(event.key);
          if (!direction || !open) return;
          event.preventDefault();
          fieldRef.current?.moveHandle(
            direction[0],
            direction[1],
            event.shiftKey,
          );
        }}
      />
      <div className={styles.tools} data-open={open} hidden={!facts.count}>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="wave-tools"
          onClick={toggleEditor}
        >
          {open ? 'Done' : 'Open the wave'}
        </button>
        {facts.edited && (
          <button type="button" onClick={reset}>
            Reset
          </button>
        )}
        <div id="wave-tools" className={styles.options} hidden={!open}>
          <div className={styles.density}>
            <label htmlFor="density">Dots</label>
            <input
              id="density"
              type="range"
              min={minColumns}
              max={maxColumns}
              value={facts.columns}
              onChange={event =>
                fieldRef.current?.setColumns(event.currentTarget.valueAsNumber)
              }
            />
            <output
              className="min-w-12 font-mono text-[0.8125rem] text-content-muted"
              htmlFor="density"
            >
              {facts.count.toLocaleString('en')}
            </output>
          </div>
          <button type="button" onClick={() => fieldRef.current?.shuffle()}>
            Shuffle
          </button>
          <p className={styles.note}>
            Pull the mesh. Your wave stays after you close it.
          </p>
          <p className={styles.keys}>
            Arrows select a point. Shift + arrows pull it.
          </p>
        </div>
      </div>
    </>
  );
}
