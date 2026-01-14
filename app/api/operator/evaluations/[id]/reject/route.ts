import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// PUT - Reject candidate
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { motivo } = await request.json()
    const solicitudId = params.id

    console.log("[v0] Rejecting candidate:", solicitudId)

    // Get donante_id from solicitud
    const solicitudResult = await sql`
      SELECT donante_id
      FROM solicitud_donacion
      WHERE solicitud_donacion_id = ${solicitudId}
      LIMIT 1
    `

    if (solicitudResult.rows.length === 0) {
      return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 })
    }

    const donanteId = solicitudResult.rows[0].donante_id

    // Get no_elegible status ID
    const statusResult = await sql`
      SELECT estatus_id
      FROM estatus
      WHERE nombre = 'no_elegible'
      LIMIT 1
    `

    if (statusResult.rows.length === 0) {
      return NextResponse.json({ error: "Estado 'no_elegible' no encontrado" }, { status: 500 })
    }

    const noElegibleStatusId = statusResult.rows[0].estatus_id

    // Update donante status to no_elegible
    await sql`
      UPDATE donante
      SET estatus_id = ${noElegibleStatusId}
      WHERE donante_id = ${donanteId}
    `

    // Update solicitud status to rechazada
    await sql`
      UPDATE solicitud_donacion
      SET 
        estatus = 'rechazada',
        notas = ${motivo || "Rechazado por el operador"},
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    console.log("[v0] Candidate rejected successfully")

    return NextResponse.json({ success: true, message: "Candidato rechazado" })
  } catch (error) {
    console.error("[v0] Error rejecting candidate:", error)
    return NextResponse.json({ error: "Error al rechazar candidato" }, { status: 500 })
  }
}
