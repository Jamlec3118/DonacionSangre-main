import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// GET - Check blood evaluation status
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donante record
    const donanteResult = await sql`
      SELECT d.donante_id, d.estatus_id, e.nombre as estatus_nombre
      FROM donante d
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donanteResult.rows.length === 0) {
      return NextResponse.json({ needsBloodEvaluation: false, hasPendingBloodEvaluation: false })
    }

    const donante = donanteResult.rows[0]

    // Check if needs blood evaluation (status is evaluacion_sangre_pendiente)
    const needsBloodEvaluation = donante.estatus_nombre === "evaluacion_sangre_pendiente"

    // Check if there's a pending blood evaluation request
    const pendingRequest = await sql`
      SELECT solicitud_donacion_id
      FROM solicitud_donacion
      WHERE donante_id = ${donante.donante_id}
      AND estatus IN ('pendiente_evaluacion_sangre', 'evaluacion_sangre_agendada')
      LIMIT 1
    `

    const hasPendingBloodEvaluation = pendingRequest.rows.length > 0

    return NextResponse.json({
      needsBloodEvaluation,
      hasPendingBloodEvaluation,
      estatus: donante.estatus_nombre,
    })
  } catch (error) {
    console.error("[v0] Error checking blood evaluation status:", error)
    return NextResponse.json({ error: "Error al verificar estado de evaluación de sangre" }, { status: 500 })
  }
}
