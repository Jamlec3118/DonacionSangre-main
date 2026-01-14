"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Search, Package, Droplet } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BloodSearchResult {
  bloodBankId: number
  bloodBankName: string
  bloodType: string
  availableUnits: number
}

interface SearchResults {
  results: BloodSearchResult[]
  totalAvailableUnits: number
}

function BloodSearchInterface() {
  const [searchCriteria, setSearchCriteria] = useState({
    bloodType: "",
    quantity: "",
    description: "",
  })

  const [searchResults, setSearchResults] = useState<SearchResults | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [showRequestDialog, setShowRequestDialog] = useState(false)
  const [selectedResult, setSelectedResult] = useState<BloodSearchResult | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [patientData, setPatientData] = useState({
    nombre: "",
    edad: "",
    hospital: "",
    telefono: "",
    urgencia: "routine",
  })
  const { toast } = useToast()

  const handleSearch = async () => {
    if (!searchCriteria.bloodType || !searchCriteria.quantity || !searchCriteria.description.trim()) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      })
      return
    }

    setIsSearching(true)
    try {
      const response = await fetch("/api/blood-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bloodType: searchCriteria.bloodType,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)
      } else {
        toast({
          title: "Error",
          description: "Error en la búsqueda. Por favor intenta de nuevo.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Search error:", error)
      toast({
        title: "Error",
        description: "Error en la búsqueda. Por favor intenta de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleQuickRequest = (result: BloodSearchResult) => {
    setSelectedResult(result)
    setShowRequestDialog(true)
  }

  const handleSubmitQuickRequest = async () => {
    if (!patientData.nombre || !patientData.edad || !patientData.hospital || !patientData.telefono) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos del paciente",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/requester/quick-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bloodType: searchCriteria.bloodType,
          quantity: Number.parseInt(searchCriteria.quantity),
          patientName: patientData.nombre,
          patientAge: Number.parseInt(patientData.edad),
          hospital: patientData.hospital,
          phone: patientData.telefono,
          urgency: patientData.urgencia,
          description: searchCriteria.description,
        }),
      })

      if (response.ok) {
        toast({
          title: "Solicitud enviada",
          description: "Tu solicitud ha sido enviada al operador. Aparecerá en la sección de Citas para su aprobación.",
        })
        setShowRequestDialog(false)
        setPatientData({
          nombre: "",
          edad: "",
          hospital: "",
          telefono: "",
          urgencia: "routine",
        })
        setSearchResults(null)
        setSearchCriteria({
          bloodType: "",
          quantity: "",
          description: "",
        })
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "No se pudo enviar la solicitud",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Quick request error:", error)
      toast({
        title: "Error",
        description: "Ocurrió un error al enviar la solicitud",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Buscar Sangre Disponible
          </CardTitle>
          <p className="text-muted-foreground">Busca sangre disponible en el inventario y solicítala directamente</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="bloodType">Tipo de Sangre *</Label>
              <Select
                value={searchCriteria.bloodType}
                onValueChange={(value) => setSearchCriteria((prev) => ({ ...prev, bloodType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo de sangre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantity">Cantidad (unidades) *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={searchCriteria.quantity}
                onChange={(e) => setSearchCriteria((prev) => ({ ...prev, quantity: e.target.value }))}
                placeholder="Número de unidades necesarias"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Descripción del Motivo *</Label>
            <Textarea
              id="description"
              value={searchCriteria.description}
              onChange={(e) => setSearchCriteria((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe el motivo de la necesidad de sangre"
              rows={3}
            />
          </div>

          <Button onClick={handleSearch} disabled={isSearching} className="w-full" size="lg">
            {isSearching ? "Buscando..." : "Buscar Sangre Disponible"}
          </Button>
        </CardContent>
      </Card>

      {searchResults && (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                {searchResults.totalAvailableUnits > 0 ? (
                  <div>
                    <div className="text-3xl font-bold text-green-600 mb-2">{searchResults.totalAvailableUnits}</div>
                    <p className="text-lg text-muted-foreground">
                      unidades de sangre compatible disponibles en el inventario
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="text-3xl font-bold text-red-600 mb-2">0</div>
                    <p className="text-lg text-muted-foreground">No se encontraron unidades de sangre disponibles</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {searchResults.results.map((result) => (
              <Card key={`${result.bloodBankId}-${result.bloodType}`} className="border-l-4 border-l-red-500">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{result.bloodBankName}</h3>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Droplet className="h-4 w-4 text-red-500" />
                        <span className="font-medium">Tipo: {result.bloodType}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-red-600">{result.availableUnits}</div>
                      <div className="text-sm text-muted-foreground">unidades</div>
                    </div>
                  </div>

                  <Button size="lg" className="w-full" onClick={() => handleQuickRequest(result)}>
                    <Package className="h-4 w-4 mr-2" />
                    Solicitar Ahora
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Solicitar Sangre</DialogTitle>
            <DialogDescription>
              Completa los datos del paciente. La solicitud llegará directamente al operador como una cita pendiente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="patient-name">Nombre del Paciente *</Label>
              <Input
                id="patient-name"
                value={patientData.nombre}
                onChange={(e) => setPatientData((prev) => ({ ...prev, nombre: e.target.value }))}
                placeholder="Nombre completo"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient-age">Edad *</Label>
                <Input
                  id="patient-age"
                  type="number"
                  min="1"
                  value={patientData.edad}
                  onChange={(e) => setPatientData((prev) => ({ ...prev, edad: e.target.value }))}
                  placeholder="Edad"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="patient-phone">Teléfono *</Label>
                <Input
                  id="patient-phone"
                  value={patientData.telefono}
                  onChange={(e) => setPatientData((prev) => ({ ...prev, telefono: e.target.value }))}
                  placeholder="809-123-4567"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="patient-hospital">Hospital *</Label>
              <Input
                id="patient-hospital"
                value={patientData.hospital}
                onChange={(e) => setPatientData((prev) => ({ ...prev, hospital: e.target.value }))}
                placeholder="Nombre del hospital"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgency">Nivel de Urgencia *</Label>
              <Select
                value={patientData.urgencia}
                onValueChange={(value) => setPatientData((prev) => ({ ...prev, urgencia: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Rutina</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                  <SelectItem value="emergency">Emergencia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-3 bg-muted rounded-lg space-y-1">
              <p className="text-sm font-medium">Resumen:</p>
              <p className="text-sm text-muted-foreground">
                Tipo: <strong>{searchCriteria.bloodType}</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Cantidad: <strong>{searchCriteria.quantity} unidad(es)</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Banco: <strong>{selectedResult?.bloodBankName}</strong>
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRequestDialog(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmitQuickRequest} disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : "Enviar Solicitud"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export { BloodSearchInterface }
export default BloodSearchInterface
