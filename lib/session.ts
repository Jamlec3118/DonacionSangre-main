import { jwtVerify } from "jose"

const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "default-secret-change-in-production")

export interface SessionData {
  usuario_id: number
  nombre_usuario: string
  rol: string
}

export async function getSession(request: Request | string | null): Promise<SessionData | null> {
  let authHeader: string | null = null

  if (typeof request === "string") {
    authHeader = request
  } else if (request && "headers" in request) {
    authHeader = request.headers.get("authorization")
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7) // Remove "Bearer " prefix

  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as SessionData
  } catch (error) {
    console.error("Session verification failed:", error)
    return null
  }
}

export async function getUserFromToken(request: Request): Promise<SessionData | null> {
  return getSession(request)
}
