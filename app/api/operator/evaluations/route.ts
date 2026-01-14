import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// GET - Get all pending evaluation requests
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Fetching evaluation requests for operator")

    const requests = await sql`
      SELECT 
        sd.solicitud_donacion_id,
        sd.fecha_solicitud,
        sd.estatus,
        sd.fecha_cita,
        sd.notas,
        d.donante_id,
        c.nombre as donante_nombre,
        c.num_contacto as donante_telefono,
        ts.nombre as tipo_sangre,
        c.edad,
        c.num_identificacion
      FROM solicitud_donacion sd
      INNER JOIN donante d ON sd.donante_id = d.donante_id
      INNER JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      WHERE sd.estatus IN ('pendiente_evaluacion', 'evaluacion_agendada')
      ORDER BY sd.fecha_solicitud DESC
    `

    console.log("[v0] Found evaluation requests:", requests.rows.length)

    return NextResponse.json({ requests: requests.rows })
  } catch (error) {
    console.error("[v0] Error fetching evaluation requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes de evaluación" }, { status: 500 })
  }
}
