import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function BloodInventoryChart() {
  const bloodTypes = [
    { type: "O+", current: 245, capacity: 300, percentage: 82 },
    { type: "A+", current: 189, capacity: 250, percentage: 76 },
    { type: "B+", current: 156, capacity: 200, percentage: 78 },
    { type: "AB+", current: 67, capacity: 100, percentage: 67 },
    { type: "O-", current: 89, capacity: 150, percentage: 59 },
    { type: "A-", current: 78, capacity: 120, percentage: 65 },
    { type: "B-", current: 45, capacity: 80, percentage: 56 },
    { type: "AB-", current: 23, capacity: 50, percentage: 46 },
  ]

  const getStatusColor = (percentage: number) => {
    if (percentage >= 70) return "text-primary"
    if (percentage >= 50) return "text-yellow-600"
    return "text-destructive"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventario de Sangre por Tipo</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {bloodTypes.map((blood) => (
            <div key={blood.type} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-lg w-8">{blood.type}</span>
                  <span className="text-sm text-muted-foreground">
                    {blood.current}/{blood.capacity} unidades
                  </span>
                </div>
                <span className={`text-sm font-medium ${getStatusColor(blood.percentage)}`}>{blood.percentage}%</span>
              </div>
              <Progress value={blood.percentage} className="h-2" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
