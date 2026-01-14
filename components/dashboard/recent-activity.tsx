import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, User, Hospital, Droplets } from "lucide-react"

export function RecentActivity() {
  const activities = [
    {
      id: 1,
      type: "donation",
      icon: Droplets,
      title: "Nueva donación registrada",
      description: "Juan Pérez - Tipo O+ - 450ml",
      time: "Hace 15 minutos",
      status: "completed",
    },
    {
      id: 2,
      type: "request",
      icon: Hospital,
      title: "Solicitud de emergencia",
      description: "Hospital Central - Tipo AB- - 2 unidades",
      time: "Hace 32 minutos",
      status: "urgent",
    },
    {
      id: 3,
      type: "donor",
      icon: User,
      title: "Nuevo donante registrado",
      description: "María García - Tipo A+ - Calificada",
      time: "Hace 1 hora",
      status: "completed",
    },
    {
      id: 4,
      type: "transfer",
      icon: Activity,
      title: "Transferencia completada",
      description: "Banco Central → Hospital San Juan - 5 unidades",
      time: "Hace 2 horas",
      status: "completed",
    },
    {
      id: 5,
      type: "alert",
      icon: Activity,
      title: "Alerta de inventario bajo",
      description: "Tipo O- por debajo del 50% - Acción requerida",
      time: "Hace 3 horas",
      status: "warning",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "urgent":
        return "destructive"
      case "warning":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Actividad Reciente
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
              <div className="mt-1">
                <activity.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <Badge variant={getStatusColor(activity.status)} className="text-xs">
                    {activity.status === "completed" && "Completado"}
                    {activity.status === "urgent" && "Urgente"}
                    {activity.status === "warning" && "Alerta"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{activity.description}</p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
