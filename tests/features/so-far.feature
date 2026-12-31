Feature: Your puzzles so far
  What someone has finished, added up on their own device. No streaks, no missed days, and nothing is sent anywhere.

  @tablet
  Scenario: The first puzzles somebody finishes
    Given it is 10 AM on April 9, 2027
    And they open the home page
    Then the garden doesn't mention any numbers yet
    When they open Calendar Blocks
    And hints fit every block
    And they open the page again
    And they tap "New date"
    And hints fit every block
    And they open Little Crossword
    And hints solve the crossword
    And they open the home page
    Then the garden says "3 puzzles on 1 day"
    When they follow it to their puzzles so far
    Then it says 3 puzzles finished
    And Calendar Blocks has 2, and Little Crossword has 1
    And everything on the page fits, with nothing cut off
    And a tap on Little Crossword opens it

  Scenario: Finished without a hint
    Given it is 10 AM on April 9, 2027
    And they have finished 12 crosswords, 9 of them with no hints, and 1 Sudoku with none
    When they open Your puzzles so far
    Then the crossword says "9 with no hints", and Sudoku "With no hints"

  Scenario: Someone who has played since Christmas doesn't start from nothing
    Given it is 10 AM on January 28, 2027
    And their garden has 45 puzzles on 22 days since December 26, from before this page came along
    When they open Your puzzles so far
    Then it says 45 puzzles finished, on 22 days since December 26, 2026
    And it says each game is counted from now on

  Scenario: Nothing finished yet
    When they open Your puzzles so far
    Then it says the first one shows up here

  Scenario: It never mentions what someone didn't do
    Given it is 10 AM on January 28, 2027
    And their garden has 45 puzzles on 22 days since December 26, from before this page came along
    When they open Your puzzles so far
    Then there's no word about streaks, missed days, percentages or other people

  Scenario: The counts move to another device
    Given it is 10 AM on April 9, 2027
    And they have finished 12 crosswords, 9 of them with no hints, and 1 Sudoku with none
    And they open Moving to another device
    Then a copy adds its counts to an empty device
    And bringing the same copy in twice changes nothing more
    And a device that has more of a game keeps its own count
    And a made-up copy can't bring in odd counts
