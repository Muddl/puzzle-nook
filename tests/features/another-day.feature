Feature: Every puzzle keeps its day
  A puzzle left half done waits, however late it got.

  @tablet
  Scenario: Finishing yesterday's crossword in the morning
    Given it is 11:50 PM on February 2, 2027
    And they open Little Crossword
    And they fill in a few letters
    When it is 8 AM on February 3, 2027
    And they open Little Crossword
    Then yesterday's crossword is still there, with their letters in it
    When they tap "Today’s crossword"
    Then it's today's crossword, with a way back to yesterday's
    When they tap "Finish yesterday’s"
    Then yesterday's crossword is still there, with their letters in it
    When hints solve the crossword
    Then the note says it was yesterday's, and that today's is ready
    And the flower and the petal are for yesterday
    When they open the page again
    Then today's crossword opens, with nothing left waiting

  @timeout:240000
  Scenario: A half-done puzzle waits in every game
    Then in every game, what they started one night is there the next morning, and today's is one tap away

  Scenario: Only a puzzle somebody has started waits
    Given it is 11 PM on February 2, 2027
    And they open Sudoku
    When it is 8 AM on February 3, 2027
    And they open Sudoku
    Then today's sudoku opens, with nothing left waiting

  Scenario: An extra one doesn't get in the way of today's
    Given it is 9 PM on February 2, 2027
    And they open Little Crossword
    And hints solve the crossword
    And they tap "New crossword"
    And they fill in a few letters
    When it is 8 AM on February 3, 2027
    And they open Little Crossword
    Then it's today's crossword, with a way back to yesterday's
    When they tap "Finish yesterday’s"
    Then the extra one from yesterday is there, with their letters in it

  Scenario: Someone who was away for a while
    Given it is 9 PM on February 2, 2027
    And they open Little Crossword
    And they fill in a few letters
    When it is 9 AM on February 6, 2027
    And they open Little Crossword
    Then the line under the name says "Tuesday’s crossword"
    When it is 9 AM on February 20, 2027
    And they open Little Crossword
    Then the line under the name says "February 2’s crossword"

  Scenario: A Halloween puzzle finished in November
    Given it is 10 PM on October 31, 2027
    And they open the word search
    And they find one word
    When it is 9 AM on November 1, 2027
    And they open the word search
    Then it's still the Halloween word search, with its word found
    When they tap "Today’s word search"
    Then the word search is an ordinary one

  Scenario: A puzzle finished before the app knew about other days
    Given it is 8 AM on February 3, 2027
    And yesterday's sayings were finished in an older copy of the app
    When they open Secret Saying
    Then today's saying opens, with nothing left waiting

  Scenario: New games with a page from before them
    Given the pages are from before these games shared their saving
    Then each of the five still opens, and still saves
