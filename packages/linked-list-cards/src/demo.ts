import { CardNavigator } from './CardNavigatorClass.js';
import type { Card, CardEvent } from './types.js';

const sampleCards: Card[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 79.99,
    imageUrl: 'https://example.com/headphones.jpg',
    description: 'Premium noise-canceling headphones',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '2',
    name: 'Coffee Maker',
    price: 49.99,
    imageUrl: 'https://example.com/coffee.jpg',
    description: 'Programmable coffee maker with timer',
    category: 'Home',
    inStock: true,
  },
  {
    id: '3',
    name: 'Running Shoes',
    price: 89.99,
    imageUrl: 'https://example.com/shoes.jpg',
    description: 'Lightweight running shoes',
    category: 'Sports',
    inStock: false,
  },
  {
    id: '4',
    name: 'Yoga Mat',
    price: 29.99,
    imageUrl: 'https://example.com/yoga.jpg',
    description: 'Non-slip yoga mat',
    category: 'Sports',
    inStock: true,
  },
  {
    id: '5',
    name: 'Smartwatch',
    price: 199.99,
    imageUrl: 'https://example.com/watch.jpg',
    description: 'Fitness tracking smartwatch',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '6',
    name: 'Backpack',
    price: 59.99,
    imageUrl: 'https://example.com/backpack.jpg',
    description: 'Water-resistant laptop backpack',
    category: 'Accessories',
    inStock: true,
  },
  {
    id: '7',
    name: 'Water Bottle',
    price: 19.99,
    imageUrl: 'https://example.com/bottle.jpg',
    description: 'Insulated stainless steel water bottle',
    category: 'Accessories',
    inStock: true,
  },
  {
    id: '8',
    name: 'Desk Lamp',
    price: 39.99,
    imageUrl: 'https://example.com/lamp.jpg',
    description: 'LED desk lamp with adjustable brightness',
    category: 'Home',
    inStock: true,
  },
  {
    id: '9',
    name: 'Bluetooth Speaker',
    price: 69.99,
    imageUrl: 'https://example.com/speaker.jpg',
    description: 'Portable waterproof speaker',
    category: 'Electronics',
    inStock: true,
  },
  {
    id: '10',
    name: 'Notebook Set',
    price: 14.99,
    imageUrl: 'https://example.com/notebooks.jpg',
    description: 'Set of 3 lined notebooks',
    category: 'Stationery',
    inStock: true,
  },
];

const cart: Card[] = [];
const dismissed: Card[] = [];

const navigator = new CardNavigator(sampleCards, {
  onEnd: () => {
    console.log('\n🎉 You reached the end! No more cards to show.');
    console.log(`📊 Final stats: ${cart.length} items in cart, ${dismissed.length} dismissed`);
  },
  onEvent: (event: CardEvent) => {
    if (event.type === 'addToCart') {
      console.log(`🛒 Added to cart: ${event.card.name} ($${event.card.price})`);
    } else if (event.type === 'dismiss') {
      console.log(`❌ Dismissed: ${event.card.name}`);
    }
  },
});

console.log('=== Card Navigator Demo ===\n');
console.log(`Starting with ${navigator.getSize()} cards\n`);

console.log('📱 Current card:', navigator.getCurrentCard()?.name);
console.log(`   Price: $${navigator.getCurrentCard()?.price}`);
console.log(`   Category: ${navigator.getCurrentCard()?.category}\n`);

console.log('➡️  Moving to next card...');
navigator.next();
console.log('📱 Current card:', navigator.getCurrentCard()?.name);
console.log(`   Price: $${navigator.getCurrentCard()?.price}\n`);

console.log('❌ Dismissing current card...');
const currentCard = navigator.getCurrentCard();
if (currentCard) {
  dismissed.push(currentCard);
}
navigator.dismiss();
console.log('📱 After dismiss, current card:', navigator.getCurrentCard()?.name);
console.log(`   Remaining cards: ${navigator.getSize()}\n`);

console.log('🛒 Adding current card to cart...');
const cardToAdd = navigator.getCurrentCard();
if (cardToAdd) {
  cart.push(cardToAdd);
}
navigator.addToCart();
console.log('📱 After add to cart, current card:', navigator.getCurrentCard()?.name);
console.log(`   Remaining cards: ${navigator.getSize()}\n`);

console.log('⬅️  Moving to previous card...');
navigator.previous();
console.log('📱 Current card:', navigator.getCurrentCard()?.name, '\n');

console.log('➡️  Moving forward again...');
navigator.next();
console.log('📱 Current card:', navigator.getCurrentCard()?.name, '\n');

console.log('🚀 Fast-forwarding through remaining cards...');
let count = 0;
while (navigator.hasNext() && count < 20) {
  navigator.next();
  count++;
}

console.log('\n📊 Summary:');
console.log(`   Cards in cart: ${cart.length}`);
console.log(`   Dismissed cards: ${dismissed.length}`);
console.log(`   Remaining cards: ${navigator.getSize()}`);
console.log(`   List empty: ${navigator.isEmpty()}`);

if (cart.length > 0) {
  console.log('\n🛒 Shopping Cart:');
  cart.forEach((card, index) => {
    console.log(`   ${index + 1}. ${card.name} - $${card.price}`);
  });
}
