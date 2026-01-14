import { type NextRequest, NextResponse } from "next/server"
import { verifyUser } from "@/lib/auth"
import { SignJWT } from "jose"

const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "default-secret-change-in-production")

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Usuario y contraseña son requeridos" }, { status: 400 })
    }

    const user = await verifyUser(username, password)

    if (!user) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    const token = await new SignJWT({
      usuario_id: user.usuario_id,
      nombre_usuario: user.nombre_usuario,
      rol: user.rol,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(secret)

    return NextResponse.json({
      success: true,
      token, // Return token in response
      user: {
        usuario_id: user.usuario_id,
        nombre_usuario: user.nombre_usuario,
        rol: user.rol,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Error al iniciar sesión" }, { status: 500 })
  }
}
