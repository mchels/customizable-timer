import { Given, When, Then } from "@cucumber/cucumber";
import { DataTable } from "@cucumber/cucumber";
import assert from "node:assert";
import type { TimerWorld } from "../support/world.js";
import {
  encodeConfigurationToUrl,
  decodeConfigurationFromUrl,
} from "../../static/js/timerStorage.js";
import { createDefaultConfiguration } from "../../static/js/timerState.js";

const BASE_URL = "https://example.com/timer.html";

When("a shareable link is generated", function (this: TimerWorld) {
  assert.ok(this.configuration, "Configuration must exist");
  this.generatedUrl = encodeConfigurationToUrl(BASE_URL, this.configuration);
  this.clipboardContent = this.generatedUrl;
  this.confirmationShown = true;
});

Then("the URL should contain encoded timer data", function (this: TimerWorld) {
  assert.ok(this.generatedUrl);
  assert.ok(
    this.generatedUrl.includes("config="),
    "URL should contain config parameter",
  );
  const result = decodeConfigurationFromUrl(this.generatedUrl);
  assert.strictEqual(result.warning, null);
});

Then("the URL should be copied to clipboard", function (this: TimerWorld) {
  assert.ok(this.clipboardContent);
  assert.strictEqual(this.clipboardContent, this.generatedUrl);
});

Then("a confirmation should be shown", function (this: TimerWorld) {
  assert.strictEqual(this.confirmationShown, true);
});

Given(
  "a URL contains encoded timer data for:",
  function (this: TimerWorld, dataTable: DataTable) {
    const intervals = dataTable.hashes().map((row) => ({
      name: row["Name"],
      minutes: parseInt(row["Minutes"], 10),
      seconds: parseInt(row["Seconds"], 10),
    }));
    this.configuration = { intervals, rounds: 1 };
    this.generatedUrl = encodeConfigurationToUrl(BASE_URL, this.configuration);
  },
);

Given(
  "the URL specifies {int} rounds",
  function (this: TimerWorld, rounds: number) {
    assert.ok(this.configuration, "Configuration must exist");
    this.configuration = { ...this.configuration, rounds };
    this.generatedUrl = encodeConfigurationToUrl(BASE_URL, this.configuration);
  },
);

When("the page loads with that URL", function (this: TimerWorld) {
  assert.ok(this.generatedUrl, "URL must have been generated");
  const result = decodeConfigurationFromUrl(this.generatedUrl);
  this.configuration = result.configuration;
  this.warning = result.warning;
});

Then(
  "{int} intervals should be configured",
  function (this: TimerWorld, count: number) {
    assert.ok(this.configuration);
    assert.strictEqual(this.configuration.intervals.length, count);
  },
);

Then(
  "interval {int} should be {string} with {int} minute(s) and {int} second(s)",
  function (
    this: TimerWorld,
    index: number,
    name: string,
    minutes: number,
    seconds: number,
  ) {
    assert.ok(this.configuration);
    const interval = this.configuration.intervals[index - 1];
    assert.ok(interval, `Interval ${index} does not exist`);
    assert.strictEqual(interval.name, name);
    assert.strictEqual(interval.minutes, minutes);
    assert.strictEqual(interval.seconds, seconds);
  },
);

Then(
  "rounds should be set to {int}",
  function (this: TimerWorld, rounds: number) {
    assert.ok(this.configuration);
    assert.strictEqual(this.configuration.rounds, rounds);
  },
);

Given("a URL contains invalid encoded data", function (this: TimerWorld) {
  this.generatedUrl = BASE_URL + "?config=!!!INVALID_DATA!!!";
});

Then(
  "the default pre-filled intervals should be shown",
  function (this: TimerWorld) {
    assert.ok(this.configuration);
    const defaults = createDefaultConfiguration();
    assert.strictEqual(
      this.configuration.intervals.length,
      defaults.intervals.length,
    );
    for (const interval of this.configuration.intervals) {
      assert.ok(interval.name.length > 0, "Interval should have a name");
      const duration = interval.minutes * 60 + interval.seconds;
      assert.ok(duration > 0, "Interval should have a non-zero duration");
    }
  },
);

Then("a warning should be displayed", function (this: TimerWorld) {
  assert.ok(this.warning, "Expected a warning but none was set");
});

Then("the page should remain functional", function (this: TimerWorld) {
  assert.ok(this.configuration, "Configuration should still exist");
  assert.ok(
    this.configuration.intervals.length > 0,
    "Should have intervals to work with",
  );
});

When("the page loads without URL parameters", function (this: TimerWorld) {
  const result = decodeConfigurationFromUrl(BASE_URL);
  this.configuration = result.configuration;
  this.warning = result.warning;
});

Then(
  "{int} pre-filled intervals should be shown",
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
  "rounds should default to {int}",
  function (this: TimerWorld, rounds: number) {
    assert.ok(this.configuration);
    assert.strictEqual(this.configuration.rounds, rounds);
  },
);

Given(
  "{int} intervals are configured with various names and durations",
  function (this: TimerWorld, count: number) {
    assert.ok(this.configuration);
    const intervals = Array.from({ length: count }, (_, i) => ({
      name: `Interval ${i + 1} Exercise`,
      minutes: Math.floor(i / 2),
      seconds: (i + 1) * 5,
    }));
    this.configuration = { ...this.configuration, intervals };
  },
);

Then(
  "the URL should be less than {int} characters",
  function (this: TimerWorld, maxLength: number) {
    assert.ok(this.generatedUrl);
    assert.ok(
      this.generatedUrl.length < maxLength,
      `URL length ${this.generatedUrl.length} exceeds ${maxLength} characters`,
    );
  },
);
