import { BloodSearchInterface } from "@/components/search/blood-search-interface"
import { Heart } from "lucide-react"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function SearchPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Búsqueda de Sangre</h1>
                <p className="text-muted-foreground">Encuentra unidades de sangre disponibles en tiempo real</p>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">DonaBlood</span>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <BloodSearchInterface />
        </main>
      </div>
    </ProtectedRoute>
  )
}
