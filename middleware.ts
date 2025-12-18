import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// MIDDLEWARE TEMPORALMENTE DESHABILITADO PARA DEBUG
export function middleware(request: NextRequest) {
  // Permitir todo temporalmente
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Temporalmente sin protección
  ],
};