import { neon } from "@neondatabase/serverless"
import bcrypt from "bcryptjs"

const sql = neon(process.env.DATABASE_URL!)

export interface User {
  usuario_id: number
  nombre_usuario: string
  rol: string
  activo: boolean
}

export async function verifyUser(username: string, password: string): Promise<User | null> {
  try {
    console.log("[v0] Login attempt with username:", username)

    const result = await sql`
      SELECT usuario_id, nombre_usuario, hash_password, salt, rol, activo, cedula
      FROM usuarios
      WHERE (nombre_usuario = ${username} OR cedula = ${username}) 
        AND activo = true
      LIMIT 1
    `

    console.log("[v0] User found:", result.length > 0 ? "yes" : "no")
    if (result.length > 0) {
      console.log("[v0] User cedula:", result[0].cedula)
      console.log("[v0] User nombre_usuario:", result[0].nombre_usuario)
    }

    if (result.length === 0) {
      return null
    }

    const user = result[0]

    // Verify password with bcrypt
    const isValid = await bcrypt.compare(password, user.hash_password)
    console.log("[v0] Password valid:", isValid)

    if (!isValid) {
      return null
    }

    return {
      usuario_id: user.usuario_id,
      nombre_usuario: user.nombre_usuario,
      rol: user.rol,
      activo: user.activo,
    }
  } catch (error) {
    console.error("[v0] Error verifying user:", error)
    return null
  }
}

export async function createUser(
  username: string,
  password: string,
  rol = "usuario",
  cedula: string,
): Promise<User | null> {
  try {
    const salt = await bcrypt.genSalt(10)
    const hash_password = await bcrypt.hash(password, salt)

    const result = await sql`
      INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion, cedula)
      VALUES (${username}, ${hash_password}, ${salt}, ${rol}, true, NOW(), ${cedula})
      RETURNING usuario_id, nombre_usuario, rol, activo
    `

    return result[0] as User
  } catch (error) {
    console.error("[v0] Error creating user:", error)
    return null
  }
}
