import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// PUT - Schedule evaluation appointment
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { fecha_cita, notas } = await request.json()
    const solicitudId = params.id

    console.log("[v0] Scheduling evaluation appointment:", { solicitudId, fecha_cita })

    await sql`
      UPDATE solicitud_donacion
      SET 
        fecha_cita = ${fecha_cita},
        estatus = 'evaluacion_agendada',
        notas = ${notas || ""},
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    return NextResponse.json({ success: true, message: "Cita de evaluación agendada" })
  } catch (error) {
    console.error("[v0] Error scheduling evaluation:", error)
    return NextResponse.json({ error: "Error al agendar evaluación" }, { status: 500 })
  }
}
