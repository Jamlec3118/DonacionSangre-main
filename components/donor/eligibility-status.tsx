"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Heart, AlertCircle, CheckCircle, Clock } from "lucide-react"

interface EligibilityData {
  donante_id: number
  nombre: string
  tipo_sangre: string
  estado: string
  elegible: boolean
  razon: string
  proxima_fecha_elegible: string | null
  fecha_ultima_donacion: string | null
  total_donaciones: number
  dias_desde_ultima_donacion: number | null
  dias_hasta_elegible: number | null
  razon_diferimiento: string | null
}

export function EligibilityStatus() {
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEligibility()
  }, [])

  const fetchEligibility = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/eligibility", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setEligibility(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching eligibility:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-1/4"></div>
          <div className="h-8 bg-muted rounded w-1/2"></div>
        </div>
      </Card>
    )
  }

  if (!eligibility) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground">No se pudo cargar la información de elegibilidad</p>
      </Card>
    )
  }

  const getStatusBadge = () => {
    if (eligibility.elegible) {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="w-3 h-3 mr-1" />
          Elegible
        </Badge>
      )
    }
    if (eligibility.estado === "diferido_temporal") {
      return (
        <Badge variant="secondary">
          <Clock className="w-3 h-3 mr-1" />
          Diferido Temporal
        </Badge>
      )
    }
    if (eligibility.estado === "no_elegible") {
      return (
        <Badge variant="destructive">
          <AlertCircle className="w-3 h-3 mr-1" />
          No Elegible
        </Badge>
      )
    }
    return (
      <Badge variant="outline">
        <AlertCircle className="w-3 h-3 mr-1" />
        Candidato
      </Badge>
    )
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("es-DO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">Estado de Elegibilidad</h2>
            <p className="text-muted-foreground mt-1">
              Tipo de sangre: <span className="font-semibold text-foreground">{eligibility.tipo_sangre}</span>
            </p>
          </div>
          {getStatusBadge()}
        </div>

        {/* Status Message */}
        <div
          className={`p-4 rounded-lg ${
            eligibility.elegible ? "bg-green-50 border border-green-200" : "bg-amber-50 border border-amber-200"
          }`}
        >
          <p className={`font-medium ${eligibility.elegible ? "text-green-900" : "text-amber-900"}`}>
            {eligibility.razon}
          </p>
          {eligibility.razon_diferimiento && (
            <p className="text-sm text-amber-700 mt-2">Razón: {eligibility.razon_diferimiento}</p>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Heart className="w-4 h-4" />
              <span className="text-sm">Total Donaciones</span>
            </div>
            <p className="text-2xl font-bold">{eligibility.total_donaciones}</p>
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Última Donación</span>
            </div>
            <p className="text-sm font-semibold">
              {eligibility.fecha_ultima_donacion ? formatDate(eligibility.fecha_ultima_donacion) : "Nunca"}
            </p>
            {eligibility.dias_desde_ultima_donacion !== null && (
              <p className="text-xs text-muted-foreground mt-1">Hace {eligibility.dias_desde_ultima_donacion} días</p>
            )}
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Próxima Fecha Elegible</span>
            </div>
            <p className="text-sm font-semibold">
              {eligibility.proxima_fecha_elegible ? formatDate(eligibility.proxima_fecha_elegible) : "Ahora"}
            </p>
            {eligibility.dias_hasta_elegible !== null && eligibility.dias_hasta_elegible > 0 && (
              <p className="text-xs text-muted-foreground mt-1">En {eligibility.dias_hasta_elegible} días</p>
            )}
          </div>
        </div>

        {/* Action Button */}
        {eligibility.elegible && (
          <Button className="w-full" size="lg">
            <Calendar className="w-4 h-4 mr-2" />
            Agendar Donación
          </Button>
        )}
      </div>
    </Card>
  )
}
