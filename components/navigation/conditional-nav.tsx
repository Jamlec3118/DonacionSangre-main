"use client"

import { usePathname } from "next/navigation"
import { MainNav } from "./main-nav"

export function ConditionalNav() {
  const pathname = usePathname()

  // Hide navigation on auth pages
  if (pathname?.startsWith("/auth/")) {
    return null
  }

  return <MainNav />
}
