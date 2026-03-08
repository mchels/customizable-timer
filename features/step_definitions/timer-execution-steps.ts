import { Given, When, Then } from "@cucumber/cucumber";
import assert from "node:assert";
import type { TimerWorld } from "../support/world.js";
import {
  createInitialTimerState,
  validateConfiguration,
  totalDurationSeconds,
  tick,
  getCurrentIntervalName,
  getUpcomingIntervals,
} from "../../static/js/timerState.js";
import type { TimerState } from "../../static/js/timerState.js";

function tickN(world: TimerWorld, n: number): void {
  assert.ok(world.timerState);
  for (let i = 0; i < n; i++) {
    const result = tick(world.timerState);
    world.timerState = result.state;
    if (result.event === "intervalComplete") {
      world.audioPlayed = true;
    }
    if (result.event === "timerComplete") {
      world.completionPlayed = true;
    }
  }
}

function tickThroughCurrentInterval(world: TimerWorld): void {
  assert.ok(world.timerState);
  tickN(world, world.timerState.remainingSeconds);
}

function tickThroughRound(world: TimerWorld): void {
  assert.ok(world.timerState);
  const startRound = world.timerState.currentRound;
  while (
    world.timerState.status === "running" &&
    world.timerState.currentRound === startRound
  ) {
    tickThroughCurrentInterval(world);
  }
}

Then("the timer should be running", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "running");
});

Then(
  "the timer should show round {int} of {int}",
  function (this: TimerWorld, current: number, total: number) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.currentRound, current);
    assert.strictEqual(this.timerState.configuration.rounds, total);
  },
);

Then(
  "the current interval should be {string}",
  function (this: TimerWorld, name: string) {
    assert.ok(this.timerState);
    assert.strictEqual(getCurrentIntervalName(this.timerState), name);
  },
);

Then(
  "the remaining time should be {int} seconds",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.remainingSeconds, seconds);
  },
);

Given("the timer is running", function (this: TimerWorld) {
  assert.ok(this.configuration);
  const errors = validateConfiguration(this.configuration);
  assert.strictEqual(errors.length, 0, `Config errors: ${errors.join(", ")}`);
  this.timerState = createInitialTimerState(this.configuration);
});

When(/^(\d+) seconds? pass(?:es)?$/, function (this: TimerWorld, n: number) {
  assert.ok(this.timerState);
  this.previousRemainingSeconds = this.timerState.remainingSeconds;
  tickN(this, n);
});

Then(
  "the remaining time should decrease by 1 second",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    assert.ok(this.previousRemainingSeconds !== null);
    assert.strictEqual(
      this.timerState.remainingSeconds,
      this.previousRemainingSeconds - 1,
    );
  },
);

Given(
  "the current interval is {string} with {int} second(s) remaining",
  function (this: TimerWorld, name: string, seconds: number) {
    assert.ok(this.timerState);
    const idx = this.timerState.configuration.intervals.findIndex(
      (i) => i.name === name,
    );
    assert.ok(idx >= 0, `Interval "${name}" not found`);
    this.timerState = {
      ...this.timerState,
      currentIntervalIndex: idx,
      remainingSeconds: seconds,
    };
  },
);

When("the interval completes", function (this: TimerWorld) {
  assert.ok(this.timerState);
  tickThroughCurrentInterval(this);
});

Then("a beep sound should play", function (this: TimerWorld) {
  assert.ok(this.audioPlayed, "Expected a beep sound to play");
});

When(
  "the {string} interval completes",
  function (this: TimerWorld, name: string) {
    assert.ok(this.timerState);
    assert.strictEqual(
      getCurrentIntervalName(this.timerState),
      name,
      `Expected current interval to be "${name}" but was "${getCurrentIntervalName(this.timerState)}"`,
    );
    tickThroughCurrentInterval(this);
  },
);

When(
  "all intervals in round {int} complete",
  function (this: TimerWorld, round: number) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.currentRound, round);
    tickThroughRound(this);
  },
);

Then("the timer should be complete", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "complete");
});

Then("a completion beep should play", function (this: TimerWorld) {
  assert.ok(this.completionPlayed, "Expected a completion beep to play");
});

Then("the countdown should stop", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.ok(
    this.timerState.status === "complete" ||
      this.timerState.status === "paused",
  );
});

Given(
  "the timer is running with {string} interval showing {int} seconds",
  function (this: TimerWorld, name: string, seconds: number) {
    assert.ok(this.configuration);
    const errors = validateConfiguration(this.configuration);
    assert.strictEqual(errors.length, 0, `Config errors: ${errors.join(", ")}`);
    this.timerState = createInitialTimerState(this.configuration);
    const idx = this.timerState.configuration.intervals.findIndex(
      (i) => i.name === name,
    );
    assert.ok(idx >= 0, `Interval "${name}" not found`);
    this.timerState = {
      ...this.timerState,
      currentIntervalIndex: idx,
      remainingSeconds: seconds,
    };
  },
);

Given(
  "the timer is running on round {int} of {int}",
  function (this: TimerWorld, round: number, total: number) {
    assert.ok(this.configuration);
    this.configuration = { ...this.configuration, rounds: total };
    const errors = validateConfiguration(this.configuration);
    assert.strictEqual(errors.length, 0, `Config errors: ${errors.join(", ")}`);
    this.timerState = createInitialTimerState(this.configuration);
    this.timerState = { ...this.timerState, currentRound: round };
  },
);

When(
  "all intervals in the current round complete",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    tickThroughRound(this);
  },
);

Given(
  "the timer is running on the first interval",
  function (this: TimerWorld) {
    assert.ok(this.configuration);
    const errors = validateConfiguration(this.configuration);
    assert.strictEqual(errors.length, 0, `Config errors: ${errors.join(", ")}`);
    this.timerState = createInitialTimerState(this.configuration);
    assert.strictEqual(this.timerState.currentIntervalIndex, 0);
  },
);

Then("the upcoming intervals should be visible", function (this: TimerWorld) {
  assert.ok(this.timerState);
  const upcoming = getUpcomingIntervals(this.timerState);
  assert.ok(upcoming.length > 0, "Expected upcoming intervals");
});

Then("{string} should be next", function (this: TimerWorld, name: string) {
  assert.ok(this.timerState);
  const upcoming = getUpcomingIntervals(this.timerState);
  assert.ok(upcoming.length > 0, "No upcoming intervals");
  assert.strictEqual(upcoming[0].name, name);
});

Then("{string} should be upcoming", function (this: TimerWorld, name: string) {
  assert.ok(this.timerState);
  const upcoming = getUpcomingIntervals(this.timerState);
  assert.ok(
    upcoming.some((i) => i.name === name),
    `"${name}" not found in upcoming intervals`,
  );
});

Then(
  "the remaining time should reset to interval duration",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    const currentInterval =
      this.timerState.configuration.intervals[
        this.timerState.currentIntervalIndex
      ];
    assert.strictEqual(
      this.timerState.remainingSeconds,
      totalDurationSeconds(currentInterval),
    );
  },
);
