"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Heart, AlertTriangle } from "lucide-react"

interface BloodType {
  id: number
  type: string
}

interface Hospital {
  id: string
  name: string
  city: string
}

export function BloodRequestForm() {
  const [bloodTypes, setBloodTypes] = useState<BloodType[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [formData, setFormData] = useState({
    hospitalId: "",
    bloodTypeId: "",
    unitsRequested: "",
    urgencyLevel: "",
    medicalIndication: "",
    requiredByDate: "",
    specialRequirements: "",
    notes: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchBloodTypes()
    fetchHospitals()
  }, [])

  const fetchBloodTypes = async () => {
    try {
      const response = await fetch("/api/blood-types")
      if (response.ok) {
        const data = await response.json()
        setBloodTypes(data)
      }
    } catch (error) {
      console.error("Error fetching blood types:", error)
    }
  }

  const fetchHospitals = async () => {
    try {
      const response = await fetch("/api/blood-banks") // This would be hospitals endpoint
      if (response.ok) {
        const data = await response.json()
        setHospitals(data)
      }
    } catch (error) {
      console.error("Error fetching hospitals:", error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/blood-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hospitalId: formData.hospitalId || undefined,
          bloodTypeId: Number.parseInt(formData.bloodTypeId),
          unitsRequested: Number.parseInt(formData.unitsRequested),
          urgencyLevel: formData.urgencyLevel,
          medicalIndication: formData.medicalIndication,
          requiredByDate: formData.requiredByDate,
          specialRequirements: formData.specialRequirements || undefined,
          notes: formData.notes || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Error al crear la solicitud")
        return
      }

      setSuccess(`Solicitud creada exitosamente. Número: ${data.request.request_number}`)
      // Reset form
      setFormData({
        hospitalId: "",
        bloodTypeId: "",
        unitsRequested: "",
        urgencyLevel: "",
        medicalIndication: "",
        requiredByDate: "",
        specialRequirements: "",
        notes: "",
      })
    } catch (error) {
      setError("Error al crear la solicitud")
    } finally {
      setIsLoading(false)
    }
  }

  // Set minimum date to tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split("T")[0]

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Heart className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold">DonaBlood</span>
        </div>
        <CardTitle>Nueva Solicitud de Sangre</CardTitle>
        <p className="text-muted-foreground">Completa los detalles de la solicitud médica</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bloodType">Tipo de Sangre *</Label>
              <Select
                value={formData.bloodTypeId}
                onValueChange={(value) => handleInputChange("bloodTypeId", value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo de sangre" />
                </SelectTrigger>
                <SelectContent>
                  {bloodTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id.toString()}>
                      {type.type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitsRequested">Unidades Solicitadas *</Label>
              <Input
                id="unitsRequested"
                type="number"
                min="1"
                max="20"
                value={formData.unitsRequested}
                onChange={(e) => handleInputChange("unitsRequested", e.target.value)}
                placeholder="1"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="urgencyLevel">Nivel de Urgencia *</Label>
              <Select
                value={formData.urgencyLevel}
                onValueChange={(value) => handleInputChange("urgencyLevel", value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona la urgencia" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Rutina</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                  <SelectItem value="critical">Crítico</SelectItem>
                  <SelectItem value="emergency">Emergencia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requiredByDate">Fecha Requerida *</Label>
              <Input
                id="requiredByDate"
                type="datetime-local"
                min={minDate}
                value={formData.requiredByDate}
                onChange={(e) => handleInputChange("requiredByDate", e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hospitalId">Hospital</Label>
            <Select
              value={formData.hospitalId}
              onValueChange={(value) => handleInputChange("hospitalId", value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona el hospital (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {hospitals.map((hospital) => (
                  <SelectItem key={hospital.id} value={hospital.id}>
                    {hospital.name} - {hospital.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="medicalIndication">Indicación Médica *</Label>
            <Textarea
              id="medicalIndication"
              value={formData.medicalIndication}
              onChange={(e) => handleInputChange("medicalIndication", e.target.value)}
              placeholder="Describe la indicación médica para la transfusión..."
              required
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialRequirements">Requisitos Especiales</Label>
            <Textarea
              id="specialRequirements"
              value={formData.specialRequirements}
              onChange={(e) => handleInputChange("specialRequirements", e.target.value)}
              placeholder="Cualquier requisito especial (ej: sangre irradiada, CMV negativo)..."
              disabled={isLoading}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas Adicionales</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Información adicional relevante..."
              disabled={isLoading}
              rows={2}
            />
          </div>

          {formData.urgencyLevel === "emergency" && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Las solicitudes de emergencia activarán alertas automáticas a todos los bancos de sangre de la región.
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Solicitud de Sangre
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
