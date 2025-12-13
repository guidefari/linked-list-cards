import { describe, test, expect } from 'bun:test';
import { CardNavigator } from '../src/CardNavigatorClass.js';
import type { Card, CardEvent } from '../src/types';

const createProductCards = (): Card[] => [
  {
    id: '1',
    name: 'Laptop',
    price: 999.99,
    imageUrl: 'https://example.com/laptop.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '2',
    name: 'Mouse',
    price: 29.99,
    imageUrl: 'https://example.com/mouse.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '3',
    name: 'Keyboard',
    price: 79.99,
    imageUrl: 'https://example.com/keyboard.jpg',
    category: 'Electronics',
    inStock: false,
  },
  {
    id: '4',
    name: 'Monitor',
    price: 299.99,
    imageUrl: 'https://example.com/monitor.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '5',
    name: 'Webcam',
    price: 89.99,
    imageUrl: 'https://example.com/webcam.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '6',
    name: 'Headset',
    price: 149.99,
    imageUrl: 'https://example.com/headset.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '7',
    name: 'USB Hub',
    price: 39.99,
    imageUrl: 'https://example.com/hub.jpg',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '8',
    name: 'Desk Pad',
    price: 24.99,
    imageUrl: 'https://example.com/pad.jpg',
    category: 'Accessories',
    inStock: true,
  },
  {
    id: '9',
    name: 'Cable Organizer',
    price: 14.99,
    imageUrl: 'https://example.com/organizer.jpg',
    category: 'Accessories',
    inStock: true,
  },
  {
    id: '10',
    name: 'Phone Stand',
    price: 19.99,
    imageUrl: 'https://example.com/stand.jpg',
    category: 'Accessories',
    inStock: true,
  },
];

describe('CardNavigator Integration Tests', () => {
  test('user swipes through all cards and reaches end', () => {
    let onEndCalled = false;
    const events: CardEvent[] = [];

    const cards = createProductCards();
    const navigator = new CardNavigator(cards, {
      onEnd: () => {
        onEndCalled = true;
      },
      onEvent: (event) => events.push(event),
    });

    expect(navigator.getCurrentCard()?.name).toBe('Laptop');

    for (let i = 0; i < 9; i++) {
      navigator.next();
    }

    expect(navigator.getCurrentCard()?.name).toBe('Phone Stand');
    expect(onEndCalled).toBe(false);

    const result = navigator.next();

    expect(result).toBeNull();
    expect(onEndCalled).toBe(true);
    expect(navigator.getCurrentCard()?.name).toBe('Phone Stand');

    const nextEvents = events.filter((e) => e.type === 'next');
    expect(nextEvents).toHaveLength(9);

    const endEvents = events.filter((e) => e.type === 'end');
    expect(endEvents).toHaveLength(1);
  });

  test('user dismisses several cards then navigates', () => {
    const cards = createProductCards();
    const navigator = new CardNavigator(cards);

    expect(navigator.getSize()).toBe(10);

    navigator.dismiss();
    expect(navigator.getCurrentCard()?.name).toBe('Mouse');
    expect(navigator.getSize()).toBe(9);

    navigator.next();
    navigator.dismiss();
    expect(navigator.getCurrentCard()?.name).toBe('Monitor');
    expect(navigator.getSize()).toBe(8);

    navigator.next();
    navigator.dismiss();
    expect(navigator.getCurrentCard()?.name).toBe('Headset');
    expect(navigator.getSize()).toBe(7);

    navigator.previous();
    expect(navigator.getCurrentCard()?.name).toBe('Monitor');

    navigator.next();
    expect(navigator.getCurrentCard()?.name).toBe('Headset');

    const remainingCards = navigator.toArray();
    expect(remainingCards).toHaveLength(7);
    expect(remainingCards.map((c) => c.name)).not.toContain('Laptop');
    expect(remainingCards.map((c) => c.name)).not.toContain('Keyboard');
    expect(remainingCards.map((c) => c.name)).not.toContain('Webcam');
  });

  test('user adds items to cart and dismisses others', () => {
    const cards = createProductCards();
    const cart: Card[] = [];
    const dismissed: Card[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => {
        if (event.type === 'addToCart') {
          cart.push(event.card);
        } else if (event.type === 'dismiss') {
          dismissed.push(event.card);
        }
      },
    });

    navigator.addToCart();
    expect(cart).toHaveLength(1);
    expect(cart[0].name).toBe('Laptop');

    navigator.next();
    navigator.addToCart();
    expect(cart).toHaveLength(2);

    navigator.dismiss();
    expect(dismissed).toHaveLength(1);

    navigator.next();
    navigator.addToCart();

    expect(cart).toHaveLength(3);
    expect(dismissed).toHaveLength(1);
    expect(navigator.getSize()).toBe(6);

    const cartTotal = cart.reduce((sum, card) => sum + card.price, 0);
    expect(cartTotal).toBeGreaterThan(0);

    expect(navigator.hasNext()).toBe(true);
    navigator.next();
    expect(navigator.getCurrentCard()).not.toBeNull();
  });

  test('user dismisses last card in list', () => {
    const cards = createProductCards();
    const navigator = new CardNavigator(cards);

    while (navigator.hasNext()) {
      navigator.next();
    }

    expect(navigator.getCurrentCard()?.name).toBe('Phone Stand');
    expect(navigator.hasNext()).toBe(false);

    navigator.dismiss();

    expect(navigator.getCurrentCard()?.name).toBe('Cable Organizer');
    expect(navigator.getSize()).toBe(9);
    expect(navigator.hasNext()).toBe(false);
  });

  test('user empties entire list', () => {
    const cards = createProductCards();
    const navigator = new CardNavigator(cards);

    const initialSize = navigator.getSize();
    expect(initialSize).toBe(10);

    for (let i = 0; i < initialSize; i++) {
      navigator.dismiss();
    }

    expect(navigator.isEmpty()).toBe(true);
    expect(navigator.getSize()).toBe(0);
    expect(navigator.getCurrentCard()).toBeNull();
    expect(navigator.hasNext()).toBe(false);
    expect(navigator.hasPrevious()).toBe(false);

    const result = navigator.next();
    expect(result).toBeNull();
  });

  test('event listener receives all events in correct order', () => {
    const cards = createProductCards().slice(0, 5);
    const events: CardEvent[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => events.push(event),
    });

    navigator.next();
    navigator.previous();
    navigator.dismiss();
    navigator.addToCart();
    navigator.next();

    expect(events).toHaveLength(5);
    expect(events[0].type).toBe('next');
    expect(events[1].type).toBe('previous');
    expect(events[2].type).toBe('dismiss');
    expect(events[3].type).toBe('addToCart');
    expect(events[4].type).toBe('next');

    expect(events[0].type === 'next' && events[0].card.name).toBe('Mouse');
    expect(events[1].type === 'previous' && events[1].card.name).toBe('Laptop');
    expect(events[2].type === 'dismiss' && events[2].card.name).toBe('Laptop');
    expect(events[3].type === 'addToCart' && events[3].card.name).toBe('Mouse');
    expect(events[4].type === 'next' && events[4].card.name).toBe('Monitor');
  });

  test('complex user journey with mixed operations', () => {
    const cards = createProductCards();
    const cart: Card[] = [];
    let reachedEnd = false;

    const navigator = new CardNavigator(cards, {
      onEnd: () => {
        reachedEnd = true;
      },
      onEvent: (event) => {
        if (event.type === 'addToCart') {
          cart.push(event.card);
        }
      },
    });

    navigator.next();
    navigator.next();
    navigator.addToCart();
    expect(cart[0].name).toBe('Keyboard');

    navigator.previous();
    navigator.dismiss();

    navigator.next();
    navigator.next();
    navigator.addToCart();
    expect(cart[1].name).toBe('Headset');

    for (let i = 0; i < 10; i++) {
      if (navigator.hasNext()) {
        navigator.next();
      }
    }

    navigator.next();

    expect(reachedEnd).toBe(true);

    expect(navigator.getSize()).toBe(7);
    expect(cart).toHaveLength(2);

    const finalCards = navigator.toArray();
    expect(finalCards).toHaveLength(7);
  });

  test('reset functionality during user journey', () => {
    const cards = createProductCards().slice(0, 5);
    const navigator = new CardNavigator(cards);

    navigator.next();
    navigator.next();
    expect(navigator.getCurrentCard()?.name).toBe('Keyboard');

    navigator.reset();
    expect(navigator.getCurrentCard()?.name).toBe('Laptop');

    navigator.dismiss();
    expect(navigator.getCurrentCard()?.name).toBe('Mouse');

    navigator.reset();
    expect(navigator.getCurrentCard()?.name).toBe('Mouse');
  });

  test('shopping cart workflow with price calculation', () => {
    const cards = createProductCards();
    const cart: Card[] = [];

    const navigator = new CardNavigator(cards, {
      onEvent: (event) => {
        if (event.type === 'addToCart') {
          cart.push(event.card);
        }
      },
    });

    navigator.addToCart();
    navigator.next();
    navigator.dismiss();
    navigator.addToCart();
    navigator.next();
    navigator.next();
    navigator.addToCart();

    expect(cart).toHaveLength(3);
    expect(cart.map((c) => c.name)).toEqual(['Laptop', 'Monitor', 'USB Hub']);

    const subtotal = cart.reduce((sum, card) => sum + card.price, 0);
    expect(subtotal).toBe(999.99 + 299.99 + 39.99);

    const inStockItems = cart.filter((c) => c.inStock);
    const outOfStockItems = cart.filter((c) => !c.inStock);

    expect(inStockItems).toHaveLength(3);
    expect(outOfStockItems).toHaveLength(0);
  });
});
