import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SAGRA_TARGET_DATE = new Date('2026-08-11T20:30:00+02:00');
