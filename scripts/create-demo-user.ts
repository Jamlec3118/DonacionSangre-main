import { createUser } from "@/lib/auth"

async function main() {
  console.log("Creating demo user...")

  const user = await createUser("demo", "demo123", "usuario")

  if (user) {
    console.log("✅ Demo user created successfully!")
    console.log("Username: demo")
    console.log("Password: demo123")
    console.log("User ID:", user.usuario_id)
    console.log("Role:", user.rol)
  } else {
    console.log("❌ Failed to create demo user. User might already exist.")
    console.log("Try using the /auth-test page to register instead.")
  }
}

main()
