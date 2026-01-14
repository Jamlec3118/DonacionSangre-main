"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Droplet, CheckCircle, XCircle } from "lucide-react"

interface EvaluationRequest {
  solicitud_donacion_id: number
  fecha_solicitud: string
  estatus: string
  fecha_cita: string | null
  notas: string
  donante_id: number
  donante_nombre: string
  donante_telefono: string
  tipo_sangre: string
  edad: number
  num_identificacion: string
}

export function EvaluationsManager() {
  const [requests, setRequests] = useState<EvaluationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<EvaluationRequest | null>(null)
  const [fechaCita, setFechaCita] = useState("")
  const [notasCita, setNotasCita] = useState("")
  const [motivoRechazo, setMotivoRechazo] = useState("")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/evaluations", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching evaluation requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSchedule = async () => {
    if (!selectedRequest || !fechaCita) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/evaluations/${selectedRequest.solicitud_donacion_id}/schedule`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fecha_cita: fechaCita, notas: notasCita }),
      })

      if (response.ok) {
        setScheduleModalOpen(false)
        setFechaCita("")
        setNotasCita("")
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error scheduling evaluation:", error)
    } finally {
      setProcessing(false)
    }
  }

  const handleApprove = async () => {
    if (!selectedRequest) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/evaluations/${selectedRequest.solicitud_donacion_id}/approve`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setApproveModalOpen(false)
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error approving candidate:", error)
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedRequest) return

    setProcessing(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/operator/evaluations/${selectedRequest.solicitud_donacion_id}/reject`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ motivo: motivoRechazo }),
      })

      if (response.ok) {
        setRejectModalOpen(false)
        setMotivoRechazo("")
        fetchRequests()
      }
    } catch (error) {
      console.error("[v0] Error rejecting candidate:", error)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Clock className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Solicitudes de Evaluación</h2>
        <p className="text-muted-foreground">Candidatos solicitando evaluación para donar sangre</p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No hay solicitudes de evaluación pendientes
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
                    {request.donante_nombre}
                  </CardTitle>
                  <Badge variant={request.estatus === "evaluacion_agendada" ? "default" : "secondary"}>
                    {request.estatus === "pendiente_evaluacion" ? "Pendiente" : "Cita Agendada"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Tipo de Sangre</p>
                    <div className="flex items-center gap-2 font-medium">
                      <Droplet className="h-4 w-4 text-red-500" />
                      {request.tipo_sangre}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Edad</p>
                    <p className="font-medium">{request.edad} años</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Teléfono</p>
                    <a href={`tel:${request.donante_telefono}`} className="font-medium hover:underline">
                      {request.donante_telefono}
                    </a>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha Solicitud</p>
                    <p className="font-medium">{new Date(request.fecha_solicitud).toLocaleDateString("es-ES")}</p>
                  </div>
                </div>

                {request.fecha_cita && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Calendar className="h-4 w-4" />
                      <p className="font-medium">
                        Cita agendada: {new Date(request.fecha_cita).toLocaleString("es-ES")}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {request.estatus === "pendiente_evaluacion" && (
                    <Button
                      onClick={() => {
                        setSelectedRequest(request)
                        setScheduleModalOpen(true)
                      }}
                      className="flex-1"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Agendar Cita
                    </Button>
                  )}
                  {request.estatus === "evaluacion_agendada" && (
                    <>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request)
                          setApproveModalOpen(true)
                        }}
                        className="flex-1"
                        variant="default"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Aprobar
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request)
                          setRejectModalOpen(true)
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

      {/* Schedule Modal */}
      <Dialog open={scheduleModalOpen} onOpenChange={setScheduleModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agendar Cita de Evaluación</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Fecha y Hora</label>
              <Input type="datetime-local" value={fechaCita} onChange={(e) => setFechaCita(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Notas (opcional)</label>
              <Textarea
                value={notasCita}
                onChange={(e) => setNotasCita(e.target.value)}
                placeholder="Instrucciones para el candidato..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSchedule} disabled={!fechaCita || processing}>
              {processing ? "Agendando..." : "Agendar Cita"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Modal */}
      <Dialog open={approveModalOpen} onOpenChange={setApproveModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aprobar Candidato</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium">¿Aprobar a {selectedRequest?.donante_nombre}?</p>
                <p className="text-sm text-muted-foreground">
                  El candidato será marcado como donante calificado y podrá solicitar donar sangre.
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleApprove} disabled={processing}>
              {processing ? "Aprobando..." : "Aprobar Candidato"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar Candidato</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <XCircle className="h-8 w-8 text-red-600" />
              <div>
                <p className="font-medium">¿Rechazar a {selectedRequest?.donante_nombre}?</p>
                <p className="text-sm text-muted-foreground">
                  El candidato será marcado como no elegible para donar sangre.
                </p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Motivo del rechazo</label>
              <Textarea
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Explica por qué el candidato no es elegible..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={processing}>
              {processing ? "Rechazando..." : "Rechazar Candidato"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
