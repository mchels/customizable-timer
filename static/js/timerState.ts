export interface Interval {
  name: string;
  minutes: number;
  seconds: number;
}

export interface TimerConfiguration {
  intervals: Interval[];
  rounds: number;
}

export type TimerStatus = "idle" | "running" | "paused" | "complete";

export interface TimerState {
  configuration: TimerConfiguration;
  status: TimerStatus;
  currentIntervalIndex: number;
  currentRound: number;
  remainingSeconds: number;
  presentationMode: boolean;
}

function createNewInterval(index: number): Interval {
  return { name: `Interval ${index}`, minutes: 0, seconds: 10 };
}

export function createDefaultConfiguration(): TimerConfiguration {
  return {
    intervals: [
      createNewInterval(1),
      createNewInterval(2),
      createNewInterval(3),
    ],
    rounds: 1,
  };
}

export function addInterval(config: TimerConfiguration): TimerConfiguration {
  return {
    ...config,
    intervals: [
      ...config.intervals,
      createNewInterval(config.intervals.length + 1),
    ],
  };
}

export function removeInterval(
  config: TimerConfiguration,
  index: number,
): TimerConfiguration {
  return {
    ...config,
    intervals: config.intervals.filter((_, i) => i !== index),
  };
}

export function totalDurationSeconds(interval: Interval): number {
  return interval.minutes * 60 + interval.seconds;
}

export function validateConfiguration(config: TimerConfiguration): string[] {
  const errors: string[] = [];
  if (config.intervals.length === 0) {
    errors.push("At least one interval is required");
  }
  if (
    config.intervals.some((interval) => totalDurationSeconds(interval) === 0)
  ) {
    errors.push("Each interval must be at least 1 second");
  }
  return errors;
}

export function createInitialTimerState(
  config: TimerConfiguration,
): TimerState {
  return {
    configuration: config,
    status: "running",
    currentIntervalIndex: 0,
    currentRound: 1,
    remainingSeconds: totalDurationSeconds(config.intervals[0]),
    presentationMode: false,
  };
}

export type TickEvent = "tick" | "intervalComplete" | "timerComplete";

export interface TickResult {
  state: TimerState;
  event: TickEvent;
}

export function getCurrentIntervalName(state: TimerState): string {
  return state.configuration.intervals[state.currentIntervalIndex].name;
}

export function getUpcomingIntervals(state: TimerState): Interval[] {
  return state.configuration.intervals.slice(state.currentIntervalIndex + 1);
}

export function advanceInterval(state: TimerState): TimerState {
  const { configuration, currentIntervalIndex, currentRound } = state;
  const isLastInterval =
    currentIntervalIndex >= configuration.intervals.length - 1;
  const isLastRound = currentRound >= configuration.rounds;

  if (!isLastInterval) {
    const nextIndex = currentIntervalIndex + 1;
    return {
      ...state,
      currentIntervalIndex: nextIndex,
      remainingSeconds: totalDurationSeconds(
        configuration.intervals[nextIndex],
      ),
    };
  }

  if (!isLastRound) {
    return {
      ...state,
      currentRound: currentRound + 1,
      currentIntervalIndex: 0,
      remainingSeconds: totalDurationSeconds(configuration.intervals[0]),
    };
  }

  return { ...state, status: "complete" };
}

export function pauseTimer(state: TimerState): TimerState {
  if (state.status !== "running") return state;
  return { ...state, status: "paused" };
}

export function resumeTimer(state: TimerState): TimerState {
  if (state.status !== "paused") return state;
  return { ...state, status: "running" };
}

export function skipInterval(state: TimerState): TimerState {
  const advanced = advanceInterval(state);
  if (advanced.status === "complete") return advanced;
  return { ...advanced, status: state.status };
}

export function restartInterval(state: TimerState): TimerState {
  const currentInterval =
    state.configuration.intervals[state.currentIntervalIndex];
  return { ...state, remainingSeconds: totalDurationSeconds(currentInterval) };
}

export function stopTimer(state: TimerState, confirmed: boolean): TimerState {
  if (!confirmed) return state;
  return {
    ...state,
    status: "idle",
    currentIntervalIndex: 0,
    currentRound: 1,
    remainingSeconds: totalDurationSeconds(state.configuration.intervals[0]),
  };
}

export interface PresentationData {
  intervalName: string;
  remainingSeconds: number;
  currentRound: number;
  totalRounds: number;
  isComplete: boolean;
  isPaused: boolean;
}

export function enablePresentation(state: TimerState): TimerState {
  if (state.status === "running" || state.status === "paused") {
    return { ...state, presentationMode: true };
  }
  return state;
}

export function exitPresentation(state: TimerState): TimerState {
  return { ...state, presentationMode: false };
}

export function canEnablePresentation(state: TimerState): boolean {
  return state.status === "running" || state.status === "paused";
}

export function getPresentationData(state: TimerState): PresentationData {
  return {
    intervalName:
      state.status === "complete"
        ? "Complete!"
        : state.configuration.intervals[state.currentIntervalIndex].name,
    remainingSeconds: state.remainingSeconds,
    currentRound: state.currentRound,
    totalRounds: state.configuration.rounds,
    isComplete: state.status === "complete",
    isPaused: state.status === "paused",
  };
}

export function tick(state: TimerState): TickResult {
  if (state.status !== "running") {
    return { state, event: "tick" };
  }

  const nextSeconds = state.remainingSeconds - 1;

  if (nextSeconds > 0) {
    return {
      state: { ...state, remainingSeconds: nextSeconds },
      event: "tick",
    };
  }

  const { configuration, currentIntervalIndex, currentRound } = state;
  const isLastInterval =
    currentIntervalIndex >= configuration.intervals.length - 1;
  const isLastRound = currentRound >= configuration.rounds;

  if (isLastInterval && isLastRound) {
    return {
      state: { ...state, remainingSeconds: 0, status: "complete" },
      event: "timerComplete",
    };
  }

  return {
    state: advanceInterval({ ...state, remainingSeconds: 0 }),
    event: "intervalComplete",
  };
}
