import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, MapPin } from "lucide-react"

export function EmergencyAlerts() {
  const emergencyRequests = [
    {
      id: 1,
      bloodType: "O-",
      location: "Hospital Central - Madrid",
      urgency: "CRÍTICO",
      timeLeft: "2 horas",
      unitsNeeded: 4,
    },
    {
      id: 2,
      bloodType: "AB+",
      location: "Hospital San Juan - Barcelona",
      urgency: "URGENTE",
      timeLeft: "6 horas",
      unitsNeeded: 2,
    },
  ]

  return (
    <section className="py-12 px-4 bg-destructive/5">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4 flex items-center justify-center gap-2">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            Alertas de Emergencia
          </h2>
          <p className="text-muted-foreground">Solicitudes urgentes de sangre que necesitan respuesta inmediata</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {emergencyRequests.map((request) => (
            <Alert key={request.id} className="border-destructive/50 bg-card">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <AlertDescription className="ml-2">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl font-bold text-destructive">{request.bloodType}</span>
                      <span className="bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-medium">
                        {request.urgency}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                      <MapPin className="h-3 w-3" />
                      {request.location}
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">{request.unitsNeeded} unidades</span> •
                      <span className="text-destructive font-medium ml-1">Quedan {request.timeLeft}</span>
                    </div>
                  </div>
                </div>
                <Button size="sm" className="w-full">
                  Responder a Emergencia
                </Button>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      </div>
    </section>
  )
}
