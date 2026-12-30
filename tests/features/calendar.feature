Feature: Calendar Blocks

  @tablet @android
  Scenario: Fitting the blocks around today's date
    Given it is 10 AM on April 9, 2027
    And the phone can share
    And they open the home page
    And they open Calendar Blocks from the "Trivia and logic" games
    Then only April and 9 are in gold, and all nine blocks are waiting
    And a tap turns a block
    And a block slides onto the board and sits where it was dropped
    And a block can be tapped, and then its square
    And today's date can't be covered
    And two blocks can't lie on the same square
    And the blocks are where they left them after coming back
    And a block on the board slides to another place
    And a block slides off the board, back to the others
    And a tap on the board takes a block back
    When they fit the last block themselves
    Then only April 9 still shows, and the note says so
    And the finished calendar is still there after coming back
    And a new date is a different one, with every block waiting

  Scenario: Every day of the year can be done, February 29 too
    Given it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    Then there's a way for all 366 days, with every block used once

  Scenario: A new game doesn't change the days already under way
    Given it is 10 AM on December 27, 2026
    And they open the home page
    Then today's three are the same as without Calendar Blocks, until December 30
    And Calendar Blocks takes its turn after that

  Scenario: Leap day
    Given it is 10 AM on February 29, 2028
    And they open Calendar Blocks
    Then hints alone leave "February" and "29" showing

  Scenario: A hint takes back a block that's in the way
    Given it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    And they put a block where the rest can't fit
    When they tap "Hint"
    Then that block is back with the others, and it says why
    And hints alone leave "April" and "9" showing

  Scenario: Starting over in Calendar Blocks
    Given it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    When they tap "Hint"
    And they tap "Hint"
    And they tap "Start over"
    Then all nine blocks are waiting

  Scenario: Calendar Blocks without a finger
    Given it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    Then a block can be turned, fitted and taken back from the keyboard, and each is told in words

  Scenario: Extra dates never repeat
    Given it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    Then thirty extra dates are all different, and none is today's

  @tablet
  Scenario: Sharing the finished calendar as a picture
    Given the phone can share pictures
    And it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    And hints fit every block
    Then the note has a switch, "Show my blocks", and it's on
    When they share the finished calendar
    Then a picture of their calendar goes along, with every block where it is on the board
    And the words and the link go along too
    When they flip the "Show my blocks" switch
    And they share the finished calendar
    Then only the words and the link go
    When they open the page again
    Then the switch is still off
    When they flip the "Show my blocks" switch
    And they share the finished calendar
    Then a picture of their calendar goes along, with every block where it is on the board

  Scenario: The picture is right in every season, and for an extra date
    Given the phone can share pictures
    Then on January 1, June 30, August 15 and December 31, the picture matches the board
    And so does the one for an extra date

  Scenario: Sharing the finished calendar where pictures can't be shared
    Given the computer can only copy a result
    And it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    And hints fit every block
    When they copy how it went
    Then the calendar is there in colored squares, with a star for April and one for 9
    When they flip the "Show my blocks" switch
    And they copy how it went
    Then there are only words and a link

  Scenario: Sharing the finished calendar when the picture can't be made
    Given the phone can share pictures
    And it is 10 AM on April 9, 2027
    And they open Calendar Blocks
    And the phone has no room for a picture
    And hints fit every block
    When they share the finished calendar
    Then the colored squares go instead

  Scenario: Calendar Blocks as the last of today's three
    Given the phone can share pictures
    And it is 10 AM on April 9, 2027
    And the other two of today's three are finished
    And they open Calendar Blocks
    And hints fit every block
    When they tap "Share my three"
    Then all three are in the words, and the picture goes along

  Scenario: Only a game with something to show has the switch
    Given the phone can share pictures
    And it is 10 AM on April 9, 2027
    And they open Little Crossword
    And hints solve the crossword
    Then the note has no switch
