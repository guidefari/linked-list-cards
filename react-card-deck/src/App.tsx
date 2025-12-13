import { useState, useEffect } from 'react'
import { Effect, Option } from 'effect'
import './App.css'

// Import directly from source for now
import { CardNavigator, Card, CardEvent } from '../../src/index.js'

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
]

function App() {
  const [navigatorState, setNavigatorState] = useState<any>(null)
  const [currentCard, setCurrentCard] = useState<any>(null)
  const [cart, setCart] = useState<any[]>([])
  const [dismissed, setDismissed] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    console.log('Initializing card navigator...')
    const state = CardNavigator.make(sampleCards, {
      onEvent: (event: CardEvent) => {
        console.log('Event:', event)
        if (event._tag === "addToCart") {
          setCart(prev => [...prev, event.card])
        } else if (event._tag === "dismiss") {
          setDismissed(prev => [...prev, event.card])
        }
      },
    })

    setNavigatorState(state)
    const card = Option.getOrNull(CardNavigator.getCurrentCard(state))
    setCurrentCard(card)
    setIsLoading(false)
    console.log('Card navigator initialized')
  }, [])

  const handleSwipeLeft = () => {
    if (!navigatorState) return
    const newState = Effect.runSync(CardNavigator.previous(navigatorState))
    setNavigatorState(newState)
    const card = Option.getOrNull(CardNavigator.getCurrentCard(newState))
    setCurrentCard(card)
  }

  const handleSwipeRight = () => {
    if (!navigatorState) return
    const newState = Effect.runSync(CardNavigator.next(navigatorState))
    setNavigatorState(newState)
    const card = Option.getOrNull(CardNavigator.getCurrentCard(newState))
    setCurrentCard(card)
  }

  const handleSwipeUp = () => {
    if (!navigatorState) return
    const newState = Effect.runSync(CardNavigator.dismiss(navigatorState))
    setNavigatorState(newState)
    const card = Option.getOrNull(CardNavigator.getCurrentCard(newState))
    setCurrentCard(card)
  }

  const handleSwipeDown = () => {
    if (!navigatorState) return
    const newState = Effect.runSync(CardNavigator.addToCart(navigatorState))
    setNavigatorState(newState)
    const card = Option.getOrNull(CardNavigator.getCurrentCard(newState))
    setCurrentCard(card)
  }

  if (isLoading) {
    return <div style={{ padding: '20px', color: 'white' }}>Loading cards...</div>
  }

  return (
    <div style={{ padding: '20px', color: 'white', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Card Deck Navigator (Effect Version)</h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '1.1rem' }}>
          <span>Cards remaining: {navigatorState ? CardNavigator.getSize(navigatorState) : 0}</span>
          <span>Cart: {cart.length}</span>
          <span>Dismissed: {dismissed.length}</span>
        </div>
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '30px' }}>
        {currentCard ? (
          <div style={{
            width: '350px',
            height: '500px',
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
            overflow: 'hidden',
            position: 'relative',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ width: '100%', height: '250px', overflow: 'hidden' }}>
              <img src={currentCard.imageUrl} alt={currentCard.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.5rem', color: '#333' }}>{currentCard.name}</h3>
                <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#2e7d32', margin: '0 0 10px 0' }}>${currentCard.price.toFixed(2)}</p>
                {currentCard.description && <p style={{ color: '#666', margin: '0 0 10px 0', lineHeight: '1.4' }}>{currentCard.description}</p>}
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {currentCard.category && <span style={{
                  background: '#e3f2fd',
                  color: '#1976d2',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  fontWeight: '500'
                }}>{currentCard.category}</span>}
                {currentCard.inStock !== undefined && <span style={{
                  background: currentCard.inStock ? '#e8f5e8' : '#ffebee',
                  color: currentCard.inStock ? '#2e7d32' : '#c62828',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  fontWeight: '500'
                }}>{currentCard.inStock ? 'In Stock' : 'Out of Stock'}</span>}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'white', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '15px', padding: '40px' }}>
            <h2 style={{ margin: '0 0 10px 0', fontSize: '2rem' }}>No more cards!</h2>
            <p style={{ margin: 0, opacity: 0.8 }}>You've gone through all the cards.</p>
          </div>
        )}

        <div style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderRadius: '15px', padding: '20px', maxWidth: '400px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Controls:</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
            <button onClick={handleSwipeLeft} style={{ padding: '10px', border: 'none', borderRadius: '8px', background: '#2196f3', color: 'white', cursor: 'pointer' }}>← Previous</button>
            <button onClick={handleSwipeRight} style={{ padding: '10px', border: 'none', borderRadius: '8px', background: '#2196f3', color: 'white', cursor: 'pointer' }}>Next →</button>
            <button onClick={handleSwipeUp} style={{ padding: '10px', border: 'none', borderRadius: '8px', background: '#f44336', color: 'white', cursor: 'pointer' }}>↑ Dismiss</button>
            <button onClick={handleSwipeDown} style={{ padding: '10px', border: 'none', borderRadius: '8px', background: '#4caf50', color: 'white', cursor: 'pointer' }}>↓ Add to Cart</button>
          </div>
          <p style={{ margin: '10px 0 0 0', fontSize: '0.8rem', opacity: 0.8 }}>Or use arrow keys for keyboard navigation</p>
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