import { useEffect, useRef, useState } from 'react';
import {
  activeBand,
  currentStation,
  type RadioState,
} from '@/radio/radio-state';
import { RadioAudio } from './radio-audio';

export function useRadioAudio(state: RadioState, tvOpen: boolean) {
  const [on, setOn] = useState(false);
  const [issue, setIssue] = useState(false);
  const engineRef = useRef<RadioAudio | null>(null);
  const previousRef = useRef(state);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = state;
    const engine = engineRef.current;
    if (!on || !engine || previous === state) return;
    const band = activeBand(state);
    const bandSelected = band !== null && band !== activeBand(previous);
    const station = currentStation(state);
    if (state.tuneCount !== previous.tuneCount && station) {
      engine.tune(station.band, bandSelected);
    } else if (state.printCount !== previous.printCount) {
      engine.cardFlip();
    } else if (state.mode !== previous.mode) {
      engine.pressKey(bandSelected);
    }
  }, [state, on]);

  useEffect(() => {
    engineRef.current?.setDucked(tvOpen);
  }, [tvOpen]);

  // Runs inside the click handler: browsers only start audio from a user gesture.
  const toggle = () => {
    const engine =
      engineRef.current ??
      new RadioAudio({
        onIssue: () => setIssue(true),
        onRecover: () => setIssue(false),
      });
    engineRef.current = engine;

    if (on && issue) {
      setIssue(false);
      engine.retry();
      return;
    }
    if (on) {
      engine.stop();
      setOn(false);
      setIssue(false);
      return;
    }
    engine.setDucked(tvOpen);
    engine.start();
    setOn(true);
    setIssue(false);
  };

  const tv = {
    on: () => {
      if (on) engineRef.current?.tvOn();
    },
    off: () => {
      if (on) engineRef.current?.tvOff();
    },
    channel: () => {
      if (on) engineRef.current?.tvChannel();
    },
  };

  return { on, issue, toggle, tv };
}

export type RadioSound = ReturnType<typeof useRadioAudio>;
