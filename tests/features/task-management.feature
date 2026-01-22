@TM
Feature: Task Management
  EARS Requirement: TM-001, TM-002, TM-003, TM-004, TM-005
  As a user, I want to manage tasks so that I can track my work.

  Background:
    Given I have a list "Inbox"

  @TM-001
  Scenario: Create task with title only
    When I create a task with title "Buy groceries"
    Then the task "Buy groceries" should exist in "Inbox"
    And the task should have today's creation date
    And the task should not be completed

  @TM-001
  Scenario: Create task with all fields
    When I create a task with:
      | title       | Review PR #42       |
      | description | Check test coverage |
      | dueDate     | 2026-01-25          |
    Then the task "Review PR #42" should exist in "Inbox"
    And the task should have description "Check test coverage"
    And the task should have due date "2026-01-25"

  @TM-001
  Scenario: Reject task without title
    When I try to create a task without a title
    Then I should see a validation error "Title is required"
    And no task should be created

  @TM-002
  Scenario: Complete a task
    Given I have a task "Existing task" in "Inbox"
    When I mark the task "Existing task" as complete
    Then the task "Existing task" should be completed
    And the task should have visual completion indicator

  @TM-002
  Scenario: Uncomplete a task
    Given I have a completed task "Done task" in "Inbox"
    When I mark the task "Done task" as incomplete
    Then the task "Done task" should not be completed

  @TM-003
  Scenario: Delete a task
    Given I have a task "Task to delete" in "Inbox"
    When I delete the task "Task to delete"
    Then the task "Task to delete" should no longer exist

  @TM-004
  Scenario: Edit task title
    Given I have a task "Original title" in "Inbox"
    When I update the task title to "Updated title"
    Then the task "Updated title" should exist in "Inbox"
    And the task "Original title" should no longer exist

  @TM-005
  Scenario: Display overdue indicator
    Given I have a task "Overdue task" in "Inbox" with due date "2026-01-01"
    When I view the task list
    Then the task "Overdue task" should show overdue indicator
