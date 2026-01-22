# TaskFlow

A modern, touch-optimized, browser-based task management application with flexible storage backends (PostgreSQL/CalDAV).

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Vue.js](https://img.shields.io/badge/Vue.js-3.4-4FC08D.svg)](https://vuejs.org/)

## Features

- 📋 **Task Lists** - Organize tasks into customizable lists
- ↕️ **Flexible Sorting** - Sort by date, alphabetically, or custom order
- 👆 **Drag & Drop** - Reorder tasks with touch-optimized drag and drop
- 📱 **Touch Optimized** - Designed for mobile and tablet use
- 🔄 **CalDAV Sync** - Sync with CalDAV servers (Nextcloud, Baikal, etc.)
- 🐳 **Containerized** - Easy deployment with Docker

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vue 3, TypeScript, Vite, Pinia, Tailwind CSS |
| Backend | Express.js, TypeScript, Drizzle ORM |
| Database | PostgreSQL |
| Testing | Vitest, Playwright, Cucumber.js, Stryker |
| DevOps | Docker, GitHub Actions |

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose

### Development

```bash
# Clone the repository
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# Install dependencies
pnpm install

# Start PostgreSQL (Docker)
docker compose --profile dev up -d postgres

# Run database migrations
pnpm db:migrate

# Start development servers
pnpm dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Docker (Full Stack)

```bash
# Development mode
docker compose --profile dev up

# Production mode
docker compose --profile prod up -d
```

## Project Structure

```
taskflow/
├── apps/
│   ├── frontend/          # Vue 3 SPA
│   └── backend/           # Express API
├── packages/
│   └── shared/            # Shared types and utilities
├── tests/
│   ├── features/          # Gherkin BDD specs
│   ├── e2e/               # Playwright E2E tests
│   ├── integration/       # API integration tests
│   └── unit/              # Unit tests
├── docker/                # Docker configuration
└── docs/                  # Documentation
```

## Testing

```bash
# Run all tests
pnpm test

# Unit tests
pnpm test:unit

# Integration tests
pnpm test:integration

# E2E tests
pnpm test:e2e

# BDD tests
pnpm test:bdd

# Mutation testing
pnpm test:mutation

# Coverage report
pnpm test:coverage
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Testing Strategy](docs/TESTING.md)
- [Contributing](CONTRIBUTING.md)

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
