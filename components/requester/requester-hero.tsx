"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Heart, FileText, Bell, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

export function RequesterHero() {
  const router = useRouter()

  const handleNewRequest = () => {
    router.push("/requester?tab=new")
  }

  const handleMyRequests = () => {
    router.push("/requester")
  }

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
            Solicita Sangre de Forma
            <span className="text-primary"> Rápida y Segura</span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty mb-8 max-w-2xl mx-auto">
            Registra solicitudes de sangre para tus pacientes, realiza seguimiento en tiempo real y recibe
            notificaciones sobre el estado de cada solicitud.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" className="text-lg px-8" onClick={handleNewRequest}>
              <Heart className="h-5 w-5 mr-2" />
              Nueva Solicitud
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 bg-transparent" onClick={handleMyRequests}>
              <FileText className="h-5 w-5 mr-2" />
              Mis Solicitudes
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Solicitud Rápida</h3>
                <p className="text-sm text-muted-foreground">
                  Formulario optimizado para registrar solicitudes de sangre en minutos
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <Clock className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Seguimiento en Tiempo Real</h3>
                <p className="text-sm text-muted-foreground">
                  Monitorea el estado de tus solicitudes desde el registro hasta la entrega
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <Bell className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Notificaciones Automáticas</h3>
                <p className="text-sm text-muted-foreground">
                  Recibe alertas sobre cambios de estado, asignaciones y fechas límite
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
