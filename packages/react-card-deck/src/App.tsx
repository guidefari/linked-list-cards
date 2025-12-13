import { useState, useEffect } from 'react'
import './App.css'

import { CardNavigatorClass, Card, CardEvent } from 'linked-list-cards'
import SwipeCard from './components/SwipeCard'

const sampleCards = [
  new Card({
    id: "1",
    name: "Wireless Headphones",
    price: 79.99,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    description: "Premium noise-canceling headphones with 30-hour battery life",
    category: "Electronics",
    inStock: true,
  }),
  new Card({
    id: "2",
    name: "Coffee Maker",
    price: 49.99,
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop",
    description: "Programmable coffee maker with thermal carafe",
    category: "Home",
    inStock: true,
  }),
  new Card({
    id: "3",
    name: "Running Shoes",
    price: 89.99,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop",
    description: "Lightweight running shoes with advanced cushioning",
    category: "Sports",
    inStock: false,
  }),
  new Card({
    id: "4",
    name: "Yoga Mat",
    price: 29.99,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=300&fit=crop",
    description: "Non-slip yoga mat with carrying strap",
    category: "Sports",
    inStock: true,
  }),
  new Card({
    id: "5",
    name: "Smartwatch",
    price: 199.99,
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop",
    description: "Fitness tracking smartwatch with heart rate monitor",
    category: "Electronics",
    inStock: true,
  }),
]

function App() {
  const [navigator, setNavigator] = useState<CardNavigatorClass | null>(null)
  const [currentCard, setCurrentCard] = useState<Card | null>(null)
  const [upcomingCards, setUpcomingCards] = useState<Card[]>([])
  const [cart, setCart] = useState<Card[]>([])
  const [dismissed, setDismissed] = useState<Card[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const getUpcomingCards = (nav: CardNavigatorClass): Card[] => {
    const allCards = nav.toArray()
    const current = nav.getCurrentCard()
    if (!current) return []

    const currentIndex = allCards.findIndex(c => c.id === current.id)
    if (currentIndex === -1) return []

    return allCards.slice(currentIndex + 1, currentIndex + 4)
  }

  useEffect(() => {
    console.log('Initializing card navigator...')
    const nav = new CardNavigatorClass(sampleCards, {
      onEvent: (event: CardEvent) => {
        console.log('Event:', event)
        if (event.type === "addToCart") {
          setCart(prev => [...prev, event.card])
        } else if (event.type === "dismiss") {
          setDismissed(prev => [...prev, event.card])
        }
      },
    })

    setNavigator(nav)
    setCurrentCard(nav.getCurrentCard())
    setUpcomingCards(getUpcomingCards(nav))
    setIsLoading(false)
    console.log('Card navigator initialized')
  }, [])

  const updateCards = (nav: CardNavigatorClass) => {
    setCurrentCard(nav.getCurrentCard())
    setUpcomingCards(getUpcomingCards(nav))
  }

  const handleSwipeLeft = () => {
    if (!navigator) return
    navigator.previous()
    updateCards(navigator)
  }

  const handleSwipeRight = () => {
    if (!navigator) return
    navigator.next()
    updateCards(navigator)
  }

  const handleSwipeUp = () => {
    if (!navigator) return
    navigator.dismiss()
    updateCards(navigator)
  }

  const handleSwipeDown = () => {
    if (!navigator) return
    navigator.addToCart()
    updateCards(navigator)
  }

  if (isLoading) {
    return <div style={{ padding: '20px', color: 'white' }}>Loading cards...</div>
  }

  return (
    <div style={{ padding: '20px', color: 'white', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Card Deck Navigator (Class Version)</h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '1.1rem' }}>
          <span>Cards remaining: {navigator ? navigator.getSize() : 0}</span>
          <span>Cart: {cart.length}</span>
          <span>Dismissed: {dismissed.length}</span>
        </div>
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '30px' }}>
        {currentCard ? (
          <div className="card-stack-container">
            <div className="card-stack">
              <div className="card-wrapper">
                <SwipeCard
                  card={currentCard}
                  onSwipeLeft={handleSwipeLeft}
                  onSwipeRight={handleSwipeRight}
                  onSwipeUp={handleSwipeUp}
                  onSwipeDown={handleSwipeDown}
                />
              </div>
              {upcomingCards.map((card, index) => (
                <div key={card.id} className="card-wrapper" style={{ pointerEvents: 'none' }}>
                  <div className="card">
                    <div className="card-image">
                      <img src={card.imageUrl} alt={card.name} />
                    </div>
                    <div className="card-content">
                      <h3>{card.name}</h3>
                      <p className="price">${card.price.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="no-cards">
            <h2>No more cards!</h2>
            <p>You've gone through all the cards.</p>
          </div>
        )}

        <div className="instructions">
          <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Controls:</p>
          <p style={{ margin: '10px 0', fontSize: '0.9rem', opacity: 0.9 }}>
            Drag the card or use arrow keys:
            <br />← Previous | → Next | ↑ Dismiss | ↓ Add to Cart
          </p>
        </div>
      </main>

      {(cart.length > 0 || dismissed.length > 0) && (
        <footer style={{ marginTop: '40px', display: 'flex', gap: '30px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {cart.length > 0 && (
            <div style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '15px', padding: '20px', minWidth: '300px' }}>
              <h3 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '1.2rem' }}>🛒 Cart ({cart.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {cart.map(card => (
                  <div key={card.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 255, 255, 0.1)', padding: '10px', borderRadius: '8px' }}>
                    <img src={card.imageUrl} alt={card.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                    <div>
                      <strong style={{ display: 'block', color: 'white', fontSize: '0.9rem' }}>{card.name}</strong>
                      <p style={{ margin: '2px 0 0 0', color: '#4caf50', fontSize: '0.8rem', fontWeight: 'bold' }}>${card.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dismissed.length > 0 && (
            <div style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '15px', padding: '20px', minWidth: '300px' }}>
              <h3 style={{ margin: '0 0 15px 0', color: 'white', fontSize: '1.2rem' }}>❌ Dismissed ({dismissed.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {dismissed.map(card => (
                  <div key={card.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255, 255, 255, 0.1)', padding: '10px', borderRadius: '8px' }}>
                    <img src={card.imageUrl} alt={card.name} style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />
                    <div>
                      <strong style={{ display: 'block', color: 'white', fontSize: '0.9rem' }}>{card.name}</strong>
                      <p style={{ margin: '2px 0 0 0', color: '#f44336', fontSize: '0.8rem', fontWeight: 'bold' }}>${card.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </footer>
      )}
    </div>
  )
}

export default App