"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Clock, AlertTriangle, CheckCircle, FileText } from "lucide-react"
import { BloodRequestForm } from "./blood-request-form"
import { RequestDetailsModal } from "./request-details-modal"

interface BloodRequest {
  id: string
  requestNumber: string
  bloodType: string
  unitsRequested: number
  unitsFulfilled: number
  urgencyLevel: "routine" | "urgent" | "emergency" | "critical"
  status: "pending" | "searching" | "partial" | "fulfilled" | "cancelled"
  requiredByDate: string
  medicalIndication: string
  patientFirstName?: string
  patientLastName?: string
  hospitalName?: string
  createdAt: string
  updatedAt: string
  urgencyDisplay: string
  statusDisplay: string
  notas?: string
}

interface RequesterDashboardProps {
  defaultTab?: string
}

export function RequesterDashboard({ defaultTab = "requests" }: RequesterDashboardProps) {
  const [requests, setRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null)
  const [activeTab, setActiveTab] = useState(defaultTab)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/blood-requests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error("Error fetching requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary"
      case "searching":
        return "default"
      case "partial":
        return "outline"
      case "fulfilled":
        return "default"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "routine":
        return "secondary"
      case "urgent":
        return "default"
      case "emergency":
        return "destructive"
      case "critical":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "searching":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "partial":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />
      case "fulfilled":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "cancelled":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getPendingRequests = () =>
    requests.filter((r) => ["pending", "searching"].includes(r.status) && r.status !== "cancelled")
  const getUrgentRequests = () => {
    const urgentRequests = requests.filter(
      (r) => ["urgent", "emergency", "critical"].includes(r.urgencyLevel) && r.status !== "cancelled",
    )
    console.log("[v0] Dashboard - Total requests:", requests.length)
    console.log("[v0] Dashboard - Urgent requests found:", urgentRequests.length)
    console.log(
      "[v0] Dashboard - Urgency levels:",
      requests.map((r) => ({ id: r.id, urgency: r.urgencyLevel, status: r.status })),
    )
    return urgentRequests
  }
  const getFulfilledRequests = () => requests.filter((r) => r.status === "fulfilled")

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Cargando solicitudes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{requests.length}</div>
            <p className="text-xs text-muted-foreground">Todas las solicitudes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{getPendingRequests().length}</div>
            <p className="text-xs text-muted-foreground">En proceso</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Urgentes</CardTitle>
            <CardDescription>Sangre requerida inmediatamente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{getUrgentRequests().length}</div>
            <p className="text-xs text-muted-foreground">Requieren atención</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completadas</CardTitle>
            <CardDescription>Sangre asignada</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{getFulfilledRequests().length}</div>
            <p className="text-xs text-muted-foreground">Solicitudes completadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Urgent Requests Alert */}
      {getUrgentRequests().length > 0 && (
        <Alert className="border-destructive/50 bg-destructive/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Tienes {getUrgentRequests().length} solicitudes urgentes que requieren atención inmediata.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="requests">Mis Solicitudes</TabsTrigger>
            <TabsTrigger value="new">Nueva Solicitud</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Solicitudes de Sangre</CardTitle>
              <CardDescription>Gestiona y monitorea el estado de tus solicitudes</CardDescription>
            </CardHeader>
            <CardContent>
              {requests.length > 0 ? (
                <div className="space-y-4">
                  {requests.map((request) => (
                    <div key={request.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-muted-foreground">{request.requestNumber}</span>
                          <Badge variant={getUrgencyColor(request.urgencyLevel)}>{request.urgencyDisplay}</Badge>
                          <Badge variant={getStatusColor(request.status)}>{request.statusDisplay}</Badge>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedRequest(request)}>
                          Ver Detalles
                        </Button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <div className="text-lg font-bold text-primary">{request.bloodType}</div>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{request.unitsRequested} unidades solicitadas</span>
                            {request.unitsFulfilled > 0 && (
                              <span className="text-green-600">• {request.unitsFulfilled} asignadas</span>
                            )}
                          </div>
                        </div>

                        <div className="text-sm">
                          <div className="mb-1">
                            <span className="font-medium">Indicación:</span> {request.medicalIndication}
                          </div>
                          {request.patientFirstName && (
                            <div className="mb-1">
                              <span className="font-medium">Paciente:</span> {request.patientFirstName}{" "}
                              {request.patientLastName}
                            </div>
                          )}
                          <div className="text-muted-foreground">
                            Requerida para: {new Date(request.requiredByDate).toLocaleDateString("es-ES")}
                          </div>
                          {request.notas && (
                            <div className="mb-1">
                              <span className="font-medium">Notas:</span> {request.notas}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {getStatusIcon(request.status)}
                        <span>Actualizada: {new Date(request.updatedAt).toLocaleDateString("es-ES")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No hay solicitudes</h3>
                  <p className="text-muted-foreground mb-4">Aún no has creado ninguna solicitud de sangre.</p>
                  <Button onClick={() => setActiveTab("new")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primera Solicitud
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new">
          <BloodRequestForm onSuccess={fetchRequests} />
        </TabsContent>
      </Tabs>

      {/* Request Details Modal */}
      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onRequestUpdated={fetchRequests}
        />
      )}
    </div>
  )
}
