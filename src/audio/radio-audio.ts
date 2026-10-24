import { type BandId } from '@/radio/stations';

type RadioAudioOptions = {
  onIssue: () => void;
  onRecover: () => void;
};

type NavigatorWithAudioSession = Navigator & {
  audioSession?: { type: string };
};

// Am, F, G, Em: one chord per bar, played as a lo-fi loop on both bands.
const CHORDS = [
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 369.99],
  [164.81, 196.0, 246.94, 329.63],
];
const BAR_SECONDS = 2.4;
const KICK_BEATS = [0, 0.6, 1.2, 1.8];
const LOOKAHEAD_SECONDS = 1;
const SCHEDULE_MS = 400;
const BED_LEVEL = 0.5;
// Under the TV the music steps back so its switch and channel sounds can be heard.
const DUCKED_LEVEL = BED_LEVEL * 0.45;
const DUCK_FADE = 0.3;
const START_FADE = 1.5;
const STOP_FADE = 0.4;
const PAPER_DELAY_TUNE = 0.35;
const CARD_DELAY = 0.05;
const SLEEVE_DELAY = 0.25;
const RUNNING_CHECK_MS = 1200;

function stopAll(sources: AudioScheduledSourceNode[]) {
  for (const source of sources) {
    try {
      source.stop();
    } catch {
      // Already stopped.
    }
  }
}

type NoiseShape = {
  filter?: BiquadFilterType;
  from: number;
  to?: number;
  q?: number;
  volume: number;
  attack?: number;
  hold?: number;
  release: number;
  delay?: number;
};

type ToneShape = {
  type: OscillatorType;
  from: number;
  to?: number;
  lowpass: number;
  volume: number;
  attack?: number;
  hold?: number;
  release: number;
  delay?: number;
};

const SILENT = 0.0001;

/**
 * Synthesized radio sound: one lo-fi music bed shared by both bands, short tuning effects and the TV's
 * switch sounds. Starts only from a user gesture through `start`.
 */
export class RadioAudio {
  private readonly options: RadioAudioOptions;
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private crackle: AudioBuffer | null = null;
  private bedBus: GainNode | null = null;
  private fxBus: GainNode | null = null;
  private beds: AudioScheduledSourceNode[] = [];
  private effects: AudioScheduledSourceNode[] = [];
  private ducked = false;
  private loopTimer = 0;
  private runningTimer = 0;
  private bar = 0;
  private nextBarTime = 0;
  // Grows on every start and stop, so promises from an older session are ignored when they settle.
  private generation = 0;

  constructor(options: RadioAudioOptions) {
    this.options = options;
  }

  start() {
    this.generation++;
    const preferred = navigator as NavigatorWithAudioSession;
    if (preferred.audioSession) {
      try {
        // The visitor opted in, so play like a media app instead of an ambient page sound (iOS 17+).
        preferred.audioSession.type = 'playback';
      } catch {
        // Older WebKit exposes the object without a writable type.
      }
    }

    const ctx = this.context();
    const now = ctx.currentTime;
    this.bedBus = this.bus(1100);

    const vinyl = ctx.createBufferSource();
    const vinylGain = ctx.createGain();
    vinyl.buffer = this.crackle;
    vinyl.loop = true;
    vinylGain.gain.value = 0.5;
    vinyl.connect(vinylGain).connect(this.bedBus);
    vinyl.start();
    this.beds = [vinyl];

    this.bar = 0;
    this.nextBarTime = now + 0.1;
    this.scheduleBars();
    this.startLoop();
    this.fadeBed(START_FADE);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.checkRunning();
  }

  stop() {
    this.generation++;
    window.clearInterval(this.loopTimer);
    window.clearTimeout(this.runningTimer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.cancelEffects();
    const ctx = this.ctx;
    const bus = this.bedBus;
    if (!ctx || !bus) return;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(0, ctx.currentTime + STOP_FADE);
    const beds = this.beds;
    window.setTimeout(() => stopAll(beds), STOP_FADE * 1000 + 100);
    this.beds = [];
    this.bedBus = null;
  }

  dispose() {
    this.stop();
    const ctx = this.ctx;
    this.ctx = null;
    this.fxBus = null;
    ctx?.close().catch(() => {});
  }

  retry() {
    this.resumeScheduling();
  }

  /** Keeps the music lower while the TV is on; remembered across start and stop. */
  setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.fadeBed(DUCK_FADE);
  }

  tune(band: BandId, bandChanged: boolean) {
    if (!this.ready()) return;
    if (bandChanged) this.selectorThud();
    this.stationClick();
    if (band === 'air') this.paperFeed(PAPER_DELAY_TUNE);
    else this.sleeveDown(SLEEVE_DELAY);
  }

  /** A panel card (ABOUT, CONTACT, GUIDE) flips down. */
  cardFlip() {
    if (!this.ready()) return;
    this.detent();
    this.burst({
      from: 1800,
      to: 700,
      volume: 0.07,
      release: 0.06,
      delay: CARD_DELAY,
    });
    this.burst({
      filter: 'lowpass',
      from: 700,
      to: 300,
      volume: 0.06,
      release: 0.06,
      delay: CARD_DELAY + 0.16,
    });
  }

  /** A key goes down or up without printing: a band key lands with a thud, a release only clicks. */
  pressKey(bandSelected: boolean) {
    if (!this.ready()) return;
    if (bandSelected) this.selectorThud();
    else this.detent();
  }

  // The power button, then the tube warming up: a low degauss buzz that fades while the picture fizzes in.
  tvOn() {
    if (!this.ready()) return;
    this.powerButton(500);
    this.tone({
      type: 'sawtooth',
      from: 60,
      lowpass: 320,
      volume: 0.13,
      attack: 0.06,
      hold: 0.12,
      release: 0.9,
      delay: 0.05,
    });
    this.tone({
      type: 'square',
      from: 120,
      lowpass: 480,
      volume: 0.035,
      attack: 0.06,
      release: 0.55,
      delay: 0.05,
    });
    this.burst({
      filter: 'highpass',
      from: 3500,
      volume: 0.06,
      attack: 0.18,
      hold: 0.15,
      release: 0.35,
      delay: 0.2,
    });
  }

  // The power button, then the picture collapsing: a short falling tone and a faint static tail.
  tvOff() {
    if (!this.ready()) return;
    this.powerButton(800);
    this.tone({
      type: 'triangle',
      from: 700,
      to: 70,
      lowpass: 1400,
      volume: 0.05,
      attack: 0.01,
      hold: 0.2,
      release: 0.22,
      delay: 0.03,
    });
    this.burst({
      filter: 'highpass',
      from: 3000,
      volume: 0.04,
      attack: 0.01,
      hold: 0.04,
      release: 0.22,
      delay: 0.03,
    });
  }

  // A rotary channel selector: a click as it leaves the detent and a heavier clunk as it lands.
  tvChannel() {
    if (!this.ready()) return;
    this.burst({
      filter: 'highpass',
      from: 3200,
      volume: 0.3,
      release: 0.012,
    });
    this.burst({ from: 1300, to: 800, q: 6, volume: 0.4, release: 0.05 });
    this.burst({
      filter: 'highpass',
      from: 1800,
      volume: 0.03,
      attack: 0.01,
      hold: 0.04,
      release: 0.04,
      delay: 0.015,
    });
    this.burst({
      from: 750,
      to: 450,
      q: 4,
      volume: 0.35,
      release: 0.07,
      delay: 0.07,
    });
    this.burst({
      filter: 'lowpass',
      from: 200,
      volume: 0.35,
      release: 0.09,
      delay: 0.07,
    });
    this.burst({
      filter: 'highpass',
      from: 2600,
      volume: 0.2,
      release: 0.01,
      delay: 0.07,
    });
  }

  private onVisibility = () => {
    const ctx = this.ctx;
    if (!ctx || !this.bedBus) return;
    if (document.hidden) {
      window.clearInterval(this.loopTimer);
      ctx.suspend().catch(() => {});
      return;
    }
    this.resumeScheduling();
  };

  // Shared by tab return and retry: either may follow a suspend that stopped the scheduler.
  private resumeScheduling() {
    const ctx = this.ctx;
    if (!ctx || !this.bedBus) return;
    const generation = this.generation;
    ctx
      .resume()
      .then(() => {
        if (generation !== this.generation || !this.bedBus) return;
        // Restart from "now" instead of catching up on bars missed while suspended.
        this.nextBarTime = Math.max(this.nextBarTime, ctx.currentTime + 0.1);
        this.startLoop();
        this.options.onRecover();
        this.checkRunning();
      })
      .catch(() => {
        if (generation === this.generation) this.options.onIssue();
      });
  }

  private context(): AudioContext {
    if (!this.ctx) {
      const ctx = new AudioContext();
      const length = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
      this.crackle = ctx.createBuffer(1, length, ctx.sampleRate);
      const noise = this.noise.getChannelData(0);
      const crackle = this.crackle.getChannelData(0);
      for (let i = 0; i < length; i++) {
        noise[i] = Math.random() * 2 - 1;
        crackle[i] = Math.random() < 0.0004 ? Math.random() * 2 - 1 : 0;
      }
      this.ctx = ctx;
    }
    if (this.ctx.state !== 'running') {
      const generation = this.generation;
      this.ctx.resume().catch(() => {
        if (generation === this.generation) this.options.onIssue();
      });
    }
    return this.ctx;
  }

  private checkRunning() {
    window.clearTimeout(this.runningTimer);
    this.runningTimer = window.setTimeout(() => {
      if (this.ctx && this.bedBus && this.ctx.state !== 'running')
        this.options.onIssue();
    }, RUNNING_CHECK_MS);
  }

  private bus(lowpass: number): GainNode {
    const ctx = this.context();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    gain.connect(filter).connect(ctx.destination);
    return gain;
  }

  private effectsBus(): GainNode {
    const ctx = this.context();
    if (!this.fxBus) {
      this.fxBus = ctx.createGain();
      this.fxBus.connect(ctx.destination);
    }
    return this.fxBus;
  }

  private startLoop() {
    window.clearInterval(this.loopTimer);
    this.loopTimer = window.setInterval(() => this.scheduleBars(), SCHEDULE_MS);
  }

  private fadeBed(seconds: number) {
    const ctx = this.ctx;
    const bus = this.bedBus;
    if (!ctx || !bus) return;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(
      this.ducked ? DUCKED_LEVEL : BED_LEVEL,
      ctx.currentTime + seconds,
    );
  }

  // Every cue starts from a running context and replaces the previous one, so fast clicks never stack.
  private ready(): boolean {
    if (!this.bedBus) return false;
    this.context();
    this.cancelEffects();
    return true;
  }

  // Schedules every bar that starts within the look-ahead window, so timer jitter never leaves gaps.
  private scheduleBars() {
    const ctx = this.ctx;
    const bed = this.bedBus;
    if (!ctx || !bed) return;
    while (this.nextBarTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
      const start = this.nextBarTime;
      const chord = CHORDS[this.bar % CHORDS.length];
      chord.forEach((freq, i) => {
        this.note(
          bed,
          i === 0 ? 'sine' : 'triangle',
          i === 0 ? freq / 2 : freq,
          12,
          start,
          {
            attack: 0.25,
            level: i === 0 ? 0.12 : 0.045,
            release: BAR_SECONDS + 0.2,
          },
        );
      });
      KICK_BEATS.forEach((beat, i) =>
        this.kick(bed, start + beat, i % 2 === 1),
      );
      this.bar++;
      this.nextBarTime += BAR_SECONDS;
    }
  }

  private note(
    bus: GainNode,
    type: OscillatorType,
    freq: number,
    detune: number,
    start: number,
    envelope: { attack: number; level: number; release: number },
  ) {
    const ctx = bus.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * detune;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(envelope.level, start + envelope.attack);
    gain.gain.linearRampToValueAtTime(0, start + envelope.release);
    osc.connect(gain).connect(bus);
    osc.start(start);
    osc.stop(start + envelope.release + 0.1);
  }

  private kick(bus: GainNode, time: number, soft: boolean) {
    const ctx = bus.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(soft ? 90 : 120, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.18);
    gain.gain.setValueAtTime(soft ? 0.1 : 0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
    osc.connect(gain).connect(bus);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  // A new cue replaces the previous one, so fast tuning never stacks sounds.
  private cancelEffects() {
    stopAll(this.effects);
    this.effects = [];
  }

  // Filtered white noise with a short attack, an optional flat hold and an exponential release.
  private burst({
    filter = 'bandpass',
    from,
    to = from,
    q = 0.7,
    volume,
    attack = 0.002,
    hold = 0,
    release,
    delay = 0,
  }: NoiseShape) {
    const ctx = this.context();
    const start = ctx.currentTime + delay;
    const end = start + attack + hold + release;
    const source = ctx.createBufferSource();
    const node = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = this.noise;
    node.type = filter;
    node.Q.value = q;
    node.frequency.setValueAtTime(from, start);
    node.frequency.exponentialRampToValueAtTime(to, end);
    this.envelope(gain, start, volume, attack, hold, end);
    source.connect(node).connect(gain).connect(this.effectsBus());
    source.start(start, Math.random());
    source.stop(end + 0.05);
    this.track(source);
  }

  private tone({
    type,
    from,
    to = from,
    lowpass,
    volume,
    attack = 0.02,
    hold = 0,
    release,
    delay = 0,
  }: ToneShape) {
    const ctx = this.context();
    const start = ctx.currentTime + delay;
    const end = start + attack + hold + release;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, end);
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    this.envelope(gain, start, volume, attack, hold, end);
    osc.connect(filter).connect(gain).connect(this.effectsBus());
    osc.start(start);
    osc.stop(end + 0.05);
    this.track(osc);
  }

  private envelope(
    gain: GainNode,
    start: number,
    volume: number,
    attack: number,
    hold: number,
    end: number,
  ) {
    gain.gain.setValueAtTime(SILENT, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.setValueAtTime(volume, start + attack + hold);
    gain.gain.exponentialRampToValueAtTime(SILENT, end);
  }

  private track(source: AudioScheduledSourceNode) {
    this.effects.push(source);
    source.onended = () => {
      this.effects = this.effects.filter(effect => effect !== source);
    };
  }

  private detent() {
    this.burst({ from: 2500, to: 1800, q: 6, volume: 0.25, release: 0.025 });
  }

  private stationClick() {
    this.detent();
    this.burst({ from: 500, to: 3200, q: 4, volume: 0.12, release: 0.35 });
  }

  private selectorThud() {
    this.burst({
      filter: 'lowpass',
      from: 220,
      to: 120,
      volume: 0.35,
      release: 0.08,
    });
  }

  // A soft card-on-table tap for FM sleeves, which are not printed.
  private sleeveDown(delay: number) {
    this.burst({
      filter: 'lowpass',
      from: 900,
      to: 300,
      volume: 0.06,
      release: 0.07,
      delay,
    });
  }

  private paperFeed(delay: number) {
    for (let i = 0; i < 10; i++) {
      this.burst({
        from: 4200,
        to: 3000,
        q: 3,
        volume: 0.035,
        release: 0.05,
        delay: delay + i * 0.07,
      });
    }
  }

  // The TV's push switch: a sharp tick over a short lowpassed knock; `knock` sets how deep it sounds.
  private powerButton(knock: number) {
    this.burst({
      filter: 'highpass',
      from: 2400,
      volume: 0.25,
      release: 0.008,
    });
    this.burst({ filter: 'lowpass', from: knock, volume: 0.5, release: 0.05 });
  }
}
