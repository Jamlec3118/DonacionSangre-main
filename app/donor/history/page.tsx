import { Header } from "@/components/header"
import { DonationHistory } from "@/components/donor/donation-history"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorHistoryPage() {
  return (
    <ProtectedRoute allowedRoles={["donante"]}>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <DonationHistory />
        </main>
      </div>
    </ProtectedRoute>
  )
}
