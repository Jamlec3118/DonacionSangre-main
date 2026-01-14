import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// PUT - Reject blood evaluation
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const solicitudId = params.id
    const body = await request.json()
    const { motivo } = body

    console.log("[v0] Rejecting blood evaluation:", solicitudId)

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

    // Get or create "no_elegible" status
    const statusResult = await sql`
      SELECT estatus_id
      FROM estatus
      WHERE LOWER(nombre) = 'no_elegible'
      LIMIT 1
    `

    let noElegibleStatusId
    if (statusResult.rows.length === 0) {
      const createResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('no_elegible')
        RETURNING estatus_id
      `
      noElegibleStatusId = createResult.rows[0].estatus_id
    } else {
      noElegibleStatusId = statusResult.rows[0].estatus_id
    }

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
        estatus = 'sangre_rechazada',
        notas = ${motivo || "Sangre no apta para donación"},
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    console.log("[v0] Blood evaluation rejected")

    return NextResponse.json({
      success: true,
      message: "Evaluación de sangre rechazada",
    })
  } catch (error) {
    console.error("[v0] Error rejecting blood evaluation:", error)
    return NextResponse.json({ error: "Error al rechazar evaluación de sangre" }, { status: 500 })
  }
}
