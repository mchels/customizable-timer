Feature: Timer Configuration
  Configure interval timers with custom names, durations, and round counts to create workout routines.

  Background:
    Given the timer configuration page is loaded

  Scenario: Default pre-filled intervals on load
    Then there should be 3 pre-filled intervals
    And the timer should be startable

  Scenario: Add new interval
    When a new interval is added
    Then there should be 4 intervals

  Scenario: Remove interval preserves remaining data
    Given there are 3 intervals
    When the second interval is removed
    Then there should be 2 intervals
    And the remaining intervals should maintain their data

  Scenario: Configure valid intervals enables timer
    Given the following intervals are configured:
      | Name    | Minutes | Seconds |
      | Warmup  | 2       | 30      |
      | Work    | 5       | 0       |
      | Rest    | 1       | 30      |
    And rounds are set to 3
    Then the timer should be startable

  Scenario: Validation - interval with zero duration
    Given an interval "Too Short" is configured with 0 minutes and 0 seconds
    When the timer is started
    Then the error "Each interval must be at least 1 second" should be shown
    And the timer should not start

  Scenario: Validation - empty interval name allowed
    Given an interval with no name is configured with 1 minute and 0 seconds
    When the timer is started
    Then the timer should start successfully

  Scenario: Validation - no intervals configured
    Given no intervals are configured
    When the timer is started
    Then the error "At least one interval is required" should be shown
    And the timer should not start

  Scenario Outline: Configure different round counts
    When rounds are set to <rounds>
    Then the rounds should be <rounds>
    And the round count should be valid

    Examples:
      | rounds |
      | 1      |
      | 5      |
      | 10     |
      | 99     |
