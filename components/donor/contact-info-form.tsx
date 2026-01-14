"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, User } from "lucide-react"

interface ContactInfoFormProps {
  onComplete: () => void
}

export function ContactInfoForm({ onComplete }: ContactInfoFormProps) {
  const [formData, setFormData] = useState({
    nombre: "",
    edad: "",
    tipo_sangre: "",
    num_contacto: "",
    num_identificacion: "",
    direccion: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate all fields
    if (
      !formData.nombre ||
      !formData.edad ||
      !formData.tipo_sangre ||
      !formData.num_contacto ||
      !formData.num_identificacion ||
      !formData.direccion
    ) {
      setError("Todos los campos son obligatorios")
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/complete-profile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        onComplete()
      } else {
        const data = await response.json()
        setError(data.error || "Error al guardar la información")
      }
    } catch (error) {
      console.error("[v0] Error submitting contact info:", error)
      setError("Error al guardar la información")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <User className="h-6 w-6 text-primary" />
            Información de Contacto Obligatoria
          </CardTitle>
          <CardDescription>
            Por favor completa tu información de contacto. Esta información es necesaria para poder donar sangre y NO
            podrá ser modificada posteriormente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre Completo *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Juan Pérez"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edad">Edad *</Label>
                <Input
                  id="edad"
                  type="number"
                  min="18"
                  max="65"
                  value={formData.edad}
                  onChange={(e) => setFormData({ ...formData, edad: e.target.value })}
                  placeholder="25"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipo_sangre">Tipo de Sangre *</Label>
                <Select
                  value={formData.tipo_sangre}
                  onValueChange={(value) => setFormData({ ...formData, tipo_sangre: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona tu tipo de sangre" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="num_contacto">Teléfono *</Label>
                <Input
                  id="num_contacto"
                  type="tel"
                  value={formData.num_contacto}
                  onChange={(e) => setFormData({ ...formData, num_contacto: e.target.value })}
                  placeholder="809-555-1234"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="num_identificacion">Número de Identificación *</Label>
                <Input
                  id="num_identificacion"
                  value={formData.num_identificacion}
                  onChange={(e) => setFormData({ ...formData, num_identificacion: e.target.value })}
                  placeholder="001-1234567-8"
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="direccion">Dirección/Vivienda *</Label>
                <Input
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  placeholder="Calle Principal #123, Santo Domingo"
                  required
                />
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium mb-1">Importante:</p>
                  <p>
                    Esta información NO podrá ser modificada una vez guardada. Asegúrate de que todos los datos sean
                    correctos antes de continuar.
                  </p>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar Información"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
