import {
  useEffect,
  useId,
  useRef,
  useState,
  type AnimationEvent,
  type KeyboardEvent,
  type SyntheticEvent,
} from 'react';
import { StationArt } from '@/components/paper/station-art';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cx } from '@/lib/cx';
import {
  channelIndex,
  TV_CHANNELS,
  TV_GROUPS,
  type TvBlock,
} from '@/tv/tv-channels';
import styles from './retro-tv.module.css';

type RetroTvProps = {
  channelId: string | null;
  onChannel: (id: string) => void;
  onPowerOff: () => void;
  onClose: () => void;
};

const POWER_OFF_ANIMATION = 'crt-off';
// Closes the set even if the animation never reports its end (hidden tab, no layout).
const POWER_OFF_FALLBACK_MS = 800;

export function RetroTv({
  channelId,
  onChannel,
  onPowerOff,
  onClose,
}: RetroTvProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const [closing, setClosing] = useState(false);
  const index = channelIndex(channelId ?? '');
  const channel = TV_CHANNELS[index];
  const group = TV_GROUPS.find(item => item.id === channel.group);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (channelId && !dialog.open) {
      dialog.showModal();
      // Start reading at the channel title instead of the first button.
      dialog.querySelector<HTMLElement>(`#${CSS.escape(titleId)}`)?.focus();
    }
    if (!channelId && dialog.open) dialog.close();
  }, [channelId, titleId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    dialog
      .querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // A channel change remounts the screen; if focus was inside it, keep it in the dialog.
    if (!dialog.contains(document.activeElement)) {
      dialog.querySelector<HTMLElement>(`#${CSS.escape(titleId)}`)?.focus();
    }
  }, [channelId, titleId]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(
      () => dialogRef.current?.close(),
      POWER_OFF_FALLBACK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [closing]);

  // POWER OFF and Escape both come here; the dialog stays open, with its focus, until the picture is gone.
  const requestClose = () => {
    const dialog = dialogRef.current;
    if (closing || !dialog?.open) return;
    onPowerOff();
    if (reducedMotion) dialog.close();
    else setClosing(true);
  };

  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  const onScreenAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      event.animationName.includes(POWER_OFF_ANIMATION)
    ) {
      dialogRef.current?.close();
    }
  };

  const onDialogClose = () => {
    setClosing(false);
    onClose();
  };

  const tune = (id: string) => {
    if (!closing && id !== channel.id) onChannel(id);
  };

  const zap = (delta: number) => {
    const next = (index + delta + TV_CHANNELS.length) % TV_CHANNELS.length;
    tune(TV_CHANNELS[next].id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      zap(1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      zap(-1);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={onCancel}
      onClose={onDialogClose}
      onKeyDown={onKeyDown}
    >
      {channelId && (
        <div className={styles.set} data-closing={closing || undefined}>
          <div className={styles.tube}>
            <div
              key={channel.id}
              className={styles.screen}
              onAnimationEnd={onScreenAnimationEnd}
            >
              <p className={styles.channelTag}>
                CH {String(index + 1).padStart(2, '0')} · {channel.name}
              </p>
              <h2 id={titleId} className={styles.title} tabIndex={-1}>
                {channel.title}
              </h2>
              <div className={styles.blocks}>
                {channel.blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </div>
              <span className={styles.flash} aria-hidden="true" />
            </div>
            <span className={styles.scanlines} aria-hidden="true" />
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <p className={styles.brand}>BUHOGEJI · TELE</p>
              <p className={styles.nowGroup} aria-hidden="true">
                {group?.title}
              </p>
            </div>
            <div className={styles.zapper}>
              <button
                type="button"
                className={styles.zap}
                aria-label="Previous channel"
                onClick={() => zap(-1)}
              >
                ‹
              </button>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <button
                type="button"
                className={styles.zap}
                aria-label="Next channel"
                onClick={() => zap(1)}
              >
                ›
              </button>
            </div>
            <div className={styles.channels}>
              {TV_GROUPS.map(item => (
                <section
                  key={item.id}
                  className={styles.channelGroup}
                  aria-label={item.title}
                >
                  <p className={styles.groupLabel} aria-hidden="true">
                    {item.title}
                  </p>
                  <ul className={styles.channelList}>
                    {TV_CHANNELS.map((option, i) =>
                      option.group === item.id ? (
                        <li key={option.id}>
                          <button
                            type="button"
                            className={cx(
                              styles.channel,
                              i === index && styles.on,
                            )}
                            aria-current={i === index ? 'true' : undefined}
                            aria-label={`Channel ${i + 1}: ${option.title}`}
                            onClick={() => tune(option.id)}
                          >
                            <span className={styles.channelNumber}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className={styles.channelName}>
                              {option.name}
                            </span>
                          </button>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </section>
              ))}
            </div>
            <button
              type="button"
              className={styles.power}
              onClick={requestClose}
            >
              <span className={styles.powerLamp} aria-hidden="true" />
              POWER OFF
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Block({ block }: { block: TvBlock }) {
  switch (block.type) {
    case 'image':
      return (
        <div className={cx(styles.picture, block.portrait && styles.portrait)}>
          <img
            src={block.image.src}
            width={block.image.width}
            height={block.image.height}
            alt={block.image.alt}
            decoding="async"
          />
        </div>
      );
    case 'art':
      return (
        <div className={cx(styles.picture, styles.art)}>
          <StationArt kind={block.kind} />
        </div>
      );
    case 'qa':
      return (
        <div className={styles.qa}>
          <p className={styles.question}>{block.question}</p>
          <p className={styles.text}>{block.answer}</p>
        </div>
      );
    case 'entry':
      return (
        <div className={styles.entry}>
          <span className={styles.entryLabel}>{block.label}</span>
          <div>
            <p className={styles.entryTitle}>{block.title}</p>
            <p className={styles.text}>{block.text}</p>
          </div>
        </div>
      );
    case 'group':
      return (
        <div className={styles.group}>
          <p className={styles.groupTitle}>{block.title}</p>
          <ul className={styles.chips}>
            {block.items.map(item => (
              <li key={item} className={styles.chip}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    case 'text':
      return <p className={styles.text}>{block.text}</p>;
    case 'facts':
      return (
        <dl className={styles.facts}>
          {block.items.map(([label, value]) => (
            <div key={label} className={styles.fact}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      );
    case 'links':
      return (
        <div className={styles.links}>
          {block.links.map(link => (
            <a
              key={link.href}
              className={styles.link}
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
}
