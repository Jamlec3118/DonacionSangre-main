"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Heart, CalendarIcon, Clock, MapPin, Plus, Filter } from "lucide-react"
import { useState } from "react"

interface Appointment {
  id: string
  date: string
  time: string
  bloodBankName: string
  address: string
  status: "scheduled" | "completed" | "cancelled"
  type: "donation" | "screening"
}

export function AppointmentScheduler() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: "1",
      date: "2025-01-25",
      time: "10:00",
      bloodBankName: "Centro de Transfusión Madrid",
      address: "Calle Serrano 123, Madrid",
      status: "scheduled",
      type: "donation",
    },
    {
      id: "2",
      date: "2025-01-15",
      time: "14:30",
      bloodBankName: "Hospital La Paz",
      address: "Paseo de la Castellana 261, Madrid",
      status: "completed",
      type: "screening",
    },
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "default"
      case "completed":
        return "secondary"
      case "cancelled":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "scheduled":
        return "Programada"
      case "completed":
        return "Completada"
      case "cancelled":
        return "Cancelada"
      default:
        return "Desconocido"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Citas y Donaciones</h1>
              <p className="text-muted-foreground">Programa y gestiona tus citas de donación</p>
            </div>
            <div className="flex items-center gap-4">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Cita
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar and Scheduling */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <CalendarIcon className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {appointments.filter((a) => a.status === "scheduled").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Citas Programadas</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Heart className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {appointments.filter((a) => a.status === "completed" && a.type === "donation").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Donaciones Completadas</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {appointments.filter((a) => a.date === new Date().toISOString().split("T")[0]).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Citas Hoy</div>
                </CardContent>
              </Card>
            </div>

            {/* Appointment List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Mis Citas</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filtrar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div key={appointment.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <Badge variant={getStatusColor(appointment.status)}>
                              {getStatusText(appointment.status)}
                            </Badge>
                            <Badge variant="outline">
                              {appointment.type === "donation" ? "Donación" : "Evaluación"}
                            </Badge>
                          </div>
                          <h3 className="font-semibold">{appointment.bloodBankName}</h3>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-4 w-4" />
                              {new Date(appointment.date).toLocaleDateString("es-ES")}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {appointment.time}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {appointment.address}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {appointment.status === "scheduled" && (
                            <>
                              <Button variant="outline" size="sm">
                                Reagendar
                              </Button>
                              <Button variant="destructive" size="sm">
                                Cancelar
                              </Button>
                            </>
                          )}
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
            {/* Calendar */}
            <Card>
              <CardHeader>
                <CardTitle>Calendario</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            {/* Available Slots */}
            <Card>
              <CardHeader>
                <CardTitle>Horarios Disponibles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm font-medium">{selectedDate?.toLocaleDateString("es-ES")}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {["09:00", "10:30", "12:00", "14:00", "15:30", "17:00"].map((time) => (
                      <Button key={time} variant="outline" size="sm" className="text-xs bg-transparent">
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Nearby Centers */}
            <Card>
              <CardHeader>
                <CardTitle>Centros Cercanos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Centro Madrid Norte", distance: "2.3 km", available: true },
                    { name: "Hospital La Paz", distance: "4.1 km", available: true },
                    { name: "Centro Chamartín", distance: "5.8 km", available: false },
                  ].map((center, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div>
                        <div className="font-medium">{center.name}</div>
                        <div className="text-muted-foreground">{center.distance}</div>
                      </div>
                      <Badge variant={center.available ? "default" : "secondary"}>
                        {center.available ? "Disponible" : "Ocupado"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Agendar Donación
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Ver Historial
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <MapPin className="h-4 w-4 mr-2" />
                  Encontrar Centros
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
