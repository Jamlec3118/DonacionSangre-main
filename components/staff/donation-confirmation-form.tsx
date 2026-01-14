"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle } from "lucide-react"

interface DonationFormData {
  donante_id: string
  banco_id: string
  cita_id?: string
  tipo_producto_id?: string
  volumen_ml: string
  presion_arterial_pre: string
  presion_arterial_post: string
  pulso_pre: string
  pulso_post: string
  reacciones_adversas: boolean
  notas_donacion: string
}

export function DonationConfirmationForm() {
  const [formData, setFormData] = useState<DonationFormData>({
    donante_id: "",
    banco_id: "",
    volumen_ml: "450",
    presion_arterial_pre: "",
    presion_arterial_post: "",
    pulso_pre: "",
    pulso_post: "",
    reacciones_adversas: false,
    notas_donacion: "",
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donations/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          donante_id: Number.parseInt(formData.donante_id),
          banco_id: Number.parseInt(formData.banco_id),
          cita_id: formData.cita_id ? Number.parseInt(formData.cita_id) : undefined,
          tipo_producto_id: formData.tipo_producto_id ? Number.parseInt(formData.tipo_producto_id) : undefined,
          volumen_ml: Number.parseInt(formData.volumen_ml),
          pulso_pre: formData.pulso_pre ? Number.parseInt(formData.pulso_pre) : undefined,
          pulso_post: formData.pulso_post ? Number.parseInt(formData.pulso_post) : undefined,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setResult(data)
        setSuccess(true)
      } else {
        const error = await response.json()
        alert(error.error || "Error al confirmar donación")
      }
    } catch (error) {
      console.error("[v0] Error confirming donation:", error)
      alert("Error al confirmar donación")
    } finally {
      setLoading(false)
    }
  }

  if (success && result) {
    return (
      <Card className="p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">¡Donación Confirmada!</h2>
        <div className="space-y-2 text-left max-w-md mx-auto">
          <p className="text-sm">
            <span className="font-semibold">ID Donación:</span> {result.donacion_id}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Código Unidad:</span> {result.codigo_unidad}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Próxima Fecha Elegible:</span>{" "}
            {new Date(result.proxima_fecha_elegible).toLocaleDateString("es-DO")}
          </p>
        </div>
        <Button onClick={() => setSuccess(false)} className="mt-6">
          Registrar Otra Donación
        </Button>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">Confirmar Donación</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="donante_id">ID Donante *</Label>
            <Input
              id="donante_id"
              type="number"
              required
              value={formData.donante_id}
              onChange={(e) => setFormData({ ...formData, donante_id: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="banco_id">ID Banco *</Label>
            <Input
              id="banco_id"
              type="number"
              required
              value={formData.banco_id}
              onChange={(e) => setFormData({ ...formData, banco_id: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="cita_id">ID Cita (opcional)</Label>
            <Input
              id="cita_id"
              type="number"
              value={formData.cita_id}
              onChange={(e) => setFormData({ ...formData, cita_id: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="volumen_ml">Volumen (ml)</Label>
            <Input
              id="volumen_ml"
              type="number"
              value={formData.volumen_ml}
              onChange={(e) => setFormData({ ...formData, volumen_ml: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="presion_arterial_pre">Presión Arterial Pre</Label>
            <Input
              id="presion_arterial_pre"
              placeholder="120/80"
              value={formData.presion_arterial_pre}
              onChange={(e) => setFormData({ ...formData, presion_arterial_pre: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="presion_arterial_post">Presión Arterial Post</Label>
            <Input
              id="presion_arterial_post"
              placeholder="120/80"
              value={formData.presion_arterial_post}
              onChange={(e) => setFormData({ ...formData, presion_arterial_post: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="pulso_pre">Pulso Pre (bpm)</Label>
            <Input
              id="pulso_pre"
              type="number"
              value={formData.pulso_pre}
              onChange={(e) => setFormData({ ...formData, pulso_pre: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="pulso_post">Pulso Post (bpm)</Label>
            <Input
              id="pulso_post"
              type="number"
              value={formData.pulso_post}
              onChange={(e) => setFormData({ ...formData, pulso_post: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="reacciones_adversas"
            checked={formData.reacciones_adversas}
            onChange={(e) => setFormData({ ...formData, reacciones_adversas: e.target.checked })}
            className="w-4 h-4"
          />
          <Label htmlFor="reacciones_adversas">Reacciones Adversas</Label>
        </div>

        <div>
          <Label htmlFor="notas_donacion">Notas</Label>
          <Textarea
            id="notas_donacion"
            value={formData.notas_donacion}
            onChange={(e) => setFormData({ ...formData, notas_donacion: e.target.value })}
            rows={3}
          />
        </div>

        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {loading ? "Confirmando..." : "Confirmar Donación"}
        </Button>
      </form>
    </Card>
  )
}
