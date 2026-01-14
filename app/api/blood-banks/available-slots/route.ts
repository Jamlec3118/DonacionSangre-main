import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

// Obtener horarios disponibles para un banco de sangre
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const banco_id = searchParams.get("banco_id")
    const fecha = searchParams.get("fecha")

    if (!banco_id || !fecha) {
      return NextResponse.json(
        {
          error: "banco_id y fecha son requeridos",
        },
        { status: 400 },
      )
    }

    // Obtener información del banco
    const bancoResult = await query`
      SELECT horario FROM banco WHERE banco_id = ${banco_id} LIMIT 1
    `

    if (bancoResult.length === 0) {
      return NextResponse.json({ error: "Banco no encontrado" }, { status: 404 })
    }

    // Generar slots de tiempo (cada 30 minutos de 8am a 5pm)
    const slots = []
    const startHour = 8
    const endHour = 17
    const slotDuration = 30 // minutos

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const timeString = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
        slots.push(timeString)
      }
    }

    // Obtener citas ya programadas para esa fecha
    const existingAppointments = await query`
      SELECT DATE_PART('hour', fecha_hora) as hour, DATE_PART('minute', fecha_hora) as minute
      FROM cita_donacion
      WHERE banco_id = ${banco_id}
        AND DATE(fecha_hora) = DATE(${fecha}::date)
        AND estado_cita IN ('programada', 'confirmada')
    `

    // Marcar slots ocupados
    const occupiedSlots = new Set(
      existingAppointments.map((apt) => {
        const hour = Math.floor(Number(apt.hour))
        const minute = Math.floor(Number(apt.minute))
        return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
      }),
    )

    const availableSlots = slots.map((slot) => ({
      time: slot,
      available: !occupiedSlots.has(slot),
    }))

    return NextResponse.json({
      fecha,
      banco_id,
      slots: availableSlots,
    })
  } catch (error) {
    console.error("[v0] Error fetching available slots:", error)
    return NextResponse.json({ error: "Error al obtener horarios disponibles" }, { status: 500 })
  }
}
