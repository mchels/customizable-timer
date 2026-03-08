Feature: Presentation Mode
  Fullscreen timer display with large text for viewing from across the room during workouts.

  Background:
    Given a timer is configured with:
      | Name   | Minutes | Seconds |
      | Work   | 1       | 0       |
      | Rest   | 0       | 30      |
    And the timer is running

  Scenario: Enable presentation mode
    When presentation mode is enabled
    Then the timer should display in fullscreen
    And the interval name should be displayed prominently
    And the remaining time should be displayed prominently
    And the background should be dark

  Scenario: Presentation mode displays current interval
    Given presentation mode is enabled
    And the current interval is "Work"
    Then the display should show "Work"

  Scenario: Presentation mode updates countdown
    Given presentation mode is enabled
    And the remaining time is 60 seconds
    When 5 seconds pass
    Then the display should show 55 seconds remaining

  Scenario: Presentation mode shows round indicator
    Given presentation mode is enabled
    And the timer is on round 2 of 3
    Then the display should show round 2 of 3

  Scenario: Exit presentation mode
    Given presentation mode is enabled
    When presentation mode is exited
    Then the timer should return to normal display
    And the timer should continue running

  Scenario: Presentation mode survives interval changes
    Given presentation mode is enabled
    And the current interval is "Work" with 2 seconds remaining
    When the interval completes
    Then the display should update to show "Rest"
    And a beep sound should play
    And presentation mode should remain active

  Scenario: Presentation mode works with paused timer
    Given the timer is paused
    When presentation mode is enabled
    Then the display should show the paused time
    And the countdown should not continue

  Scenario: Presentation mode only available when timer running
    Given the timer is not started
    Then presentation mode should not be available

  Scenario: Presentation mode handles timer completion
    Given presentation mode is enabled
    And the timer has 2 seconds remaining on the last interval
    When the timer completes
    Then the display should show "Complete!"
    And a completion beep should play
    And presentation mode should remain active

  Scenario: Graceful degradation when Fullscreen API unavailable
    Given the Fullscreen API is not supported
    When presentation mode is enabled
    Then the timer should display in a large modal overlay
    And the display should function normally
