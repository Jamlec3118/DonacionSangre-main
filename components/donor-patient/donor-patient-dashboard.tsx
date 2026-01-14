"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Clock, AlertTriangle, CheckCircle, Heart, User } from "lucide-react"
import { DonorRegistrationForm } from "./donor-registration-form"
import { DonorDetailsModal } from "./donor-details-modal"

interface DonorRegistration {
  id: string
  registrationNumber: string
  bloodType: string
  status: "pending" | "approved" | "rejected" | "active"
  eligibilityStatus: "eligible" | "temporarily_ineligible" | "ineligible"
  lastDonationDate?: string
  totalDonations: number
  nextEligibleDate?: string
  firstName: string
  lastName: string
  age: number
  phone: string
  createdAt: string
  updatedAt: string
  statusDisplay: string
}

interface DonorPatientDashboardProps {
  defaultTab?: string
}

export function DonorPatientDashboard({ defaultTab = "registrations" }: DonorPatientDashboardProps) {
  const [registrations, setRegistrations] = useState<DonorRegistration[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRegistration, setSelectedRegistration] = useState<DonorRegistration | null>(null)
  const [activeTab, setActiveTab] = useState(defaultTab)

  useEffect(() => {
    fetchRegistrations()
  }, [])

  const fetchRegistrations = async () => {
    try {
      setLoading(true)
      console.log("[v0] Fetching donor registrations...")
      const response = await fetch("/api/donor-registrations")
      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Donor registrations fetched:", data.registrations?.length || 0)
        setRegistrations(data.registrations || [])
      } else {
        console.log("[v0] Failed to fetch donor registrations:", response.status)
      }
    } catch (error) {
      console.error("Error fetching registrations:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary"
      case "approved":
        return "default"
      case "active":
        return "default"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getEligibilityColor = (eligibility: string) => {
    switch (eligibility) {
      case "eligible":
        return "default"
      case "temporarily_ineligible":
        return "secondary"
      case "ineligible":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "active":
        return <Heart className="h-4 w-4 text-green-500" />
      case "rejected":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getPendingRegistrations = () => registrations.filter((r) => r.status === "pending")

  const getApprovedRegistrations = () => registrations.filter((r) => ["approved", "active"].includes(r.status))

  const getEligibleDonors = () =>
    registrations.filter((r) => r.eligibilityStatus === "eligible" && ["approved", "active"].includes(r.status))

  const getTotalDonations = () => registrations.reduce((total, r) => total + r.totalDonations, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Cargando registros...</p>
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
            <CardTitle className="text-sm font-medium">Total Registros</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{registrations.length}</div>
            <p className="text-xs text-muted-foreground">Todos los registros</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{getPendingRegistrations().length}</div>
            <p className="text-xs text-muted-foreground">Esperando aprobación</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprobados</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{getApprovedRegistrations().length}</div>
            <p className="text-xs text-muted-foreground">Listos para donar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Donaciones</CardTitle>
            <CardDescription>Total realizadas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{getTotalDonations()}</div>
            <p className="text-xs text-muted-foreground">Donaciones completadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Eligible Donors Alert */}
      {getEligibleDonors().length > 0 && (
        <Alert className="border-green-500/50 bg-green-500/10">
          <Heart className="h-4 w-4" />
          <AlertDescription>
            Tienes {getEligibleDonors().length} registros elegibles para donación. ¡Puedes agendar tu próxima donación!
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="registrations">Mis Registros</TabsTrigger>
            <TabsTrigger value="new">Nuevo Registro</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="registrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registros de Donante</CardTitle>
              <CardDescription>Gestiona y monitorea el estado de tus registros de donación</CardDescription>
            </CardHeader>
            <CardContent>
              {registrations.length > 0 ? (
                <div className="space-y-4">
                  {registrations.map((registration) => (
                    <div key={registration.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-muted-foreground">
                            {registration.registrationNumber}
                          </span>
                          <Badge variant={getStatusColor(registration.status)}>{registration.statusDisplay}</Badge>
                          {registration.eligibilityStatus && (
                            <Badge variant={getEligibilityColor(registration.eligibilityStatus)}>
                              {registration.eligibilityStatus === "eligible"
                                ? "Elegible"
                                : registration.eligibilityStatus === "temporarily_ineligible"
                                  ? "Temp. No Elegible"
                                  : "No Elegible"}
                            </Badge>
                          )}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedRegistration(registration)}>
                          Ver Detalles
                        </Button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <div className="text-lg font-bold text-primary">{registration.bloodType}</div>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{registration.totalDonations} donaciones realizadas</span>
                            {registration.lastDonationDate && (
                              <span className="text-green-600">
                                • Última: {new Date(registration.lastDonationDate).toLocaleDateString("es-ES")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-sm">
                          <div className="mb-1">
                            <span className="font-medium">Donante:</span> {registration.firstName}{" "}
                            {registration.lastName}
                          </div>
                          <div className="mb-1">
                            <span className="font-medium">Edad:</span> {registration.age} años
                          </div>
                          {registration.nextEligibleDate && (
                            <div className="text-muted-foreground">
                              Próxima donación: {new Date(registration.nextEligibleDate).toLocaleDateString("es-ES")}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {getStatusIcon(registration.status)}
                        <span>Actualizado: {new Date(registration.updatedAt).toLocaleDateString("es-ES")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No hay registros</h3>
                  <p className="text-muted-foreground mb-4">Aún no te has registrado como donante.</p>
                  <Button onClick={() => setActiveTab("new")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primer Registro
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new">
          <DonorRegistrationForm onSuccess={fetchRegistrations} />
        </TabsContent>
      </Tabs>

      {/* Registration Details Modal */}
      {selectedRegistration && (
        <DonorDetailsModal
          registration={selectedRegistration}
          onClose={() => setSelectedRegistration(null)}
          onRegistrationUpdated={fetchRegistrations}
        />
      )}
    </div>
  )
}
