"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { RequestsManager } from "@/components/operator/requests-manager"

export default function OperatorRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["operador_banco"]}>
      <RequestsManager />
    </ProtectedRoute>
  )
}
