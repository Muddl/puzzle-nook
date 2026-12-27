Feature: A weak signal
  Pages open quickly, and say so when a part is missing.

  Scenario: A page asks for its files all at once
    Then every game asks for several files at a time

  Scenario: When a page's styles don't arrive, it says so and tries again
    Given the styles of Sudoku don't arrive
    And they open Sudoku
    Then the page says that part of it didn't load, and then the signal is back
    When they tap "Try again"
    Then the board is there, and the message is gone

  Scenario: When part of a page doesn't arrive, it says so and tries again
    Given a script the games share doesn't arrive
    And they open Sudoku
    Then the page says that part of it didn't load, and then the script can be had
    When they tap "Try again"
    Then the whole board is there, and the message is gone

  Scenario: Styles that come late don't upset how a game is laid out
    Given the screen is 844 by 390
    And they open Solitaire
    Then every game lays itself out right when its styles are a second late
    And on every page, a plain script after the styles makes the others wait for them

  @can-go-offline
  Scenario: A weak signal isn't waited for
    Given the browser lets a test reach its saved copies
    And they open the home page
    And the signal turns very weak
    Then every page opens straight away, from the saved copy
