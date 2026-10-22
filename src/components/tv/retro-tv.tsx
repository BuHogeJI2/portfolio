import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { cx } from '@/lib/cx';
import { channelIndex, TV_CHANNELS, type TvBlock } from '@/tv/tv-channels';
import styles from './retro-tv.module.css';

type RetroTvProps = {
  channelId: string | null;
  onChannel: (id: string) => void;
  onClose: () => void;
};

export function RetroTv({ channelId, onChannel, onClose }: RetroTvProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const index = channelIndex(channelId ?? '');
  const channel = TV_CHANNELS[index];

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

  const zap = (delta: number) => {
    const next = (index + delta + TV_CHANNELS.length) % TV_CHANNELS.length;
    onChannel(TV_CHANNELS[next].id);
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
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      {channelId && (
        <div className={styles.set}>
          <div className={styles.tube}>
            <div key={channel.id} className={styles.screen}>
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
            <p className={styles.brand}>BUHOGEJI · TELE</p>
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
            <ul className={styles.channels} aria-label="Channels">
              {TV_CHANNELS.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={cx(styles.channel, i === index && styles.on)}
                    aria-current={i === index ? 'true' : undefined}
                    aria-label={`Channel ${i + 1}: ${item.title}`}
                    onClick={() => onChannel(item.id)}
                  >
                    <span className={styles.channelNumber}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.channelName}>{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={styles.power}
              onClick={() => dialogRef.current?.close()}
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
