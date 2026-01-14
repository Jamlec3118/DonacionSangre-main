"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, AlertTriangle, CheckCircle, FileText, User, MapPin, Calendar, XCircle } from "lucide-react"
import { useState } from "react"

interface BloodRequest {
  id: string
  requestNumber: string
  bloodType: string
  unitsRequested: number
  unitsFulfilled: number
  urgencyLevel: "routine" | "urgent" | "emergency" | "critical"
  status: "pending" | "searching" | "partial" | "fulfilled" | "cancelled"
  requiredByDate: string
  medicalIndication: string
  patientFirstName?: string
  patientLastName?: string
  hospitalName?: string
  createdAt: string
  updatedAt: string
  urgencyDisplay: string
  statusDisplay: string
  notas?: string
}

interface RequestDetailsModalProps {
  request: BloodRequest
  onClose: () => void
  onRequestUpdated?: () => void
}

export function RequestDetailsModal({ request, onClose, onRequestUpdated }: RequestDetailsModalProps) {
  const [isCancelling, setIsCancelling] = useState(false)
  const [showRejectionReason, setShowRejectionReason] = useState(false)

  const handleCancelRequest = async () => {
    if (!confirm("¿Estás seguro de que quieres cancelar esta solicitud? Esta acción no se puede deshacer.")) {
      return
    }

    setIsCancelling(true)
    try {
      const response = await fetch(`/api/blood-requests/${request.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Error al cancelar la solicitud")
      }

      const result = await response.json()
      console.log("[v0] Request cancelled successfully:", result)

      // Show success message and close modal
      alert("Solicitud cancelada exitosamente")
      onClose()
      if (onRequestUpdated) {
        onRequestUpdated()
      }
    } catch (error) {
      console.error("Error cancelling request:", error)
      alert(error instanceof Error ? error.message : "Error al cancelar la solicitud")
    } finally {
      setIsCancelling(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary"
      case "searching":
        return "default"
      case "partial":
        return "outline"
      case "fulfilled":
        return "default"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "routine":
        return "secondary"
      case "urgent":
        return "default"
      case "emergency":
        return "destructive"
      case "critical":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "searching":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "partial":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />
      case "fulfilled":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "cancelled":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getRejectionReason = () => {
    if (!request.notas) return null
    const match = request.notas.match(/Motivo del rechazo: (.+)/)
    return match ? match[1] : request.notas
  }

  const rejectionReason = getRejectionReason()

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Solicitud {request.requestNumber}
          </DialogTitle>
          <DialogDescription>Detalles completos de la solicitud de sangre</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="flex items-center gap-2">
            {getStatusIcon(request.status)}
            <Badge variant={getStatusColor(request.status)}>{request.statusDisplay}</Badge>
            <Badge variant={getUrgencyColor(request.urgencyLevel)}>{request.urgencyDisplay}</Badge>
          </div>

          {request.status === "cancelled" && rejectionReason && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium mb-1">Solicitud Rechazada</div>
                <div className="text-sm">{rejectionReason}</div>
              </AlertDescription>
            </Alert>
          )}

          {/* Blood Type and Units */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground">TIPO DE SANGRE</h3>
              <div className="text-2xl font-bold text-primary">{request.bloodType}</div>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-sm text-muted-foreground">UNIDADES</h3>
              <div className="text-lg">
                <span className="font-bold">{request.unitsRequested}</span> solicitadas
                {request.unitsFulfilled > 0 && (
                  <div className="text-sm text-green-600">{request.unitsFulfilled} asignadas</div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Medical Information */}
          <div className="space-y-4">
            <h3 className="font-medium">Información Médica</h3>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Indicación Médica</div>
              <div className="text-sm">{request.medicalIndication}</div>
            </div>
          </div>

          <Separator />

          {/* Patient Information */}
          {(request.patientFirstName || request.patientLastName) && (
            <>
              <div className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Información del Paciente
                </h3>
                <div className="text-sm">
                  {request.patientFirstName} {request.patientLastName}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Hospital Information */}
          {request.hospitalName && (
            <>
              <div className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Hospital/Institución
                </h3>
                <div className="text-sm">{request.hospitalName}</div>
              </div>
              <Separator />
            </>
          )}

          {/* Timeline */}
          <div className="space-y-4">
            <h3 className="font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Fechas Importantes
            </h3>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha requerida:</span>
                <span className="font-medium">
                  {new Date(request.requiredByDate).toLocaleDateString("es-ES", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Solicitud creada:</span>
                <span>{new Date(request.createdAt).toLocaleDateString("es-ES")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Última actualización:</span>
                <span>{new Date(request.updatedAt).toLocaleDateString("es-ES")}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
            {request.status === "pending" && (
              <Button variant="destructive" size="sm" onClick={handleCancelRequest} disabled={isCancelling}>
                {isCancelling ? "Cancelando..." : "Cancelar Solicitud"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
