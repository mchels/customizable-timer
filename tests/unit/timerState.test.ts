import { describe, it, expect } from "vitest";
import {
  createDefaultConfiguration,
  addInterval,
  removeInterval,
  validateConfiguration,
  totalDurationSeconds,
  createInitialTimerState,
  tick,
  advanceInterval,
  getCurrentIntervalName,
  getUpcomingIntervals,
  pauseTimer,
  resumeTimer,
  skipInterval,
  restartInterval,
  stopTimer,
  enablePresentation,
  exitPresentation,
  canEnablePresentation,
  getPresentationData,
} from "../../static/js/timerState";
import type {
  Interval,
  TimerConfiguration,
  TimerState,
  TickResult,
  PresentationData,
} from "../../static/js/timerState";

describe("createDefaultConfiguration", () => {
  it("creates 3 pre-filled intervals", () => {
    const config = createDefaultConfiguration();
    expect(config.intervals).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      expect(config.intervals[i].name).toBe(`Interval ${i + 1}`);
      expect(config.intervals[i].minutes).toBe(0);
      expect(config.intervals[i].seconds).toBe(10);
    }
  });

  it("sets rounds to 1", () => {
    const config = createDefaultConfiguration();
    expect(config.rounds).toBe(1);
  });
});

describe("addInterval", () => {
  it("adds a pre-filled interval", () => {
    const config = createDefaultConfiguration();
    const updated = addInterval(config);
    expect(updated.intervals).toHaveLength(4);
    expect(updated.intervals[3].name).toBe("Interval 4");
    expect(updated.intervals[3].minutes).toBe(0);
    expect(updated.intervals[3].seconds).toBe(10);
  });

  it("returns a new object (immutability)", () => {
    const config = createDefaultConfiguration();
    const updated = addInterval(config);
    expect(updated).not.toBe(config);
    expect(updated.intervals).not.toBe(config.intervals);
  });

  it("preserves existing interval data", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Work", minutes: 5, seconds: 30 }],
      rounds: 3,
    };
    const updated = addInterval(config);
    expect(updated.intervals[0]).toEqual({
      name: "Work",
      minutes: 5,
      seconds: 30,
    });
    expect(updated.rounds).toBe(3);
  });
});

describe("removeInterval", () => {
  it("removes interval at given index", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "A", minutes: 1, seconds: 0 },
        { name: "B", minutes: 2, seconds: 0 },
        { name: "C", minutes: 3, seconds: 0 },
      ],
      rounds: 1,
    };
    const updated = removeInterval(config, 1);
    expect(updated.intervals).toHaveLength(2);
    expect(updated.intervals.map((i) => i.name)).toEqual(["A", "C"]);
  });

  it("returns a new object (immutability)", () => {
    const config = createDefaultConfiguration();
    const updated = removeInterval(config, 0);
    expect(updated).not.toBe(config);
    expect(updated.intervals).not.toBe(config.intervals);
  });

  it("preserves rounds", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "A", minutes: 1, seconds: 0 },
        { name: "B", minutes: 2, seconds: 0 },
      ],
      rounds: 5,
    };
    const updated = removeInterval(config, 0);
    expect(updated.rounds).toBe(5);
  });

  it("removes the first interval", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "A", minutes: 1, seconds: 0 },
        { name: "B", minutes: 2, seconds: 0 },
      ],
      rounds: 1,
    };
    const updated = removeInterval(config, 0);
    expect(updated.intervals).toHaveLength(1);
    expect(updated.intervals[0].name).toBe("B");
  });

  it("removes the last interval", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "A", minutes: 1, seconds: 0 },
        { name: "B", minutes: 2, seconds: 0 },
      ],
      rounds: 1,
    };
    const updated = removeInterval(config, 1);
    expect(updated.intervals).toHaveLength(1);
    expect(updated.intervals[0].name).toBe("A");
  });
});

describe("validateConfiguration", () => {
  it("returns error when no intervals", () => {
    const config: TimerConfiguration = { intervals: [], rounds: 1 };
    const errors = validateConfiguration(config);
    expect(errors).toContain("At least one interval is required");
  });

  it("returns error for zero-duration interval", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Bad", minutes: 0, seconds: 0 }],
      rounds: 1,
    };
    const errors = validateConfiguration(config);
    expect(errors).toContain("Each interval must be at least 1 second");
  });

  it("returns no errors for valid config", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Work", minutes: 5, seconds: 0 }],
      rounds: 1,
    };
    const errors = validateConfiguration(config);
    expect(errors).toHaveLength(0);
  });

  it("allows empty interval name", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "", minutes: 1, seconds: 0 }],
      rounds: 1,
    };
    const errors = validateConfiguration(config);
    expect(errors).toHaveLength(0);
  });

  it("allows seconds-only interval", () => {
    const config: TimerConfiguration = {
      intervals: [{ name: "Quick", minutes: 0, seconds: 30 }],
      rounds: 1,
    };
    const errors = validateConfiguration(config);
    expect(errors).toHaveLength(0);
  });

  it("validates all intervals for zero duration", () => {
    const config: TimerConfiguration = {
      intervals: [
        { name: "Good", minutes: 1, seconds: 0 },
        { name: "Bad", minutes: 0, seconds: 0 },
      ],
      rounds: 1,
    };
    const errors = validateConfiguration(config);
    expect(errors).toContain("Each interval must be at least 1 second");
  });
});

describe("totalDurationSeconds", () => {
  it("converts minutes and seconds to total seconds", () => {
    expect(totalDurationSeconds({ name: "", minutes: 2, seconds: 30 })).toBe(
      150,
    );
  });

  it("handles zero minutes", () => {
    expect(totalDurationSeconds({ name: "", minutes: 0, seconds: 45 })).toBe(
      45,
    );
  });

  it("handles zero seconds", () => {
    expect(totalDurationSeconds({ name: "", minutes: 3, seconds: 0 })).toBe(
      180,
    );
  });

  it("handles zero both", () => {
    expect(totalDurationSeconds({ name: "", minutes: 0, seconds: 0 })).toBe(0);
  });

  it("handles large values", () => {
    expect(totalDurationSeconds({ name: "", minutes: 60, seconds: 59 })).toBe(
      3659,
    );
  });
});

describe("createInitialTimerState", () => {
  const validConfig: TimerConfiguration = {
    intervals: [
      { name: "Warmup", minutes: 2, seconds: 30 },
      { name: "Work", minutes: 5, seconds: 0 },
    ],
    rounds: 3,
  };

  it("sets status to running", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.status).toBe("running");
  });

  it("sets currentIntervalIndex to 0", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.currentIntervalIndex).toBe(0);
  });

  it("sets currentRound to 1", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.currentRound).toBe(1);
  });

  it("sets remainingSeconds from first interval", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.remainingSeconds).toBe(150);
  });

  it("stores the configuration", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.configuration).toEqual(validConfig);
  });

  it("sets presentationMode to false", () => {
    const state = createInitialTimerState(validConfig);
    expect(state.presentationMode).toBe(false);
  });
});

function createTestState(overrides?: Partial<TimerState>): TimerState {
  const config: TimerConfiguration = {
    intervals: [
      { name: "Warmup", minutes: 0, seconds: 5 },
      { name: "Work", minutes: 0, seconds: 10 },
      { name: "Rest", minutes: 0, seconds: 5 },
    ],
    rounds: 2,
  };
  return {
    configuration: config,
    status: "running",
    currentIntervalIndex: 0,
    currentRound: 1,
    remainingSeconds: 5,
    presentationMode: false,
    ...overrides,
  };
}

describe("tick", () => {
  it("decrements remainingSeconds by 1", () => {
    const state = createTestState({ remainingSeconds: 5 });
    const result = tick(state);
    expect(result.state.remainingSeconds).toBe(4);
    expect(result.event).toBe("tick");
  });

  it("returns a new state object (immutability)", () => {
    const state = createTestState({ remainingSeconds: 5 });
    const result = tick(state);
    expect(result.state).not.toBe(state);
  });

  it("does not change state when paused", () => {
    const state = createTestState({ status: "paused", remainingSeconds: 5 });
    const result = tick(state);
    expect(result.state).toBe(state);
    expect(result.event).toBe("tick");
  });

  it("signals intervalComplete when remainingSeconds reaches 0", () => {
    const state = createTestState({
      remainingSeconds: 1,
      currentIntervalIndex: 0,
    });
    const result = tick(state);
    expect(result.event).toBe("intervalComplete");
    expect(result.state.currentIntervalIndex).toBe(1);
    expect(result.state.remainingSeconds).toBe(10);
  });

  it("signals timerComplete on last interval of last round", () => {
    const state = createTestState({
      remainingSeconds: 1,
      currentIntervalIndex: 2,
      currentRound: 2,
    });
    const result = tick(state);
    expect(result.event).toBe("timerComplete");
    expect(result.state.status).toBe("complete");
  });

  it("advances to next round when last interval of non-final round reaches 0", () => {
    const state = createTestState({
      remainingSeconds: 1,
      currentIntervalIndex: 2,
      currentRound: 1,
    });
    const result = tick(state);
    expect(result.event).toBe("intervalComplete");
    expect(result.state.currentRound).toBe(2);
    expect(result.state.currentIntervalIndex).toBe(0);
    expect(result.state.remainingSeconds).toBe(5);
  });

  it("keeps status running after intervalComplete", () => {
    const state = createTestState({
      remainingSeconds: 1,
      currentIntervalIndex: 0,
    });
    const result = tick(state);
    expect(result.event).toBe("intervalComplete");
    expect(result.state.status).toBe("running");
  });
});

describe("advanceInterval", () => {
  it("advances to next interval within same round", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    const result = advanceInterval(state);
    expect(result.currentIntervalIndex).toBe(1);
  });

  it("resets remainingSeconds to new interval duration", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    const result = advanceInterval(state);
    expect(result.remainingSeconds).toBe(10);
  });

  it("advances to next round when at last interval", () => {
    const state = createTestState({
      currentIntervalIndex: 2,
      currentRound: 1,
    });
    const result = advanceInterval(state);
    expect(result.currentRound).toBe(2);
    expect(result.currentIntervalIndex).toBe(0);
    expect(result.remainingSeconds).toBe(5);
  });

  it("sets complete when at last interval of last round", () => {
    const state = createTestState({
      currentIntervalIndex: 2,
      currentRound: 2,
    });
    const result = advanceInterval(state);
    expect(result.status).toBe("complete");
  });

  it("returns a new state object (immutability)", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    const result = advanceInterval(state);
    expect(result).not.toBe(state);
  });
});

describe("getCurrentIntervalName", () => {
  it("returns name at index 0", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    expect(getCurrentIntervalName(state)).toBe("Warmup");
  });

  it("returns name at index 1", () => {
    const state = createTestState({ currentIntervalIndex: 1 });
    expect(getCurrentIntervalName(state)).toBe("Work");
  });

  it("returns name at index 2", () => {
    const state = createTestState({ currentIntervalIndex: 2 });
    expect(getCurrentIntervalName(state)).toBe("Rest");
  });
});

describe("getUpcomingIntervals", () => {
  it("returns 2 intervals when on first", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    const upcoming = getUpcomingIntervals(state);
    expect(upcoming).toHaveLength(2);
    expect(upcoming[0].name).toBe("Work");
    expect(upcoming[1].name).toBe("Rest");
  });

  it("returns 1 interval when on second", () => {
    const state = createTestState({ currentIntervalIndex: 1 });
    const upcoming = getUpcomingIntervals(state);
    expect(upcoming).toHaveLength(1);
    expect(upcoming[0].name).toBe("Rest");
  });

  it("returns 0 intervals when on last", () => {
    const state = createTestState({ currentIntervalIndex: 2 });
    const upcoming = getUpcomingIntervals(state);
    expect(upcoming).toHaveLength(0);
  });
});

describe("pauseTimer", () => {
  it("sets status to paused from running", () => {
    const state = createTestState({ status: "running" });
    const result = pauseTimer(state);
    expect(result.status).toBe("paused");
  });

  it("preserves remainingSeconds", () => {
    const state = createTestState({ status: "running", remainingSeconds: 3 });
    const result = pauseTimer(state);
    expect(result.remainingSeconds).toBe(3);
  });

  it("returns a new object (immutability)", () => {
    const state = createTestState({ status: "running" });
    const result = pauseTimer(state);
    expect(result).not.toBe(state);
  });

  it("no-op when already paused", () => {
    const state = createTestState({ status: "paused" });
    const result = pauseTimer(state);
    expect(result).toBe(state);
  });

  it("no-op when complete", () => {
    const state = createTestState({ status: "complete" });
    const result = pauseTimer(state);
    expect(result).toBe(state);
  });
});

describe("resumeTimer", () => {
  it("sets status to running from paused", () => {
    const state = createTestState({ status: "paused" });
    const result = resumeTimer(state);
    expect(result.status).toBe("running");
  });

  it("preserves remainingSeconds", () => {
    const state = createTestState({ status: "paused", remainingSeconds: 7 });
    const result = resumeTimer(state);
    expect(result.remainingSeconds).toBe(7);
  });

  it("returns a new object (immutability)", () => {
    const state = createTestState({ status: "paused" });
    const result = resumeTimer(state);
    expect(result).not.toBe(state);
  });

  it("no-op when already running", () => {
    const state = createTestState({ status: "running" });
    const result = resumeTimer(state);
    expect(result).toBe(state);
  });

  it("no-op when complete", () => {
    const state = createTestState({ status: "complete" });
    const result = resumeTimer(state);
    expect(result).toBe(state);
  });
});

describe("skipInterval", () => {
  it("advances to next interval", () => {
    const state = createTestState({ currentIntervalIndex: 0 });
    const result = skipInterval(state);
    expect(result.currentIntervalIndex).toBe(1);
  });

  it("resets remainingSeconds to new interval duration", () => {
    const state = createTestState({
      currentIntervalIndex: 0,
      remainingSeconds: 2,
    });
    const result = skipInterval(state);
    expect(result.remainingSeconds).toBe(10);
  });

  it("preserves running status", () => {
    const state = createTestState({
      status: "running",
      currentIntervalIndex: 0,
    });
    const result = skipInterval(state);
    expect(result.status).toBe("running");
  });

  it("preserves paused status", () => {
    const state = createTestState({
      status: "paused",
      currentIntervalIndex: 0,
    });
    const result = skipInterval(state);
    expect(result.status).toBe("paused");
  });

  it("sets complete on last interval of last round", () => {
    const state = createTestState({
      currentIntervalIndex: 2,
      currentRound: 2,
    });
    const result = skipInterval(state);
    expect(result.status).toBe("complete");
  });

  it("advances to next round on last interval of non-final round", () => {
    const state = createTestState({
      currentIntervalIndex: 2,
      currentRound: 1,
    });
    const result = skipInterval(state);
    expect(result.currentRound).toBe(2);
    expect(result.currentIntervalIndex).toBe(0);
    expect(result.remainingSeconds).toBe(5);
  });
});

describe("restartInterval", () => {
  it("resets remainingSeconds to full duration", () => {
    const state = createTestState({
      currentIntervalIndex: 1,
      remainingSeconds: 3,
    });
    const result = restartInterval(state);
    expect(result.remainingSeconds).toBe(10);
  });

  it("preserves running status", () => {
    const state = createTestState({
      status: "running",
      currentIntervalIndex: 1,
      remainingSeconds: 3,
    });
    const result = restartInterval(state);
    expect(result.status).toBe("running");
  });

  it("preserves paused status", () => {
    const state = createTestState({
      status: "paused",
      currentIntervalIndex: 1,
      remainingSeconds: 3,
    });
    const result = restartInterval(state);
    expect(result.status).toBe("paused");
  });

  it("does not change currentIntervalIndex", () => {
    const state = createTestState({
      currentIntervalIndex: 1,
      remainingSeconds: 3,
    });
    const result = restartInterval(state);
    expect(result.currentIntervalIndex).toBe(1);
  });

  it("returns a new object (immutability)", () => {
    const state = createTestState({
      currentIntervalIndex: 1,
      remainingSeconds: 3,
    });
    const result = restartInterval(state);
    expect(result).not.toBe(state);
  });
});

describe("stopTimer", () => {
  it("returns idle state when confirmed", () => {
    const state = createTestState({
      status: "running",
      currentIntervalIndex: 1,
      currentRound: 2,
      remainingSeconds: 3,
    });
    const result = stopTimer(state, true);
    expect(result.status).toBe("idle");
  });

  it("resets to first interval when confirmed", () => {
    const state = createTestState({
      currentIntervalIndex: 2,
      currentRound: 2,
    });
    const result = stopTimer(state, true);
    expect(result.currentIntervalIndex).toBe(0);
    expect(result.currentRound).toBe(1);
    expect(result.remainingSeconds).toBe(5);
  });

  it("preserves configuration when confirmed", () => {
    const state = createTestState();
    const result = stopTimer(state, true);
    expect(result.configuration).toEqual(state.configuration);
  });

  it("returns state unchanged when not confirmed", () => {
    const state = createTestState({ status: "running" });
    const result = stopTimer(state, false);
    expect(result).toBe(state);
  });

  it("returns a new object when confirmed (immutability)", () => {
    const state = createTestState();
    const result = stopTimer(state, true);
    expect(result).not.toBe(state);
  });
});

describe("enablePresentation", () => {
  it("sets presentationMode true when running", () => {
    const state = createTestState({ status: "running" });
    const result = enablePresentation(state);
    expect(result.presentationMode).toBe(true);
  });

  it("sets presentationMode true when paused", () => {
    const state = createTestState({ status: "paused" });
    const result = enablePresentation(state);
    expect(result.presentationMode).toBe(true);
  });

  it("no-op when idle", () => {
    const state = createTestState({ status: "idle" });
    const result = enablePresentation(state);
    expect(result).toBe(state);
  });

  it("no-op when complete", () => {
    const state = createTestState({ status: "complete" });
    const result = enablePresentation(state);
    expect(result).toBe(state);
  });

  it("returns a new object (immutability)", () => {
    const state = createTestState({ status: "running" });
    const result = enablePresentation(state);
    expect(result).not.toBe(state);
  });
});

describe("exitPresentation", () => {
  it("sets presentationMode false", () => {
    const state = createTestState({ presentationMode: true });
    const result = exitPresentation(state);
    expect(result.presentationMode).toBe(false);
  });

  it("returns a new object (immutability)", () => {
    const state = createTestState({ presentationMode: true });
    const result = exitPresentation(state);
    expect(result).not.toBe(state);
  });

  it("works regardless of status", () => {
    const state = createTestState({
      status: "complete",
      presentationMode: true,
    });
    const result = exitPresentation(state);
    expect(result.presentationMode).toBe(false);
  });
});

describe("canEnablePresentation", () => {
  it("returns true when running", () => {
    const state = createTestState({ status: "running" });
    expect(canEnablePresentation(state)).toBe(true);
  });

  it("returns true when paused", () => {
    const state = createTestState({ status: "paused" });
    expect(canEnablePresentation(state)).toBe(true);
  });

  it("returns false when idle", () => {
    const state = createTestState({ status: "idle" });
    expect(canEnablePresentation(state)).toBe(false);
  });

  it("returns false when complete", () => {
    const state = createTestState({ status: "complete" });
    expect(canEnablePresentation(state)).toBe(false);
  });
});

describe("getPresentationData", () => {
  it("returns correct intervalName", () => {
    const state = createTestState({ currentIntervalIndex: 1 });
    const data = getPresentationData(state);
    expect(data.intervalName).toBe("Work");
  });

  it("returns correct remainingSeconds", () => {
    const state = createTestState({ remainingSeconds: 42 });
    const data = getPresentationData(state);
    expect(data.remainingSeconds).toBe(42);
  });

  it("returns correct currentRound and totalRounds", () => {
    const state = createTestState({ currentRound: 2 });
    const data = getPresentationData(state);
    expect(data.currentRound).toBe(2);
    expect(data.totalRounds).toBe(2);
  });

  it("returns isComplete false when running", () => {
    const state = createTestState({ status: "running" });
    const data = getPresentationData(state);
    expect(data.isComplete).toBe(false);
  });

  it("returns isComplete true when complete", () => {
    const state = createTestState({ status: "complete" });
    const data = getPresentationData(state);
    expect(data.isComplete).toBe(true);
  });

  it("returns isPaused true when paused", () => {
    const state = createTestState({ status: "paused" });
    const data = getPresentationData(state);
    expect(data.isPaused).toBe(true);
  });

  it("returns isPaused false when running", () => {
    const state = createTestState({ status: "running" });
    const data = getPresentationData(state);
    expect(data.isPaused).toBe(false);
  });

  it("returns 'Complete!' as intervalName when complete", () => {
    const state = createTestState({ status: "complete" });
    const data = getPresentationData(state);
    expect(data.intervalName).toBe("Complete!");
  });
});
