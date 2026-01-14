"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, CheckCircle } from "lucide-react"

interface BloodRequestFormProps {
  onSuccess?: () => void
}

export function BloodRequestForm({ onSuccess }: BloodRequestFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState({
    bloodType: "",
    unitsRequested: "",
    urgencyLevel: "",
    requiredByDate: "",
    medicalIndication: "",
    specialRequirements: "",
    patientFirstName: "",
    patientLastName: "",
    patientBirthDate: "",
    patientGender: "",
    hospitalName: "",
    doctorName: "",
    contactPhone: "",
    contactEmail: "",
    notes: "",
    isEmergency: false,
    searchRadiusKm: "50",
  })

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
    setSuccess("")
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    setValidationErrors({})

    try {
      const token = localStorage.getItem("auth_token")

      let patientAge = null
      if (formData.patientBirthDate) {
        const birthDate = new Date(formData.patientBirthDate)
        const today = new Date()
        patientAge = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          patientAge--
        }
      }

      const response = await fetch("/api/blood-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          bloodType: formData.bloodType,
          unitsRequested: Number.parseInt(formData.unitsRequested),
          urgencyLevel: formData.urgencyLevel,
          requiredByDate: formData.requiredByDate,
          medicalIndication: formData.medicalIndication,
          specialRequirements: formData.specialRequirements || null,
          patientFirstName: formData.patientFirstName || null,
          patientLastName: formData.patientLastName || null,
          patientBirthDate: formData.patientBirthDate || null,
          patientAge: patientAge,
          patientGender: formData.patientGender || null,
          hospitalName: formData.hospitalName || null,
          doctorName: formData.doctorName || null,
          contactPhone: formData.contactPhone || null,
          contactEmail: formData.contactEmail || null,
          notes: formData.notes || null,
          searchRadiusKm: Number.parseInt(formData.searchRadiusKm),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setSuccess(`Solicitud creada exitosamente. Número: ${data.request.request_number}`)

        setFormData({
          bloodType: "",
          unitsRequested: "",
          urgencyLevel: "",
          requiredByDate: "",
          medicalIndication: "",
          specialRequirements: "",
          patientFirstName: "",
          patientLastName: "",
          patientBirthDate: "",
          patientGender: "",
          hospitalName: "",
          doctorName: "",
          contactPhone: "",
          contactEmail: "",
          notes: "",
          isEmergency: false,
          searchRadiusKm: "50",
        })

        onSuccess?.()
      } else {
        const data = await response.json()
        if (data.details && Array.isArray(data.details)) {
          const fieldErrors: Record<string, string> = {}
          data.details.forEach((error: any) => {
            if (error.path && error.path.length > 0) {
              fieldErrors[error.path[0]] = error.message
            }
          })
          setValidationErrors(fieldErrors)
          setError("Por favor corrige los errores en el formulario")
        } else {
          setError(data.error || "Error al crear la solicitud")
        }
      }
    } catch (error) {
      setError("Error de conexión. Intenta nuevamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nueva Solicitud de Sangre</CardTitle>
        <CardDescription>Completa la información para crear una nueva solicitud de sangre</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert className="border-destructive/50 bg-destructive/10">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-500/50 bg-green-50">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bloodType">Tipo de Sangre *</Label>
              <Select value={formData.bloodType} onValueChange={(value) => handleInputChange("bloodType", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona tipo de sangre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                </SelectContent>
              </Select>
              {validationErrors.bloodType && <p className="text-sm text-destructive">{validationErrors.bloodType}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitsRequested">Unidades Solicitadas *</Label>
              <Input
                id="unitsRequested"
                type="number"
                min="1"
                max="10"
                value={formData.unitsRequested}
                onChange={(e) => handleInputChange("unitsRequested", e.target.value)}
                placeholder="Número de unidades"
                required
                className={validationErrors.unitsRequested ? "border-destructive" : ""}
              />
              {validationErrors.unitsRequested && (
                <p className="text-sm text-destructive">{validationErrors.unitsRequested}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="urgencyLevel">Nivel de Urgencia *</Label>
              <Select
                value={formData.urgencyLevel}
                onValueChange={(value) => handleInputChange("urgencyLevel", value)}
                required
              >
                <SelectTrigger className={validationErrors.urgencyLevel ? "border-destructive" : ""}>
                  <SelectValue placeholder="Selecciona urgencia" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Rutina</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                  <SelectItem value="emergency">Emergencia</SelectItem>
                  <SelectItem value="critical">Crítico</SelectItem>
                </SelectContent>
              </Select>
              {validationErrors.urgencyLevel && (
                <p className="text-sm text-destructive">{validationErrors.urgencyLevel}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="requiredByDate">Fecha Requerida *</Label>
              <Input
                id="requiredByDate"
                type="datetime-local"
                value={formData.requiredByDate}
                onChange={(e) => handleInputChange("requiredByDate", e.target.value)}
                required
                className={validationErrors.requiredByDate ? "border-destructive" : ""}
              />
              {validationErrors.requiredByDate && (
                <p className="text-sm text-destructive">{validationErrors.requiredByDate}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Información Médica</h3>

            <div className="space-y-2">
              <Label htmlFor="medicalIndication">Indicación Médica *</Label>
              <Textarea
                id="medicalIndication"
                value={formData.medicalIndication}
                onChange={(e) => handleInputChange("medicalIndication", e.target.value)}
                placeholder="Describe la indicación médica para la transfusión"
                required
                className={validationErrors.medicalIndication ? "border-destructive" : ""}
              />
              {validationErrors.medicalIndication && (
                <p className="text-sm text-destructive">{validationErrors.medicalIndication}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialRequirements">Requerimientos Especiales</Label>
              <Textarea
                id="specialRequirements"
                value={formData.specialRequirements}
                onChange={(e) => handleInputChange("specialRequirements", e.target.value)}
                placeholder="Cualquier requerimiento especial (ej: sangre irradiada, CMV negativo, etc.)"
                className={validationErrors.specialRequirements ? "border-destructive" : ""}
              />
              {validationErrors.specialRequirements && (
                <p className="text-sm text-destructive">{validationErrors.specialRequirements}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Información del Paciente</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="patientFirstName">Nombre del Paciente</Label>
                <Input
                  id="patientFirstName"
                  value={formData.patientFirstName}
                  onChange={(e) => handleInputChange("patientFirstName", e.target.value)}
                  placeholder="Nombre"
                  className={validationErrors.patientFirstName ? "border-destructive" : ""}
                />
                {validationErrors.patientFirstName && (
                  <p className="text-sm text-destructive">{validationErrors.patientFirstName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="patientLastName">Apellido del Paciente</Label>
                <Input
                  id="patientLastName"
                  value={formData.patientLastName}
                  onChange={(e) => handleInputChange("patientLastName", e.target.value)}
                  placeholder="Apellido"
                  className={validationErrors.patientLastName ? "border-destructive" : ""}
                />
                {validationErrors.patientLastName && (
                  <p className="text-sm text-destructive">{validationErrors.patientLastName}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="patientBirthDate">Fecha de Nacimiento del Paciente</Label>
                <Input
                  id="patientBirthDate"
                  type="date"
                  max={new Date().toISOString().split("T")[0]}
                  value={formData.patientBirthDate}
                  onChange={(e) => handleInputChange("patientBirthDate", e.target.value)}
                  placeholder="Selecciona la fecha de nacimiento"
                  className={validationErrors.patientBirthDate ? "border-destructive" : ""}
                />
                {validationErrors.patientBirthDate && (
                  <p className="text-sm text-destructive">{validationErrors.patientBirthDate}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="patientGender">Género</Label>
                <Select
                  value={formData.patientGender}
                  onValueChange={(value) => handleInputChange("patientGender", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona género" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Masculino</SelectItem>
                    <SelectItem value="female">Femenino</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectContent>
                </Select>
                {validationErrors.patientGender && (
                  <p className="text-sm text-destructive">{validationErrors.patientGender}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Información de Contacto</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="hospitalName">Hospital/Institución</Label>
                <Input
                  id="hospitalName"
                  value={formData.hospitalName}
                  onChange={(e) => handleInputChange("hospitalName", e.target.value)}
                  placeholder="Nombre del hospital o institución"
                  className={validationErrors.hospitalName ? "border-destructive" : ""}
                />
                {validationErrors.hospitalName && (
                  <p className="text-sm text-destructive">{validationErrors.hospitalName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="doctorName">Médico Responsable</Label>
                <Input
                  id="doctorName"
                  value={formData.doctorName}
                  onChange={(e) => handleInputChange("doctorName", e.target.value)}
                  placeholder="Nombre del médico"
                  className={validationErrors.doctorName ? "border-destructive" : ""}
                />
                {validationErrors.doctorName && (
                  <p className="text-sm text-destructive">{validationErrors.doctorName}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Teléfono de Contacto</Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                  placeholder="+1234567890"
                  className={validationErrors.contactPhone ? "border-destructive" : ""}
                />
                {validationErrors.contactPhone && (
                  <p className="text-sm text-destructive">{validationErrors.contactPhone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email de Contacto</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                  placeholder="email@ejemplo.com"
                  className={validationErrors.contactEmail ? "border-destructive" : ""}
                />
                {validationErrors.contactEmail && (
                  <p className="text-sm text-destructive">{validationErrors.contactEmail}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="searchRadiusKm">Radio de Búsqueda (km)</Label>
              <Select
                value={formData.searchRadiusKm}
                onValueChange={(value) => handleInputChange("searchRadiusKm", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25 km</SelectItem>
                  <SelectItem value="50">50 km</SelectItem>
                  <SelectItem value="100">100 km</SelectItem>
                  <SelectItem value="200">200 km</SelectItem>
                  <SelectItem value="500">500 km</SelectItem>
                </SelectContent>
              </Select>
              {validationErrors.searchRadiusKm && (
                <p className="text-sm text-destructive">{validationErrors.searchRadiusKm}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas Adicionales</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                placeholder="Cualquier información adicional relevante"
                className={validationErrors.notes ? "border-destructive" : ""}
              />
              {validationErrors.notes && <p className="text-sm text-destructive">{validationErrors.notes}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear Solicitud"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
