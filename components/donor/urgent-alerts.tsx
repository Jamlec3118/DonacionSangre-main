"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, MapPin, Droplet, Phone, Calendar, Bell } from "lucide-react"

interface Alert {
  alerta_id: number
  titulo: string
  descripcion: string
  nivel_urgencia: string
  provincia: string
  tipo_sangre: string
  banco_nombre: string
  banco_direccion: string
  banco_telefono: string
  fecha_creacion: string
  coincide_provincia?: boolean
  coincide_tipo_sangre?: boolean
}

export function UrgentAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/alerts?includeMatching=true", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts)
      }
    } catch (error) {
      console.error("[v0] Error fetching alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  const getUrgencyBadge = (nivel: string) => {
    const config: Record<string, { label: string; className: string }> = {
      critica: { label: "Crítica", className: "bg-red-500" },
      alta: { label: "Alta", className: "bg-orange-500" },
      media: { label: "Media", className: "bg-yellow-500" },
      baja: { label: "Baja", className: "bg-blue-500" },
    }

    const { label, className } = config[nivel] || { label: nivel, className: "bg-gray-500" }
    return <Badge className={className}>{label}</Badge>
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-DO", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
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

  if (alerts.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Bell className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
        <p className="text-muted-foreground">No hay alertas urgentes en este momento</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => {
        const isHighMatch = alert.coincide_provincia && alert.coincide_tipo_sangre
        const isPartialMatch = alert.coincide_provincia || alert.coincide_tipo_sangre

        return (
          <Card
            key={alert.alerta_id}
            className={`p-4 ${
              isHighMatch
                ? "border-2 border-red-500 bg-red-50"
                : isPartialMatch
                  ? "border-2 border-orange-500 bg-orange-50"
                  : ""
            }`}
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <h3 className="font-bold text-lg">{alert.titulo}</h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {getUrgencyBadge(alert.nivel_urgencia)}
                    {isHighMatch && <Badge className="bg-green-500">Coincidencia Perfecta</Badge>}
                    {isPartialMatch && !isHighMatch && <Badge variant="secondary">Coincidencia Parcial</Badge>}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm">{alert.descripcion}</p>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {alert.tipo_sangre && (
                  <div className="flex items-center gap-2">
                    <Droplet
                      className={`w-4 h-4 ${alert.coincide_tipo_sangre ? "text-red-600" : "text-muted-foreground"}`}
                    />
                    <span className={alert.coincide_tipo_sangre ? "font-semibold text-red-600" : ""}>
                      Tipo de sangre: {alert.tipo_sangre}
                    </span>
                  </div>
                )}

                {alert.provincia && (
                  <div className="flex items-center gap-2">
                    <MapPin
                      className={`w-4 h-4 ${alert.coincide_provincia ? "text-red-600" : "text-muted-foreground"}`}
                    />
                    <span className={alert.coincide_provincia ? "font-semibold text-red-600" : ""}>
                      Provincia: {alert.provincia}
                    </span>
                  </div>
                )}

                {alert.banco_nombre && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{alert.banco_nombre}</span>
                  </div>
                )}

                {alert.banco_telefono && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a href={`tel:${alert.banco_telefono}`} className="text-primary hover:underline">
                      {alert.banco_telefono}
                    </a>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t">
                <p className="text-xs text-muted-foreground">Publicado: {formatDate(alert.fecha_creacion)}</p>
                <Button size="sm">
                  <Calendar className="w-4 h-4 mr-2" />
                  Agendar Donación
                </Button>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
