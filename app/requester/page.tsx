"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { RequesterDashboard } from "@/components/requester/requester-dashboard"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

function RequesterPageContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get("tab")

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Panel del Solicitante</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona tus solicitudes de sangre y coordina con bancos de sangre
            </p>
          </div>
          <RequesterDashboard defaultTab={tab || "requests"} />
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default function RequesterPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <RequesterPageContent />
    </Suspense>
  )
}
