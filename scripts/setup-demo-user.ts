import { neon } from "@neondatabase/serverless"
import bcrypt from "bcryptjs"

const sql = neon(process.env.DATABASE_URL!)

async function setupDemoUser() {
  try {
    console.log("[v0] Setting up demo user...")

    // Generate salt and hash for password "demo123"
    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash("demo123", salt)

    console.log('[v0] Generated hash for password "demo123"')

    // Delete existing demo user if exists
    await sql`
      DELETE FROM usuarios 
      WHERE nombre_usuario = 'demo'
    `

    console.log("[v0] Deleted existing demo user (if any)")

    // Insert new demo user
    const result = await sql`
      INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion)
      VALUES ('demo', ${hash}, ${salt}, 'usuario', true, NOW())
      RETURNING usuario_id, nombre_usuario, rol
    `

    console.log("[v0] Demo user created successfully:", result[0])
    console.log("[v0] You can now login with:")
    console.log("[v0]   Username: demo")
    console.log("[v0]   Password: demo123")
  } catch (error) {
    console.error("[v0] Error setting up demo user:", error)
    throw error
  }
}

setupDemoUser()
