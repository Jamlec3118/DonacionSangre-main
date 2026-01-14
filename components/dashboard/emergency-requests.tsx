import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, MapPin, Clock } from "lucide-react"

export function EmergencyRequests() {
  const emergencyRequests = [
    {
      id: 1,
      bloodType: "O-",
      hospital: "Hospital Central",
      location: "Madrid",
      urgency: "CRÍTICO",
      timeLeft: "1h 45m",
      unitsNeeded: 4,
      status: "pending",
    },
    {
      id: 2,
      bloodType: "AB+",
      hospital: "Hospital San Juan",
      location: "Barcelona",
      urgency: "URGENTE",
      timeLeft: "4h 20m",
      unitsNeeded: 2,
      status: "in-progress",
    },
    {
      id: 3,
      bloodType: "A-",
      hospital: "Clínica del Sur",
      location: "Sevilla",
      urgency: "MODERADO",
      timeLeft: "8h 15m",
      unitsNeeded: 3,
      status: "pending",
    },
  ]

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "CRÍTICO":
        return "destructive"
      case "URGENTE":
        return "secondary"
      case "MODERADO":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Solicitudes de Emergencia
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {emergencyRequests.map((request) => (
            <div key={request.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-primary">{request.bloodType}</span>
                    <Badge variant={getUrgencyColor(request.urgency)}>{request.urgency}</Badge>
                  </div>
                  <div className="text-sm font-medium">{request.hospital}</div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {request.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {request.timeLeft}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{request.unitsNeeded} unidades</div>
                </div>
              </div>
              <Button size="sm" className="w-full">
                Gestionar Solicitud
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
