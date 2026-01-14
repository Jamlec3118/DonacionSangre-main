"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, Heart, Calendar, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Donation {
  donacion_id: number
  fecha: string
  observaciones: string
  resultado: string
  banco_nombre: string
  banco_direccion: string
}

interface DonationRequest {
  solicitud_id: number
  fecha_solicitud: string
  estatus: string
  fecha_cita: string | null
  notas: string | null
}

export function DonationHistory() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRejection, setSelectedRejection] = useState<string | null>(null)
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("auth_token")

      const [donationsRes, requestsRes] = await Promise.all([
        fetch("/api/donations", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/donor/requests", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (donationsRes.ok) {
        const data = await donationsRes.json()
        setDonations(data.donations || [])
      }

      if (requestsRes.ok) {
        const data = await requestsRes.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching history:", error)
      toast({
        title: "Error",
        description: "No se pudo cargar el historial",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "Fecha no disponible"

    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) {
        return "Fecha inválida"
      }
      return date.toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch (error) {
      console.error("[v0] Error formatting date:", dateString, error)
      return "Fecha inválida"
    }
  }

  const getStatusBadge = (estatus: string) => {
    switch (estatus.toLowerCase()) {
      case "aprobada":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3" />
            Aprobada
          </span>
        )
      case "rechazada":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle className="h-3 w-3" />
            Rechazada
          </span>
        )
      case "pendiente":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3" />
            Pendiente
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {estatus}
          </span>
        )
    }
  }

  const handleViewRejection = (notas: string) => {
    setSelectedRejection(notas)
    setShowRejectionDialog(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Historial de Donaciones</h1>
        <p className="text-muted-foreground">Revisa tus solicitudes y donaciones completadas</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Solicitudes de Donación</h2>
        {requests.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Clock className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No tienes solicitudes de donación</p>
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.solicitud_id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    Solicitud #{request.solicitud_id}
                  </CardTitle>
                  {getStatusBadge(request.estatus)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Solicitada: {formatDate(request.fecha_solicitud)}
                </div>
                {request.fecha_cita && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Fecha de cita:</span>
                    <p className="mt-1">{formatDate(request.fecha_cita)}</p>
                  </div>
                )}
                {request.estatus.toLowerCase() === "rechazada" && request.notas && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewRejection(request.notas!)}
                    className="w-full"
                  >
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Ver Razón del Rechazo
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Existing donations section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Donaciones Completadas</h2>
        {donations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Heart className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Aún no has completado donaciones</p>
            </CardContent>
          </Card>
        ) : (
          donations.map((donation) => (
            <Card key={donation.donacion_id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    {donation.banco_nombre}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {formatDate(donation.fecha)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {donation.observaciones && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Observaciones:</span>
                    <p className="mt-1">{donation.observaciones}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Razón del Rechazo
            </DialogTitle>
            <DialogDescription>
              El operador proporcionó la siguiente razón para rechazar tu solicitud de donación:
            </DialogDescription>
          </DialogHeader>
          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm">{selectedRejection}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
