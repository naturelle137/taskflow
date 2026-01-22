# Contributing to TaskFlow

Thank you for your interest in contributing to TaskFlow! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Branching Model](#branching-model)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Testing Requirements](#testing-requirements)
- [Code Style](#code-style)
- [Documentation](#documentation)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose
- Git

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/taskflow.git
   cd taskflow
   ```
3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/taskflow.git
   ```
4. Install dependencies:
   ```bash
   pnpm install
   ```
5. Start the database:
   ```bash
   docker compose --profile dev up -d postgres
   ```
6. Run migrations:
   ```bash
   pnpm db:migrate
   ```

## Development Workflow

1. Create a feature branch from `develop`
2. Make your changes
3. Write/update tests
4. Run the test suite
5. Commit with conventional commit messages
6. Push to your fork
7. Create a Pull Request

### Running the Application

```bash
# Start both frontend and backend
pnpm dev

# Or run separately
pnpm dev:frontend
pnpm dev:backend
```

### Running Tests

```bash
# All tests
pnpm test

# Specific test types
pnpm test:unit
pnpm test:integration
pnpm test:e2e

# With coverage
pnpm test:coverage
```

## Branching Model

We use a simplified GitFlow model optimized for point releases:

| Branch | Purpose | Merges To |
|--------|---------|-----------|
| `main` | Stable releases only | - |
| `develop` | Integration branch | `release/*` |
| `feature/*` | New features | `develop` |
| `release/X.Y` | Release preparation | `main`, `develop` |
| `hotfix/X.Y.Z` | Critical fixes | `main`, `develop` |

### Branch Naming

- Features: `feature/short-description` (e.g., `feature/caldav-sync`)
- Bugfixes: `fix/short-description` (e.g., `fix/task-sorting`)
- Hotfixes: `hotfix/X.Y.Z` (e.g., `hotfix/1.0.1`)

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Code style (formatting, etc.) |
| `refactor` | Code refactoring |
| `test` | Adding/updating tests |
| `chore` | Maintenance tasks |
| `perf` | Performance improvement |

### Examples

```
feat(tasks): add drag-and-drop reordering

Implements touch-optimized drag and drop for task reordering.
Closes #42

BREAKING CHANGE: Task sort order is now 0-indexed
```

```
fix(lists): prevent deletion of non-empty lists

Added validation to check for existing tasks before
allowing list deletion.

Fixes #123
```

## Pull Request Process

### Before Submitting

1. ✅ All tests pass locally
2. ✅ Code follows style guidelines (run `pnpm lint`)
3. ✅ Tests added for new functionality
4. ✅ Documentation updated if needed
5. ✅ Commit messages follow conventions
6. ✅ Branch is up to date with `develop`

### PR Template

When creating a PR, include:

- **Description**: What does this PR do?
- **Related Issues**: Link any related issues
- **Type of Change**: Feature, fix, docs, etc.
- **Testing**: How was this tested?
- **Checklist**: Confirm requirements are met

### Review Process

1. Automated checks must pass
2. At least one maintainer approval required
3. All review comments addressed
4. Squash and merge to develop

## Testing Requirements

All contributions must include appropriate tests:

### Quality Gates

| Gate | Requirement |
|------|-------------|
| Unit Test Coverage | ≥ 80% |
| Mutation Score | ≥ 70% |
| Integration Tests | All passing |
| E2E Tests | All passing |

### Test Types by Feature

| Feature Type | Required Tests |
|--------------|----------------|
| API endpoint | Unit + Integration |
| UI component | Unit + Component |
| User flow | E2E (Gherkin scenario) |
| Bug fix | Regression test |

### Writing BDD Tests

New features should include Gherkin scenarios in `tests/features/`:

```gherkin
@TM-XXX
Feature: Your Feature Name
  EARS Requirement: [Reference to EARS requirement]

  Scenario: Describe the scenario
    Given [precondition]
    When [action]
    Then [expected result]
```

## Code Style

### TypeScript

- Use strict mode
- Prefer interfaces over types for objects
- Use explicit return types for public functions
- Avoid `any` (use `unknown` if necessary)

### Vue Components

- Use Composition API with `<script setup>`
- Use TypeScript for all components
- Keep components focused and small
- Use Pinia for shared state

### Naming Conventions

| Item | Convention | Example |
|------|------------|---------|
| Files | kebab-case | `task-list.vue` |
| Components | PascalCase | `TaskList` |
| Functions | camelCase | `createTask` |
| Constants | UPPER_SNAKE | `MAX_TASKS` |
| Types/Interfaces | PascalCase | `TaskInput` |

## Documentation

### When to Update Docs

- New features → Update API.md, ARCHITECTURE.md
- New requirements → Update REQUIREMENTS.md
- Test changes → Update TESTING.md
- Breaking changes → Update README.md, CHANGELOG.md

### Documentation Style

- Use clear, concise language
- Include code examples
- Keep tables for structured information
- Use diagrams for complex flows (Mermaid)

## Questions?

- Check existing issues and discussions
- Open a new issue for bugs or features
- Start a discussion for questions

Thank you for contributing! 🎉
