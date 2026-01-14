import { ProtectedRoute } from "@/components/auth/protected-route"
import { DonationRequestsManager } from "@/components/operator/donation-requests-manager"

export default function DonationRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["operador_banco"]}>
      <DonationRequestsManager />
    </ProtectedRoute>
  )
}
