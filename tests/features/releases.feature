Feature: Releases
  A phone keeps one whole release, and changes to the next only once all of it has arrived.

  @can-go-offline
  Scenario: A new release shows all at once
    Given the app is on a phone, all of it saved
    When a new release is published, but only half of it has arrived
    And they go to Word Quilt and back a few times
    Then every page is still the old one
    When the rest of it arrives
    Then the next pages they open are the new ones
    And with no signal, they still are

  @can-go-offline
  Scenario: Going back to the release before
    Given the app is on a phone, all of it saved
    When a new release is published
    Then the next pages they open are the new ones
    When the release before is published again
    Then the next pages they open are the old ones

  @can-go-offline
  Scenario: From the app as it was before there were releases
    Given a phone has the app from before there were releases, with a half-done Sudoku
    When a new release is published
    Then the next pages they open are the new ones
    And the Sudoku is as they left it
    And nothing is left of the old copies
    And with no signal, they still are

  @can-go-offline
  Scenario: Most of a new release is there already
    Given the app is on a phone, all of it saved
    When a new release is published
    Then the next pages they open are the new ones
    And only the files that changed were fetched

  @can-go-offline
  Scenario: A file the phone said it had saved, but hadn't
    Given the app is on a phone, all of it saved
    When a new release is published, and the phone loses one of its files while saving it
    Then the next pages they open are the new ones
    And with no signal, they still are
