import { createUser } from "@/lib/auth"

async function main() {
  console.log("[v0] Creating operator user...")

  const user = await createUser("operador1", "operador123", "operador_banco")

  if (user) {
    console.log("[v0] Operator user created successfully!")
    console.log("[v0] Username: operador1")
    console.log("[v0] Password: operador123")
    console.log("[v0] Role:", user.rol)
    console.log("[v0] User ID:", user.usuario_id)
  } else {
    console.log("[v0] Failed to create operator user. User may already exist.")
  }
}

main()
