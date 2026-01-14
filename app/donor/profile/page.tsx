import { Header } from "@/components/header"
import { DonorProfileForm } from "@/components/donor/donor-profile-form"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["donante"]}>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <DonorProfileForm />
        </main>
      </div>
    </ProtectedRoute>
  )
}
