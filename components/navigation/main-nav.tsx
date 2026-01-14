"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Heart,
  Home,
  Droplet,
  History,
  LogIn,
  LogOut,
  User,
  Plus,
  Package,
  ClipboardList,
  Users,
  Shield,
  Beaker,
  Bell,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"

export function MainNav() {
  const pathname = usePathname()
  const { user, logout, isLoading } = useAuth()

  const getDonorNavItems = () => [
    { href: "/", label: "Inicio", icon: Home },
    { href: "/donor", label: "Donar Sangre", icon: Droplet },
    { href: "/donor/alerts", label: "Alertas", icon: Bell },
    { href: "/donor/history", label: "Mis Donaciones", icon: History },
  ]

  const getRequesterNavItems = () => [
    { href: "/", label: "Inicio", icon: Home },
    { href: "/requester", label: "Mis Solicitudes", icon: ClipboardList },
    { href: "/search", label: "Buscar Sangre", icon: Droplet },
  ]

  const getOperatorNavItems = () => [
    { href: "/", label: "Inicio", icon: Home },
    { href: "/operator/evaluations", label: "Evaluaciones", icon: Shield },
    { href: "/operator/blood-evaluation", label: "Evaluación de Sangre", icon: Beaker },
    { href: "/operator/donation-requests", label: "Solicitudes de Donación", icon: Heart },
    { href: "/operator/appointments", label: "Citas", icon: Users },
    { href: "/operator/inventory", label: "Inventario", icon: Package },
    { href: "/operator/requests", label: "Solicitudes de Sangre", icon: ClipboardList },
  ]

  // Determine which nav items to show based on user role
  let navItems = getDonorNavItems() // Default
  if (user) {
    if (user.rol === "operador_banco") {
      navItems = getOperatorNavItems()
    } else if (user.rol === "solicitante") {
      navItems = getRequesterNavItems()
    } else if (user.rol === "donante") {
      navItems = getDonorNavItems()
    }
  }

  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">DonaBlood</span>
          </div>

          <div className="flex items-center space-x-0.5">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Button
                  key={item.href}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  asChild
                  className={cn("flex items-center gap-1.5 text-xs px-2.5 py-1.5 h-8", !isActive && "bg-transparent")}
                >
                  <Link href={item.href}>
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                </Button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            {!isLoading && (
              <>
                {user ? (
                  <>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-3.5 w-3.5" />
                      <span className="text-xs">{user.nombre_usuario}</span>
                      <span className="text-xs bg-primary/10 px-1.5 py-0.5 rounded">{user.rol}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => logout()} className="h-8 px-2.5 text-xs">
                      <LogOut className="h-3.5 w-3.5 mr-1.5" />
                      Salir
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" size="sm" asChild className="h-8 px-2.5 text-xs bg-transparent">
                      <Link href="/auth/signin">
                        <LogIn className="h-3.5 w-3.5 mr-1.5" />
                        Iniciar Sesión
                      </Link>
                    </Button>
                    <Button variant="default" size="sm" asChild className="h-8 px-2.5 text-xs">
                      <Link href="/auth/signup">
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Registrarse
                      </Link>
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
