import { describe, test, expect } from 'bun:test';
import { Effect, Option } from 'effect';
import * as CardNav from '../src/CardNavigator.js';

const createSampleCards = (count: number): CardNav.Card[] => {
  return Array.from({ length: count }, (_, i) =>
    new CardNav.Card({
      id: `${i + 1}`,
      name: `Card ${i + 1}`,
      price: (i + 1) * 10,
      imageUrl: `https://example.com/card${i + 1}.jpg`,
      category: 'Test',
      inStock: true,
    })
  );
};

describe('CardNavigator - Constructor & Initialization', () => {
  test('should initialize with cards', () => {
    const cards = createSampleCards(5);
    const state = CardNav.make(cards);

    expect(Option.getOrNull(CardNav.getCurrentCard(state))).toEqual(cards[0]);
    expect(CardNav.getSize(state)).toBe(5);
    expect(CardNav.isEmpty(state)).toBe(false);
  });

  test('should set first card as current', () => {
    const cards = createSampleCards(3);
    const state = CardNav.make(cards);

    const current = Option.getOrNull(CardNav.getCurrentCard(state));
    expect(current?.id).toBe('1');
    expect(current?.name).toBe('Card 1');
  });

  test('should track size correctly', () => {
    const cards = createSampleCards(10);
    const state = CardNav.make(cards);

    expect(CardNav.getSize(state)).toBe(10);
  });

  test('should handle empty array initialization', () => {
    const state = CardNav.make([]);

    expect(Option.isNone(CardNav.getCurrentCard(state))).toBe(true);
    expect(CardNav.getSize(state)).toBe(0);
    expect(CardNav.isEmpty(state)).toBe(true);
  });
});

describe('CardNavigator - next()', () => {
  test('should move to next card', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.next(initialState));
    expect(Option.getOrNull(CardNav.getCurrentCard(state))).toEqual(cards[1]);
  });

  test('should trigger onEnd callback at end', () => {
    const cards = createSampleCards(2);
    let onEndCalled = false;

    const initialState = CardNav.make(cards, {
      onEnd: () => {
        onEndCalled = true;
      },
    });

    const state1 = Effect.runSync(CardNav.next(initialState));
    const state2 = Effect.runSync(CardNav.next(state1));

    expect(onEndCalled).toBe(true);
    expect(Option.getOrNull(CardNav.getCurrentCard(state2))?.id).toBe('2');
  });

  test('should emit events', () => {
    const cards = createSampleCards(3);
    const events: CardNav.CardEvent[] = [];

    const initialState = CardNav.make(cards, {
      onEvent: (event) => events.push(event),
    });

    Effect.runSync(CardNav.next(initialState));

    expect(events).toHaveLength(1);
    expect(events[0]._tag).toBe('next');
  });
});

describe('CardNavigator - previous()', () => {
  test('should move to previous card', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state1 = Effect.runSync(CardNav.next(initialState));
    const state2 = Effect.runSync(CardNav.previous(state1));

    expect(Option.getOrNull(CardNav.getCurrentCard(state2))).toEqual(cards[0]);
  });

  test('should stay at start when calling previous', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.previous(initialState));

    expect(Option.getOrNull(CardNav.getCurrentCard(state))).toEqual(cards[0]);
  });
});

describe('CardNavigator - dismiss()', () => {
  test('should remove current card', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.dismiss(initialState));

    expect(CardNav.getSize(state)).toBe(2);
    expect(CardNav.toArray(state)).toHaveLength(2);
  });

  test('should move to next card after removal', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.dismiss(initialState));

    expect(Option.getOrNull(CardNav.getCurrentCard(state))?.id).toBe('2');
  });

  test('should handle removing only card', () => {
    const cards = createSampleCards(1);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.dismiss(initialState));

    expect(Option.isNone(CardNav.getCurrentCard(state))).toBe(true);
    expect(CardNav.isEmpty(state)).toBe(true);
    expect(CardNav.getSize(state)).toBe(0);
  });
});

describe('CardNavigator - addToCart()', () => {
  test('should remove current card', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.addToCart(initialState));

    expect(CardNav.getSize(state)).toBe(2);
  });

  test('should emit addToCart event', () => {
    const cards = createSampleCards(3);
    const events: CardNav.CardEvent[] = [];

    const initialState = CardNav.make(cards, {
      onEvent: (event) => events.push(event),
    });

    Effect.runSync(CardNav.addToCart(initialState));

    const cartEvents = events.filter((e) => e._tag === 'addToCart');
    expect(cartEvents).toHaveLength(1);
  });
});

describe('CardNavigator - State Queries', () => {
  test('hasNext() should return true when next exists', () => {
    const cards = createSampleCards(3);
    const state = CardNav.make(cards);

    expect(CardNav.hasNext(state)).toBe(true);
  });

  test('hasNext() should return false at end', () => {
    const cards = createSampleCards(2);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.next(initialState));

    expect(CardNav.hasNext(state)).toBe(false);
  });

  test('hasPrevious() should return true when prev exists', () => {
    const cards = createSampleCards(3);
    const initialState = CardNav.make(cards);

    const state = Effect.runSync(CardNav.next(initialState));

    expect(CardNav.hasPrevious(state)).toBe(true);
  });

  test('hasPrevious() should return false at start', () => {
    const cards = createSampleCards(3);
    const state = CardNav.make(cards);

    expect(CardNav.hasPrevious(state)).toBe(false);
  });

  test('reset() should return to first card', () => {
    const cards = createSampleCards(5);
    const initialState = CardNav.make(cards);

    const state1 = Effect.runSync(CardNav.next(initialState));
    const state2 = Effect.runSync(CardNav.next(state1));
    const resetState = CardNav.reset(state2);

    expect(Option.getOrNull(CardNav.getCurrentCard(resetState))?.id).toBe('1');
  });

  test('toArray() should convert list to array', () => {
    const cards = createSampleCards(3);
    const state = CardNav.make(cards);

    const array = CardNav.toArray(state);

    expect(array).toHaveLength(3);
    expect(array[0]).toEqual(cards[0]);
  });
});

describe('CardNavigator - Complex Flows', () => {
  test('should handle mixed operations', () => {
    const cards = createSampleCards(5);
    const initialState = CardNav.make(cards);

    const state1 = Effect.runSync(CardNav.next(initialState));
    const state2 = Effect.runSync(CardNav.dismiss(state1));
    const state3 = Effect.runSync(CardNav.previous(state2));
    const state4 = Effect.runSync(CardNav.addToCart(state3));
    const state5 = Effect.runSync(CardNav.next(state4));

    expect(CardNav.getSize(state5)).toBe(3);
    expect(Option.getOrNull(CardNav.getCurrentCard(state5))?.id).toBe('4');
  });
});
