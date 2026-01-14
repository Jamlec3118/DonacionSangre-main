import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function StatsSection() {
  const bloodTypes = [
    { type: "O+", available: 45, needed: 60, percentage: 75 },
    { type: "A+", available: 32, needed: 40, percentage: 80 },
    { type: "B+", available: 18, needed: 25, percentage: 72 },
    { type: "AB+", available: 8, needed: 10, percentage: 80 },
    { type: "O-", available: 12, needed: 20, percentage: 60 },
    { type: "A-", available: 15, needed: 18, percentage: 83 },
    { type: "B-", available: 6, needed: 8, percentage: 75 },
    { type: "AB-", available: 3, needed: 5, percentage: 60 },
  ]

  const getStatusColor = (percentage: number) => {
    if (percentage >= 80) return "text-primary"
    if (percentage >= 60) return "text-yellow-600"
    return "text-destructive"
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "bg-primary"
    if (percentage >= 60) return "bg-yellow-500"
    return "bg-destructive"
  }

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Inventario Nacional de Sangre</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Estado actual del inventario de sangre por tipo. Los niveles se actualizan en tiempo real desde todos los
            bancos de sangre conectados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {bloodTypes.map((blood) => (
            <Card key={blood.type} className="text-center">
              <CardHeader className="pb-3">
                <CardTitle className="text-2xl font-bold text-primary">{blood.type}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">{blood.available}</span> de{" "}
                    <span className="font-medium">{blood.needed}</span> unidades
                  </div>
                  <Progress value={blood.percentage} className="h-2" />
                  <div className={`text-sm font-medium ${getStatusColor(blood.percentage)}`}>
                    {blood.percentage}% disponible
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary mb-2">1,247</div>
              <div className="text-sm text-muted-foreground">Donantes Activos</div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary mb-2">89</div>
              <div className="text-sm text-muted-foreground">Hospitales Conectados</div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary mb-2">156</div>
              <div className="text-sm text-muted-foreground">Vidas Salvadas Este Mes</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
