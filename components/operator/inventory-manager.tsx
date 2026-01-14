"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, AlertCircle, CheckCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

interface InventoryItem {
  tipo_sangre: string
  cantidad: number
  disponibles: number
  por_vencer: number
  vencidas: number
}

export function InventoryManager() {
  const { user } = useAuth()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInventory()
    const interval = setInterval(fetchInventory, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchInventory = async () => {
    try {
      console.log("[v0] Fetching inventory from client...")
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/operator/inventory", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Inventory received:", data)
        setInventory(data)
      } else {
        console.log("[v0] Failed to fetch inventory:", response.status)
      }
    } catch (error) {
      console.error("[v0] Error fetching inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inventario de Sangre</h1>
        <p className="text-muted-foreground">Estado actual del inventario por tipo de sangre</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {inventory.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No hay unidades en inventario</p>
            </CardContent>
          </Card>
        ) : (
          inventory.map((item, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      {item.tipo_sangre}
                    </CardTitle>
                    <CardDescription>Todas las unidades</CardDescription>
                  </div>
                  {item.disponibles < 5 && (
                    <Badge variant="destructive">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Bajo
                    </Badge>
                  )}
                  {item.disponibles >= 5 && (
                    <Badge variant="default">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      OK
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total:</span>
                    <span className="font-medium">{item.cantidad} unidades</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Disponibles:</span>
                    <span className="font-medium text-green-600">{item.disponibles}</span>
                  </div>
                  {item.por_vencer > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Por vencer:</span>
                      <span className="font-medium text-yellow-600">{item.por_vencer}</span>
                    </div>
                  )}
                  {item.vencidas > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Vencidas:</span>
                      <span className="font-medium text-destructive">{item.vencidas}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
