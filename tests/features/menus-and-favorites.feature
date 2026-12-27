Feature: Finding a game, favorites and asking for a puzzle

  @tablet
  Scenario: Surprise me
    Given it is 10 AM on May 20, 2027
    And they open the home page
    Then the button opens one of our own games, never another website
    And each time it's one that hasn't been opened today
    And with every one opened, it picks one that isn't finished
    And with every one finished, it still opens one
    And the button works again after going back

  @tablet
  Scenario: One kind of game at a time
    Given they open the home page
    When they look at the "Pictures and places" games
    Then only those are listed, each with a line about it and a heart
    When they look at the "Other websites" games
    Then the name of the kind they picked is in sight
    When they look at the "All" games
    Then every game of ours is back

  @tablet
  Scenario: Putting a sheet away
    Given they open the home page
    When they tap "Options"
    Then “Done” puts it away
    When they tap "Options"
    Then pulling the menu down puts it away
    When they tap "Options"
    Then tapping outside the menu puts it away

  Scenario: The tabs along the bottom
    Given it is 10 AM on February 2, 2027
    And they open the home page
    Then it opens on Today, with nothing but today's three, the way to the games, and the garden
    And Games and More are one tap away, and each says where they are
    And a tab they come back to is where they left it, and a second tap goes to its top

  @tablet @android
  Scenario: On a tablet on its side, the games are beside today's three
    Given it is 10 AM on February 2, 2027
    And the screen is 1280 by 800
    And they open the home page
    Then today's three and the games are both in sight, and there are only two tabs

  Scenario: The games they play most come first
    Given it is 10 AM on February 2, 2027
    And they have played Sudoku on three days, Trivia on two, and a game on another website on one
    And they open the home page
    Then those are their games, the most played first
    When they play Untangle for the first time
    Then it joins the end, and nothing else has moved
    When it is 10 AM on March 20, 2027
    And they open the page again
    Then games from more than a month ago have gone

  Scenario: Hearts come before the games they play most
    Given it is 10 AM on February 2, 2027
    And they have played Sudoku on three days, Trivia on two, and a game on another website on one
    And they have given Word Quilt a heart
    And they open the home page
    Then Word Quilt is first, and then the most played

  Scenario: Nobody's games yet
    Given it is 10 AM on February 2, 2027
    And they open the home page
    Then there's no row of their own, only the way to every game

  Scenario: Every game notes the days it's played
    Given it is 10 AM on February 2, 2027
    Then opening each game of ours counts one day for it, however often it's opened

  @tablet
  Scenario: Opening a puzzle
    Given it is 9 AM on January 5, 2027
    And they open the home page
    Then each of today's three opens the puzzle it names
    And a puzzle on another website opens in a new tab
    And in every menu, each puzzle has a picture and the right link

  Scenario: A drawing that isn't there
    Given some puzzles name a drawing that doesn't exist, and some use an emoji
    And they open the home page
    And they look at the "Words" games
    Then it shows a puzzle piece, never the name itself, and emoji still work

  @tablet
  Scenario: Favorites
    Given it is 10 AM on February 2, 2027
    And they open the home page
    Then tapping a heart saves the puzzle
    When they open the page again
    Then the puzzle is the first of their games, and under Favorites
    And tapping the heart again removes it

  Scenario: Asking for a puzzle
    Given they open the home page
    Then asking in plain words makes a text message to send
    And a link offers to add it, with a name filled in
    And the new puzzle goes straight into their favorites
    When they open the page again
    Then the new puzzle is still there
    And a puzzle the app already has isn't added twice

  Scenario: Something not working? writes a text that says which phone it is
    Given it's an iPhone, in Chrome
    And they open the home page
    And the text message is kept instead of sent
    And they tap "Options"
    Then the text says it's an iPhone in Chrome, and asks what happened

  Scenario: Something not working? on an Android tablet lets them pick how to send it
    Given it's an Android tablet, in Chrome, that can share
    And they open the home page
    And they tap "Options"
    Then the words say it's Android in Chrome, and go wherever they pick

  @tablet
  Scenario: Favorites come first
    Given it is 10 AM on February 2, 2027
    And they open the home page
    Then the list stays under their finger as favorites come and go
    And favorites are in the order they were picked

  Scenario: Other websites are listed once
    Given it is 10 AM on February 2, 2027
    And they open the home page
    Then the other websites are together, kind by kind, with a word about ads first

  @tablet @android @first-visit @android-tablet
  Scenario: Asking for a puzzle without Messages
    Given it's an Android tablet that knows them, and can share
    And they open the home page
    Then it opens the tablet's own choice of apps, with the words filled in
