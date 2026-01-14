import { Header } from "@/components/header"
import { AppointmentScheduler } from "@/components/donor/appointment-scheduler"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function DonorAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["donante"]}>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <AppointmentScheduler />
        </main>
      </div>
    </ProtectedRoute>
  )
}
