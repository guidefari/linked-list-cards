import { describe, test, expect } from 'bun:test';
import { Effect, Option } from 'effect';
import * as CardNav from '../src/CardNavigator.js';

const createProductCards = (): CardNav.Card[] => [
  new CardNav.Card({
    id: '1',
    name: 'Laptop',
    price: 999.99,
    imageUrl: 'https://example.com/laptop.jpg',
    category: 'Electronics',
    inStock: true,
  }),
  new CardNav.Card({
    id: '2',
    name: 'Mouse',
    price: 29.99,
    imageUrl: 'https://example.com/mouse.jpg',
    category: 'Electronics',
    inStock: true,
  }),
  new CardNav.Card({
    id: '3',
    name: 'Keyboard',
    price: 79.99,
    imageUrl: 'https://example.com/keyboard.jpg',
    category: 'Electronics',
    inStock: false,
  }),
  new CardNav.Card({
    id: '4',
    name: 'Monitor',
    price: 299.99,
    imageUrl: 'https://example.com/monitor.jpg',
    category: 'Electronics',
    inStock: true,
  }),
  new CardNav.Card({
    id: '5',
    name: 'Webcam',
    price: 89.99,
    imageUrl: 'https://example.com/webcam.jpg',
    category: 'Electronics',
    inStock: true,
  }),
];

describe('CardNavigator Integration Tests', () => {
  test('user swipes through all cards and reaches end', () => {
    const program = Effect.gen(function* () {
      let onEndCalled = false;
      const events: CardNav.CardEvent[] = [];

      const cards = createProductCards();
      let state = CardNav.make(cards, {
        onEnd: () => {
          onEndCalled = true;
        },
        onEvent: (event) => events.push(event),
      });

      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Laptop');

      for (let i = 0; i < 4; i++) {
        state = yield* CardNav.next(state);
      }

      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Webcam');
      expect(onEndCalled).toBe(false);

      state = yield* CardNav.next(state);

      expect(onEndCalled).toBe(true);
      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Webcam');

      const nextEvents = events.filter((e) => e._tag === 'next');
      expect(nextEvents).toHaveLength(4);

      const endEvents = events.filter((e) => e._tag === 'end');
      expect(endEvents).toHaveLength(1);
    });

    Effect.runSync(program);
  });

  test('user dismisses several cards then navigates', () => {
    const program = Effect.gen(function* () {
      const cards = createProductCards();
      let state = CardNav.make(cards);

      expect(CardNav.getSize(state)).toBe(5);

      state = yield* CardNav.dismiss(state);
      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Mouse');
      expect(CardNav.getSize(state)).toBe(4);

      state = yield* CardNav.next(state);
      state = yield* CardNav.dismiss(state);
      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Monitor');
      expect(CardNav.getSize(state)).toBe(3);

      state = yield* CardNav.previous(state);
      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Mouse');

      state = yield* CardNav.next(state);
      expect(Option.getOrNull(CardNav.getCurrentCard(state))?.name).toBe('Monitor');

      const remainingCards = CardNav.toArray(state);
      expect(remainingCards).toHaveLength(3);
      expect(remainingCards.map((c) => c.name)).not.toContain('Laptop');
      expect(remainingCards.map((c) => c.name)).not.toContain('Keyboard');
    });

    Effect.runSync(program);
  });

  test('user adds items to cart and dismisses others', () => {
    const program = Effect.gen(function* () {
      const cards = createProductCards();
      const cart: CardNav.Card[] = [];
      const dismissed: CardNav.Card[] = [];

      let state = CardNav.make(cards, {
        onEvent: (event) => {
          if (event._tag === 'addToCart') {
            cart.push(event.card);
          } else if (event._tag === 'dismiss') {
            dismissed.push(event.card);
          }
        },
      });

      state = yield* CardNav.addToCart(state);
      expect(cart).toHaveLength(1);
      expect(cart[0].name).toBe('Laptop');

      state = yield* CardNav.next(state);
      state = yield* CardNav.addToCart(state);
      expect(cart).toHaveLength(2);

      state = yield* CardNav.dismiss(state);
      expect(dismissed).toHaveLength(1);

      state = yield* CardNav.next(state);
      state = yield* CardNav.addToCart(state);

      expect(cart).toHaveLength(3);
      expect(dismissed).toHaveLength(1);
      expect(CardNav.getSize(state)).toBe(1);
    });

    Effect.runSync(program);
  });

  test('user empties entire list', () => {
    const program = Effect.gen(function* () {
      const cards = createProductCards();
      let state = CardNav.make(cards);

      const initialSize = CardNav.getSize(state);
      expect(initialSize).toBe(5);

      for (let i = 0; i < initialSize; i++) {
        state = yield* CardNav.dismiss(state);
      }

      expect(CardNav.isEmpty(state)).toBe(true);
      expect(CardNav.getSize(state)).toBe(0);
      expect(Option.isNone(CardNav.getCurrentCard(state))).toBe(true);
      expect(CardNav.hasNext(state)).toBe(false);
      expect(CardNav.hasPrevious(state)).toBe(false);
    });

    Effect.runSync(program);
  });

  test('shopping cart workflow with price calculation', () => {
    const program = Effect.gen(function* () {
      const cards = createProductCards();
      const cart: CardNav.Card[] = [];

      let state = CardNav.make(cards, {
        onEvent: (event) => {
          if (event._tag === 'addToCart') {
            cart.push(event.card);
          }
        },
      });

      state = yield* CardNav.addToCart(state);
      state = yield* CardNav.next(state);
      state = yield* CardNav.dismiss(state);
      state = yield* CardNav.addToCart(state);

      expect(cart).toHaveLength(2);
      expect(cart.map((c) => c.name)).toEqual(['Laptop', 'Monitor']);

      const subtotal = cart.reduce((sum, card) => sum + card.price, 0);
      expect(subtotal).toBe(999.99 + 299.99);

      const inStockItems = cart.filter((c) => c.inStock);
      expect(inStockItems).toHaveLength(2);
    });

    Effect.runSync(program);
  });
});
