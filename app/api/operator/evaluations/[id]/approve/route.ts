import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// PUT - Approve candidate (moves to blood evaluation pending)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const solicitudId = params.id

    console.log("[v0] Approving candidate for blood evaluation:", solicitudId)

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

    const statusResult = await sql`
      SELECT estatus_id
      FROM estatus
      WHERE LOWER(nombre) = 'evaluacion_sangre_pendiente'
      LIMIT 1
    `

    let bloodEvalStatusId
    if (statusResult.rows.length === 0) {
      // Create the status if it doesn't exist
      const createResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('evaluacion_sangre_pendiente')
        RETURNING estatus_id
      `
      bloodEvalStatusId = createResult.rows[0].estatus_id
      console.log("[v0] Created new status 'evaluacion_sangre_pendiente':", bloodEvalStatusId)
    } else {
      bloodEvalStatusId = statusResult.rows[0].estatus_id
    }

    await sql`
      UPDATE donante
      SET estatus_id = ${bloodEvalStatusId}
      WHERE donante_id = ${donanteId}
    `

    // Update solicitud status to aprobada
    await sql`
      UPDATE solicitud_donacion
      SET 
        estatus = 'aprobada',
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    console.log("[v0] Candidate approved - now pending blood evaluation")

    return NextResponse.json({
      success: true,
      message: "Candidato aprobado - Ahora debe solicitar evaluación de sangre",
    })
  } catch (error) {
    console.error("[v0] Error approving candidate:", error)
    return NextResponse.json({ error: "Error al aprobar candidato" }, { status: 500 })
  }
}
