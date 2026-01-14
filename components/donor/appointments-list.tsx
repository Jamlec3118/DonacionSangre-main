"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Clock, X } from "lucide-react"

interface Appointment {
  cita_id: number
  fecha_hora: string
  estado_cita: string
  banco_nombre: string
  banco_direccion: string
  banco_provincia: string
  banco_telefono: string
  tipo_producto: string
  notas: string
  motivo_cancelacion: string
}

export function AppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setAppointments(data.appointments)
      }
    } catch (error) {
      console.error("[v0] Error fetching appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelAppointment = async (cita_id: number) => {
    if (!confirm("¿Estás seguro de que deseas cancelar esta cita?")) return

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/appointments", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cita_id,
          estado_cita: "cancelada",
          motivo_cancelacion: "Cancelada por el donante",
        }),
      })

      if (response.ok) {
        fetchAppointments()
      }
    } catch (error) {
      console.error("[v0] Error canceling appointment:", error)
    }
  }

  const getStatusBadge = (estado: string) => {
    const statusConfig: Record<
      string,
      { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
    > = {
      programada: { label: "Programada", variant: "default" },
      confirmada: { label: "Confirmada", variant: "default" },
      completada: { label: "Completada", variant: "secondary" },
      cancelada: { label: "Cancelada", variant: "destructive" },
      no_asistio: { label: "No Asistió", variant: "outline" },
    }

    const config = statusConfig[estado] || { label: estado, variant: "outline" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString("es-DO", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("es-DO", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-1/4"></div>
          <div className="h-20 bg-muted rounded"></div>
        </div>
      </Card>
    )
  }

  if (appointments.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
        <p className="text-muted-foreground">No tienes citas programadas</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {appointments.map((apt) => {
        const { date, time } = formatDateTime(apt.fecha_hora)
        const isPast = new Date(apt.fecha_hora) < new Date()
        const canCancel = !isPast && ["programada", "confirmada"].includes(apt.estado_cita)

        return (
          <Card key={apt.cita_id} className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{apt.banco_nombre}</h3>
                  {getStatusBadge(apt.estado_cita)}
                </div>
                <p className="text-sm text-muted-foreground capitalize">{date}</p>
              </div>
              {canCancel && (
                <Button variant="ghost" size="sm" onClick={() => handleCancelAppointment(apt.cita_id)}>
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{time}</span>
              </div>
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 mt-0.5" />
                <div>
                  <p>{apt.banco_direccion}</p>
                  <p>{apt.banco_provincia}</p>
                </div>
              </div>
            </div>

            {apt.motivo_cancelacion && (
              <div className="mt-3 p-2 bg-destructive/10 rounded text-sm text-destructive">
                Motivo de cancelación: {apt.motivo_cancelacion}
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}
