Feature: A little something for today
  A riddle, a fact or a "would you rather" under today's three. It takes ten seconds and earns nothing.

  @tablet
  Scenario: A riddle turns over
    Given it's a day with a riddle
    And they open the home page
    Then the riddle is there, and its answer is out of sight and out of hearing
    When they tap "See the answer"
    Then the card turns over to the answer
    When they open the page again
    Then the answer is still showing
    When they tap "Back to the riddle"
    Then the riddle is back

  Scenario: Would you rather
    Given it's a day with a choice
    And they open the home page
    Then picking one turns the card over to it, and it can be sent to someone
    And they can change their mind

  Scenario: A fact
    Given it's a day with a fact
    And they open the home page
    Then it says something to know, with nothing to tap

  Scenario: A new one each day, for a year
    Given they open the home page
    Then the three kinds take turns, and none comes back within ten weeks
    And every card is short enough, and has a drawing that exists
