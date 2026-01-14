import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Hospital, Search, FileText, Settings, Plus, AlertTriangle } from "lucide-react"

export function QuickActions() {
  const actions = [
    {
      icon: UserPlus,
      title: "Registrar Donante",
      description: "Agregar nuevo candidato",
      variant: "default" as const,
    },
    {
      icon: Hospital,
      title: "Nueva Solicitud",
      description: "Crear solicitud de sangre",
      variant: "outline" as const,
    },
    {
      icon: AlertTriangle,
      title: "Alerta de Emergencia",
      description: "Activar protocolo urgente",
      variant: "destructive" as const,
    },
    {
      icon: Search,
      title: "Buscar Compatibilidad",
      description: "Encontrar donantes",
      variant: "outline" as const,
    },
    {
      icon: FileText,
      title: "Generar Reporte",
      description: "Estadísticas y análisis",
      variant: "outline" as const,
    },
    {
      icon: Settings,
      title: "Configuración",
      description: "Ajustes del sistema",
      variant: "outline" as const,
    },
  ]

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Acciones Rápidas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {actions.map((action, index) => (
            <Button key={index} variant={action.variant} className="w-full justify-start h-auto p-4">
              <div className="flex items-center gap-3">
                <action.icon className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-xs opacity-70">{action.description}</div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
