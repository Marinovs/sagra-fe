import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

import { Dish } from '@/lib/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const SAGRA_TARGET_DATE = new Date('2026-08-11T20:15:00+02:00')

export function getEarliestAvailableDate(dish: Dish): string {
  if (dish.availableDates && dish.availableDates.length > 0) {
    const sorted = [...dish.availableDates].sort()
    return sorted[0]
  }
  if (dish.availableOn) {
    return dish.availableOn
  }
  // Se è disponibile senza restrizioni di data, ha priorità immediata ('0000-00-00')
  return dish.available ? '0000-00-00' : '9999-99-99'
}

export function sortDishesByAvailabilityAndDate(dishes: Dish[]): Dish[] {
  return [...dishes].sort((a, b) => {
    // 1. Primario: Piatti disponibili prima di quelli non disponibili
    if (a.available !== b.available) {
      return a.available ? -1 : 1
    }

    // 2. Secondario: Ordine cronologico in base alla prima data di disponibilità
    const dateA = getEarliestAvailableDate(a)
    const dateB = getEarliestAvailableDate(b)

    if (dateA !== dateB) {
      return dateA.localeCompare(dateB)
    }

    // 3. Terziario: Ordine alfabetico per nome
    return a.name.localeCompare(b.name, 'it-IT')
  })
}

