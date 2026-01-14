"use client"

import { DonorPatientDashboard } from "@/components/donor-patient/donor-patient-dashboard"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorPatientPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Panel de Paciente Donante</h1>
            <p className="text-muted-foreground">
              Registra tu información como donante y gestiona tus donaciones de sangre
            </p>
          </div>
          <DonorPatientDashboard />
        </div>
      </div>
    </ProtectedRoute>
  )
}
