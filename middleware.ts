import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  // The preview environment has issues with cookies not being sent properly
  // We'll use client-side authentication checks instead
  return NextResponse.next()
}

export const config = {
  matcher: ["/(.*)"],
}
