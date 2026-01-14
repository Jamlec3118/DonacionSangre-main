"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, Droplet, MapPin, Calendar, AlertCircle, User } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface BloodAlert {
  solicitud_id: number
  tipo_sangre: string
  cantidad_requerida: number
  nivel_urgencia: string
  hospital: string
  fecha_requerida: string
  fecha_solicitud: string
  nombre_paciente: string
  apellido_paciente: string
  edad_paciente: number
}

export function BloodAlerts() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState<BloodAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAlert, setSelectedAlert] = useState<BloodAlert | null>(null)
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  const [responseNotes, setResponseNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    console.log("[v0] BloodAlerts component mounted")
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    console.log("[v0] fetchAlerts called")
    try {
      const token = localStorage.getItem("auth_token")
      console.log("[v0] Token from localStorage:", token ? "present" : "missing")

      console.log("[v0] Fetching alerts from /api/donor/alerts")
      const response = await fetch("/api/donor/alerts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response ok:", response.ok)

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Alerts data received:", data)
        console.log("[v0] Number of alerts:", data.alerts?.length || 0)
        setAlerts(data.alerts || [])
      } else {
        const errorText = await response.text()
        console.error("[v0] Error fetching alerts:", response.status, response.statusText, errorText)
      }
    } catch (error) {
      console.error("[v0] Error fetching alerts:", error)
    } finally {
      setLoading(false)
      console.log("[v0] fetchAlerts completed")
    }
  }

  const handleRespond = (alert: BloodAlert) => {
    setSelectedAlert(alert)
    setShowResponseDialog(true)
    setResponseNotes("")
  }

  const handleSubmitResponse = async () => {
    if (!selectedAlert) return

    setSubmitting(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/respond-alert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          solicitud_id: selectedAlert.solicitud_id,
          notas: responseNotes,
        }),
      })

      if (response.ok) {
        setShowResponseDialog(false)
        setSelectedAlert(null)
        setResponseNotes("")
        // Refresh alerts
        fetchAlerts()
      } else {
        const error = await response.json()
        alert(error.error || "Error al responder a la alerta")
      }
    } catch (error) {
      console.error("[v0] Error responding to alert:", error)
      alert("Error al responder a la alerta")
    } finally {
      setSubmitting(false)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case "alta":
      case "urgente":
        return "destructive"
      case "media":
      case "moderada":
        return "default"
      case "baja":
      case "normal":
        return "secondary"
      default:
        return "outline"
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "No especificada"
    try {
      return new Date(dateString).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return "Fecha no disponible"
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando alertas...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Alertas de Sangre</h1>
        </div>
        <p className="text-muted-foreground">
          Solicitudes de sangre que coinciden con tu tipo de sangre. Responde si puedes donar.
        </p>
      </div>

      {alerts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No hay alertas activas</h3>
            <p className="text-muted-foreground text-center max-w-md">
              Actualmente no hay solicitudes de sangre que coincidan con tu tipo de sangre. Te notificaremos cuando haya
              nuevas solicitudes.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {alerts.map((alert) => (
            <Card key={alert.solicitud_id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Droplet className="h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">Se necesita sangre tipo {alert.tipo_sangre}</CardTitle>
                      <Badge variant={getUrgencyColor(alert.nivel_urgencia)}>{alert.nivel_urgencia || "Normal"}</Badge>
                    </div>
                    <CardDescription>
                      Solicitud #{alert.solicitud_id} - Creada el {formatDate(alert.fecha_solicitud)}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Paciente</p>
                        <p className="text-sm text-muted-foreground">
                          {alert.nombre_paciente} {alert.apellido_paciente}
                        </p>
                        <p className="text-xs text-muted-foreground">{alert.edad_paciente} años</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Droplet className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Cantidad Requerida</p>
                        <p className="text-sm text-muted-foreground">{alert.cantidad_requerida} unidad(es)</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Hospital</p>
                        <p className="text-sm text-muted-foreground">{alert.hospital}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Fecha Requerida</p>
                        <p className="text-sm text-muted-foreground">{formatDate(alert.fecha_requerida)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-primary" />
                    <p className="text-sm">Tu tipo de sangre es compatible con esta solicitud. ¿Puedes ayudar?</p>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={() => handleRespond(alert)} className="gap-2">
                      <Bell className="h-4 w-4" />
                      Responder a esta Alerta
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Responder a Alerta de Sangre</DialogTitle>
            <DialogDescription>
              Confirma que puedes donar sangre para esta solicitud. El operador del banco de sangre revisará tu
              respuesta y te contactará para coordinar la donación.
            </DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Tipo de sangre:</span> {selectedAlert.tipo_sangre}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Cantidad:</span> {selectedAlert.cantidad_requerida} unidad(es)
                </p>
                <p className="text-sm">
                  <span className="font-medium">Hospital:</span> {selectedAlert.hospital}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas adicionales (opcional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Ej: Puedo donar mañana por la tarde, disponibilidad de horario, etc."
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmitResponse} disabled={submitting}>
              {submitting ? "Enviando..." : "Confirmar Disponibilidad"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
