import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Users, Hospital, Droplets, AlertTriangle } from "lucide-react"

export function StatsCards() {
  const stats = [
    {
      title: "Donantes Activos",
      value: "1,247",
      change: "+12%",
      trend: "up",
      icon: Users,
      description: "vs mes anterior",
    },
    {
      title: "Unidades Disponibles",
      value: "2,156",
      change: "-5%",
      trend: "down",
      icon: Droplets,
      description: "total en inventario",
    },
    {
      title: "Hospitales Conectados",
      value: "89",
      change: "+3",
      trend: "up",
      icon: Hospital,
      description: "nuevos este mes",
    },
    {
      title: "Solicitudes Urgentes",
      value: "7",
      change: "+2",
      trend: "up",
      icon: AlertTriangle,
      description: "requieren atención",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {stat.trend === "up" ? (
                <TrendingUp className="h-3 w-3 text-primary" />
              ) : (
                <TrendingDown className="h-3 w-3 text-destructive" />
              )}
              <span className={stat.trend === "up" ? "text-primary" : "text-destructive"}>{stat.change}</span>
              <span>{stat.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
