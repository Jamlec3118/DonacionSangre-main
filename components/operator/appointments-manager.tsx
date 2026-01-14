"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, User, Phone, Droplet, FileText, CheckCircle, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Appointment {
  cita_id: number
  fecha: string
  nombre: string
  tipo_sangre: string
  num_contacto: string
  estado: string
  notas: string | null
  tipo_cita: "donacion" | "entrega"
  // Donation-specific fields
  donante_id?: number
  nombre_usuario?: string
  // Delivery-specific fields
  paciente_id?: number
  cantidad_requerida?: number
  urgencia?: string
}

export function AppointmentsManager() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [completingId, setCompletingId] = useState<number | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/appointments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Appointments received:", data)
        setAppointments(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteAppointment = async (appointment: Appointment) => {
    try {
      setCompletingId(appointment.cita_id)
      const token = localStorage.getItem("auth_token")

      // Use different endpoints based on appointment type
      const endpoint =
        appointment.tipo_cita === "donacion"
          ? `/api/operator/appointments/${appointment.cita_id}/complete`
          : `/api/operator/appointments/${appointment.cita_id}/complete-delivery`

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Cita completada",
          description:
            appointment.tipo_cita === "donacion"
              ? "La donación se ha registrado exitosamente en el inventario"
              : data.message || "La entrega se ha completado y descontado del inventario",
        })
        fetchAppointments()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "No se pudo completar la cita",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error completing appointment:", error)
      toast({
        title: "Error",
        description: "Ocurrió un error al completar la cita",
        variant: "destructive",
      })
    } finally {
      setCompletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Citas Agendadas</h1>
        <p className="text-muted-foreground">Citas de donación y entregas de sangre programadas</p>
      </div>

      <div className="space-y-4">
        {appointments.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No hay citas programadas</p>
            </CardContent>
          </Card>
        ) : (
          appointments.map((appointment) => (
            <Card key={`${appointment.tipo_cita}-${appointment.cita_id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      {appointment.tipo_cita === "donacion" ? (
                        <User className="h-5 w-5" />
                      ) : (
                        <Package className="h-5 w-5" />
                      )}
                      {appointment.nombre}
                    </CardTitle>
                    <CardDescription>
                      {appointment.tipo_cita === "donacion"
                        ? `Usuario: ${appointment.nombre_usuario}`
                        : `Paciente - ${appointment.cantidad_requerida} unidad(es) requerida(s)`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={appointment.tipo_cita === "donacion" ? "default" : "secondary"}>
                      {appointment.tipo_cita === "donacion" ? "Donación" : "Entrega"}
                    </Badge>
                    {appointment.urgencia && (
                      <Badge variant={appointment.urgencia === "critical" ? "destructive" : "outline"}>
                        {appointment.urgencia}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {new Date(appointment.fecha).toLocaleDateString("es-ES", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {new Date(appointment.fecha).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 text-sm">
                      <Droplet className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Tipo de sangre: <strong>{appointment.tipo_sangre}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${appointment.num_contacto}`} className="hover:underline font-medium">
                        {appointment.num_contacto}
                      </a>
                    </div>
                  </div>

                  {appointment.notas && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-start gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Notas:</p>
                          <p className="text-sm text-muted-foreground">{appointment.notas}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {appointment.estado.toLowerCase() === "aprobada" && (
                    <div className="pt-2">
                      <Button
                        onClick={() => handleCompleteAppointment(appointment)}
                        disabled={completingId === appointment.cita_id}
                        className="w-full"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {completingId === appointment.cita_id
                          ? "Procesando..."
                          : appointment.tipo_cita === "donacion"
                            ? "Marcar como Completada (Agregar al Inventario)"
                            : "Marcar como Completada (Descontar del Inventario)"}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
