import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// GET - Check if donor has pending evaluation request
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donor info
    const donorResult = await sql`
      SELECT donante_id
      FROM donante
      WHERE usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donorResult.rows.length === 0) {
      return NextResponse.json({ hasPendingEvaluation: false })
    }

    const donor = donorResult.rows[0]

    // Check for pending evaluation request
    const evalRequest = await sql`
      SELECT solicitud_donacion_id, estatus, fecha_solicitud
      FROM solicitud_donacion
      WHERE donante_id = ${donor.donante_id}
        AND estatus IN ('pendiente_evaluacion', 'evaluacion_agendada')
      ORDER BY fecha_solicitud DESC
      LIMIT 1
    `

    return NextResponse.json({
      hasPendingEvaluation: evalRequest.rows.length > 0,
      request: evalRequest.rows[0] || null,
    })
  } catch (error) {
    console.error("[v0] Error checking evaluation status:", error)
    return NextResponse.json({ error: "Error al verificar estado de evaluación" }, { status: 500 })
  }
}
