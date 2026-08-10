'use client'

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'

import { useToast } from '@/hooks/use-toast'
import { CartItem, Dish } from '@/lib/types'

interface CartContextType {
  items: CartItem[]
  addItem: (dish: Dish) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  total: number
}

const CartContext = createContext<CartContextType>({
  items: [],
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  total: 0,
})

export const useCart = () => useContext(CartContext)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const { toast } = useToast()

  // Load cart from localStorage on component mount (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart)
          if (Array.isArray(parsed) && parsed.length > 0) {
            setItems(parsed)
          }
        } catch (e) {
          console.error('Failed to parse cart from localStorage:', e)
        }
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }, [items])

  const addItem = (dish: Dish) => {
    const existingItem = items.find((item) => item.id === dish.id)
    if (existingItem) {
      toast({
        title: 'Quantità aggiornata',
        description: `${dish.name} x${existingItem.quantity + 1}`,
      })
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      )
    } else {
      toast({
        title: 'Piatto aggiunto',
        description: dish.name,
      })
      setItems((prevItems) => [
        ...prevItems,
        {
          id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity: 1,
          image: dish.image,
        },
      ])
    }
  }

  const removeItem = (id: string) => {
    const itemToRemove = items.find((item) => item.id === id)
    if (itemToRemove) {
      toast({
        title: 'Piatto rimosso',
        description: itemToRemove.name,
      })
    }
    setItems((prevItems) => prevItems.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id)
      return
    }
    setItems((prevItems) =>
      prevItems.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }

  const clearCart = () => {
    setItems([])
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', '[]')
    }
    toast({
      title: 'Carrello svuotato',
      description: 'Tutti i piatti sono stati rimossi dal carrello',
    })
  }

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

