import { type BandId } from '@/radio/stations';

type RadioAudioOptions = {
  onIssue: () => void;
  onRecover: () => void;
};

type NavigatorWithAudioSession = Navigator & {
  audioSession?: { type: string };
};

// Am, F, G, Em: one chord per bar. FM plays them as a lo-fi loop, AIR as a slow sine pad.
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
const BUS_LEVEL = 0.5;
const START_FADE = 1.5;
const BAND_FADE = 0.8;
const STOP_FADE = 0.4;
const BELL_DELAY = 3.5;
const BELL_NOTES: Array<[number, number]> = [
  [659.25, 0],
  [523.25, 0.55],
];
const PAPER_DELAY_TUNE = 0.35;
const PAPER_DELAY_PANEL = 0.1;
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

/**
 * Synthesized radio sound: FM and AIR beds that crossfade on band change, and short tuning effects.
 * Starts only from a user gesture through `start`.
 */
export class RadioAudio {
  private readonly options: RadioAudioOptions;
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private crackle: AudioBuffer | null = null;
  private fmBus: GainNode | null = null;
  private airBus: GainNode | null = null;
  private fxBus: GainNode | null = null;
  private beds: AudioScheduledSourceNode[] = [];
  private effects: AudioScheduledSourceNode[] = [];
  private bell: AudioScheduledSourceNode[] = [];
  private loopTimer = 0;
  private runningTimer = 0;
  private bar = 0;
  private nextBarTime = 0;
  // Grows on every start and stop, so promises from an older session are ignored when they settle.
  private generation = 0;

  constructor(options: RadioAudioOptions) {
    this.options = options;
  }

  start(band: BandId) {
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
    this.fmBus = this.bus(1100);
    this.airBus = this.bus(1600);

    const vinyl = ctx.createBufferSource();
    const vinylGain = ctx.createGain();
    vinyl.buffer = this.crackle;
    vinyl.loop = true;
    vinylGain.gain.value = 0.5;
    vinyl.connect(vinylGain).connect(this.fmBus);
    vinyl.start();
    this.beds = [vinyl];

    this.bar = 0;
    this.nextBarTime = now + 0.1;
    this.scheduleBars();
    this.startLoop();
    this.crossfade(band, START_FADE);
    if (band === 'air') this.scheduleBell();
    document.addEventListener('visibilitychange', this.onVisibility);
    this.checkRunning();
  }

  stop() {
    this.generation++;
    window.clearInterval(this.loopTimer);
    window.clearTimeout(this.runningTimer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.cancelEffects();
    this.cancelBell();
    const ctx = this.ctx;
    if (!ctx || !this.fmBus || !this.airBus) return;
    for (const bus of [this.fmBus, this.airBus]) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(0, ctx.currentTime + STOP_FADE);
    }
    const beds = this.beds;
    window.setTimeout(() => stopAll(beds), STOP_FADE * 1000 + 100);
    this.beds = [];
    this.fmBus = null;
    this.airBus = null;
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

  tune(band: BandId, bandChanged: boolean) {
    if (!this.fmBus) return;
    this.context();
    this.cancelEffects();
    if (bandChanged) {
      this.crossfade(band, BAND_FADE);
      if (band === 'air') this.scheduleBell();
      else this.cancelBell();
      this.selectorThud();
    }
    this.stationClick();
    if (band === 'air') this.paperFeed(PAPER_DELAY_TUNE);
    else this.sleeveDown(SLEEVE_DELAY);
  }

  print(output: 'paper' | 'sleeve') {
    if (!this.fmBus) return;
    this.context();
    this.cancelEffects();
    this.detent();
    if (output === 'paper') this.paperFeed(PAPER_DELAY_PANEL);
    else this.sleeveDown(PAPER_DELAY_PANEL);
  }

  // An old set: a relay thunk and a short degauss hum, then the picture fizzes in.
  tvOn() {
    if (!this.fmBus) return;
    this.context();
    this.cancelEffects();
    this.noiseBurst(260, 110, 0.09, 0.4, 0.7, 0, 'lowpass');
    this.tone('sawtooth', 58, 52, 0.7, 0.07, 0.03, 260);
    this.noiseBurst(3800, 2600, 0.35, 0.05, 0.6, 0.12);
  }

  // The power switch click, a dry relay drop and a short fading static tail.
  tvOff() {
    if (!this.fmBus) return;
    this.context();
    this.cancelEffects();
    this.noiseBurst(2600, 2200, 0.02, 0.3, 5);
    this.noiseBurst(220, 100, 0.08, 0.35, 0.7, 0.03, 'lowpass');
    this.noiseBurst(3200, 1400, 0.22, 0.05, 0.6, 0.05);
  }

  // A rotary channel selector: one mechanical clunk, then a burst of static between channels.
  tvChannel() {
    if (!this.fmBus) return;
    this.context();
    this.cancelEffects();
    this.noiseBurst(1800, 1200, 0.018, 0.32, 4);
    this.noiseBurst(320, 140, 0.07, 0.3, 0.7, 0.008, 'lowpass');
    this.noiseBurst(4200, 3000, 0.18, 0.09, 0.5, 0.04);
  }

  private onVisibility = () => {
    const ctx = this.ctx;
    if (!ctx || !this.fmBus) return;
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
    if (!ctx || !this.fmBus) return;
    const generation = this.generation;
    ctx
      .resume()
      .then(() => {
        if (generation !== this.generation || !this.fmBus) return;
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
      if (this.ctx && this.fmBus && this.ctx.state !== 'running')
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

  private crossfade(band: BandId, seconds: number) {
    const ctx = this.ctx;
    if (!ctx || !this.fmBus || !this.airBus) return;
    const targets: Array<[GainNode, number]> = [
      [this.fmBus, band === 'fm' ? BUS_LEVEL : 0],
      [this.airBus, band === 'air' ? BUS_LEVEL : 0],
    ];
    for (const [bus, target] of targets) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(target, ctx.currentTime + seconds);
    }
  }

  // Schedules every bar that starts within the look-ahead window, so timer jitter never leaves gaps.
  private scheduleBars() {
    const ctx = this.ctx;
    const fm = this.fmBus;
    const air = this.airBus;
    if (!ctx || !fm || !air) return;
    while (this.nextBarTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
      const start = this.nextBarTime;
      const chord = CHORDS[this.bar % CHORDS.length];
      chord.forEach((freq, i) => {
        this.note(
          fm,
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
        this.note(
          air,
          'sine',
          i === 0 ? freq / 2 : freq * (i === 3 ? 2 : 1),
          8,
          start,
          {
            attack: 0.9,
            level: i === 0 ? 0.1 : 0.05,
            release: BAR_SECONDS + 0.9,
          },
        );
      });
      KICK_BEATS.forEach((beat, i) => this.kick(fm, start + beat, i % 2 === 1));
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

  // One quiet two-note terminal chime shortly after entering AIR; nothing recurring.
  private scheduleBell() {
    const ctx = this.ctx;
    const air = this.airBus;
    if (!ctx || !air) return;
    this.cancelBell();
    const start = ctx.currentTime + BELL_DELAY;
    this.bell = BELL_NOTES.map(([freq, offset]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const time = start + offset;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.09, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);
      osc.connect(gain).connect(air);
      osc.start(time);
      osc.stop(time + 1.9);
      return osc;
    });
  }

  private cancelBell() {
    stopAll(this.bell);
    this.bell = [];
  }

  // A new cue replaces the previous one, so fast tuning never stacks sounds.
  private cancelEffects() {
    stopAll(this.effects);
    this.effects = [];
  }

  private noiseBurst(
    from: number,
    to: number,
    duration: number,
    volume: number,
    q: number,
    delay = 0,
    type: BiquadFilterType = 'bandpass',
  ) {
    const ctx = this.context();
    const start = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = this.noise;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(gain).connect(this.effectsBus());
    source.start(start, Math.random());
    source.stop(start + duration + 0.05);
    this.effects.push(source);
    source.onended = () => {
      this.effects = this.effects.filter(effect => effect !== source);
    };
  }

  private tone(
    type: OscillatorType,
    from: number,
    to: number,
    duration: number,
    volume: number,
    delay: number,
    lowpass: number,
  ) {
    const ctx = this.context();
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + duration);
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(filter).connect(gain).connect(this.effectsBus());
    osc.start(start);
    osc.stop(start + duration + 0.05);
    this.effects.push(osc);
    osc.onended = () => {
      this.effects = this.effects.filter(effect => effect !== osc);
    };
  }

  private detent() {
    this.noiseBurst(2500, 1800, 0.025, 0.25, 6);
  }

  private stationClick() {
    this.detent();
    this.noiseBurst(500, 3200, 0.35, 0.12, 4);
  }

  private selectorThud() {
    this.noiseBurst(220, 120, 0.08, 0.35, 0.7, 0, 'lowpass');
  }

  // A soft card-on-table tap for FM sleeves, which are not printed.
  private sleeveDown(delay: number) {
    this.noiseBurst(900, 300, 0.07, 0.06, 0.8, delay, 'lowpass');
  }

  private paperFeed(delay: number) {
    for (let i = 0; i < 10; i++) {
      this.noiseBurst(4200, 3000, 0.05, 0.035, 3, delay + i * 0.07);
    }
  }
}
