"use client"

import { Header } from "@/components/header"
import { RequesterHero } from "@/components/requester/requester-hero"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Droplet, Heart, Activity, Package, Users, ClipboardList } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return null
  }

  // Show operator home page if user is an operator
  if (user && user.rol === "operador_banco") {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <Header />
          <main>
            <section className="py-20 px-4">
              <div className="container mx-auto max-w-4xl text-center">
                <Activity className="h-16 w-16 text-primary mx-auto mb-6" />
                <h1 className="text-4xl font-bold mb-4">Panel del Operador</h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Gestiona el flujo completo del banco de sangre: donaciones, inventario y solicitudes.
                </p>
                <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                  <Button size="lg" asChild className="h-auto py-6">
                    <Link href="/operator/appointments" className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8" />
                      <span className="text-lg">Citas</span>
                      <span className="text-sm font-normal opacity-80">Gestionar donantes</span>
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-auto py-6 bg-transparent">
                    <Link href="/operator/inventory" className="flex flex-col items-center gap-2">
                      <Package className="h-8 w-8" />
                      <span className="text-lg">Inventario</span>
                      <span className="text-sm font-normal opacity-80">Stock de sangre</span>
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-auto py-6 bg-transparent">
                    <Link href="/operator/requests" className="flex flex-col items-center gap-2">
                      <ClipboardList className="h-8 w-8" />
                      <span className="text-lg">Solicitudes</span>
                      <span className="text-sm font-normal opacity-80">Asignar unidades</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </section>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  // Show donor home page if user is a donor
  if (user && user.rol === "donante") {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <Header />
          <main>
            <section className="py-20 px-4">
              <div className="container mx-auto max-w-4xl text-center">
                <Heart className="h-16 w-16 text-primary mx-auto mb-6" />
                <h1 className="text-4xl font-bold mb-4">Bienvenido, Donante</h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Tu generosidad salva vidas. Gracias por ser parte de nuestra comunidad de donantes.
                </p>
                <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <Button size="lg" asChild className="h-auto py-6">
                    <Link href="/donor" className="flex flex-col items-center gap-2">
                      <Droplet className="h-8 w-8" />
                      <span className="text-lg">Donar Sangre</span>
                      <span className="text-sm font-normal opacity-80">Agenda tu próxima donación</span>
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="h-auto py-6 bg-transparent">
                    <Link href="/donor/history" className="flex flex-col items-center gap-2">
                      <Activity className="h-8 w-8" />
                      <span className="text-lg">Mis Donaciones</span>
                      <span className="text-sm font-normal opacity-80">Ver tu historial</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </section>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  // Show requester home page for other users
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <RequesterHero />
        </main>
      </div>
    </ProtectedRoute>
  )
}
