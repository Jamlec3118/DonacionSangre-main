import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Hospital, Search, Bell, FileText, Shield, MapPin, Activity } from "lucide-react"

export function FeaturesSection() {
  const features = [
    {
      icon: Users,
      title: "Gestión de Donantes",
      description:
        "Registro completo de candidatos, proceso de calificación y seguimiento del historial de donaciones.",
    },
    {
      icon: Hospital,
      title: "Red de Hospitales",
      description: "Conexión directa con hospitales y centros médicos para solicitudes y gestión de inventario.",
    },
    {
      icon: Search,
      title: "Búsqueda Inteligente",
      description: "Algoritmo de búsqueda geográfica expandible: local → regional → nacional.",
    },
    {
      icon: Bell,
      title: "Alertas de Emergencia",
      description: "Sistema de notificaciones anónimas para solicitudes urgentes de sangre.",
    },
    {
      icon: FileText,
      title: "Trazabilidad Completa",
      description: "Seguimiento detallado desde la donación hasta la transfusión con registros médicos.",
    },
    {
      icon: Shield,
      title: "Seguridad Médica",
      description: "Protección de datos sensibles y cumplimiento de normativas sanitarias.",
    },
    {
      icon: MapPin,
      title: "Geolocalización",
      description: "Localización automática de bancos de sangre y centros de donación cercanos.",
    },
    {
      icon: Activity,
      title: "Tiempo Real",
      description: "Actualización instantánea de inventarios y disponibilidad de sangre.",
    },
  ]

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Características del Sistema</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Una plataforma completa diseñada para optimizar cada aspecto del proceso de donación y gestión de sangre.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center pb-4">
                <feature.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
