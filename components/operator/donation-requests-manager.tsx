"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Heart, User, Droplet, Calendar, CheckCircle, XCircle, Phone } from "lucide-react"

interface DonationRequest {
  solicitud_donacion_id: number
  fecha_solicitud: string
  estatus: string
  fecha_cita: string | null
  notas: string | null
  donante_id: number
  donante_nombre: string
  num_contacto: string
  tipo_sangre: string
  nombre_usuario: string
}

export function DonationRequestsManager() {
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<DonationRequest | null>(null)
  const [fechaCita, setFechaCita] = useState("")
  const [notas, setNotas] = useState("")
  const [processing, setProcessing] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [motivoRechazo, setMotivoRechazo] = useState("")

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/donation-requests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching donation requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRequest = async (solicitudId: number, estatus: string) => {
    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/donation-requests", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          solicitud_id: solicitudId,
          estatus,
          fecha_cita: fechaCita || null,
          notas: estatus === "rechazada" ? motivoRechazo : notas || null,
        }),
      })

      if (response.ok) {
        fetchRequests()
        setSelectedRequest(null)
        setFechaCita("")
        setNotas("")
        setShowRejectDialog(false)
        setMotivoRechazo("")
      }
    } catch (error) {
      console.error("[v0] Error updating donation request:", error)
    } finally {
      setProcessing(false)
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
        <h1 className="text-3xl font-bold">Solicitudes de Donación</h1>
        <p className="text-muted-foreground">Gestiona las solicitudes de donación recibidas de los donantes</p>
      </div>

      <div className="space-y-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No hay solicitudes de donación pendientes</p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.solicitud_donacion_id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" />
                      Solicitud de Donación #{request.solicitud_donacion_id}
                    </CardTitle>
                    <CardDescription>Usuario: {request.nombre_usuario}</CardDescription>
                  </div>
                  <Badge variant={request.estatus === "pendiente" ? "default" : "secondary"}>{request.estatus}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{request.donante_nombre}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Droplet className="h-4 w-4 text-muted-foreground" />
                      <span>{request.tipo_sangre}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{request.num_contacto}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(request.fecha_solicitud).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {request.fecha_cita && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium">Cita agendada:</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(request.fecha_cita).toLocaleString("es-ES", {
                          dateStyle: "full",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  )}

                  {request.notas && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium">Notas:</p>
                      <p className="text-sm text-muted-foreground">{request.notas}</p>
                    </div>
                  )}

                  {request.estatus === "pendiente" && (
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedRequest(request)
                              setFechaCita("")
                              setNotas("")
                            }}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Aprobar y Agendar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Aprobar Solicitud y Agendar Cita</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="fecha_cita">Fecha y Hora de la Cita</Label>
                              <Input
                                id="fecha_cita"
                                type="datetime-local"
                                value={fechaCita}
                                onChange={(e) => setFechaCita(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor="notas">Notas (opcional)</Label>
                              <Textarea
                                id="notas"
                                value={notas}
                                onChange={(e) => setNotas(e.target.value)}
                                placeholder="Instrucciones para el donante..."
                              />
                            </div>
                            <Button
                              className="w-full"
                              onClick={() => handleUpdateRequest(request.solicitud_donacion_id, "aprobada")}
                              disabled={processing || !fechaCita}
                            >
                              Confirmar y Agendar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setSelectedRequest(request)
                              setMotivoRechazo("")
                              setShowRejectDialog(true)
                            }}
                            disabled={processing}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Rechazar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Rechazar Solicitud de Donación</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="motivo_rechazo">Motivo del Rechazo *</Label>
                              <Textarea
                                id="motivo_rechazo"
                                value={motivoRechazo}
                                onChange={(e) => setMotivoRechazo(e.target.value)}
                                placeholder="Explica por qué se rechaza esta solicitud..."
                                className="min-h-[100px]"
                                required
                              />
                              <p className="text-sm text-muted-foreground mt-1">
                                Este motivo será visible para el donante
                              </p>
                            </div>
                            <Button
                              className="w-full"
                              variant="destructive"
                              onClick={() => handleUpdateRequest(request.solicitud_donacion_id, "rechazada")}
                              disabled={processing || !motivoRechazo.trim()}
                            >
                              Confirmar Rechazo
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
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
