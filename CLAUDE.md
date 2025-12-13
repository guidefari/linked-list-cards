# Claude Code Instructions

This project uses Effect TypeScript for functional programming with composable effects.

<!-- effect-solutions:start -->
## Effect Best Practices

**Before implementing Effect features**, run `effect-solutions list` and read the relevant guide.

Topics include: services and layers, data modeling, error handling, configuration, testing, HTTP clients, CLIs, observability, and project structure.

**Effect Source Reference:** `~/.local/share/effect-solutions/effect`
Search here for real implementations when docs aren't enough.
<!-- effect-solutions:end -->

## Project Overview

Linked List Cards - A functional doubly-linked list implementation for navigating product cards, built with Effect TypeScript.

## Key Technologies

- **Effect**: Functional effect system for composable, type-safe code
- **Bun**: Fast JavaScript runtime and package manager
- **TypeScript**: Strict type safety with Effect-optimized settings

## Development Commands

```bash
bun install              # Install dependencies
bun run dev             # Run demo
bun run type-check      # TypeScript type checking
bun test                # Run all tests
bun test:watch          # Run tests in watch mode
```

## Effect Patterns Used

- Functional data structures with immutability
- Effect pipelines for composable operations
- Type-safe error handling
- Option/Either for nullable values
