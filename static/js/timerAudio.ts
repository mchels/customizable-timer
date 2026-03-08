export interface TimerAudio {
  playBeep(): void;
  playCompletionBeep(): void;
  unlock(): void;
}

function createNoOpAudio(): TimerAudio {
  return { playBeep() {}, playCompletionBeep() {}, unlock() {} };
}

export function createTimerAudio(): TimerAudio {
  if (typeof AudioContext === "undefined") return createNoOpAudio();

  let ctx: AudioContext | null = null;

  function getContext(): AudioContext {
    if (!ctx) ctx = new AudioContext();
    return ctx;
  }

  function beep(frequency: number, startOffset: number, duration: number) {
    const ac = getContext();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.value = 0.3;
    osc.connect(gain);
    gain.connect(ac.destination);
    const t = ac.currentTime + startOffset;
    osc.start(t);
    osc.stop(t + duration);
  }

  return {
    unlock() {
      const ac = getContext();
      if (ac.state === "suspended") ac.resume();
    },
    playBeep() {
      beep(660, 0, 0.15);
    },
    playCompletionBeep() {
      beep(880, 0, 0.15);
      beep(880, 0.2, 0.15);
      beep(880, 0.4, 0.15);
    },
  };
}
