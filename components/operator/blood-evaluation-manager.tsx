"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, CheckCircle, XCircle, User, Droplet, Phone } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface BloodEvaluationRequest {
  solicitud_donacion_id: number
  donante_id: number
  estatus: string
  fecha_solicitud: string
  fecha_cita: string | null
  notas: string | null
  candidato_nombre: string
  edad: number
  num_contacto: string
  tipo_sangre: string
  estatus_donante: string
}

export function BloodEvaluationManager() {
  const [requests, setRequests] = useState<BloodEvaluationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<BloodEvaluationRequest | null>(null)
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [fechaCita, setFechaCita] = useState("")
  const [notas, setNotas] = useState("")
  const [motivoRechazo, setMotivoRechazo] = useState("")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/blood-evaluation", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching blood evaluation requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSchedule = async () => {
    if (!selectedRequest || !fechaCita) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/blood-evaluation/${selectedRequest.solicitud_donacion_id}/schedule`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fecha_cita: fechaCita, notas }),
      })

      if (response.ok) {
        setShowScheduleDialog(false)
        setFechaCita("")
        setNotas("")
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error scheduling blood evaluation:", error)
    } finally {
      setProcessing(false)
    }
  }

  const handleApprove = async () => {
    if (!selectedRequest) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/blood-evaluation/${selectedRequest.solicitud_donacion_id}/approve`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setShowApproveDialog(false)
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error approving blood evaluation:", error)
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedRequest) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/blood-evaluation/${selectedRequest.solicitud_donacion_id}/reject`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ motivo: motivoRechazo }),
      })

      if (response.ok) {
        setShowRejectDialog(false)
        setMotivoRechazo("")
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error rejecting blood evaluation:", error)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando solicitudes de evaluación de sangre...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Evaluación de Sangre</h2>
        <Badge variant="secondary">{requests.length} solicitudes</Badge>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No hay solicitudes de evaluación de sangre pendientes
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <Card key={request.solicitud_donacion_id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {request.candidato_nombre}
                  </CardTitle>
                  <Badge variant={request.estatus === "pendiente_evaluacion_sangre" ? "default" : "secondary"}>
                    {request.estatus === "pendiente_evaluacion_sangre" ? "Pendiente" : "Agendada"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Tipo de Sangre</p>
                    <p className="font-medium flex items-center gap-1">
                      <Droplet className="h-4 w-4 text-red-500" />
                      {request.tipo_sangre}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Edad</p>
                    <p className="font-medium">{request.edad} años</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Contacto</p>
                    <p className="font-medium flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {request.num_contacto}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha Solicitud</p>
                    <p className="font-medium">{new Date(request.fecha_solicitud).toLocaleDateString("es-ES")}</p>
                  </div>
                </div>

                {request.fecha_cita && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Cita agendada: {new Date(request.fecha_cita).toLocaleString("es-ES")}
                    </p>
                  </div>
                )}

                {request.notas && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Notas:</p>
                    <p className="text-sm">{request.notas}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  {request.estatus === "pendiente_evaluacion_sangre" && (
                    <Button
                      onClick={() => {
                        setSelectedRequest(request)
                        setShowScheduleDialog(true)
                      }}
                      className="flex-1"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Agendar Cita
                    </Button>
                  )}

                  {request.estatus === "evaluacion_sangre_agendada" && (
                    <>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request)
                          setShowApproveDialog(true)
                        }}
                        className="flex-1"
                        variant="default"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Aprobar Sangre
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request)
                          setShowRejectDialog(true)
                        }}
                        className="flex-1"
                        variant="destructive"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Rechazar
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Schedule Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agendar Cita de Evaluación de Sangre</DialogTitle>
            <DialogDescription>
              Programa una cita para evaluar la sangre de {selectedRequest?.candidato_nombre}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="fecha_cita">Fecha y Hora</Label>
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
                placeholder="Instrucciones o información adicional..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSchedule} disabled={!fechaCita || processing}>
              {processing ? "Agendando..." : "Confirmar Cita"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aprobar Sangre</DialogTitle>
            <DialogDescription>
              ¿Confirmas que la sangre de {selectedRequest?.candidato_nombre} es apta para donación? El candidato se
              convertirá en donante calificado.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleApprove} disabled={processing}>
              {processing ? "Aprobando..." : "Aprobar Sangre"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar Sangre</DialogTitle>
            <DialogDescription>
              Indica el motivo por el cual la sangre de {selectedRequest?.candidato_nombre} no es apta para donación.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="motivo">Motivo del Rechazo</Label>
              <Textarea
                id="motivo"
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Explica por qué la sangre no es apta..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={processing}>
              {processing ? "Rechazando..." : "Rechazar Sangre"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
