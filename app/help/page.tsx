import { HelpCenter } from "@/components/help/help-center"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function HelpPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <HelpCenter />
      </div>
    </ProtectedRoute>
  )
}
