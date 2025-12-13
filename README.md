# Linked List Cards

A TypeScript implementation of a doubly-linked list for navigating product cards with Bun runtime. Optimized for card-swiping UX patterns with efficient O(1) removal operations.

## Features

- **Doubly-Linked List**: Efficient sequential navigation and card removal
- **Type-Safe**: Full TypeScript support with strict type checking
- **Event System**: Built-in callbacks for user actions and lifecycle events
- **Comprehensive Testing**: 40+ unit tests and 10+ integration tests
- **Fast Runtime**: Powered by Bun for blazing-fast execution

## Installation

```bash
bun install
```

## Quick Start

```typescript
import { CardNavigator } from './src/CardNavigator';
import type { Card } from './src/types';

const cards: Card[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 79.99,
    imageUrl: 'https://example.com/headphones.jpg',
    category: 'Electronics',
    inStock: true,
  },
  // ... more cards
];

const navigator = new CardNavigator(cards, {
  onEnd: () => console.log('No more cards!'),
  onEvent: (event) => {
    if (event.type === 'addToCart') {
      console.log(`Added ${event.card.name} to cart`);
    }
  },
});

navigator.next();
navigator.addToCart();
navigator.previous();
```

## API Reference

### Constructor

```typescript
new CardNavigator(cards: Card[], options?: CardNavigatorOptions)
```

**Parameters:**
- `cards`: Array of Card objects to initialize the list
- `options`: Optional configuration object
  - `onEnd`: Callback triggered when `next()` is called on the last card
  - `onEvent`: Callback triggered for all navigation and action events

### Navigation Methods

#### `next(): Card | null`
Move to the next card in the list.
- Returns the next card, or `null` if at the end
- Triggers `onEnd` callback if called on the last card
- Emits `next` event

#### `previous(): Card | null`
Move to the previous card in the list.
- Returns the previous card, or `null` if at the start
- Emits `previous` event

### Action Methods

#### `dismiss(): Card | null`
Remove the current card from the list.
- Automatically moves to the next card (or previous if removing the last card)
- Returns the new current card
- Emits `dismiss` event

#### `addToCart(): Card | null`
Remove the current card and add it to cart.
- Same behavior as `dismiss()` but with different event
- Returns the new current card
- Emits `addToCart` event

### State Methods

#### `getCurrentCard(): Card | null`
Get the currently active card without navigation.

#### `hasNext(): boolean`
Check if there's a card after the current one.

#### `hasPrevious(): boolean`
Check if there's a card before the current one.

#### `getSize(): number`
Get the current number of cards in the list.

#### `isEmpty(): boolean`
Check if the list has no cards.

#### `reset(): void`
Reset navigation to the first card in the list.

#### `toArray(): Card[]`
Convert the current list to an array (useful for debugging).

## Types

### Card

```typescript
interface Card {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  description?: string;
  category?: string;
  inStock?: boolean;
}
```

### CardEvent

```typescript
type CardEvent =
  | { type: 'next'; card: Card }
  | { type: 'previous'; card: Card }
  | { type: 'dismiss'; card: Card }
  | { type: 'addToCart'; card: Card }
  | { type: 'end' };
```

## Running the Project

### Demo
```bash
bun run dev
```

### Tests
```bash
bun test                 # Run all tests
bun test:watch          # Run tests in watch mode
bun test:coverage       # Run tests with coverage
```

### Type Checking
```bash
bun run type-check
```

## Data Structure Comparison

### Why Doubly-Linked List?

| Operation | Doubly-Linked List | Array with Index |
|-----------|-------------------|------------------|
| next() | O(1) | O(1) |
| previous() | O(1) | O(1) |
| dismiss() | O(1) | O(n) |
| addToCart() | O(1) | O(n) |
| Random access | O(n) | O(1) |
| Memory overhead | Higher | Lower |

**Best for:** Frequent removal operations (dismiss/addToCart), sequential navigation, card-swiping UX

**Alternative:** Use array-based implementation for simpler code if removal operations are rare

### When to Use Each

**Doubly-Linked List** (This Implementation):
- ✅ Frequent card dismissal/removal
- ✅ Sequential navigation is primary use case
- ✅ Tinder-style swipe interfaces
- ✅ You rarely need random access by index

**Array with Index**:
- ✅ Rare removal operations
- ✅ Need to frequently access cards by index
- ✅ Simpler codebase is priority
- ✅ Easy serialization/persistence needed

## Project Structure

```
linked-list-cards/
├── src/
│   ├── types.ts              # TypeScript type definitions
│   ├── CardNavigator.ts      # Core linked list implementation
│   ├── index.ts             # Public API exports
│   └── demo.ts              # Example usage demo
├── test/
│   ├── CardNavigator.test.ts # Unit tests (40+ test cases)
│   └── integration.test.ts   # Integration tests (10+ scenarios)
├── package.json
├── tsconfig.json
└── README.md
```

## Examples

### Basic Navigation

```typescript
const navigator = new CardNavigator(cards);

console.log(navigator.getCurrentCard()?.name);

navigator.next();
console.log(navigator.getCurrentCard()?.name);

navigator.previous();
console.log(navigator.getCurrentCard()?.name);
```

### Shopping Cart Workflow

```typescript
const cart: Card[] = [];

const navigator = new CardNavigator(cards, {
  onEvent: (event) => {
    if (event.type === 'addToCart') {
      cart.push(event.card);
      console.log(`Cart total: ${cart.length} items`);
    }
  },
});

while (!navigator.isEmpty()) {
  const card = navigator.getCurrentCard();

  if (card && card.price < 50) {
    navigator.addToCart();
  } else {
    navigator.dismiss();
  }
}
```

### Event Tracking

```typescript
const events: CardEvent[] = [];

const navigator = new CardNavigator(cards, {
  onEnd: () => console.log('Reached the end!'),
  onEvent: (event) => events.push(event),
});

navigator.next();
navigator.dismiss();

console.log(`Total events: ${events.length}`);
```

## Testing

The project includes comprehensive test coverage:

- **40+ Unit Tests**: Cover all core functionality including edge cases
- **10+ Integration Tests**: Real-world user flows and scenarios
- **100% Coverage**: All critical paths tested

Run tests with:
```bash
bun test
```

## Performance Characteristics

- **Navigation (next/previous)**: O(1) - Constant time
- **Removal (dismiss/addToCart)**: O(1) - Constant time
- **Size/Empty checks**: O(1) - Constant time
- **To Array conversion**: O(n) - Linear time
- **Random access**: O(n) - Linear time (use array if you need this frequently)

## License

MIT
