"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Heart,
  TrendingUp,
  Download,
  Users,
  Droplets,
  Building2,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react"
import { useState } from "react"

export function ReportsAndAnalytics() {
  const [dateRange, setDateRange] = useState("last_30_days")
  const [reportType, setReportType] = useState("overview")

  // Mock data - in real app this would come from API
  const donationStats = {
    totalDonations: 1247,
    totalDonors: 892,
    totalUnits: 3741,
    averagePerDay: 41.6,
    growthRate: 12.5,
  }

  const bloodTypeDistribution = [
    { type: "O+", percentage: 37, units: 1384 },
    { type: "A+", percentage: 36, units: 1347 },
    { type: "B+", percentage: 8, units: 299 },
    { type: "AB+", percentage: 3, units: 112 },
    { type: "O-", percentage: 7, units: 262 },
    { type: "A-", percentage: 6, units: 224 },
    { type: "B-", percentage: 2, units: 75 },
    { type: "AB-", percentage: 1, units: 37 },
  ]

  const monthlyTrends = [
    { month: "Ene", donations: 98, requests: 87 },
    { month: "Feb", donations: 112, requests: 95 },
    { month: "Mar", donations: 134, requests: 118 },
    { month: "Abr", donations: 156, requests: 142 },
    { month: "May", donations: 178, requests: 165 },
    { month: "Jun", donations: 189, requests: 171 },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Reportes y Análisis</h1>
              <p className="text-muted-foreground">Estadísticas y métricas del sistema de donación</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Últimos 7 días</SelectItem>
                  <SelectItem value="last_30_days">Últimos 30 días</SelectItem>
                  <SelectItem value="last_3_months">Últimos 3 meses</SelectItem>
                  <SelectItem value="last_year">Último año</SelectItem>
                </SelectContent>
              </Select>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Exportar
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
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="donations">Donaciones</TabsTrigger>
            <TabsTrigger value="inventory">Inventario</TabsTrigger>
            <TabsTrigger value="requests">Solicitudes</TabsTrigger>
            <TabsTrigger value="performance">Rendimiento</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Donaciones</p>
                      <p className="text-2xl font-bold text-primary">{donationStats.totalDonations.toLocaleString()}</p>
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />+{donationStats.growthRate}% vs mes anterior
                      </p>
                    </div>
                    <Heart className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Donantes Activos</p>
                      <p className="text-2xl font-bold text-primary">{donationStats.totalDonors.toLocaleString()}</p>
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        +8.3% vs mes anterior
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Unidades Disponibles</p>
                      <p className="text-2xl font-bold text-primary">{donationStats.totalUnits.toLocaleString()}</p>
                      <p className="text-xs text-blue-600">Promedio: {donationStats.averagePerDay} por día</p>
                    </div>
                    <Droplets className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Centros Activos</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-primary">47</p>
                      <p className="text-xs text-muted-foreground">23 hospitales, 24 bancos</p>
                    </div>
                    <Building2 className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Blood Type Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución por Tipo de Sangre</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bloodTypeDistribution.map((item) => (
                      <div key={item.type} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="w-12 justify-center">
                              {item.type}
                            </Badge>
                            <span className="text-sm font-medium">{item.units} unidades</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{item.percentage}%</span>
                        </div>
                        <Progress value={item.percentage} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tendencias Mensuales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {monthlyTrends.map((month) => (
                      <div key={month.month} className="flex items-center justify-between">
                        <div className="w-12 text-sm font-medium">{month.month}</div>
                        <div className="flex-1 mx-4">
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-primary rounded-full"></div>
                              <span>Donaciones: {month.donations}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <span>Solicitudes: {month.requests}</span>
                            </div>
                          </div>
                          <div className="flex gap-1 mt-1">
                            <div
                              className="h-2 bg-primary rounded"
                              style={{ width: `${(month.donations / 200) * 100}%` }}
                            ></div>
                            <div
                              className="h-2 bg-blue-500 rounded"
                              style={{ width: `${(month.requests / 200) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="donations" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Estadísticas de Donaciones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-primary">1,247</div>
                        <div className="text-sm text-muted-foreground">Total Donaciones</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-green-600">98.2%</div>
                        <div className="text-sm text-muted-foreground">Tasa de Éxito</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold">Donaciones por Centro</h4>
                      {[
                        { name: "Hospital La Paz", donations: 234, percentage: 18.8 },
                        { name: "Centro Madrid Norte", donations: 198, percentage: 15.9 },
                        { name: "Hospital Ramón y Cajal", donations: 167, percentage: 13.4 },
                        { name: "Centro Chamartín", donations: 145, percentage: 11.6 },
                      ].map((center) => (
                        <div key={center.name} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{center.name}</span>
                            <span>
                              {center.donations} ({center.percentage}%)
                            </span>
                          </div>
                          <Progress value={center.percentage} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métricas Clave</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tiempo promedio por donación</span>
                    <Badge variant="outline">45 min</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Donantes recurrentes</span>
                    <Badge variant="outline">67%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Cancelaciones</span>
                    <Badge variant="outline">3.2%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Satisfacción promedio</span>
                    <Badge variant="outline">4.8/5</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Estado del Inventario</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bloodTypeDistribution.map((item) => {
                      const status = item.units > 100 ? "optimal" : item.units > 50 ? "moderate" : "critical"
                      const statusColor =
                        status === "optimal"
                          ? "text-green-600"
                          : status === "moderate"
                            ? "text-yellow-600"
                            : "text-red-600"
                      const statusText =
                        status === "optimal" ? "Óptimo" : status === "moderate" ? "Moderado" : "Crítico"

                      return (
                        <div key={item.type} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="w-12 justify-center">
                              {item.type}
                            </Badge>
                            <div>
                              <div className="font-medium">{item.units} unidades</div>
                              <div className={`text-sm ${statusColor}`}>{statusText}</div>
                            </div>
                          </div>
                          {status === "optimal" ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Alertas de Inventario</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 border border-red-200 rounded-lg bg-red-50">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <div className="font-medium text-red-900">Stock Crítico</div>
                        <div className="text-sm text-red-700">AB- tiene solo 37 unidades</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border border-yellow-200 rounded-lg bg-yellow-50">
                      <Clock className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="font-medium text-yellow-900">Próximo a Expirar</div>
                        <div className="text-sm text-yellow-700">23 unidades expiran en 3 días</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border border-blue-200 rounded-lg bg-blue-50">
                      <TrendingUp className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-blue-900">Alta Demanda</div>
                        <div className="text-sm text-blue-700">O+ tiene 15 solicitudes pendientes</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="requests" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-primary">342</div>
                  <div className="text-sm text-muted-foreground">Solicitudes Totales</div>
                  <div className="text-xs text-green-600 mt-1">+12% vs mes anterior</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-green-600">89%</div>
                  <div className="text-sm text-muted-foreground">Tasa de Cumplimiento</div>
                  <div className="text-xs text-green-600 mt-1">+3% vs mes anterior</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-2xl font-bold text-yellow-600">2.3h</div>
                  <div className="text-sm text-muted-foreground">Tiempo Promedio</div>
                  <div className="text-xs text-green-600 mt-1">-15min vs mes anterior</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Solicitudes por Estado</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: "Cumplidas", count: 304, percentage: 89, color: "bg-green-500" },
                    { status: "En Proceso", count: 23, percentage: 7, color: "bg-blue-500" },
                    { status: "Pendientes", count: 12, percentage: 3, color: "bg-yellow-500" },
                    { status: "Canceladas", count: 3, percentage: 1, color: "bg-red-500" },
                  ].map((item) => (
                    <div key={item.status} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.status}</span>
                        <span className="text-sm text-muted-foreground">
                          {item.count} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${item.color}`}
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Indicadores de Rendimiento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Eficiencia de Donaciones</span>
                      <span>94%</span>
                    </div>
                    <Progress value={94} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Satisfacción del Donante</span>
                      <span>96%</span>
                    </div>
                    <Progress value={96} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Tiempo de Respuesta</span>
                      <span>87%</span>
                    </div>
                    <Progress value={87} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Utilización de Inventario</span>
                      <span>91%</span>
                    </div>
                    <Progress value={91} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Objetivos del Sistema</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Donaciones Mensuales</div>
                      <div className="text-sm text-muted-foreground">Meta: 1,500 | Actual: 1,247</div>
                    </div>
                    <Badge variant="secondary">83%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Nuevos Donantes</div>
                      <div className="text-sm text-muted-foreground">Meta: 200 | Actual: 178</div>
                    </div>
                    <Badge variant="secondary">89%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Tiempo de Respuesta</div>
                      <div className="text-sm text-muted-foreground">Meta: 2h | Actual: 2.3h</div>
                    </div>
                    <Badge variant="destructive">85%</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
