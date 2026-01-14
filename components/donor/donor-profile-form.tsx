"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, User, Save, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Profile {
  nombre: string
  num_identificacion: string
  edad: number
  num_contacto: string
  tipo_sangre: string
  ubicacion: string
  disponibilidad: string
}

export function DonorProfileForm() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isProfileComplete, setIsProfileComplete] = useState(false)
  const [formData, setFormData] = useState({
    ubicacion: "",
    disponibilidad: "disponible",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("auth_token")

      // Fetch profile
      const profileRes = await fetch("/api/donor/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (profileRes.ok) {
        const { profile: profileData } = await profileRes.json()
        setProfile(profileData)

        const isComplete =
          profileData.num_identificacion &&
          !profileData.num_identificacion.startsWith("TEMP-") &&
          profileData.num_contacto &&
          profileData.num_contacto !== "Por completar" &&
          profileData.ubicacion &&
          profileData.ubicacion !== "Por completar"

        setIsProfileComplete(isComplete)

        setFormData({
          ubicacion: profileData.ubicacion || "",
          disponibilidad: profileData.disponibilidad || "disponible",
        })
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "No se pudo cargar la información del perfil",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ubicacion: formData.ubicacion,
          disponibilidad: formData.disponibilidad,
        }),
      })

      if (response.ok) {
        toast({
          title: "Éxito",
          description: "Perfil actualizado correctamente",
        })
      } else {
        throw new Error("Error al actualizar perfil")
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el perfil",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Mi Perfil de Donante
        </CardTitle>
        <CardDescription>
          {isProfileComplete
            ? "Tu información de contacto está protegida y no puede ser modificada"
            : "Actualiza tu información para recibir notificaciones de solicitudes compatibles"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {isProfileComplete && profile && (
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg border">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <Lock className="h-4 w-4" />
                <span>Información de Contacto (No Editable)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Nombre Completo</Label>
                  <div className="text-sm font-medium">{profile.nombre}</div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Tipo de Sangre</Label>
                  <div className="text-sm font-medium">{profile.tipo_sangre}</div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Número de Identificación</Label>
                  <div className="text-sm font-medium">{profile.num_identificacion}</div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Edad</Label>
                  <div className="text-sm font-medium">{profile.edad} años</div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Teléfono</Label>
                  <div className="text-sm font-medium">{profile.num_contacto}</div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="disponibilidad">Disponibilidad</Label>
              <Select
                value={formData.disponibilidad}
                onValueChange={(value) => setFormData({ ...formData, disponibilidad: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="disponible">Disponible</SelectItem>
                  <SelectItem value="no_disponible">No Disponible</SelectItem>
                  <SelectItem value="temporal">Temporalmente No Disponible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ubicacion">Ubicación</Label>
              <Input
                id="ubicacion"
                value={formData.ubicacion}
                onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                placeholder="Ej: Santo Domingo, DN"
              />
            </div>
          </div>

          {isProfileComplete && (
            <Alert>
              <AlertDescription>
                Solo puedes actualizar tu disponibilidad y ubicación. La información de contacto está protegida por
                seguridad.
              </AlertDescription>
            </Alert>
          )}

          <Button type="submit" disabled={saving} className="w-full">
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Guardar Cambios
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
