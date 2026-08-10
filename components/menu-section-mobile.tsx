'use client'

import axios from 'axios'
import { Minus, Plus } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useState } from 'react'

import { useCart } from '@/lib/cart-context'
import { Dish, DishCategories, DishCategory } from '@/lib/types'
import { sortDishesByAvailabilityAndDate } from '@/lib/utils'

const DishCard = dynamic(
  () => import('./dish-card').then((mod) => ({ default: mod.DishCard })),
  {
    loading: () => (
      <div className='h-48 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-lg'></div>
    ),
  }
)

interface DishCompactRowProps {
  dish: Dish
  qty: number
  addItem: (dish: Dish) => void
  updateQuantity: (id: string, quantity: number) => void
}

function DishCompactRow({
  dish,
  qty,
  addItem,
  updateQuantity,
}: DishCompactRowProps) {
  const categoryImage =
    DishCategories[dish.category as DishCategory]?.image || 'sfizi.webp'
  const initialSrc = dish.image
    ? dish.image.startsWith('/') || dish.image.startsWith('http')
      ? dish.image
      : `/images/webp/${dish.image.endsWith('.webp') ? dish.image : dish.image + '.webp'}`
    : `/images/webp/${dish.name}.webp`

  const [imgSrc, setImgSrc] = useState(initialSrc)

  return (
    <div
      key={dish.id}
      className='flex items-center bg-white rounded-xl border border-[#f1e9ea] px-3 py-2 shadow-sm dark:bg-[#254025] dark:border-[#355a35]'
    >
      <div className='relative w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden mr-3'>
        <Image
          src={imgSrc}
          alt={dish.name}
          fill
          className='object-cover'
          sizes='56px'
          priority={false}
          loading='lazy'
          placeholder='blur'
          blurDataURL='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=='
          onError={() => {
            setImgSrc(`/images/webp/${categoryImage}`)
          }}
        />
      </div>
      <div className='flex-1 min-w-0 pr-2'>
        <div className='font-semibold text-[#191011] dark:text-[#e8f3e7] leading-tight break-words text-sm'>
          {dish.name}
        </div>
        <div className='text-xs text-[#8b5b5d] dark:text-[#b7e8b4] leading-tight break-words line-clamp-1'>
          {dish.description}
        </div>
        <div className='text-sm font-extrabold text-[#994d51] dark:text-[#b7e8b4] mt-0.5'>
          {new Intl.NumberFormat('it-IT', {
            style: 'currency',
            currency: 'EUR',
          }).format(dish.price)}
        </div>
      </div>

      <div className='flex items-center flex-shrink-0'>
        {!dish.available ? (
          <span className='px-2 py-1 rounded bg-gray-200 text-gray-500 text-xs font-semibold dark:bg-gray-700 dark:text-gray-400'>
            Esaurito
          </span>
        ) : qty > 0 ? (
          <div className='flex items-center bg-[#f8ecec] dark:bg-[#1a2e1a] rounded-lg p-1 border border-[#e8b4b7] dark:border-[#355a35]'>
            <button
              onClick={() => updateQuantity(dish.id, qty - 1)}
              className='w-7 h-7 flex items-center justify-center rounded bg-white dark:bg-[#254025] text-[#994d51] dark:text-[#b7e8b4] font-bold shadow-sm active:scale-95 transition'
              type='button'
              aria-label='Riduci quantità'
            >
              <Minus className='h-3.5 w-3.5' />
            </button>
            <span className='font-extrabold text-xs text-[#191011] dark:text-white px-2'>
              {qty}
            </span>
            <button
              onClick={() => addItem(dish)}
              className='w-7 h-7 flex items-center justify-center rounded bg-[#994d51] dark:bg-[#b7e8b4] text-white dark:text-[#191011] font-bold shadow-sm active:scale-95 transition'
              type='button'
              aria-label='Aumenta quantità'
            >
              <Plus className='h-3.5 w-3.5' />
            </button>
          </div>
        ) : (
          <button
            className='px-3 py-1.5 rounded-lg text-xs font-semibold transition bg-[#e8b4b7] text-[#191011] hover:bg-[#f5e3e4] dark:bg-[#994d51] dark:text-white dark:hover:bg-[#7a3a3d]'
            onClick={() => addItem(dish)}
            type='button'
          >
            Aggiungi
          </button>
        )}
      </div>
    </div>
  )
}

const DISHES_CACHE_KEY = 'sagra_dishes_cache'

export function MenuSectionMobile() {
  const { addItem, items, updateQuantity } = useCart()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [dishes, setDishes] = useState<Dish[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [showCategories, setShowCategories] = useState<boolean>(true)
  const [filteredDishes, setFilteredDishes] = useState<Dish[]>([])
  const [viewMode, setViewMode] = useState<'card' | 'compact'>('card')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(DISHES_CACHE_KEY)
      if (cached) {
        try {
          const parsed = JSON.parse(cached)
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sorted = sortDishesByAvailabilityAndDate(parsed)
            setDishes(sorted)
            setFilteredDishes(sorted)
            setLoading(false)
          }
        } catch (e) {
          console.error('Failed to parse cached dishes:', e)
        }
      }
    }

    async function fetchDishes() {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BE_URI}/dishes`,
          { timeout: 8000 }
        )
        if (response.data && Array.isArray(response.data)) {
          const sorted = sortDishesByAvailabilityAndDate(response.data)
          setDishes(sorted)
          if (typeof window !== 'undefined') {
            localStorage.setItem(DISHES_CACHE_KEY, JSON.stringify(sorted))
          }
          if (activeCategory === 'all') {
            setFilteredDishes(sorted)
          } else {
            setFilteredDishes(
              sorted.filter((dish: Dish) => dish.category === activeCategory)
            )
          }
        }
      } catch (e) {
        console.error('Error fetching dishes, using cached version if available:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchDishes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const categories = Object.keys(DishCategories) as DishCategory[]

  const handleCategoryClick = (category: string) => {
    setActiveCategory(category)
    if (category === 'all') {
      setFilteredDishes(sortDishesByAvailabilityAndDate(dishes))
    } else {
      const filtered = dishes.filter((dish) => dish.category === category)
      setFilteredDishes(sortDishesByAvailabilityAndDate(filtered))
    }
    setShowCategories(false)
  }

  const handleBackToCategories = () => {
    setShowCategories(true)
    setActiveCategory('all')
    setFilteredDishes(sortDishesByAvailabilityAndDate(dishes))
  }

  const getItemQuantity = (dishId: string) => {
    const found = items.find((item) => item.id === dishId)
    return found?.quantity || 0
  }

  return (
    <section className='mb-24 px-2 py-4 min-h-[80vh]'>
      {showCategories ? (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-5 animate-fade-in'>
          {categories.map((category) => (
            <button
              key={category}
              className='flex flex-col h-full bg-white rounded-2xl shadow-md transition-all duration-200 hover:shadow-xl border border-[#f3e6e7] dark:border-[#355a35] dark:bg-[#254025]'
              onClick={() => handleCategoryClick(category)}
              type='button'
              style={{ minHeight: 170 }}
            >
              <div className='w-full h-full aspect-square relative rounded-xl overflow-hidden flex items-center justify-center'>
                <Image
                  src={`/images/webp/${
                    DishCategories[category as DishCategory].image
                  }`}
                  alt={DishCategories[category as DishCategory].label}
                  fill
                  className='object-scale-down drop-shadow-xl'
                  sizes='80vw'
                  priority={false}
                  loading='lazy'
                  placeholder='blur'
                  blurDataURL='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=='
                />
              </div>
              <p className='text-[#191011] text-lg md:text-3xl font-extrabold leading-tight mb-1 w-full dark:text-[#e8f3e7] p-2'>
                {DishCategories[category as DishCategory].label}
              </p>
            </button>
          ))}
        </div>
      ) : (
        <div className='animate-fade-in'>
          <div className='sticky top-16 z-30 bg-background/95 backdrop-blur py-2 mb-4 border-b border-[#f3e6e7] dark:border-[#355a35]'>
            <div className='flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 px-1'>
              <button
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition border ${
                  activeCategory === 'all'
                    ? 'bg-[#994d51] text-white border-[#994d51] dark:bg-[#b7e8b4] dark:text-[#191011]'
                    : 'bg-white text-[#191011] border-gray-200 dark:bg-[#254025] dark:text-white dark:border-[#355a35]'
                }`}
                onClick={handleBackToCategories}
                type='button'
              >
                Tutti i Piatti
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition border ${
                    activeCategory === cat
                      ? 'bg-[#994d51] text-white border-[#994d51] dark:bg-[#b7e8b4] dark:text-[#191011]'
                      : 'bg-white text-[#191011] border-gray-200 dark:bg-[#254025] dark:text-white dark:border-[#355a35]'
                  }`}
                  onClick={() => handleCategoryClick(cat)}
                  type='button'
                >
                  {DishCategories[cat].label}
                </button>
              ))}
            </div>

            <div className='flex w-full justify-between items-center mt-3'>
              <button
                className='px-4 py-1.5 rounded-full bg-[#994d51] text-white text-xs font-semibold shadow hover:bg-[#7a3a3d] dark:bg-[#b7e8b4] dark:text-[#191011] dark:hover:bg-[#e8f3e7] transition'
                onClick={handleBackToCategories}
                type='button'
              >
                ← Categorie
              </button>

              <div className='flex items-center gap-2'>
                <button
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition flex items-center justify-center ${
                    viewMode === 'card'
                      ? 'bg-[#994d51] text-white border-[#994d51] dark:bg-[#b7e8b4] dark:text-[#191011] dark:border-[#b7e8b4]'
                      : 'bg-white text-[#994d51] border-[#994d51] dark:bg-[#254025] dark:text-[#b7e8b4] dark:border-[#b7e8b4]'
                  }`}
                  onClick={() => setViewMode('card')}
                  type='button'
                  aria-label='Vista a schede'
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='18'
                    height='18'
                    fill='none'
                    viewBox='0 0 20 20'
                  >
                    <rect x='3' y='3' width='6' height='6' rx='2' fill='currentColor' />
                    <rect x='11' y='3' width='6' height='6' rx='2' fill='currentColor' />
                    <rect x='3' y='11' width='6' height='6' rx='2' fill='currentColor' />
                    <rect x='11' y='11' width='6' height='6' rx='2' fill='currentColor' />
                  </svg>
                </button>
                <button
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition flex items-center justify-center ${
                    viewMode === 'compact'
                      ? 'bg-[#994d51] text-white border-[#994d51] dark:bg-[#b7e8b4] dark:text-[#191011] dark:border-[#b7e8b4]'
                      : 'bg-white text-[#994d51] border-[#994d51] dark:bg-[#254025] dark:text-[#b7e8b4] dark:border-[#b7e8b4]'
                  }`}
                  onClick={() => setViewMode('compact')}
                  type='button'
                  aria-label='Vista compatta'
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='18'
                    height='18'
                    fill='none'
                    viewBox='0 0 20 20'
                  >
                    <rect x='4' y='5' width='12' height='2' rx='1' fill='currentColor' />
                    <rect x='4' y='9' width='12' height='2' rx='1' fill='currentColor' />
                    <rect x='4' y='13' width='12' height='2' rx='1' fill='currentColor' />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-4 gap-3'>
            {filteredDishes.length === 0 ? (
              <p className='text-center text-gray-400 dark:text-gray-500 text-lg py-8 col-span-full'>
                Nessun piatto disponibile in questa categoria.
              </p>
            ) : viewMode === 'card' ? (
              filteredDishes.map((dish) => (
                <div key={dish.id}>
                  <DishCard dish={dish} />
                </div>
              ))
            ) : (
              <div className='flex flex-col gap-2 col-span-full'>
                {filteredDishes.map((dish) => {
                  const qty = getItemQuantity(dish.id)
                  return (
                    <DishCompactRow
                      key={dish.id}
                      dish={dish}
                      qty={qty}
                      addItem={addItem}
                      updateQuantity={updateQuantity}
                    />
                  )
                })}
              </div>
            )}

            <div className='flex w-full justify-center mt-6 col-span-full'>
              <button
                className='px-5 py-2 rounded-full bg-[#994d51] text-white font-semibold shadow-lg hover:bg-[#7a3a3d] dark:bg-[#b7e8b4] dark:text-[#191011] dark:hover:bg-[#e8f3e7] transition'
                onClick={handleBackToCategories}
                type='button'
              >
                ← Torna alle Categorie
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

