"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Shield, FileText, CheckCircle, AlertCircle } from "lucide-react"

interface Consent {
  consentimiento_id: number
  tipo_consentimiento: string
  aceptado: boolean
  fecha_consentimiento: string
  version_documento: string
}

interface ConsentData {
  consents: Consent[]
  all_required_accepted: boolean
  required_consents: string[]
}

const CONSENT_LABELS: Record<string, { title: string; description: string }> = {
  terminos_condiciones: {
    title: "Términos y Condiciones",
    description: "Acepto los términos y condiciones del programa de donación de sangre",
  },
  privacidad_datos: {
    title: "Privacidad de Datos",
    description: "Autorizo el uso de mis datos personales según la política de privacidad",
  },
  uso_sangre: {
    title: "Uso de Sangre Donada",
    description: "Autorizo el uso de mi sangre donada para transfusiones y tratamientos médicos",
  },
  investigacion: {
    title: "Investigación Médica (Opcional)",
    description: "Autorizo el uso de muestras para investigación médica",
  },
  notificaciones: {
    title: "Notificaciones (Opcional)",
    description: "Acepto recibir notificaciones sobre alertas urgentes y recordatorios",
  },
}

export function ConsentManager() {
  const [data, setData] = useState<ConsentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingConsents, setPendingConsents] = useState<Record<string, boolean>>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchConsents()
  }, [])

  const fetchConsents = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/consent", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const result = await response.json()
        setData(result)

        // Inicializar consentimientos pendientes
        const existing = result.consents.reduce(
          (acc: Record<string, boolean>, c: Consent) => {
            acc[c.tipo_consentimiento] = c.aceptado
            return acc
          },
          {} as Record<string, boolean>,
        )
        setPendingConsents(existing)
      }
    } catch (error) {
      console.error("[v0] Error fetching consents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleConsentChange = (tipo: string, checked: boolean) => {
    setPendingConsents((prev) => ({ ...prev, [tipo]: checked }))
  }

  const handleSubmit = async () => {
    setSubmitting(true)

    try {
      const token = localStorage.getItem("auth_token")

      // Enviar cada consentimiento modificado
      for (const [tipo, aceptado] of Object.entries(pendingConsents)) {
        // Solo enviar si es diferente al existente
        const existing = data?.consents.find((c) => c.tipo_consentimiento === tipo)
        if (!existing || existing.aceptado !== aceptado) {
          await fetch("/api/donor/consent", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              tipo_consentimiento: tipo,
              aceptado,
              version_documento: "1.0",
            }),
          })
        }
      }

      // Recargar consentimientos
      await fetchConsents()
      alert("Consentimientos actualizados exitosamente")
    } catch (error) {
      console.error("[v0] Error updating consents:", error)
      alert("Error al actualizar consentimientos")
    } finally {
      setSubmitting(false)
    }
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

  const allRequiredAccepted = data?.required_consents.every((rc) => pendingConsents[rc]) || false

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="w-6 h-6" />
              Consentimientos
            </h2>
            <p className="text-muted-foreground mt-1">Gestiona tus autorizaciones y permisos</p>
          </div>
          {allRequiredAccepted ? (
            <CheckCircle className="w-6 h-6 text-green-500" />
          ) : (
            <AlertCircle className="w-6 h-6 text-amber-500" />
          )}
        </div>

        {/* Status Message */}
        {!allRequiredAccepted && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-900 font-medium">
              Debes aceptar todos los consentimientos requeridos para poder donar sangre
            </p>
          </div>
        )}

        {/* Consent List */}
        <div className="space-y-4">
          {Object.entries(CONSENT_LABELS).map(([tipo, { title, description }]) => {
            const isRequired = data?.required_consents.includes(tipo)
            const existing = data?.consents.find((c) => c.tipo_consentimiento === tipo)
            const isChecked = pendingConsents[tipo] || false

            return (
              <div key={tipo} className="flex items-start gap-3 p-4 border rounded-lg">
                <Checkbox
                  id={tipo}
                  checked={isChecked}
                  onCheckedChange={(checked) => handleConsentChange(tipo, checked as boolean)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <label htmlFor={tipo} className="font-medium cursor-pointer flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    {title}
                    {isRequired && <span className="text-xs text-red-600">*Requerido</span>}
                  </label>
                  <p className="text-sm text-muted-foreground mt-1">{description}</p>
                  {existing && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Última actualización: {formatDate(existing.fecha_consentimiento)}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Submit Button */}
        <Button onClick={handleSubmit} disabled={submitting || !allRequiredAccepted} className="w-full" size="lg">
          {submitting ? "Guardando..." : "Guardar Consentimientos"}
        </Button>

        {/* Legal Notice */}
        <p className="text-xs text-muted-foreground text-center">
          Al aceptar estos consentimientos, confirmas que has leído y comprendido los documentos legales asociados.
          Puedes modificar tus consentimientos en cualquier momento.
        </p>
      </div>
    </Card>
  )
}
