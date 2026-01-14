"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Heart, MapPin, AlertCircle, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface BloodRequest {
  solicitud_id: number
  fecha_solicitud: string
  fecha_requerida: string
  nivel_urgencia: string
  paciente_nombre: string
  hospital: string
  tipo_sangre_requerido: string
  estatus: string
  postulaciones_activas: number
}

export function CompatibleRequests() {
  const [requests, setRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null)
  const [notes, setNotes] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/compatible-requests", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests)
      }
    } catch (error) {
      console.error("Error fetching requests:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las solicitudes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!selectedRequest) return

    setApplying(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          solicitud_id: selectedRequest.solicitud_id,
          notas: notes,
        }),
      })

      if (response.ok) {
        toast({
          title: "Éxito",
          description: "Tu postulación ha sido enviada",
        })
        setSelectedRequest(null)
        setNotes("")
        fetchRequests()
      } else {
        const data = await response.json()
        throw new Error(data.error || "Error al postularse")
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar la postulación",
        variant: "destructive",
      })
    } finally {
      setApplying(false)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case "critica":
        return "destructive"
      case "alta":
        return "default"
      case "media":
        return "secondary"
      default:
        return "outline"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Solicitudes Compatibles</h1>
          <p className="text-muted-foreground">Estas solicitudes son compatibles con tu tipo de sangre</p>
        </div>

        {requests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No hay solicitudes compatibles en este momento</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((request) => (
              <Card key={request.solicitud_id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {request.paciente_nombre}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {request.hospital}
                      </CardDescription>
                    </div>
                    <Badge variant={getUrgencyColor(request.nivel_urgencia)}>{request.nivel_urgencia}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Tipo de Sangre:</span>
                      <p className="font-medium">{request.tipo_sangre_requerido}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Fecha Requerida:</span>
                      <p className="font-medium">{new Date(request.fecha_requerida).toLocaleDateString("es-ES")}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Estado:</span>
                      <p className="font-medium">{request.estatus}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Postulaciones:</span>
                      <p className="font-medium">{request.postulaciones_activas}</p>
                    </div>
                  </div>

                  <Button onClick={() => setSelectedRequest(request)} className="w-full">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Postularme para Donar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Postulación</DialogTitle>
            <DialogDescription>
              Te estás postulando para donar sangre a {selectedRequest?.paciente_nombre}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Al postularte, el hospital podrá contactarte para coordinar la donación.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Agrega cualquier información adicional..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>
              Cancelar
            </Button>
            <Button onClick={handleApply} disabled={applying}>
              {applying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar Postulación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
