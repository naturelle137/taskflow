@SO
Feature: Task Sorting
  EARS Requirement: SO-001, SO-002, SO-003, SO-004, SO-005
  As a user, I want to sort tasks so that I can prioritize my work.

  @SO-001
  Scenario: Sort tasks by creation date
    Given I have a list "Todo" with sort mode "date"
    And the list contains tasks created at different times:
      | title  | createdAt           |
      | Task A | 2026-01-20T10:00:00 |
      | Task B | 2026-01-22T10:00:00 |
      | Task C | 2026-01-21T10:00:00 |
    When I view the task list
    Then the tasks should be ordered:
      | Task B |
      | Task C |
      | Task A |

  @SO-002
  Scenario: Sort tasks alphabetically
    Given I have a list "Todo" with sort mode "alphabetical"
    And the list contains tasks:
      | Zebra task  |
      | Alpha task  |
      | Middle task |
    When I view the task list
    Then the tasks should be ordered:
      | Alpha task  |
      | Middle task |
      | Zebra task  |

  @SO-003 @touch
  Scenario: Reorder tasks via drag and drop
    Given I have a list "Todo" with sort mode "custom"
    And the list contains tasks:
      | Task A |
      | Task B |
      | Task C |
    When I drag "Task C" above "Task A"
    Then the tasks should be ordered:
      | Task C |
      | Task A |
      | Task B |

  @SO-004
  Scenario: Persist sort mode selection
    Given I have a list "Todo" with sort mode "custom"
    When I change the sort mode to "alphabetical"
    And I reload the page
    Then the list should have sort mode "alphabetical"

  @SO-005
  Scenario: Persist custom order after reload
    Given I have a list "Todo" with sort mode "custom"
    And I have reordered tasks as:
      | Task B |
      | Task C |
      | Task A |
    When I reload the page
    Then the tasks should still be ordered:
      | Task B |
      | Task C |
      | Task A |
