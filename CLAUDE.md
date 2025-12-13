# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Linked List Cards - A Bun monorepo containing a functional doubly-linked list implementation for navigating product cards, built with Effect TypeScript and React demos.

## Monorepo Structure

This is a Bun workspace with three packages:

- **`packages/linked-list-cards`** - Core library providing both Effect-based and class-based card navigators
- **`packages/react-card-deck`** - React demo using the class-based navigator
- **`packages/react-card-deck-effect`** - React demo using the Effect-based navigator

Packages use `workspace:*` protocol for internal dependencies.

## Development Commands

### Root-Level Commands
```bash
bun install                    # Install all dependencies
bun run build                  # Build all packages
bun test                       # Run all tests
bun run type-check             # Type check all packages
bun run dev:effect             # Run Effect-based React demo
bun run dev:class              # Run class-based React demo
```

### Core Library (`packages/linked-list-cards`)
```bash
cd packages/linked-list-cards
bun run dev                    # Run Effect-based demo
bun run dev:class              # Run class-based demo
bun run build                  # Build library (bundles + TypeScript declarations)
bun test                       # Run all tests
bun test:watch                 # Run tests in watch mode
bun test:coverage              # Run tests with coverage
bun run type-check             # TypeScript type checking
```

### React Demos (`packages/react-card-deck` or `packages/react-card-deck-effect`)
```bash
cd packages/[demo-name]
bun run dev                    # Start Vite dev server
bun run build                  # Build for production
bun run preview                # Preview production build
bun run lint                   # Lint with ESLint
```

## Architecture

### Dual Implementation Pattern

The core library exports **two implementations** of the same card navigation functionality:

1. **Effect-based (`CardNavigator`)** - Functional implementation using Effect TypeScript
2. **Class-based (`CardNavigatorClass`)** - Traditional OOP implementation

Both implementations:
- Share the same `Card` type (from Effect Schema)
- Provide identical functionality (next, previous, dismiss, addToCart)
- Support event callbacks and listeners
- Manage a doubly-linked list of cards

### Effect Implementation (`CardNavigator.ts`)

The functional implementation uses:
- `Effect` for composable operations
- `Option` for nullable values (replaces null/undefined)
- `Data.Class` for immutable state (`NavigatorState`)
- `Schema.Class` for data validation (`Card`)
- Pure functions that return Effects
- Immutable data structures

Key concepts:
- State is managed through immutable `NavigatorState` instances
- Operations return `Effect<[result, newState]>` tuples
- No side effects in core logic - all effects are explicit
- Uses `pipe` for composable transformations

### Class Implementation (`CardNavigatorClass.ts`)

The OOP implementation uses:
- Traditional class with mutable state
- Methods that mutate internal state
- Standard TypeScript types from `types.ts`
- Direct method calls (no Effect wrapper)

### Type Systems

- **Effect version**: Uses Effect Schema for `Card` definition
- **Class version**: Uses standard TypeScript interfaces from `types.ts`
- Both versions share the same event types and callback signatures

### Event System

Both implementations support:
- `onEnd` callback when reaching end of list
- `onEvent` listener for all card events (`next`, `previous`, `dismiss`, `addToCart`, `end`)

## Testing

Tests are organized in `packages/linked-list-cards/test/`:
- `CardNavigator.test.ts` - Effect-based navigator unit tests
- `CardNavigatorClass.test.ts` - Class-based navigator unit tests
- `integration.test.ts` - Effect-based integration tests
- `integrationClass.test.ts` - Class-based integration tests

Use Bun's built-in test runner for all testing.

## Build System

- **Core Library**: Bundles with Bun + generates TypeScript declarations
- **React Demos**: Built with Vite + TypeScript
- **TypeScript**: Strict mode with Effect language service plugin enabled

## Effect Best Practices

Before implementing Effect features, run `effect-solutions list` and read the relevant guide.

Effect Source Reference: `~/.local/share/effect-solutions/effect`
Search here for real implementations when docs aren't enough.

## Package Manager

Always use Bun for all operations - it's the required package manager and runtime for this project.
