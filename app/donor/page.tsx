import { Header } from "@/components/header"
import { DonorDashboard } from "@/components/donor/donor-dashboard"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorPage() {
  return (
    <ProtectedRoute allowedRoles={["donante"]}>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <DonorDashboard />
        </main>
      </div>
    </ProtectedRoute>
  )
}
