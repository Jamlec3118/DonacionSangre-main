import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] /api/auth/me - Attempting to get session")

    const authHeader = request.headers.get("authorization")
    const session = await getSession(authHeader)

    console.log("[v0] /api/auth/me - Session result:", session ? `User: ${session.nombre_usuario}` : "No session")

    if (!session) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    return NextResponse.json({ user: session })
  } catch (error) {
    console.error("[v0] Get session error:", error)
    return NextResponse.json({ error: "Error al obtener sesión" }, { status: 500 })
  }
}
