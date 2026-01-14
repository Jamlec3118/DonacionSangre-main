"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function RequesterStats() {
  const { data, error, isLoading } = useSWR("/api/user-stats", fetcher, {
    refreshInterval: 30000, // Refresh every 30 seconds
  })

  if (isLoading) {
    return (
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Mis Solicitudes de Sangre</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Resumen de tus solicitudes de sangre y su estado actual. Mantente informado sobre el progreso de cada
              solicitud.
            </p>
          </div>
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center">
            <p className="text-red-600">Error cargando las estadísticas</p>
          </div>
        </div>
      </section>
    )
  }

  const userStats = data?.stats || {
    totalRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    pendingRequests: 0,
  }

  const recentRequests = data?.recentRequests || []

  const getStatusColor = (status: string) => {
    switch (status) {
      case "entregada":
        return "bg-green-100 text-green-800"
      case "asignada":
        return "bg-blue-100 text-blue-800"
      case "en_evaluacion":
        return "bg-yellow-100 text-yellow-800"
      case "pendiente":
        return "bg-orange-100 text-orange-800"
      case "rechazada":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical":
      case "alta":
        return "bg-red-100 text-red-800"
      case "urgent":
      case "media":
        return "bg-yellow-100 text-yellow-800"
      case "routine":
      case "baja":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Mis Solicitudes de Sangre</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Resumen de tus solicitudes de sangre y su estado actual. Mantente informado sobre el progreso de cada
            solicitud.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-primary">{userStats.totalRequests}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Total Solicitudes</span>
              </div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-yellow-600">{userStats.activeRequests}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">En Proceso</span>
              </div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-green-600">{userStats.completedRequests}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Completadas</span>
              </div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader className="pb-3">
              <CardTitle className="text-2xl font-bold text-orange-600">{userStats.pendingRequests}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-2">
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Pendientes</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="max-w-4xl mx-auto">
          <h3 className="text-xl font-semibold mb-6">Solicitudes Recientes</h3>
          {recentRequests.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No tienes solicitudes recientes</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {recentRequests.map((request: any) => (
                <Card key={request.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-medium">{request.id}</div>
                        <div className="text-sm text-muted-foreground">Paciente: {request.patientName}</div>
                      </div>
                      <Badge variant="outline" className="font-mono">
                        {request.bloodType}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getUrgencyColor(request.urgency)}>{request.urgency}</Badge>
                      <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                      <div className="text-sm text-muted-foreground">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
