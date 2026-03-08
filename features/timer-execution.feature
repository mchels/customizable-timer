Feature: Timer Execution
  Run configured interval timers with accurate countdown, interval progression, and audio cues.

  Background:
    Given a timer is configured with:
      | Name    | Minutes | Seconds |
      | Warmup  | 0       | 5       |
      | Work    | 0       | 10      |
      | Rest    | 0       | 5       |
    And rounds are set to 2

  Scenario: Start timer begins countdown
    When the timer is started
    Then the timer should be running
    And the timer should show round 1 of 2
    And the current interval should be "Warmup"
    And the remaining time should be 5 seconds

  Scenario: Timer counts down each second
    Given the timer is running
    When 1 second passes
    Then the remaining time should decrease by 1 second

  Scenario: Timer plays sound on interval completion
    Given the timer is running
    And the current interval is "Warmup" with 1 second remaining
    When the interval completes
    Then a beep sound should play
    And the current interval should be "Work"

  Scenario: Timer progresses through all intervals
    Given the timer is running
    When the "Warmup" interval completes
    Then the current interval should be "Work"
    When the "Work" interval completes
    Then the current interval should be "Rest"

  Scenario: Timer progresses to next round
    Given the timer is running
    When all intervals in round 1 complete
    Then the timer should show round 2 of 2
    And the current interval should be "Warmup"
    And the remaining time should reset to interval duration

  Scenario: Timer completes successfully after all rounds
    Given the timer is running
    When all intervals in round 1 complete
    And all intervals in round 2 complete
    Then the timer should be complete
    And a completion beep should play
    And the countdown should stop

  Scenario: Timer displays accurate countdown
    Given the timer is running with "Work" interval showing 10 seconds
    When 3 seconds pass
    Then the remaining time should be 7 seconds

  Scenario: Timer updates round indicator correctly
    Given the timer is running on round 1 of 2
    When all intervals in the current round complete
    Then the timer should show round 2 of 2

  Scenario: Show upcoming intervals while running
    Given the timer is running on the first interval
    Then the upcoming intervals should be visible
    And "Work" should be next
    And "Rest" should be upcoming
