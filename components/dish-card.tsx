'use client'

import { Calendar, Minus, Plus } from 'lucide-react'
import Image from 'next/image'
import { memo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { useCart } from '@/lib/cart-context'
import { Dish, DishCategories, DishCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DishCardProps {
  dish: Dish
}

export const DishCard = memo(function DishCard({ dish }: DishCardProps) {
  const { addItem, items, updateQuantity } = useCart()

  const categoryImage =
    DishCategories[dish.category as DishCategory]?.image || 'sfizi.webp'
  const initialImgSrc = dish.image
    ? dish.image.startsWith('/') || dish.image.startsWith('http')
      ? dish.image
      : `/images/webp/${dish.image.endsWith('.webp') ? dish.image : dish.image + '.webp'}`
    : `/images/webp/${dish.name}.webp`

  const [imgSrc, setImgSrc] = useState(initialImgSrc)

  const cartItem = items.find((item) => item.id === dish.id)
  const quantity = cartItem?.quantity || 0

  const handleAddToCart = () => {
    if (!dish.available) return
    addItem(dish)
  }

  const handleIncrement = () => {
    if (!dish.available) return
    addItem(dish)
  }

  const handleDecrement = () => {
    if (quantity > 0) {
      updateQuantity(dish.id, quantity - 1)
    }
  }

  const formattedPrice = new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(dish.price)

  const closestAvailable: { label: string; relative: boolean } | null = (() => {
    if (!dish.availableDates || dish.availableDates.length === 0) return null
    const dates = [...dish.availableDates].sort()
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    const todayStr = `${yyyy}-${mm}-${dd}`
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    const tyyyy = tomorrow.getFullYear()
    const tmm = String(tomorrow.getMonth() + 1).padStart(2, '0')
    const tdd = String(tomorrow.getDate()).padStart(2, '0')
    const tomorrowStr = `${tyyyy}-${tmm}-${tdd}`

    const upcoming = dates.filter((d) => d >= todayStr)
    const chosen = upcoming.length > 0 ? upcoming[0] : dates[dates.length - 1]

    if (chosen === todayStr) return { label: 'oggi', relative: true }
    if (chosen === tomorrowStr) return { label: 'domani', relative: true }

    try {
      const label = new Date(chosen).toLocaleDateString('it-IT', {
        day: '2-digit',
        month: '2-digit',
      })
      return { label, relative: false }
    } catch {
      return { label: '-', relative: false }
    }
  })()

  if (dish.name.toLowerCase() === "tagliatelle ai funghi porcini") {
    console.log(dish.available);
  }

  return (
    <div
      className='flex flex-col bg-white rounded-2xl shadow-md max-w-xs mx-auto overflow-hidden transition-all duration-200 hover:shadow-xl border border-[#f3e6e7] dark:bg-[#254025] dark:border-[#355a35]'
      style={{
        fontFamily: '"Plus Jakarta Sans", "Noto Sans", sans-serif',
        minWidth: 260,
      }}
    >
      <div className='w-full h-full aspect-square relative rounded-xl overflow-hidden flex items-center justify-center'>
        <Image
          src={imgSrc}
          alt={dish.name}
          fill
          className='object-scale-down drop-shadow-2xl'
          sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
          priority={false}
          loading='lazy'
          placeholder='blur'
          blurDataURL='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=='
          onError={() => {
            setImgSrc(`/images/webp/${categoryImage}`)
          }}
        />
        <span className='absolute top-3 right-3 bg-[#e8b4b7] text-[#191011] text-lg font-extrabold px-4 py-2 rounded-full shadow border border-white dark:bg-[#994d51] dark:text-white dark:border-[#355a35]'>
          {formattedPrice}
        </span>
      </div>

      <div className='flex flex-col items-center text-center gap-1 w-full px-5 py-4'>
        <p className='text-[#191011] text-lg font-extrabold leading-tight mb-1 w-full dark:text-[#e8f3e7]'>
          {dish.name}
        </p>

        {/* {(dish.availableDates?.length || dish.availableOn) && (
          <div className='flex items-center gap-2 w-full mb-3 bg-primary/5 rounded-lg px-3 py-2'>
            <Calendar className='h-6 w-6 text-primary' />
            <div className='flex flex-wrap gap-2'>
              {(() => {
                const dates =
                  dish.availableDates && dish.availableDates.length > 0
                    ? [...dish.availableDates].sort()
                    : dish.availableOn
                      ? [dish.availableOn]
                      : []
                if (!dates.length) return null

                const today = new Date()
                const yyyy = today.getFullYear()
                const mm = String(today.getMonth() + 1).padStart(2, '0')
                const dd = String(today.getDate()).padStart(2, '0')
                const todayStr = `${yyyy}-${mm}-${dd}`

                const visible = dates.slice(0, 3)
                const hidden = dates.slice(3)

                const fmt = (d: string) =>
                  new Date(d).toLocaleDateString('it-IT', {
                    day: '2-digit',
                    month: '2-digit',
                  })

                return (
                  <>
                    {visible.map((d) => {
                      const isToday = d === todayStr
                      return (
                        <span
                          key={d}
                          className={cn(
                            'px-3 py-1.5 rounded-full text-base font-semibold border',
                            isToday
                              ? 'bg-primary text-primary-foreground border-primary/70 shadow-sm'
                              : 'bg-primary/10 text-primary border-primary/30'
                          )}
                          title={isToday ? 'Oggi' : undefined}
                        >
                          {isToday ? 'Oggi' : fmt(d)}
                        </span>
                      )
                    })}
                    {hidden.length > 0 && (
                      <span
                        className='px-3 py-1.5 rounded-full text-base font-semibold bg-primary/10 text-primary border border-primary/30'
                        title={hidden.map(fmt).join(', ')}
                      >
                        +{hidden.length}
                      </span>
                    )}
                  </>
                )
              })()}
            </div>
          </div>
        )} */}

        {!dish.available ? (
          <Button
            disabled
            className='w-full mt-2 font-bold rounded-xl py-2 text-base shadow bg-gray-300 text-gray-500 dark:bg-gray-600 dark:text-gray-400'
            variant='ghost'
          >
            Non Disponibile
          </Button>
        ) : quantity > 0 ? (
          <div className='flex items-center justify-between w-full mt-2 bg-[#f8ecec] dark:bg-[#355a35] rounded-xl p-1 border border-[#e8b4b7] dark:border-[#4b7a4b]'>
            <button
              onClick={handleDecrement}
              className='w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-[#1f331f] text-[#994d51] dark:text-[#b7e8b4] font-bold shadow active:scale-95 transition'
              type='button'
              aria-label='Riduci quantità'
            >
              <Minus className='h-5 w-5' />
            </button>
            <span className='font-extrabold text-lg text-[#191011] dark:text-white px-3'>
              {quantity}
            </span>
            <button
              onClick={handleIncrement}
              className='w-10 h-10 flex items-center justify-center rounded-lg bg-[#994d51] dark:bg-[#b7e8b4] text-white dark:text-[#191011] font-bold shadow active:scale-95 transition'
              type='button'
              aria-label='Aumenta quantità'
            >
              <Plus className='h-5 w-5' />
            </button>
          </div>
        ) : (
          <Button
            onClick={handleAddToCart}
            className='w-full mt-2 font-bold rounded-xl py-2 text-base shadow transition bg-[#e8b4b7] text-[#191011] hover:bg-[#f5e3e4] dark:bg-[#994d51] dark:text-white dark:hover:bg-[#7a3a3d]'
            variant='ghost'
            disabled={(() => {
              if (!dish.availableDates || dish.availableDates.length === 0) return false
              const todayStr = new Date().toISOString().split('T')[0]
              return !dish.availableDates.includes(todayStr)
            })()}
          >
            {dish.availableDates &&
            dish.availableDates.length > 0 &&
            !dish.availableDates.includes(
              new Date().toISOString().split('T')[0]
            )
              ? `Disponibile ${closestAvailable?.relative ? '' : 'il '}${
                  closestAvailable?.label ?? '-'
                }`
              : 'Aggiungi al Carrello'}
          </Button>
        )}
      </div>
    </div>
  )
})

