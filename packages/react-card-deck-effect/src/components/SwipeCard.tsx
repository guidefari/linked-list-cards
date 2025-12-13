import { useState, useRef, useEffect } from 'react'
import * as CardNav from 'linked-list-cards'

type CardType = CardNav.Card

interface SwipeCardProps {
  card: CardType
  onSwipeLeft: () => void
  onSwipeRight: () => void
  onSwipeUp: () => void
  onSwipeDown: () => void
}

const SwipeCard: React.FC<SwipeCardProps> = ({
  card,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)

  const SWIPE_THRESHOLD = 100

  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true)
    setStartPos({ x: clientX, y: clientY })
    setCurrentPos({ x: clientX, y: clientY })
  }

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging) return
    setCurrentPos({ x: clientX, y: clientY })
  }

  const handleEnd = () => {
    if (!isDragging) return

    const deltaX = currentPos.x - startPos.x
    const deltaY = currentPos.y - startPos.y

    const absDeltaX = Math.abs(deltaX)
    const absDeltaY = Math.abs(deltaY)

    // Determine the primary direction of the swipe
    if (absDeltaX > absDeltaY) {
      // Horizontal swipe
      if (absDeltaX > SWIPE_THRESHOLD) {
        if (deltaX > 0) {
          onSwipeRight() // Swipe right = next
        } else {
          onSwipeLeft() // Swipe left = previous
        }
      }
    } else {
      // Vertical swipe
      if (absDeltaY > SWIPE_THRESHOLD) {
        if (deltaY > 0) {
          onSwipeDown() // Swipe down = add to cart
        } else {
          onSwipeUp() // Swipe up = dismiss
        }
      }
    }

    setIsDragging(false)
    setCurrentPos({ x: 0, y: 0 })
  }

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    handleStart(e.clientX, e.clientY)
  }

  const handleMouseMove = (e: MouseEvent) => {
    handleMove(e.clientX, e.clientY)
  }

  const handleMouseUp = () => {
    handleEnd()
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    handleStart(touch.clientX, touch.clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = e.touches[0]
    handleMove(touch.clientX, touch.clientY)
  }

  const handleTouchEnd = () => {
    handleEnd()
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.addEventListener('touchmove', handleTouchMove as any, { passive: false })
      document.addEventListener('touchend', handleTouchEnd)

      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.removeEventListener('touchmove', handleTouchMove as any)
        document.removeEventListener('touchend', handleTouchEnd)
      }
    }
  }, [isDragging, currentPos])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onSwipeLeft()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onSwipeRight()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        onSwipeUp()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        onSwipeDown()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown])

  const transform = isDragging
    ? `translate(${currentPos.x - startPos.x}px, ${currentPos.y - startPos.y}px) rotate(${(currentPos.x - startPos.x) * 0.1}deg)`
    : 'translate(0px, 0px) rotate(0deg)'

  return (
    <div
      ref={cardRef}
      className="card"
      style={{
        transform,
        transition: isDragging ? 'none' : 'transform 0.3s ease-out',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <div className="card-image">
        <img src={card.imageUrl} alt={card.name} />
      </div>
      <div className="card-content">
        <h3>{card.name}</h3>
        <p className="price">${card.price.toFixed(2)}</p>
        {card.description && <p className="description">{card.description}</p>}
        {card.category && <span className="category">{card.category}</span>}
        {card.inStock !== undefined && (
          <span className={`stock ${card.inStock ? 'in-stock' : 'out-of-stock'}`}>
            {card.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        )}
      </div>
      <div className="swipe-hints">
        <div className="hint left">← Previous</div>
        <div className="hint right">Next →</div>
        <div className="hint up">↑ Dismiss</div>
        <div className="hint down">↓ Add to Cart</div>
      </div>
    </div>
  )
}

export default SwipeCard