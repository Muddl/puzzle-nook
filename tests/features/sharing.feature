Feature: Sharing

  Scenario: Sharing a result from a computer that can't share
    Given the computer can only copy a result
    And it is 10 AM on December 24, 2026
    And they open the jigsaw
    Then the result is copied instead

  Scenario: Link preview
    Then Messages can show a picture, a title and a few words, with nobody's name in them

  Scenario: Share with family
    Given the phone can share
    And they open the home page
    Then it opens the phone's own share sheet with the link

  Scenario: Sharing from a computer that can't share
    Given the computer can only copy a link
    And they open the home page
    Then it copies the link instead, and says so

  @tablet
  Scenario: A shared link opens the same puzzle days later
    Given the phone can share
    And it is 9 PM on February 2, 2027
    And they open Little Crossword
    And hints solve the crossword
    When they share how it went
    Then the link has the day in it, and how many hints they used
    When someone else opens the link at 8 AM on February 5, 2027
    Then they have Tuesday's crossword, the same as the sender's
    When they solve it with hints too
    Then the note says how the sender did, and nothing grows in the garden
    When they tap "Today’s crossword"
    Then it's today's crossword, on its own address

  Scenario: A shared link on the same day is today's puzzle
    Given it is 9 AM on February 2, 2027
    When they open the crossword someone shared that morning
    Then it's today's crossword, on its own address
    When hints solve the crossword
    Then the note says how the sender did, and a flower grows

  Scenario: A shared link doesn't lose what somebody had started
    Given it is 9 AM on February 5, 2027
    And they are partway through an extra crossword
    When they open the crossword someone shared on February 2
    And they fill in a few letters
    And they tap "New crossword"
    Then their own extra crossword is back

  Scenario: Every game's shared link opens that day's puzzle
    Then in every game, the link for an earlier day shows that day's board

  Scenario: A link that makes no sense opens today's puzzle
    Given it is 9 AM on February 5, 2027
    Then a link with a day to come, a day before the app or words in it opens today's

  @tablet
  Scenario: Today's three, shared as one
    Given the phone can share
    And it is 10 AM on February 20, 2027
    And they open the home page
    Then today's three are on one string, the same for everyone, with how long they take
    When they finish the warm-up
    Then its note counts one of the three, and the thinker is next
    When they finish the thinker
    Then its note counts two, and the wind-down is next
    When they finish the wind-down
    Then its note says that's all three, and the big button shares them
    And the message tells how each one went, with the date and the link, but no name
    And the home page says how each one went, and shares the same message
    And three more puzzles have nothing to share
    When it is 10 AM on February 21, 2027
    And they open the home page
    Then yesterday's three can't be shared by mistake

  @first-visit
  Scenario: Opening a friend's three for the first time
    Given they open the link from a friend's three
    Then today's three are ready to play, with nothing in front of them
    And they still are after playing one
    But on another visit, the Home Screen steps come as usual

  Scenario: Three finished without a word of how they went
    Given it is 10 AM on February 20, 2027
    And the phone can share
    And today's three were finished on another device
    And they open the home page
    Then they can still share, and it says each is finished

  Scenario: However a game tells how it went, it's short in the three
    Given they open Trivia
    Then a row of stars stays whole, and a row of the same drawing becomes one

  Scenario: Yesterday's puzzle, finished late, isn't counted in today's three
    Given it is 8 AM on February 20, 2027
    And they open the home page
    Then a note for yesterday's Word Wreath leaves today's three as they were
