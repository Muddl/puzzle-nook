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
