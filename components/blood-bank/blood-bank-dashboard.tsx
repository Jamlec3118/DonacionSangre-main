"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert as UIAlert, AlertDescription } from "@/components/ui/alert"
import { Heart, Package, AlertTriangle, TrendingUp, Clock, Plus, Search, Filter, Download } from "lucide-react"
import { useState, useEffect } from "react"

interface InventoryItem {
  bloodType: string
  bloodTypeId: number
  totalUnits: number
  availableUnits: number
  reservedUnits: number
  assignedUnits: number
  expiringSoon: number
  earliestExpiration: string | null
  latestCollection: string | null
}

interface RecentActivity {
  id: string
  unitNumber: string
  status: string
  statusDisplay: string
  bloodType: string
  collectionDate: string
  expirationDate: string
  updatedAt: string
}

export function BloodBankDashboard() {
  const { user } = useAuth()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInventoryData()
  }, [])

  const fetchInventoryData = async () => {
    try {
      const bloodBankId = "850e8400-e29b-41d4-a716-446655440001" // Madrid blood bank from seed data
      const response = await fetch(`/api/blood-banks/${bloodBankId}/inventory`)
      if (response.ok) {
        const data = await response.json()
        setInventory(data.inventorySummary)
        setAlerts(data.alerts)
        setRecentActivity(data.recentActivity)
      }
    } catch (error) {
      console.error("Error fetching inventory data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getTotalUnits = () => {
    return inventory.reduce((total, item) => total + Number.parseInt(item.availableUnits), 0)
  }

  const getInventoryStatus = (available: number, total: number) => {
    const percentage = total > 0 ? (available / total) * 100 : 0
    if (percentage >= 70) return { color: "text-primary", status: "Óptimo" }
    if (percentage >= 40) return { color: "text-yellow-600", status: "Moderado" }
    return { color: "text-destructive", status: "Crítico" }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Cargando inventario...</p>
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
              <h1 className="text-3xl font-bold text-foreground">Banco de Sangre</h1>
              <p className="text-muted-foreground">Gestión de Inventario y Unidades</p>
            </div>
            <div className="flex items-center gap-4">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Unidad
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
        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="mb-6 space-y-4">
            {alerts.map((alert, index) => (
              <UIAlert key={index} variant={alert.type === "error" ? "destructive" : "default"}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{alert.message}</AlertDescription>
              </UIAlert>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <Package className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">{getTotalUnits()}</div>
                  <div className="text-sm text-muted-foreground">Unidades Disponibles</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-600">
                    {inventory.reduce((total, item) => total + Number.parseInt(item.expiringSoon), 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Expiran Pronto</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
                  <div className="text-2xl font-bold text-destructive">
                    {alerts.filter((a) => a.type === "error").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Alertas Críticas</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {inventory.reduce((total, item) => total + Number.parseInt(item.reservedUnits), 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Unidades Reservadas</div>
                </CardContent>
              </Card>
            </div>

            {/* Inventory by Blood Type */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Inventario por Tipo de Sangre</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="bg-transparent">
                      <Filter className="h-4 w-4 mr-2" />
                      Filtrar
                    </Button>
                    <Button variant="outline" size="sm" className="bg-transparent">
                      <Download className="h-4 w-4 mr-2" />
                      Exportar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventory.map((item) => {
                    const status = getInventoryStatus(
                      Number.parseInt(item.availableUnits),
                      Number.parseInt(item.totalUnits),
                    )
                    const percentage =
                      Number.parseInt(item.totalUnits) > 0
                        ? (Number.parseInt(item.availableUnits) / Number.parseInt(item.totalUnits)) * 100
                        : 0

                    return (
                      <div key={item.bloodType} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-4">
                            <div className="text-2xl font-bold text-primary w-12">{item.bloodType}</div>
                            <div>
                              <div className="font-medium">
                                {item.availableUnits} de {item.totalUnits} unidades disponibles
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {item.reservedUnits} reservadas • {item.assignedUnits} asignadas
                                {Number.parseInt(item.expiringSoon) > 0 && (
                                  <span className="text-yellow-600 ml-2">• {item.expiringSoon} expiran pronto</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline" className={status.color}>
                            {status.status}
                          </Badge>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivity.slice(0, 10).map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">Unidad {activity.unitNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            Tipo {activity.bloodType} • {activity.statusDisplay}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {new Date(activity.updatedAt).toLocaleDateString("es-ES")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(activity.updatedAt).toLocaleTimeString("es-ES")}
                        </div>
                      </div>
                    </div>
                  ))}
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
                  Registrar Unidad
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Search className="h-4 w-4 mr-2" />
                  Buscar Unidad
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Package className="h-4 w-4 mr-2" />
                  Gestionar Stock
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Download className="h-4 w-4 mr-2" />
                  Generar Reporte
                </Button>
              </CardContent>
            </Card>

            {/* Expiring Units */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  Próximas a Expirar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inventory
                    .filter((item) => Number.parseInt(item.expiringSoon) > 0)
                    .map((item) => (
                      <div key={item.bloodType} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.bloodType}</div>
                          <div className="text-sm text-muted-foreground">{item.expiringSoon} unidades</div>
                        </div>
                        <Badge variant="secondary">{item.expiringSoon}</Badge>
                      </div>
                    ))}
                  {inventory.every((item) => Number.parseInt(item.expiringSoon) === 0) && (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay unidades próximas a expirar</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Low Stock Alert */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Stock Bajo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inventory
                    .filter((item) => Number.parseInt(item.availableUnits) < 10)
                    .map((item) => (
                      <div key={item.bloodType} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.bloodType}</div>
                          <div className="text-sm text-muted-foreground">{item.availableUnits} disponibles</div>
                        </div>
                        <Badge variant="destructive">{item.availableUnits}</Badge>
                      </div>
                    ))}
                  {inventory.every((item) => Number.parseInt(item.availableUnits) >= 10) && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Todos los tipos tienen stock adecuado
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
