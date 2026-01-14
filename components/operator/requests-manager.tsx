"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ClipboardList, User, Droplet, Calendar, CheckCircle, X, Phone, Mail } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface BloodRequest {
  solicitud_id: number
  fecha_solicitud: string
  tipo_sangre: string
  cantidad_requerida: number
  urgencia: string
  paciente_nombre: string
  hospital: string
  estado: string
  contacto: string
  solicitante_nombre: string
  solicitante_correo: string
  solicitante_telefono: string
}

export function RequestsManager() {
  const { user } = useAuth()
  const [requests, setRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null)
  const [showAcceptDialog, setShowAcceptDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [motivoRechazo, setMotivoRechazo] = useState("")
  const [appointmentDate, setAppointmentDate] = useState("")
  const [appointmentTime, setAppointmentTime] = useState("")
  const [appointmentLocation, setAppointmentLocation] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/requests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setRequests(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = (request: BloodRequest) => {
    setSelectedRequest(request)
    setShowAcceptDialog(true)
  }

  const handleReject = (request: BloodRequest) => {
    setSelectedRequest(request)
    setMotivoRechazo("")
    setShowRejectDialog(true)
  }

  const confirmReject = async () => {
    if (!selectedRequest || !motivoRechazo.trim()) {
      alert("Por favor proporcione un motivo para el rechazo")
      return
    }

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/requests", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          solicitud_id: selectedRequest.solicitud_id,
          estatus_nombre: "Rechazada",
          motivo_rechazo: motivoRechazo,
        }),
      })

      if (response.ok) {
        setShowRejectDialog(false)
        setSelectedRequest(null)
        setMotivoRechazo("")
        fetchRequests()
        alert("Solicitud rechazada exitosamente")
      }
    } catch (error) {
      console.error("[v0] Error rejecting request:", error)
    }
  }

  const confirmAppointment = async () => {
    if (!selectedRequest || !appointmentDate || !appointmentTime || !appointmentLocation) {
      alert("Por favor complete todos los campos")
      return
    }

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/requests", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          solicitud_id: selectedRequest.solicitud_id,
          estatus_nombre: "Aprobada",
          fecha_cita: `${appointmentDate} ${appointmentTime}`,
          lugar_cita: appointmentLocation,
        }),
      })

      if (response.ok) {
        setShowAcceptDialog(false)
        setSelectedRequest(null)
        setAppointmentDate("")
        setAppointmentTime("")
        setAppointmentLocation("")
        setNotes("")
        fetchRequests()
        alert("Solicitud aceptada y cita agendada exitosamente")
      }
    } catch (error) {
      console.error("[v0] Error accepting request:", error)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestión de Solicitudes</h1>
        <p className="text-muted-foreground">Administra las solicitudes de sangre recibidas</p>
      </div>

      <div className="space-y-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No hay solicitudes pendientes</p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.solicitud_id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <ClipboardList className="h-5 w-5" />
                      <span className="font-bold">Solicitud #{request.solicitud_id}</span>
                    </CardTitle>
                    <CardDescription>{request.hospital}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge
                      variant={
                        request.urgencia === "critical"
                          ? "destructive"
                          : request.urgencia === "urgent"
                            ? "default"
                            : "secondary"
                      }
                    >
                      {request.urgencia}
                    </Badge>
                    <Badge variant="outline">{request.estado}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4 bg-muted/50">
                    <h4 className="font-semibold mb-3 text-sm">Información de Contacto del Solicitante</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{request.solicitante_nombre}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {request.solicitante_telefono !== "N/A" ? (
                          <a href={`tel:${request.solicitante_telefono}`} className="hover:underline font-medium">
                            {request.solicitante_telefono}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">No disponible</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {request.solicitante_correo !== "No disponible" && request.solicitante_correo !== "N/A" ? (
                          <a href={`mailto:${request.solicitante_correo}`} className="hover:underline font-medium">
                            {request.solicitante_correo}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">No disponible</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>Paciente: {request.paciente_nombre}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Droplet className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {request.tipo_sangre} - {request.cantidad_requerida} unidades
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(request.fecha_solicitud).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {request.estado.toLowerCase() === "pendiente" && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAccept(request)}>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Aceptar y Agendar Cita
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleReject(request)}>
                        <X className="h-4 w-4 mr-2" />
                        Rechazar
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Agendar Cita para Solicitud #{selectedRequest?.solicitud_id}</DialogTitle>
            <DialogDescription>
              Complete los detalles de la cita para el solicitante. Se le notificará por los medios de contacto
              proporcionados.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="date">Fecha de la Cita</Label>
              <Input
                id="date"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="time">Hora de la Cita</Label>
              <Input
                id="time"
                type="time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Lugar de la Cita</Label>
              <Input
                id="location"
                placeholder="Ej: Hospital Central, Sala 3"
                value={appointmentLocation}
                onChange={(e) => setAppointmentLocation(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notas Adicionales (Opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Instrucciones especiales o información adicional"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAcceptDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={confirmAppointment}>Confirmar y Aceptar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Rechazar Solicitud de Sangre</DialogTitle>
            <DialogDescription>
              Por favor proporcione un motivo para el rechazo. Esta información será visible para el solicitante.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="motivo_rechazo">Motivo del Rechazo *</Label>
              <Textarea
                id="motivo_rechazo"
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Explique por qué se rechaza esta solicitud..."
                className="min-h-[120px]"
                required
              />
              <p className="text-sm text-muted-foreground">Este motivo será visible para el solicitante</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmReject} disabled={!motivoRechazo.trim()}>
              Confirmar Rechazo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
