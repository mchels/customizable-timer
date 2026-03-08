Feature: Timer Controls
  Control the running timer to adapt workouts in real-time with pause, skip, restart, and stop operations.

  Background:
    Given a timer is configured with:
      | Name    | Minutes | Seconds |
      | Warmup  | 0       | 10      |
      | Work    | 0       | 20      |
      | Rest    | 0       | 10      |
    And rounds are set to 2
    And the timer is running

  Scenario: Pausing timer preserves remaining time
    Given the timer shows "Warmup" with 7 seconds remaining
    When the timer is paused
    Then the countdown should stop
    And the remaining time should stay at 7 seconds

  Scenario: Resuming timer continues countdown
    Given the timer is paused
    When the timer is resumed
    Then the countdown should continue

  Scenario: Pause and resume maintains accuracy
    Given the timer shows "Work" with 15 seconds remaining
    When the timer is paused
    And 5 seconds pass
    And the timer is resumed
    Then the remaining time should still be 15 seconds
    When 2 seconds pass
    Then the remaining time should be 13 seconds

  Scenario: Skip to next interval while running
    Given the timer shows "Warmup" with 5 seconds remaining
    When the current interval is skipped
    Then the current interval should be "Work"
    And the remaining time should be 20 seconds
    And the timer should continue running

  Scenario: Skip on last interval of round progresses to next round
    Given the timer shows "Rest" with 3 seconds remaining
    And the timer is on round 1 of 2
    When the current interval is skipped
    Then the timer should show round 2 of 2
    And the current interval should be "Warmup"

  Scenario: Skip on last interval of last round completes timer
    Given the timer shows "Rest" with 3 seconds remaining
    And the timer is on round 2 of 2
    When the current interval is skipped
    Then the timer should be complete
    And the countdown should stop

  Scenario: Restart current interval while running
    Given the timer shows "Work" with 8 seconds remaining
    When the current interval is restarted
    Then the current interval should still be "Work"
    And the remaining time should be 20 seconds
    And the timer should continue running

  Scenario: Stop timer returns to configuration
    Given the timer shows "Work" with 12 seconds remaining
    And the timer is on round 1 of 2
    When the timer is stopped with confirmation
    Then the timer should return to configuration
    And the interval configuration should be preserved
    And the timer should be fully reset

  Scenario: Cancel stop action keeps timer running
    Given the timer is running
    When the timer stop is cancelled
    Then the timer should continue running

  Scenario: Controls work while paused
    Given the timer is paused
    When the current interval is skipped
    Then the current interval should advance
    And the timer should remain paused
    When the current interval is restarted
    Then the interval time should reset
    And the timer should remain paused
