Feature: URL-based Timer Sharing
  Share timer configurations via URL to quickly reload setups or share with others.

  Background:
    Given the timer configuration page is loaded

  Scenario: Generate shareable URL from configuration
    Given the following intervals are configured:
      | Name   | Minutes | Seconds |
      | Work   | 1       | 30      |
      | Rest   | 0       | 30      |
    And rounds are set to 3
    When a shareable link is generated
    Then the URL should contain encoded timer data
    And the URL should be copied to clipboard
    And a confirmation should be shown

  Scenario: Load configuration from URL
    Given a URL contains encoded timer data for:
      | Name    | Minutes | Seconds |
      | Jumping | 0       | 45      |
      | Plank   | 1       | 0       |
      | Squats  | 0       | 30      |
    And the URL specifies 2 rounds
    When the page loads with that URL
    Then 3 intervals should be configured
    And interval 1 should be "Jumping" with 0 minutes and 45 seconds
    And interval 2 should be "Plank" with 1 minute and 0 seconds
    And interval 3 should be "Squats" with 0 minutes and 30 seconds
    And rounds should be set to 2

  Scenario: Handle invalid URL data gracefully
    Given a URL contains invalid encoded data
    When the page loads with that URL
    Then the default pre-filled intervals should be shown
    And a warning should be displayed
    And the page should remain functional

  Scenario: Handle missing URL parameter
    When the page loads without URL parameters
    Then the default pre-filled intervals should be shown
    And rounds should default to 1

  Scenario: URL encoding handles special characters
    Given an interval "Rest & Recover (90s)" is configured with 1 minute and 30 seconds
    When a shareable link is generated
    And the page loads with that URL
    Then interval 1 should be "Rest & Recover (90s)" with 1 minute and 30 seconds

  Scenario: Compressed URL is reasonably short
    Given 10 intervals are configured with various names and durations
    When a shareable link is generated
    Then the URL should be less than 2000 characters
