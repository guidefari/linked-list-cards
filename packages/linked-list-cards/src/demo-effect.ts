import { Effect, Option, pipe } from "effect"
import * as CardNav from "./CardNavigator.js"

const sampleCards = [
  new CardNav.Card({
    id: "1",
    name: "Wireless Headphones",
    price: 79.99,
    imageUrl: "https://example.com/headphones.jpg",
    description: "Premium noise-canceling headphones",
    category: "Electronics",
    inStock: true,
  }),
  new CardNav.Card({
    id: "2",
    name: "Coffee Maker",
    price: 49.99,
    imageUrl: "https://example.com/coffee.jpg",
    description: "Programmable coffee maker with timer",
    category: "Home",
    inStock: true,
  }),
  new CardNav.Card({
    id: "3",
    name: "Running Shoes",
    price: 89.99,
    imageUrl: "https://example.com/shoes.jpg",
    description: "Lightweight running shoes",
    category: "Sports",
    inStock: false,
  }),
  new CardNav.Card({
    id: "4",
    name: "Yoga Mat",
    price: 29.99,
    imageUrl: "https://example.com/yoga.jpg",
    description: "Non-slip yoga mat",
    category: "Sports",
    inStock: true,
  }),
  new CardNav.Card({
    id: "5",
    name: "Smartwatch",
    price: 199.99,
    imageUrl: "https://example.com/watch.jpg",
    description: "Fitness tracking smartwatch",
    category: "Electronics",
    inStock: true,
  }),
]

const cart: CardNav.Card[] = []
const dismissed: CardNav.Card[] = []

const program = Effect.gen(function* () {
  console.log("=== Effect-Based Card Navigator Demo ===\n")

  const initialState = CardNav.make(sampleCards, {
    onEnd: () => {
      console.log("\n🎉 You reached the end! No more cards to show.")
      console.log(`📊 Final stats: ${cart.length} items in cart, ${dismissed.length} dismissed`)
    },
    onEvent: (event) => {
      if (event._tag === "addToCart") {
        console.log(`🛒 Added to cart: ${event.card.name} ($${event.card.price})`)
      } else if (event._tag === "dismiss") {
        console.log(`❌ Dismissed: ${event.card.name}`)
      }
    },
  })

  console.log(`Starting with ${CardNav.getSize(initialState)} cards\n`)

  pipe(
    CardNav.getCurrentCard(initialState),
    Option.match({
      onNone: () => console.log("No cards available"),
      onSome: (card) => {
        console.log("📱 Current card:", card.name)
        console.log(`   Price: $${card.price}`)
        console.log(`   Category: ${card.category}\n`)
      },
    })
  )

  console.log("➡️  Moving to next card...")
  let state = yield* CardNav.next(initialState)

  pipe(
    CardNav.getCurrentCard(state),
    Option.match({
      onNone: () => {},
      onSome: (card) => {
        console.log("📱 Current card:", card.name)
        console.log(`   Price: $${card.price}\n`)
      },
    })
  )

  console.log("❌ Dismissing current card...")
  pipe(
    CardNav.getCurrentCard(state),
    Option.match({
      onNone: () => {},
      onSome: (card) => dismissed.push(card),
    })
  )
  state = yield* CardNav.dismiss(state)

  console.log("📱 After dismiss, current card:", Option.getOrNull(CardNav.getCurrentCard(state))?.name)
  console.log(`   Remaining cards: ${CardNav.getSize(state)}\n`)

  console.log("🛒 Adding current card to cart...")
  pipe(
    CardNav.getCurrentCard(state),
    Option.match({
      onNone: () => {},
      onSome: (card) => cart.push(card),
    })
  )
  state = yield* CardNav.addToCart(state)

  console.log("📱 After add to cart, current card:", Option.getOrNull(CardNav.getCurrentCard(state))?.name)
  console.log(`   Remaining cards: ${CardNav.getSize(state)}\n`)

  console.log("⬅️  Moving to previous card...")
  state = yield* CardNav.previous(state)
  console.log("📱 Current card:", Option.getOrNull(CardNav.getCurrentCard(state))?.name, "\n")

  console.log("➡️  Moving forward again...")
  state = yield* CardNav.next(state)
  console.log("📱 Current card:", Option.getOrNull(CardNav.getCurrentCard(state))?.name, "\n")

  console.log("🚀 Fast-forwarding through remaining cards...")
  while (CardNav.hasNext(state)) {
    state = yield* CardNav.next(state)
  }

  console.log("\n📊 Summary:")
  console.log(`   Cards in cart: ${cart.length}`)
  console.log(`   Dismissed cards: ${dismissed.length}`)
  console.log(`   Remaining cards: ${CardNav.getSize(state)}`)
  console.log(`   List empty: ${CardNav.isEmpty(state)}`)

  if (cart.length > 0) {
    console.log("\n🛒 Shopping Cart:")
    cart.forEach((card, index) => {
      console.log(`   ${index + 1}. ${card.name} - $${card.price}`)
    })
  }
})

Effect.runSync(program)
