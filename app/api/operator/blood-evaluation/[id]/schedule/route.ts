import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// POST - Schedule blood evaluation appointment
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const solicitudId = params.id
    const body = await request.json()
    const { fecha_cita, notas } = body

    console.log("[v0] Scheduling blood evaluation appointment:", { solicitudId, fecha_cita })

    // Update solicitud with appointment details
    await sql`
      UPDATE solicitud_donacion
      SET 
        estatus = 'evaluacion_sangre_agendada',
        fecha_cita = ${fecha_cita},
        notas = ${notas || null},
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    console.log("[v0] Blood evaluation appointment scheduled successfully")

    return NextResponse.json({
      success: true,
      message: "Cita de evaluación de sangre agendada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error scheduling blood evaluation appointment:", error)
    return NextResponse.json({ error: "Error al agendar cita de evaluación de sangre" }, { status: 500 })
  }
}
