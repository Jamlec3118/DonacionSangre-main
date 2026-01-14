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
import { Loader2, Heart } from "lucide-react"

interface BloodType {
  id: number
  type: string
}

export function DonorRegistrationForm({ userId }: { userId: string }) {
  const [bloodTypes, setBloodTypes] = useState<BloodType[]>([])
  const [formData, setFormData] = useState({
    bloodTypeId: "",
    weight: "",
    height: "",
    medicalConditions: "",
    medications: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    fetchBloodTypes()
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

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/donors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          bloodTypeId: Number.parseInt(formData.bloodTypeId),
          weight: Number.parseFloat(formData.weight),
          height: Number.parseFloat(formData.height),
          medicalConditions: formData.medicalConditions || undefined,
          medications: formData.medications || undefined,
          emergencyContactName: formData.emergencyContactName,
          emergencyContactPhone: formData.emergencyContactPhone,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Error al crear el perfil de donante")
        return
      }

      setSuccess("Perfil de donante creado exitosamente")
      // Reset form or redirect
    } catch (error) {
      setError("Error al crear el perfil de donante")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Heart className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold">DonaBlood</span>
        </div>
        <CardTitle>Registro de Donante</CardTitle>
        <p className="text-muted-foreground">Completa tu perfil médico para comenzar a donar sangre</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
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
                  <SelectValue placeholder="Selecciona tu tipo de sangre" />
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
              <Label htmlFor="weight">Peso (kg) *</Label>
              <Input
                id="weight"
                type="number"
                min="50"
                step="0.1"
                value={formData.weight}
                onChange={(e) => handleInputChange("weight", e.target.value)}
                placeholder="70.0"
                required
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">Mínimo 50kg</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="height">Altura (cm) *</Label>
            <Input
              id="height"
              type="number"
              min="150"
              value={formData.height}
              onChange={(e) => handleInputChange("height", e.target.value)}
              placeholder="175"
              required
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">Mínimo 150cm</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="medicalConditions">Condiciones Médicas</Label>
            <Textarea
              id="medicalConditions"
              value={formData.medicalConditions}
              onChange={(e) => handleInputChange("medicalConditions", e.target.value)}
              placeholder="Describe cualquier condición médica relevante..."
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="medications">Medicamentos Actuales</Label>
            <Textarea
              id="medications"
              value={formData.medications}
              onChange={(e) => handleInputChange("medications", e.target.value)}
              placeholder="Lista los medicamentos que tomas actualmente..."
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="emergencyContactName">Contacto de Emergencia *</Label>
              <Input
                id="emergencyContactName"
                value={formData.emergencyContactName}
                onChange={(e) => handleInputChange("emergencyContactName", e.target.value)}
                placeholder="Nombre completo"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContactPhone">Teléfono de Emergencia *</Label>
              <Input
                id="emergencyContactPhone"
                type="tel"
                value={formData.emergencyContactPhone}
                onChange={(e) => handleInputChange("emergencyContactPhone", e.target.value)}
                placeholder="+34 600 123 456"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Requisitos para Donar Sangre:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Tener entre 18 y 65 años</li>
              <li>• Pesar al menos 50kg</li>
              <li>• Estar en buen estado de salud</li>
              <li>• No haber donado en los últimos 56 días</li>
              <li>• No tener enfermedades transmisibles</li>
            </ul>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Perfil de Donante
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
