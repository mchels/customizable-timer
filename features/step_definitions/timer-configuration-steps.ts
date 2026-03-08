import { Given, When, Then } from "@cucumber/cucumber";
import { DataTable } from "@cucumber/cucumber";
import assert from "node:assert";
import type { TimerWorld } from "../support/world.js";
import {
  createDefaultConfiguration,
  addInterval,
  removeInterval,
  validateConfiguration,
  createInitialTimerState,
  totalDurationSeconds,
} from "../../static/js/timerState.js";

Given("the timer configuration page is loaded", function (this: TimerWorld) {
  this.configuration = createDefaultConfiguration();
});

Then("there are {int} intervals", function (this: TimerWorld, count: number) {
  assert.ok(this.configuration);
  assert.strictEqual(this.configuration.intervals.length, count);
});

Given(
  "the following intervals are configured:",
  function (this: TimerWorld, dataTable: DataTable) {
    assert.ok(this.configuration);
    this.configuration = {
      ...this.configuration,
      intervals: dataTable.hashes().map((row) => ({
        name: row["Name"],
        minutes: parseInt(row["Minutes"], 10),
        seconds: parseInt(row["Seconds"], 10),
      })),
    };
  },
);

Given(
  "a timer is configured with:",
  function (this: TimerWorld, dataTable: DataTable) {
    if (!this.configuration) this.configuration = createDefaultConfiguration();
    this.configuration = {
      ...this.configuration,
      intervals: dataTable.hashes().map((row) => ({
        name: row["Name"],
        minutes: parseInt(row["Minutes"], 10),
        seconds: parseInt(row["Seconds"], 10),
      })),
    };
  },
);

Given(
  "an interval {string} is configured with {int} minute(s) and {int} second(s)",
  function (this: TimerWorld, name: string, minutes: number, seconds: number) {
    assert.ok(this.configuration);
    this.configuration = {
      ...this.configuration,
      intervals: [{ name, minutes, seconds }],
    };
  },
);

Given(
  "an interval with no name is configured with {int} minute(s) and {int} second(s)",
  function (this: TimerWorld, minutes: number, seconds: number) {
    assert.ok(this.configuration);
    this.configuration = {
      ...this.configuration,
      intervals: [{ name: "", minutes, seconds }],
    };
  },
);

Given("no intervals are configured", function (this: TimerWorld) {
  assert.ok(this.configuration);
  this.configuration = { ...this.configuration, intervals: [] };
});

Given("rounds are set to {int}", function (this: TimerWorld, rounds: number) {
  if (!this.configuration) this.configuration = createDefaultConfiguration();
  this.configuration = { ...this.configuration, rounds };
});

When("a new interval is added", function (this: TimerWorld) {
  assert.ok(this.configuration);
  this.configuration = addInterval(this.configuration);
});

When("the second interval is removed", function (this: TimerWorld) {
  assert.ok(this.configuration);
  this.configuration = removeInterval(this.configuration, 1);
});

When("the timer is started", function (this: TimerWorld) {
  if (!this.configuration) this.configuration = createDefaultConfiguration();
  const errors = validateConfiguration(this.configuration);
  if (errors.length > 0) {
    this.error = errors[0];
    return;
  }
  this.timerState = createInitialTimerState(this.configuration);
});

Then(
  "there should be {int} pre-filled intervals",
  function (this: TimerWorld, count: number) {
    assert.ok(this.configuration);
    assert.strictEqual(this.configuration.intervals.length, count);
    for (const interval of this.configuration.intervals) {
      assert.ok(interval.name.length > 0, "Interval should have a name");
      const duration = interval.minutes * 60 + interval.seconds;
      assert.ok(duration > 0, "Interval should have a non-zero duration");
    }
  },
);

Then(
  "there should be {int} intervals",
  function (this: TimerWorld, count: number) {
    assert.ok(this.configuration);
    assert.strictEqual(this.configuration.intervals.length, count);
  },
);

Then("the timer should not be startable", function (this: TimerWorld) {
  assert.ok(this.configuration);
  const errors = validateConfiguration(this.configuration);
  assert.ok(errors.length > 0, "Expected validation errors but got none");
});

Then("the timer should be startable", function (this: TimerWorld) {
  assert.ok(this.configuration);
  const errors = validateConfiguration(this.configuration);
  assert.strictEqual(
    errors.length,
    0,
    `Unexpected errors: ${errors.join(", ")}`,
  );
});

Then(
  "the remaining intervals should maintain their data",
  function (this: TimerWorld) {
    assert.ok(this.configuration);
    for (const interval of this.configuration.intervals) {
      assert.ok(typeof interval.name === "string");
      assert.ok(typeof interval.minutes === "number");
      assert.ok(typeof interval.seconds === "number");
    }
  },
);

Then(
  "the error {string} should be shown",
  function (this: TimerWorld, expectedError: string) {
    assert.strictEqual(this.error, expectedError);
  },
);

Then("the timer should not start", function (this: TimerWorld) {
  assert.strictEqual(this.timerState, null);
});

Then("the timer should start successfully", function (this: TimerWorld) {
  assert.ok(this.timerState);
  assert.strictEqual(this.timerState.status, "running");
});

Then("the rounds should be {int}", function (this: TimerWorld, rounds: number) {
  assert.ok(this.configuration);
  assert.strictEqual(this.configuration.rounds, rounds);
});

Then("the round count should be valid", function (this: TimerWorld) {
  assert.ok(this.configuration);
  assert.ok(this.configuration.rounds >= 1, "Rounds must be >= 1");
  assert.ok(
    Number.isInteger(this.configuration.rounds),
    "Rounds must be an integer",
  );
});
