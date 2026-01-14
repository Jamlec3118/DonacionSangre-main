"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Heart, AlertTriangle, CheckCircle, Clock, Trash2, Settings, Filter } from "lucide-react"
import { useState } from "react"

interface Notification {
  id: string
  type: "emergency" | "appointment" | "system" | "donation"
  title: string
  message: string
  timestamp: string
  read: boolean
  priority: "high" | "medium" | "low"
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "emergency",
      title: "Solicitud Urgente de Sangre O-",
      message: "Hospital La Paz necesita 5 unidades de O- para cirugía de emergencia",
      timestamp: "2025-01-21T14:30:00Z",
      read: false,
      priority: "high",
    },
    {
      id: "2",
      type: "appointment",
      title: "Recordatorio de Cita",
      message: "Tu cita de donación es mañana a las 10:00 AM en Centro Madrid Norte",
      timestamp: "2025-01-21T09:00:00Z",
      read: false,
      priority: "medium",
    },
    {
      id: "3",
      type: "system",
      title: "Perfil Actualizado",
      message: "Tu información médica ha sido actualizada exitosamente",
      timestamp: "2025-01-20T16:45:00Z",
      read: true,
      priority: "low",
    },
    {
      id: "4",
      type: "donation",
      title: "Donación Procesada",
      message: "Tu donación del 15 de enero ha sido procesada y está disponible",
      timestamp: "2025-01-20T11:20:00Z",
      read: true,
      priority: "medium",
    },
  ])

  const [filter, setFilter] = useState("all")

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "emergency":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "appointment":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "donation":
        return <Heart className="h-5 w-5 text-primary" />
      case "system":
        return <Settings className="h-5 w-5 text-gray-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high":
        return "Alta"
      case "medium":
        return "Media"
      case "low":
        return "Baja"
      default:
        return "Normal"
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "all") return true
    if (filter === "unread") return !n.read
    return n.type === filter
  })

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Centro de Notificaciones</h1>
              <p className="text-muted-foreground">
                Gestiona tus alertas y notificaciones del sistema
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {unreadCount} sin leer
                  </Badge>
                )}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={markAllAsRead} variant="outline">
                <CheckCircle className="h-4 w-4 mr-2" />
                Marcar Todo como Leído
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
        <div className="max-w-4xl mx-auto">
          <Tabs defaultValue="all" className="space-y-6">
            <div className="flex items-center justify-between">
              <TabsList className="grid w-full max-w-md grid-cols-5">
                <TabsTrigger value="all" onClick={() => setFilter("all")}>
                  Todas
                </TabsTrigger>
                <TabsTrigger value="unread" onClick={() => setFilter("unread")}>
                  Sin Leer
                </TabsTrigger>
                <TabsTrigger value="emergency" onClick={() => setFilter("emergency")}>
                  Urgentes
                </TabsTrigger>
                <TabsTrigger value="appointment" onClick={() => setFilter("appointment")}>
                  Citas
                </TabsTrigger>
                <TabsTrigger value="system" onClick={() => setFilter("system")}>
                  Sistema
                </TabsTrigger>
              </TabsList>

              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filtros Avanzados
              </Button>
            </div>

            <TabsContent value="all" className="space-y-4">
              {filteredNotifications.length > 0 ? (
                <div className="space-y-4">
                  {filteredNotifications.map((notification) => (
                    <Card
                      key={notification.id}
                      className={`${!notification.read ? "border-primary/50 bg-primary/5" : ""}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4 flex-1">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <h3
                                  className={`font-semibold ${!notification.read ? "text-foreground" : "text-muted-foreground"}`}
                                >
                                  {notification.title}
                                </h3>
                                {!notification.read && <div className="w-2 h-2 bg-primary rounded-full"></div>}
                                <Badge variant={getPriorityColor(notification.priority)} className="text-xs">
                                  {getPriorityText(notification.priority)}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{notification.message}</p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>{new Date(notification.timestamp).toLocaleString("es-ES")}</span>
                                <Badge variant="outline" className="text-xs">
                                  {notification.type === "emergency"
                                    ? "Emergencia"
                                    : notification.type === "appointment"
                                      ? "Cita"
                                      : notification.type === "donation"
                                        ? "Donación"
                                        : "Sistema"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!notification.read && (
                              <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" onClick={() => deleteNotification(notification.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No hay notificaciones</h3>
                    <p className="text-muted-foreground">
                      {filter === "all"
                        ? "No tienes notificaciones en este momento"
                        : `No hay notificaciones ${filter === "unread" ? "sin leer" : `de tipo ${filter}`}`}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
