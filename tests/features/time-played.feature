Feature: Time played
  A game can be hard to put down. The app says how long it's been, quietly, and never stops anyone.

  Background:
    Given the clock starts at 10 AM on December 28, 2026

  Scenario: The home page shows how long they've played today
    Given they open Sudoku
    When they play for 4 minutes
    And they open the home page
    Then the home page says nothing about time
    When they open Sudoku
    And they play for 21 minutes
    And they open the home page
    Then it says "You’ve played for 25 minutes today"

  Scenario: Time away from the game doesn't count
    Given they open Sudoku
    When they play for 10 minutes
    And they put the phone down for an hour
    And they open the home page
    Then it says "You’ve played for 12 minutes today"

  Scenario: Another app in front doesn't count
    Given they open Sudoku
    When they play for 10 minutes
    And they use another app for 20 minutes
    And they open the home page
    Then it says "You’ve played for 10 minutes today"

  Scenario: A new day starts again
    Given they open Sudoku
    When they play for 10 minutes
    And the next day comes
    And they open the home page
    Then the home page says nothing about time

  @tablet
  Scenario: After half an hour a small note suggests a break, and leaves by itself
    Given they open Sudoku
    When they play for 29 minutes
    Then there is no note about a break
    When they play for 2 minutes
    Then a note says "You’ve been playing for 30 minutes. A good time to rest your eyes."
    And the note is clear of the board
    And the note leaves by itself

  Scenario: It comes once each half hour, and OK puts it away
    Given they open Sudoku
    When they play until the note comes, and tap OK
    And they play for 20 minutes
    Then there is no note about a break
    When they play for 11 minutes
    Then a note says "You’ve been playing for 1 hour. A good time to stretch your legs."

  Scenario: Going on to another game doesn't start the half hour again
    Given they open Sudoku
    When they play for 20 minutes
    And they open Solitaire
    And they play for 11 minutes
    Then a note says "You’ve been playing for 30 minutes. A good time to rest your eyes."

  Scenario: A real break starts the half hour again
    Given they open Sudoku
    When they play for 20 minutes
    And they use another app for 12 minutes
    And they play for 20 minutes
    Then there is no note about a break

  Scenario: Finishing a game after a long time says it's a good place to stop
    Given they open Trivia
    When they play until the note comes, and tap OK
    And they answer all the questions
    Then the finished note says it's a good place to stop

  Scenario: Turned off in Options
    Given they open Sudoku
    When they play for 25 minutes
    And they open the home page
    And they turn off "Time played and breaks" in Options
    Then the home page says nothing about time
    When they open Sudoku
    And they play for 10 minutes
    Then there is no note about a break

  Scenario: Coming back to a game leaves it as it was
    Given they open Sudoku
    When they play for 2 minutes
    And they play in another tab, and come back
    Then the game didn't start over

  Scenario: Both fit with the largest text on a small phone
    Given the screen is 320 by 568
    And the phone's text is set to the largest
    And they open Sudoku
    When they play for 31 minutes
    Then nothing about the time runs off the side
    When they open the home page
    Then nothing about the time runs off the side
