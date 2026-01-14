"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AppointmentsManager } from "@/components/operator/appointments-manager"

export default function OperatorAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["operador_banco"]}>
      <AppointmentsManager />
    </ProtectedRoute>
  )
}
