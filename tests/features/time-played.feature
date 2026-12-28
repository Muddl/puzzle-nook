Feature: Time played
  A game can be hard to put down. The home page says how long it's been today, quietly, and nothing interrupts a game.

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

  Scenario: Different games add up, past an hour
    Given they open Sudoku
    When they play for 40 minutes
    And they open Solitaire
    And they play for 25 minutes
    And they open the home page
    Then it says "You’ve played for 1 hour 5 minutes today"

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

  Scenario: Nothing about time comes up in a game
    Given they open Trivia
    When they play for 65 minutes
    And they answer all the questions
    Then neither the game nor the finished note says anything about time

  Scenario: Turned off in the settings, and on again
    Given they open Sudoku
    When they play for 25 minutes
    And they open the home page
    And they switch "Time played today" in the settings
    Then the home page says nothing about time
    When they open the page again
    Then the home page says nothing about time
    When they switch "Time played today" in the settings
    Then it says "You’ve played for 25 minutes today"

  Scenario: Coming back to a game leaves it as it was
    Given they open Sudoku
    When they play for 2 minutes
    And they play in another tab, and come back
    Then the game didn't start over

  @tablet
  Scenario: The line fits, with the largest text on a small phone too
    Given the screen is 320 by 568
    And the phone's text is set to the largest
    And they open Sudoku
    When they play for 65 minutes
    And they open the home page
    Then the line about time doesn't run off the side
