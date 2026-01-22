@LM
Feature: List Management
  EARS Requirement: LM-001, LM-002, LM-003, LM-004
  As a user, I want to manage lists so that I can organize my tasks.

  @LM-001
  Scenario: Create a new list
    When I create a list with name "Work"
    Then the list "Work" should exist
    And the list should have default color
    And the list should have custom sort mode

  @LM-001
  Scenario: Create list with custom color
    When I create a list with:
      | name  | Personal |
      | color | #10b981  |
    Then the list "Personal" should exist
    And the list should have color "#10b981"

  @LM-002
  Scenario: Delete an empty list
    Given I have a list "Empty List"
    When I delete the list "Empty List"
    Then the list "Empty List" should no longer exist

  @LM-002
  Scenario: Delete a list with tasks
    Given I have a list "List with Tasks"
    And the list has tasks:
      | Task 1 |
      | Task 2 |
    When I delete the list "List with Tasks"
    Then the list "List with Tasks" should no longer exist
    And all tasks in the list should be deleted

  @LM-003
  Scenario: Rename a list
    Given I have a list "Old Name"
    When I rename the list to "New Name"
    Then the list "New Name" should exist
    And the list "Old Name" should no longer exist

  @LM-004
  Scenario: Change list color
    Given I have a list "Colored List"
    When I change the list color to "#ef4444"
    Then the list should have color "#ef4444"
    And tasks in the list should display with the new color
