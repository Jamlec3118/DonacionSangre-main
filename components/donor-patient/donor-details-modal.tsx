"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Heart, User, Phone, Calendar, AlertCircle, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface DonorRegistration {
  id: string
  registrationNumber: string
  bloodType: string
  status: "pending" | "approved" | "rejected" | "active"
  eligibilityStatus: "eligible" | "temporarily_ineligible" | "ineligible"
  lastDonationDate?: string
  totalDonations: number
  nextEligibleDate?: string
  firstName: string
  lastName: string
  age: number
  phone: string
  createdAt: string
  updatedAt: string
  statusDisplay: string
}

interface DonorDetailsModalProps {
  registration: DonorRegistration
  onClose: () => void
  onRegistrationUpdated?: () => void
}

export function DonorDetailsModal({ registration, onClose, onRegistrationUpdated }: DonorDetailsModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleScheduleDonation = async () => {
    setLoading(true)
    try {
      console.log("[v0] Scheduling donation for registration:", registration.id)

      // In a real app, this would schedule a donation appointment
      toast({
        title: "Cita agendada",
        description: "Tu cita de donación ha sido agendada exitosamente.",
      })

      onClose()
      onRegistrationUpdated?.()
    } catch (error) {
      console.error("Error scheduling donation:", error)
      toast({
        title: "Error",
        description: "No se pudo agendar la cita. Inténtalo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary"
      case "approved":
        return "default"
      case "active":
        return "default"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getEligibilityColor = (eligibility: string) => {
    switch (eligibility) {
      case "eligible":
        return "default"
      case "temporarily_ineligible":
        return "secondary"
      case "ineligible":
        return "destructive"
      default:
        return "secondary"
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Detalles del Registro de Donante
          </DialogTitle>
          <DialogDescription>Información completa del registro #{registration.registrationNumber}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Basic Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant={getStatusColor(registration.status)}>{registration.statusDisplay}</Badge>
              {registration.eligibilityStatus && (
                <Badge variant={getEligibilityColor(registration.eligibilityStatus)}>
                  {registration.eligibilityStatus === "eligible"
                    ? "Elegible"
                    : registration.eligibilityStatus === "temporarily_ineligible"
                      ? "Temp. No Elegible"
                      : "No Elegible"}
                </Badge>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Donante:</span>
                  <span>
                    {registration.firstName} {registration.lastName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Teléfono:</span>
                  <span>{registration.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Edad:</span>
                  <span>{registration.age} años</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Heart className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Tipo de Sangre:</span>
                  <span className="font-bold text-primary">{registration.bloodType}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Donaciones:</span>
                  <span>{registration.totalDonations}</span>
                </div>
                {registration.lastDonationDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Última Donación:</span>
                    <span>{new Date(registration.lastDonationDate).toLocaleDateString("es-ES")}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Eligibility Information */}
          {registration.eligibilityStatus === "eligible" && (
            <Alert className="border-green-500/50 bg-green-500/10">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>¡Estás elegible para donar! Puedes agendar tu próxima donación.</AlertDescription>
            </Alert>
          )}

          {registration.eligibilityStatus === "temporarily_ineligible" && registration.nextEligibleDate && (
            <Alert className="border-yellow-500/50 bg-yellow-500/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Temporalmente no elegible. Podrás donar nuevamente el{" "}
                {new Date(registration.nextEligibleDate).toLocaleDateString("es-ES")}.
              </AlertDescription>
            </Alert>
          )}

          {registration.eligibilityStatus === "ineligible" && (
            <Alert className="border-red-500/50 bg-red-500/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Actualmente no elegible para donación. Contacta con nuestro equipo médico para más información.
              </AlertDescription>
            </Alert>
          )}

          <Separator />

          {/* Timestamps */}
          <div className="text-sm text-muted-foreground space-y-1">
            <div>Registrado: {new Date(registration.createdAt).toLocaleString("es-ES")}</div>
            <div>Última actualización: {new Date(registration.updatedAt).toLocaleString("es-ES")}</div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            {registration.eligibilityStatus === "eligible" && ["approved", "active"].includes(registration.status) && (
              <Button onClick={handleScheduleDonation} disabled={loading}>
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Agendando...
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4 mr-2" />
                    Agendar Donación
                  </>
                )}
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
