"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Heart, FileText, Clock, AlertTriangle, Plus, Search, CheckCircle, XCircle } from "lucide-react"
import { useState, useEffect } from "react"

interface BloodRequest {
  id: string
  requestNumber: string
  bloodType: string
  unitsRequested: number
  unitsFulfilled: number
  urgencyLevel: string
  urgencyDisplay: string
  status: string
  statusDisplay: string
  medicalIndication: string
  requiredByDate: string
  hospitalName: string
  patientFirstName?: string
  patientLastName?: string
  createdAt: string
}

export function HospitalDashboard() {
  const { user } = useAuth()
  const [requests, setRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    fetchRequests()
  }, [filter])

  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams()
      if (filter !== "all") {
        params.append("status", filter)
      }

      const response = await fetch(`/api/blood-requests?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests)
      }
    } catch (error) {
      console.error("Error fetching requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "emergency":
        return "destructive"
      case "critical":
        return "destructive"
      case "urgent":
        return "secondary"
      case "routine":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "fulfilled":
        return "default"
      case "partially_fulfilled":
        return "secondary"
      case "searching":
        return "outline"
      case "pending":
        return "outline"
      case "cancelled":
        return "destructive"
      case "expired":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "fulfilled":
        return <CheckCircle className="h-4 w-4 text-primary" />
      case "cancelled":
      case "expired":
        return <XCircle className="h-4 w-4 text-destructive" />
      case "searching":
        return <Search className="h-4 w-4 text-blue-600" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getPendingRequests = () => requests.filter((r) => ["pending", "searching"].includes(r.status))
  const getUrgentRequests = () => requests.filter((r) => ["emergency", "critical"].includes(r.urgencyLevel))
  const getFulfilledRequests = () => requests.filter((r) => r.status === "fulfilled")

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Cargando solicitudes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Hospital Dashboard</h1>
              <p className="text-muted-foreground">Gestión de Solicitudes de Sangre</p>
            </div>
            <div className="flex items-center gap-4">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Solicitud
              </Button>
              <div className="flex items-center gap-2">
                <Heart className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">DonaBlood</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">{requests.length}</div>
                  <div className="text-sm text-muted-foreground">Total Solicitudes</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-600">{getPendingRequests().length}</div>
                  <div className="text-sm text-muted-foreground">Pendientes</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
                  <div className="text-2xl font-bold text-destructive">{getUrgentRequests().length}</div>
                  <div className="text-sm text-muted-foreground">Urgentes</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">{getFulfilledRequests().length}</div>
                  <div className="text-sm text-muted-foreground">Cumplidas</div>
                </CardContent>
              </Card>
            </div>

            {/* Urgent Requests Alert */}
            {getUrgentRequests().length > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Tienes {getUrgentRequests().length} solicitudes urgentes que requieren atención inmediata.
                </AlertDescription>
              </Alert>
            )}

            {/* Filters */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Solicitudes de Sangre</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={filter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("all")}
                      className={filter !== "all" ? "bg-transparent" : ""}
                    >
                      Todas
                    </Button>
                    <Button
                      variant={filter === "pending" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("pending")}
                      className={filter !== "pending" ? "bg-transparent" : ""}
                    >
                      Pendientes
                    </Button>
                    <Button
                      variant={filter === "fulfilled" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilter("fulfilled")}
                      className={filter !== "fulfilled" ? "bg-transparent" : ""}
                    >
                      Cumplidas
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requests.length > 0 ? (
                    requests.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-sm text-muted-foreground">{request.requestNumber}</span>
                              <Badge variant={getUrgencyColor(request.urgencyLevel)}>{request.urgencyDisplay}</Badge>
                              <Badge variant={getStatusColor(request.status)}>{request.statusDisplay}</Badge>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-lg font-bold text-primary">{request.bloodType}</div>
                              <div className="text-sm">
                                <span className="font-medium">{request.unitsRequested} unidades solicitadas</span>
                                {request.unitsFulfilled > 0 && (
                                  <span className="text-muted-foreground ml-2">
                                    • {request.unitsFulfilled} asignadas
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <div className="mb-1">
                                <span className="font-medium">Indicación:</span> {request.medicalIndication}
                              </div>
                              {request.patientFirstName && (
                                <div className="mb-1">
                                  <span className="font-medium">Paciente:</span> {request.patientFirstName}{" "}
                                  {request.patientLastName}
                                </div>
                              )}
                              <div>
                                <span className="font-medium">Requerida para:</span>{" "}
                                {new Date(request.requiredByDate).toLocaleDateString("es-ES")}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(request.status)}
                            <Button variant="outline" size="sm" className="bg-transparent">
                              Ver Detalles
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No hay solicitudes para mostrar</p>
                      <Button className="mt-4">
                        <Plus className="h-4 w-4 mr-2" />
                        Crear Primera Solicitud
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Solicitud
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Search className="h-4 w-4 mr-2" />
                  Buscar Solicitud
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Solicitud Urgente
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="h-4 w-4 mr-2" />
                  Generar Reporte
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {requests.slice(0, 5).map((request) => (
                    <div key={request.id} className="flex items-center gap-3 text-sm">
                      {getStatusIcon(request.status)}
                      <div className="flex-1">
                        <div className="font-medium">{request.requestNumber}</div>
                        <div className="text-muted-foreground">
                          {request.bloodType} • {request.statusDisplay}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(request.createdAt).toLocaleDateString("es-ES")}
                      </div>
                    </div>
                  ))}
                  {requests.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay actividad reciente</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Blood Type Quick Reference */}
            <Card>
              <CardHeader>
                <CardTitle>Compatibilidad de Sangre</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">O-</span>
                    <span className="text-muted-foreground">Donante universal</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">AB+</span>
                    <span className="text-muted-foreground">Receptor universal</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">O+</span>
                    <span className="text-muted-foreground">Más común (37%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">A+</span>
                    <span className="text-muted-foreground">Segundo más común (36%)</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
