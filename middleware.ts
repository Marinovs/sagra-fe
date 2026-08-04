import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { SAGRA_TARGET_DATE } from './lib/utils'

export function middleware(request: NextRequest) {
  // Ignora le richieste per i file statici con un punto nel nome (es. immagini, video, pdf)
  if (request.nextUrl.pathname.includes('.')) {
    return NextResponse.next()
  }

  const now = new Date()
  const isStarted = now.getTime() >= SAGRA_TARGET_DATE.getTime()

  if (!isStarted) {
    // La sagra non è ancora iniziata:
    
    // Se l'utente visita '/', facciamo un rewrite interno (senza cambiare l'URL) per mostrare il countdown
    if (request.nextUrl.pathname === '/') {
      return NextResponse.rewrite(new URL('/countdown', request.url))
    }

    // Se prova a visitare qualsiasi altra pagina (es. /menu), lo reindirizziamo a '/'
    // che a sua volta mostrerà il countdown.
    if (request.nextUrl.pathname !== '/countdown') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  } else {
    // La sagra è iniziata!
    
    // Se qualcuno prova ad accedere esplicitamente alla pagina /countdown,
    // lo reindirizziamo alla homepage normale.
    if (request.nextUrl.pathname === '/countdown') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
