import { type NextRequest, NextResponse } from "next/server"
import { createUser } from "@/lib/auth"
import { SignJWT } from "jose"

const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "default-secret-change-in-production")

export async function POST(request: NextRequest) {
  try {
    const { username, password, rol, cedula } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Usuario y contraseña son requeridos" }, { status: 400 })
    }

    if (!cedula) {
      return NextResponse.json({ error: "La cédula es requerida" }, { status: 400 })
    }

    const user = await createUser(username, password, rol || "usuario", cedula)

    if (!user) {
      return NextResponse.json(
        { error: "Error al crear usuario. Puede que el nombre de usuario ya exista." },
        { status: 400 },
      )
    }

    const token = await new SignJWT({
      usuario_id: user.usuario_id,
      nombre_usuario: user.nombre_usuario,
      rol: user.rol,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(secret)

    console.log("[v0] Token created for new user:", user.nombre_usuario)

    const response = NextResponse.json({
      success: true,
      token, // Return token in response body
      user: {
        usuario_id: user.usuario_id,
        nombre_usuario: user.nombre_usuario,
        rol: user.rol,
      },
    })

    response.cookies.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    })

    console.log("[v0] Session cookie set on response")

    return response
  } catch (error) {
    console.error("[v0] Register error:", error)
    return NextResponse.json({ error: "Error al registrar usuario" }, { status: 500 })
  }
}
