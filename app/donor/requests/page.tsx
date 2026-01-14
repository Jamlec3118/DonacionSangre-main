import { Header } from "@/components/header"
import { CompatibleRequests } from "@/components/donor/compatible-requests"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["donante"]}>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <CompatibleRequests />
        </main>
      </div>
    </ProtectedRoute>
  )
}
