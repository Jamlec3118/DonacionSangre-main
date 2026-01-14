import { NextResponse } from "next/server"

// This endpoint just returns success for compatibility
export async function POST() {
  try {
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Logout error:", error)
    return NextResponse.json({ error: "Error al cerrar sesión" }, { status: 500 })
  }
}
