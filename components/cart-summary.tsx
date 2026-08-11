'use client'

import axios from 'axios'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useCart } from '@/lib/cart-context'
import { CartItem } from '@/lib/types'

interface CartSummaryProps {
  items?: CartItem[]
}

export function CartSummary(props: CartSummaryProps) {
  const context = useCart()
  const items = props.items ?? context.items
  const total =
    props.items && props.items.length > 0
      ? props.items.reduce(
          (sum, item) => sum + item.price * (item.quantity ?? 1),
          0
        )
      : context.total

  const clearCart = () => {
    context.clearCart()
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', '[]')
    }
  }

  const router = useRouter()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!items || items.length === 0) {
    return null
  }

  const formattedTotal = new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(total)

  const handleConfirmOrder = async () => {
    if (!name.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const order = {
        items: [...items],
        name: name.trim(),
        total,
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BE_URI}/orders`,
        order,
        { timeout: 12000 }
      )

      if (response.status !== 201 && response.status !== 200) {
        throw new Error('Failed to confirm order')
      }

      const data = response.data

      clearCart()

      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'lastOrder',
          JSON.stringify({ id: data.id, date: new Date().toISOString() })
        )
      }

      toast({
        title: 'Ordine confermato!',
        description: `Il tuo ordine #${data.id} è stato ricevuto.`,
      })

      router.push(`/receipt/${data.id}`)
    } catch (error) {
      console.error('Error confirming order:', error)
      toast({
        title: 'Errore',
        description:
          "Non è stato possibile confermare l'ordine a causa di un rallentamento della rete. Riprova.",
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Riepilogo Ordine</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4 pb-8'>
        <div className='space-y-2'>
          {items.map((item) => (
            <div key={item.id} className='flex justify-between text-sm'>
              <span>
                {item.name} x{item.quantity}
              </span>
              <span>
                {new Intl.NumberFormat('it-IT', {
                  style: 'currency',
                  currency: 'EUR',
                }).format(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className='border-t pt-4'>
          <div className='flex justify-between font-medium'>
            <span>Totale</span>
            <span>{formattedTotal}</span>
          </div>
          <p className='text-sm text-muted-foreground mt-2'>
            Il pagamento avverrà alla cassa al momento del ritiro
          </p>
        </div>
      </CardContent>
      <CardFooter className='flex flex-col space-y-2'>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className='w-full'>Conferma Ordine</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Conferma il tuo ordine</AlertDialogTitle>
              <AlertDialogDescription>
                {"Inserisci il tuo nome per completare l'ordine."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className='space-y-4 px-4'>
              <input
                type='text'
                placeholder='Nome'
                value={name}
                required
                onChange={(e) => setName(e.target.value)}
                className='w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary'
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>Annulla</AlertDialogCancel>
              <AlertDialogAction
                disabled={!name.trim() || isSubmitting}
                onClick={handleConfirmOrder}
              >
                {isSubmitting ? (
                  <span className='flex items-center gap-2'>
                    <svg className='animate-spin h-4 w-4 text-current' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'>
                      <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                      <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
                    </svg>
                    Invio in corso...
                  </span>
                ) : (
                  'Conferma'
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button variant='outline' className='w-full' onClick={clearCart}>
          Svuota Carrello
        </Button>
      </CardFooter>
    </Card>
  )
}

