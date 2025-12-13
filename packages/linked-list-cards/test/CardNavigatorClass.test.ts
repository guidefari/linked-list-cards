import { describe, test, expect } from 'bun:test';
import { CardNavigator } from '../src/CardNavigatorClass.js';
import type { Card, CardEvent } from '../src/types';

const createSampleCards = (count: number): Card[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `${i + 1}`,
    name: `Card ${i + 1}`,
    price: (i + 1) * 10,
    imageUrl: `https://example.com/card${i + 1}.jpg`,
    category: 'Test',
    inStock: true,
  }));
};

describe('CardNavigator - Constructor & Initialization', () => {
  test('should initialize with cards', () => {
    const cards = createSampleCards(5);
    const navigator = new CardNavigator(cards);

    expect(navigator.getCurrentCard()).toEqual(cards[0]);
    expect(navigator.getSize()).toBe(5);
    expect(navigator.isEmpty()).toBe(false);
  });

  test('should set first card as current', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    expect(navigator.getCurrentCard()?.id).toBe('1');
    expect(navigator.getCurrentCard()?.name).toBe('Card 1');
  });

  test('should track size correctly', () => {
    const cards = createSampleCards(10);
    const navigator = new CardNavigator(cards);

    expect(navigator.getSize()).toBe(10);
  });

  test('should handle empty array initialization', () => {
    const navigator = new CardNavigator([]);

    expect(navigator.getCurrentCard()).toBeNull();
    expect(navigator.getSize()).toBe(0);
    expect(navigator.isEmpty()).toBe(true);
  });

  test('should handle single card initialization', () => {
    const cards = createSampleCards(1);
    const navigator = new CardNavigator(cards);

    expect(navigator.getCurrentCard()).toEqual(cards[0]);
    expect(navigator.getSize()).toBe(1);
    expect(navigator.hasNext()).toBe(false);
    expect(navigator.hasPrevious()).toBe(false);
  });
});

describe('CardNavigator - next()', () => {
  test('should move to next card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    const nextCard = navigator.next();

    expect(nextCard).toEqual(cards[1]);
    expect(navigator.getCurrentCard()).toEqual(cards[1]);
  });

  test('should return null at end of list', () => {
    const cards = createSampleCards(2);
    const navigator = new CardNavigator(cards);

    navigator.next();
    const result = navigator.next();

    expect(result).toBeNull();
    expect(navigator.getCurrentCard()).toEqual(cards[1]);
  });

  test('should trigger onEnd callback at end', () => {
    const cards = createSampleCards(2);
    let onEndCalled = false;

    const navigator = new CardNavigator(cards, {
      onEnd: () => {
        onEndCalled = true;
      },
    });

    navigator.next();
    navigator.next();

    expect(onEndCalled).toBe(true);
  });

  test('should not wrap around to first card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.next();
    navigator.next();

    expect(navigator.getCurrentCard()?.id).toBe('3');
  });

  test('should emit next event', () => {
    const cards = createSampleCards(3);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.next();

    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('next');
    expect(events[0].type === 'next' && events[0].card).toEqual(cards[1]);
  });

  test('should emit end event when reaching end', () => {
    const cards = createSampleCards(2);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.next();
    navigator.next();

    const endEvent = events.find((e) => e.type === 'end');
    expect(endEvent).toBeDefined();
  });
});

describe('CardNavigator - previous()', () => {
  test('should move to previous card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.next();
    const prevCard = navigator.previous();

    expect(prevCard).toEqual(cards[0]);
    expect(navigator.getCurrentCard()).toEqual(cards[0]);
  });

  test('should return null at start', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    const result = navigator.previous();

    expect(result).toBeNull();
    expect(navigator.getCurrentCard()).toEqual(cards[0]);
  });

  test('should not wrap around to last card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.previous();

    expect(navigator.getCurrentCard()?.id).toBe('1');
  });

  test('should emit previous event', () => {
    const cards = createSampleCards(3);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.next();
    navigator.previous();

    const prevEvents = events.filter((e) => e.type === 'previous');
    expect(prevEvents).toHaveLength(1);
  });
});

describe('CardNavigator - dismiss()', () => {
  test('should remove current card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();

    expect(navigator.getSize()).toBe(2);
    expect(navigator.toArray()).toHaveLength(2);
  });

  test('should move to next card after removal', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();

    expect(navigator.getCurrentCard()?.id).toBe('2');
  });

  test('should move to previous if removing last card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.next();
    navigator.dismiss();

    expect(navigator.getCurrentCard()?.id).toBe('2');
  });

  test('should handle removing only card', () => {
    const cards = createSampleCards(1);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();

    expect(navigator.getCurrentCard()).toBeNull();
    expect(navigator.isEmpty()).toBe(true);
    expect(navigator.getSize()).toBe(0);
  });

  test('should update size correctly', () => {
    const cards = createSampleCards(5);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(4);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(3);
  });

  test('should emit dismiss event', () => {
    const cards = createSampleCards(3);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.dismiss();

    const dismissEvents = events.filter((e) => e.type === 'dismiss');
    expect(dismissEvents).toHaveLength(1);
    expect(dismissEvents[0].type === 'dismiss' && dismissEvents[0].card.id).toBe('1');
  });

  test('should handle dismissing middle card', () => {
    const cards = createSampleCards(5);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.next();
    navigator.dismiss();

    expect(navigator.getCurrentCard()?.id).toBe('4');
    expect(navigator.getSize()).toBe(4);
  });
});

describe('CardNavigator - addToCart()', () => {
  test('should remove current card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.addToCart();

    expect(navigator.getSize()).toBe(2);
  });

  test('should move to next card after removal', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.addToCart();

    expect(navigator.getCurrentCard()?.id).toBe('2');
  });

  test('should emit addToCart event', () => {
    const cards = createSampleCards(3);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.addToCart();

    const cartEvents = events.filter((e) => e.type === 'addToCart');
    expect(cartEvents).toHaveLength(1);
    expect(cartEvents[0].type === 'addToCart' && cartEvents[0].card.id).toBe('1');
  });

  test('should handle adding last card to cart', () => {
    const cards = createSampleCards(2);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.addToCart();

    expect(navigator.getCurrentCard()?.id).toBe('1');
    expect(navigator.getSize()).toBe(1);
  });
});

describe('CardNavigator - State Queries', () => {
  test('getCurrentCard() should return current card', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    expect(navigator.getCurrentCard()).toEqual(cards[0]);
  });

  test('hasNext() should return true when next exists', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    expect(navigator.hasNext()).toBe(true);
  });

  test('hasNext() should return false at end', () => {
    const cards = createSampleCards(2);
    const navigator = new CardNavigator(cards);

    navigator.next();

    expect(navigator.hasNext()).toBe(false);
  });

  test('hasPrevious() should return true when prev exists', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.next();

    expect(navigator.hasPrevious()).toBe(true);
  });

  test('hasPrevious() should return false at start', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    expect(navigator.hasPrevious()).toBe(false);
  });

  test('getSize() should return current size', () => {
    const cards = createSampleCards(7);
    const navigator = new CardNavigator(cards);

    expect(navigator.getSize()).toBe(7);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(6);
  });

  test('isEmpty() should return true when empty', () => {
    const cards = createSampleCards(1);
    const navigator = new CardNavigator(cards);

    expect(navigator.isEmpty()).toBe(false);

    navigator.dismiss();

    expect(navigator.isEmpty()).toBe(true);
  });
});

describe('CardNavigator - Edge Cases', () => {
  test('should handle empty list operations', () => {
    const navigator = new CardNavigator([]);

    expect(navigator.next()).toBeNull();
    expect(navigator.previous()).toBeNull();
    expect(navigator.dismiss()).toBeNull();
    expect(navigator.addToCart()).toBeNull();
    expect(navigator.getCurrentCard()).toBeNull();
  });

  test('should handle single card list', () => {
    const cards = createSampleCards(1);
    const navigator = new CardNavigator(cards);

    expect(navigator.hasNext()).toBe(false);
    expect(navigator.hasPrevious()).toBe(false);
    expect(navigator.next()).toBeNull();
    expect(navigator.previous()).toBeNull();
  });

  test('should handle removing all cards sequentially', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(2);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(1);

    navigator.dismiss();
    expect(navigator.getSize()).toBe(0);
    expect(navigator.isEmpty()).toBe(true);
  });

  test('reset() should return to first card', () => {
    const cards = createSampleCards(5);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.next();
    navigator.reset();

    expect(navigator.getCurrentCard()?.id).toBe('1');
  });

  test('toArray() should convert list to array', () => {
    const cards = createSampleCards(3);
    const navigator = new CardNavigator(cards);

    const array = navigator.toArray();

    expect(array).toHaveLength(3);
    expect(array[0]).toEqual(cards[0]);
    expect(array[1]).toEqual(cards[1]);
    expect(array[2]).toEqual(cards[2]);
  });

  test('toArray() should reflect removals', () => {
    const cards = createSampleCards(4);
    const navigator = new CardNavigator(cards);

    navigator.dismiss();
    const array = navigator.toArray();

    expect(array).toHaveLength(3);
    expect(array[0].id).toBe('2');
  });

  test('should maintain integrity after mixed operations', () => {
    const cards = createSampleCards(5);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.dismiss();
    navigator.previous();
    navigator.addToCart();
    navigator.next();

    expect(navigator.getSize()).toBe(3);
    expect(navigator.getCurrentCard()?.id).toBe('4');
  });
});
