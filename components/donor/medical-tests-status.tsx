"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, AlertTriangle, Beaker } from "lucide-react"

interface Test {
  prueba_id: number
  fecha_prueba: string
  resultado: string
  tipo_prueba: string
  es_obligatorio: string
  es_infecciosa: string
  observaciones: string
}

interface Sample {
  muestra_id: number
  fecha_extraccion: string
  tipo_muestra: string
  estatus: string
}

interface MedicalTestsData {
  samples: Sample[]
  tests: Test[]
  requiredTests: any[]
  summary: {
    total_tests: number
    required_tests: number
    completed_required: number
    all_negative: boolean
    can_be_qualified: boolean
    current_status: string
  }
}

export function MedicalTestsStatus() {
  const [data, setData] = useState<MedicalTestsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMedicalTests()
  }, [])

  const fetchMedicalTests = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/medical-tests", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error("[v0] Error fetching medical tests:", error)
    } finally {
      setLoading(false)
    }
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

  if (!data) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground">No se pudo cargar la información de pruebas médicas</p>
      </Card>
    )
  }

  const getResultBadge = (resultado: string) => {
    if (resultado === "negativo") {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="w-3 h-3 mr-1" />
          Negativo
        </Badge>
      )
    }
    if (resultado === "positivo") {
      return (
        <Badge variant="destructive">
          <XCircle className="w-3 h-3 mr-1" />
          Positivo
        </Badge>
      )
    }
    return (
      <Badge variant="secondary">
        <Clock className="w-3 h-3 mr-1" />
        Pendiente
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-DO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Beaker className="w-6 h-6" />
              Pruebas Médicas
            </h2>
            <p className="text-muted-foreground mt-1">
              Estado: <span className="font-semibold text-foreground capitalize">{data.summary.current_status}</span>
            </p>
          </div>
        </div>

        {/* Progress Summary */}
        <div
          className={`p-4 rounded-lg border ${
            data.summary.can_be_qualified
              ? "bg-green-50 border-green-200"
              : data.summary.all_negative
                ? "bg-blue-50 border-blue-200"
                : "bg-amber-50 border-amber-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {data.summary.can_be_qualified ? (
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            ) : data.summary.all_negative ? (
              <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="font-medium">
                {data.summary.can_be_qualified
                  ? "¡Listo para ser calificado como donante!"
                  : data.summary.all_negative
                    ? "Todas las pruebas completadas son negativas"
                    : "Pruebas en proceso"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Completadas: {data.summary.completed_required} de {data.summary.required_tests} pruebas obligatorias
              </p>
            </div>
          </div>
        </div>

        {/* Tests List */}
        {data.tests.length > 0 ? (
          <div className="space-y-3">
            <h3 className="font-semibold">Resultados de Pruebas</h3>
            {data.tests.map((test) => (
              <div key={test.prueba_id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{test.tipo_prueba}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(test.fecha_prueba)}
                    {test.es_obligatorio === "si" && <span className="ml-2 text-xs text-red-600">• Obligatoria</span>}
                  </p>
                  {test.observaciones && <p className="text-xs text-muted-foreground mt-1">{test.observaciones}</p>}
                </div>
                {getResultBadge(test.resultado)}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Beaker className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay pruebas registradas aún</p>
            <p className="text-sm mt-1">Las pruebas médicas serán realizadas por el personal del banco de sangre</p>
          </div>
        )}

        {/* Samples */}
        {data.samples.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Muestras Tomadas</h3>
            {data.samples.map((sample) => (
              <div key={sample.muestra_id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium">{sample.tipo_muestra}</p>
                  <p className="text-sm text-muted-foreground">{formatDate(sample.fecha_extraccion)}</p>
                </div>
                <Badge variant="outline">{sample.estatus}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
