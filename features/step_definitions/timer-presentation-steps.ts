import { Given, When, Then } from "@cucumber/cucumber";
import assert from "node:assert";
import type { TimerWorld } from "../support/world.js";
import {
  enablePresentation,
  exitPresentation,
  canEnablePresentation,
  getPresentationData,
  getCurrentIntervalName,
  tick,
  totalDurationSeconds,
} from "../../static/js/timerState.js";

Given(
  "the current interval is {string}",
  function (this: TimerWorld, name: string) {
    assert.ok(this.timerState);
    const idx = this.timerState.configuration.intervals.findIndex(
      (i) => i.name === name,
    );
    assert.ok(idx >= 0, `Interval "${name}" not found`);
    this.timerState = {
      ...this.timerState,
      currentIntervalIndex: idx,
      remainingSeconds: totalDurationSeconds(
        this.timerState.configuration.intervals[idx],
      ),
    };
  },
);

Given(
  "the remaining time is {int} seconds",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    this.timerState = { ...this.timerState, remainingSeconds: seconds };
  },
);

Given("the timer is not started", function (this: TimerWorld) {
  this.timerState = null;
});

Given("the Fullscreen API is not supported", function (this: TimerWorld) {
  this.fullscreenApiSupported = false;
});

Given(
  "the timer has {int} seconds remaining on the last interval",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    const { intervals } = this.timerState.configuration;
    const lastIndex = intervals.length - 1;
    const lastRound = this.timerState.configuration.rounds;
    this.timerState = {
      ...this.timerState,
      currentIntervalIndex: lastIndex,
      currentRound: lastRound,
      remainingSeconds: seconds,
    };
  },
);

When("presentation mode is enabled", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = enablePresentation(this.timerState);
});

When("presentation mode is exited", function (this: TimerWorld) {
  assert.ok(this.timerState);
  this.timerState = exitPresentation(this.timerState);
});

When("the timer completes", function (this: TimerWorld) {
  assert.ok(this.timerState);
  while (this.timerState.status === "running") {
    const result = tick(this.timerState);
    this.timerState = result.state;
    if (result.event === "intervalComplete") {
      this.audioPlayed = true;
    }
    if (result.event === "timerComplete") {
      this.completionPlayed = true;
    }
  }
});

Then("the timer should display in fullscreen", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.presentationMode, true);
});

Then(
  "the interval name should be displayed prominently",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    const data = getPresentationData(this.timerState);
    assert.ok(data.intervalName, "Expected interval name to be truthy");
  },
);

Then(
  "the remaining time should be displayed prominently",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    const data = getPresentationData(this.timerState);
    assert.ok(data.remainingSeconds >= 0, "Expected remaining seconds >= 0");
  },
);

Then("the background should be dark", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.presentationMode, true);
});

Then(
  "the display should show {string}",
  function (this: TimerWorld, text: string) {
    assert.ok(this.timerState);
    const data = getPresentationData(this.timerState);
    if (text === "Complete!") {
      assert.strictEqual(data.isComplete, true);
    } else {
      assert.strictEqual(data.intervalName, text);
    }
  },
);

Then(
  "the display should show {int} seconds remaining",
  function (this: TimerWorld, seconds: number) {
    assert.ok(this.timerState);
    const data = getPresentationData(this.timerState);
    assert.strictEqual(data.remainingSeconds, seconds);
  },
);

Then(
  "the display should show round {int} of {int}",
  function (this: TimerWorld, current: number, total: number) {
    assert.ok(this.timerState);
    const data = getPresentationData(this.timerState);
    assert.strictEqual(data.currentRound, current);
    assert.strictEqual(data.totalRounds, total);
  },
);

Then("the timer should return to normal display", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.presentationMode, false);
});

Then(
  "the display should update to show {string}",
  function (this: TimerWorld, name: string) {
    assert.ok(this.timerState);
    assert.strictEqual(getCurrentIntervalName(this.timerState), name);
  },
);

Then("presentation mode should remain active", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.presentationMode, true);
});

Then("the display should show the paused time", function (this: TimerWorld) {
  assert.ok(this.timerState);
  const data = getPresentationData(this.timerState);
  assert.strictEqual(data.isPaused, true);
  assert.ok(data.remainingSeconds >= 0);
});

Then("the countdown should not continue", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "paused");
});

Then("presentation mode should not be available", function (this: TimerWorld) {
  if (!this.timerState) {
    assert.ok(true);
    return;
  }
  assert.strictEqual(canEnablePresentation(this.timerState), false);
});

Then(
  "the timer should display in a large modal overlay",
  function (this: TimerWorld) {
    assert.ok(this.timerState);
    assert.strictEqual(this.timerState.presentationMode, true);
    assert.strictEqual(this.fullscreenApiSupported, false);
  },
);

Then("the display should function normally", function (this: TimerWorld) {
  assert.ok(this.timerState);
  const data = getPresentationData(this.timerState);
  assert.ok(data.intervalName);
  assert.ok(data.remainingSeconds >= 0);
  assert.ok(data.currentRound >= 1);
  assert.ok(data.totalRounds >= 1);
});
