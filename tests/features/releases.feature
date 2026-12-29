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

  @can-go-offline @tablet
  Scenario: The home page says when a new version is ready
    Given the app is on a phone, all of it saved
    Then nothing is said about a new version
    When a new release is published
    And they put the app away and come back to it
    Then it says a new version is ready, over the old home page
    And the last line of the page can still be reached
    When they tap Update
    Then the home page is the new one, and nothing more is said

  @can-go-offline
  Scenario: Leaving the new version for later
    Given the app is on a phone, all of it saved
    When a new release is published
    And they put the app away and come back to it
    Then it says a new version is ready, over the old home page
    When they go to Word Quilt and back a few times
    Then every page is the new one
    And nothing is said about a new version

  @can-go-offline
  Scenario: A new version that hasn't all arrived
    Given the app is on a phone, all of it saved
    When a new release is published, but only half of it has arrived
    And they put the app away and come back to it
    Then nothing is said about a new version
    When the rest of it arrives
    And they put the app away and come back to it
    Then it says a new version is ready, over the old home page

  @can-go-offline
  Scenario: Coming back with no signal
    Given the app is on a phone, all of it saved
    When the site can't be reached
    And they put the app away and come back to it
    Then nothing is said about a new version
