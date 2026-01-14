"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Phone, CheckCircle } from "lucide-react"

interface BloodBank {
  banco_id: number
  nombre: string
  direccion: string
  provincia: string
  num_contacto: string
  correo: string
  horario: string
}

interface TimeSlot {
  time: string
  available: boolean
}

export function AppointmentScheduler() {
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([])
  const [selectedBank, setSelectedBank] = useState<number | null>(null)
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchBloodBanks()
  }, [])

  useEffect(() => {
    if (selectedBank && selectedDate) {
      fetchAvailableSlots()
    }
  }, [selectedBank, selectedDate])

  const fetchBloodBanks = async () => {
    try {
      const response = await fetch("/api/blood-banks")
      if (response.ok) {
        const data = await response.json()
        setBloodBanks(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching blood banks:", error)
    }
  }

  const fetchAvailableSlots = async () => {
    if (!selectedBank || !selectedDate) return

    try {
      const response = await fetch(`/api/blood-banks/available-slots?banco_id=${selectedBank}&fecha=${selectedDate}`)
      if (response.ok) {
        const data = await response.json()
        setAvailableSlots(data.slots)
      }
    } catch (error) {
      console.error("[v0] Error fetching slots:", error)
    }
  }

  const handleScheduleAppointment = async () => {
    if (!selectedBank || !selectedDate || !selectedTime) return

    setLoading(true)
    try {
      const token = localStorage.getItem("auth_token")
      const dateTime = `${selectedDate}T${selectedTime}:00`

      const response = await fetch("/api/donor/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          banco_id: selectedBank,
          fecha_hora: dateTime,
        }),
      })

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          router.push("/donor/history")
        }, 2000)
      } else {
        const error = await response.json()
        alert(error.error || "Error al agendar cita")
      }
    } catch (error) {
      console.error("[v0] Error scheduling appointment:", error)
      alert("Error al agendar cita")
    } finally {
      setLoading(false)
    }
  }

  const getMinDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split("T")[0]
  }

  const getMaxDate = () => {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 30)
    return maxDate.toISOString().split("T")[0]
  }

  if (success) {
    return (
      <Card className="p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">¡Cita Agendada!</h2>
        <p className="text-muted-foreground mb-4">Tu cita ha sido programada exitosamente</p>
        <p className="text-sm text-muted-foreground">Redirigiendo a Mis Donaciones...</p>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Agendar Cita de Donación</h2>
          <p className="text-muted-foreground">Selecciona un banco de sangre, fecha y hora para tu donación</p>
        </div>

        {/* Step 1: Select Blood Bank */}
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Paso 1: Selecciona un Banco de Sangre
          </h3>
          <div className="grid gap-3">
            {bloodBanks.map((bank) => (
              <button
                key={bank.banco_id}
                onClick={() => setSelectedBank(bank.banco_id)}
                className={`p-4 rounded-lg border-2 text-left transition-colors ${
                  selectedBank === bank.banco_id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <p className="font-semibold">{bank.nombre}</p>
                <p className="text-sm text-muted-foreground mt-1">{bank.direccion}</p>
                <p className="text-sm text-muted-foreground">{bank.provincia}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {bank.num_contacto}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {bank.horario}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Select Date */}
        {selectedBank && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Paso 2: Selecciona una Fecha
            </h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={getMinDate()}
              max={getMaxDate()}
              className="w-full p-3 border rounded-lg"
            />
          </div>
        )}

        {/* Step 3: Select Time */}
        {selectedBank && selectedDate && availableSlots.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Paso 3: Selecciona una Hora
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot.time}
                  onClick={() => slot.available && setSelectedTime(slot.time)}
                  disabled={!slot.available}
                  className={`p-2 rounded-lg border text-sm font-medium transition-colors ${
                    selectedTime === slot.time
                      ? "border-primary bg-primary text-primary-foreground"
                      : slot.available
                        ? "border-border hover:border-primary"
                        : "border-border bg-muted text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Confirm Button */}
        {selectedBank && selectedDate && selectedTime && (
          <Button onClick={handleScheduleAppointment} disabled={loading} className="w-full" size="lg">
            {loading ? "Agendando..." : "Confirmar Cita"}
          </Button>
        )}
      </div>
    </Card>
  )
}
