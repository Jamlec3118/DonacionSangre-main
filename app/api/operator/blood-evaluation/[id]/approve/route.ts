import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// PUT - Approve blood evaluation (makes donor qualified)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const solicitudId = params.id

    console.log("[v0] Approving blood evaluation:", solicitudId)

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

    // Get or create "donante_calificado" status
    const statusResult = await sql`
      SELECT estatus_id
      FROM estatus
      WHERE LOWER(nombre) IN ('donante_calificado', 'calificado')
      LIMIT 1
    `

    let calificadoStatusId
    if (statusResult.rows.length === 0) {
      const createResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('donante_calificado')
        RETURNING estatus_id
      `
      calificadoStatusId = createResult.rows[0].estatus_id
      console.log("[v0] Created new status 'donante_calificado':", calificadoStatusId)
    } else {
      calificadoStatusId = statusResult.rows[0].estatus_id
    }

    // Update donante status to calificado
    await sql`
      UPDATE donante
      SET estatus_id = ${calificadoStatusId}
      WHERE donante_id = ${donanteId}
    `

    // Update solicitud status to aprobada
    await sql`
      UPDATE solicitud_donacion
      SET 
        estatus = 'sangre_aprobada',
        fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${solicitudId}
    `

    console.log("[v0] Blood evaluation approved - donor is now qualified")

    return NextResponse.json({
      success: true,
      message: "Sangre aprobada - Donante ahora está calificado para donar",
    })
  } catch (error) {
    console.error("[v0] Error approving blood evaluation:", error)
    return NextResponse.json({ error: "Error al aprobar evaluación de sangre" }, { status: 500 })
  }
}
