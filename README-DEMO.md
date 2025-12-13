# React Card Deck Demos

This monorepo contains two React demos that showcase the linked-list-cards library:

1. **`packages/react-card-deck`**: Uses the object-oriented class-based card navigator
2. **`packages/react-card-deck-effect`**: Uses the functional Effect-based card navigator

Both demos feature:
- Drag and drop card swiping
- Keyboard navigation (arrow keys)
- Card management (add to cart, dismiss)
- Responsive design

## Features

- **Swipe Gestures**:
  - ← **Left**: Previous card
  - → **Right**: Next card
  - ↑ **Up**: Dismiss card
  - ↓ **Down**: Add to cart

- **Keyboard Navigation**:
  - `←` Left arrow: Previous card
  - `→` Right arrow: Next card
  - `↑` Up arrow: Dismiss card
  - `↓` Down arrow: Add to cart

## Running the Demos

### Class-Based Version
```bash
cd packages/react-card-deck
bun run dev
```

### Effect-Based Version
```bash
cd packages/react-card-deck-effect
bun run dev
```

## Implementation Details

### Class-Based Version (`packages/react-card-deck`)
Uses the object-oriented class-based card navigator with:
- Mutable state management
- Method-based API (`navigator.next()`, `navigator.dismiss()`, etc.)
- Traditional class structure
- Direct method calls on navigator instance

### Effect-Based Version (`packages/react-card-deck-effect`)
Uses the functional Effect-based card navigator with:
- Immutable state management
- Effect pipelines for composable operations
- Type-safe error handling
- Functional programming approach with `Effect.runSync()`

Both versions provide the same functionality but demonstrate different programming paradigms.