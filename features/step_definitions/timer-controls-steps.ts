import { Given, When, Then } from "@cucumber/cucumber";
import assert from "node:assert";
import type { TimerWorld } from "../support/world.js";
import {
  pauseTimer,
  resumeTimer,
  skipInterval,
  restartInterval,
  stopTimer,
  getCurrentIntervalName,
  totalDurationSeconds,
} from "../../static/js/timerState.js";

Given(
  "the timer shows {string} with {int} seconds remaining",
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

Given("the timer is paused", function (this: TimerWorld) {
  assert.ok(this.timerState);
  if (this.timerState.status === "running") {
    this.timerState = pauseTimer(this.timerState);
  } else {
    this.timerState = { ...this.timerState, status: "paused" };
  }
});

Given(
  "the timer is on round {int} of {int}",
  function (this: TimerWorld, current: number, total: number) {
    assert.ok(this.timerState);
    this.timerState = {
      ...this.timerState,
      currentRound: current,
      configuration: { ...this.timerState.configuration, rounds: total },
    };
  },
);

When("the timer is resumed", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = resumeTimer(this.timerState);
});

When("the current interval is skipped", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.previousIntervalIndex = this.timerState.currentIntervalIndex;
  this.timerState = skipInterval(this.timerState);
});

When("the current interval is restarted", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = restartInterval(this.timerState);
});

When("the timer is stopped with confirmation", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = stopTimer(this.timerState, true);
});

When("the timer stop is cancelled", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = stopTimer(this.timerState, false);
});

Then("the countdown should continue", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "running");
});

Then(
  "the remaining time should stay at {int} seconds",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.remainingSeconds, seconds);
  },
);

Then(
  "the remaining time should still be {int} seconds",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.remainingSeconds, seconds);
  },
);

Then("the timer should continue running", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "running");
});

Then("the timer should return to configuration", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "idle");
});

Then(
  "the interval configuration should be preserved",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    assert.ok(this.configuration);
    assert.deepStrictEqual(
      this.timerState.configuration.intervals,
      this.configuration.intervals,
    );
  },
);

Then("the timer should be fully reset", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.currentIntervalIndex, 0);
  assert.strictEqual(this.timerState.currentRound, 1);
  const firstInterval = this.timerState.configuration.intervals[0];
  assert.strictEqual(
    this.timerState.remainingSeconds,
    totalDurationSeconds(firstInterval),
  );
});

Then("the timer should remain paused", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "paused");
});

Then("the current interval should advance", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.ok(this.previousIntervalIndex !== null);
  const prev = this.previousIntervalIndex as number;
  assert.ok(
    this.timerState.currentIntervalIndex > prev,
    `Expected interval to advance from ${prev} but got ${this.timerState.currentIntervalIndex}`,
  );
});

Then(
  "the current interval should still be {string}",
  function (this: TimerWorld, name: string) {
    assert.ok(this.timerState);
    assert.strictEqual(getCurrentIntervalName(this.timerState), name);
  },
);

Then("the interval time should reset", function (this: TimerWorld) {
  assert.ok(this.timerState);
  const currentInterval =
    this.timerState.configuration.intervals[
      this.timerState.currentIntervalIndex
    ];
  assert.strictEqual(
    this.timerState.remainingSeconds,
    totalDurationSeconds(currentInterval),
  );
});
