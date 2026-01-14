import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// GET - Get blood evaluation requests
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Fetching blood evaluation requests for operator")

    const result = await sql`
      SELECT 
        sd.solicitud_donacion_id,
        sd.donante_id,
        sd.estatus,
        sd.fecha_solicitud,
        sd.fecha_cita,
        sd.notas,
        c.nombre as candidato_nombre,
        c.edad,
        c.num_contacto,
        ts.nombre as tipo_sangre,
        e.nombre as estatus_donante
      FROM solicitud_donacion sd
      INNER JOIN donante d ON sd.donante_id = d.donante_id
      INNER JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE sd.estatus IN ('pendiente_evaluacion_sangre', 'evaluacion_sangre_agendada')
      ORDER BY sd.fecha_solicitud DESC
    `

    console.log("[v0] Found blood evaluation requests:", result.rows.length)

    return NextResponse.json({ requests: result.rows })
  } catch (error) {
    console.error("[v0] Error fetching blood evaluation requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes de evaluación de sangre" }, { status: 500 })
  }
}
