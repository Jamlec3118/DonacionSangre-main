"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { InventoryManager } from "@/components/operator/inventory-manager"

export default function OperatorInventoryPage() {
  return (
    <ProtectedRoute allowedRoles={["operador_banco"]}>
      <InventoryManager />
    </ProtectedRoute>
  )
}
