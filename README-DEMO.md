# React Card Deck Demos

This project contains two React demos that showcase the linked-list-cards library:

1. **Effect Version** (`react-card-deck-effect/`): Uses the functional Effect-based card navigator
2. **Class Version** (`react-card-deck-class/`): Uses the object-oriented class-based card navigator

Both demos feature:
- Drag and drop card swiping
- Keyboard navigation (arrow keys)
- Card management (add to cart, dismiss)
- Responsive design

## Features

- **Swipe Gestures**: 
  - Left: Previous card
  - Right: Next card  
  - Up: Dismiss card
  - Down: Add to cart

- **Keyboard Navigation**:
  - ← Left arrow: Previous card
  - → Right arrow: Next card
  - ↑ Up arrow: Dismiss card
  - ↓ Down arrow: Add to cart

## Running the Demos

### Effect Version
```bash
cd react-card-deck-effect
bun install
bun run dev
```

### Class Version  
```bash
cd react-card-deck-class
bun install
bun run dev
```

## Implementation Details

### Effect Version
Uses the functional Effect-based card navigator with:
- Immutable state management
- Effect pipelines for composable operations
- Type-safe error handling

### Class Version
Uses the object-oriented class-based card navigator with:
- Mutable state management
- Method-based API
- Traditional class structure

Both versions provide the same functionality but demonstrate different programming paradigms.