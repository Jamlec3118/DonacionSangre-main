import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const requests = await sql`
      SELECT 
        sd.solicitud_donacion_id,
        sd.fecha_solicitud,
        sd.estatus,
        sd.fecha_cita,
        sd.notas,
        d.donante_id,
        c.nombre as donante_nombre,
        c.num_contacto,
        ts.nombre as tipo_sangre,
        u.nombre_usuario
      FROM solicitud_donacion sd
      JOIN donante d ON sd.donante_id = d.donante_id
      JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN usuarios u ON d.usuario_id = u.usuario_id
      WHERE sd.estatus IN ('pendiente', 'aprobada')
      ORDER BY sd.fecha_solicitud DESC
      LIMIT 50
    `

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("[v0] Error fetching donation requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes de donación" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "operador_banco") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { solicitud_id, estatus, fecha_cita, notas } = body

    await sql`
      UPDATE solicitud_donacion
      SET estatus = ${estatus},
          fecha_cita = ${fecha_cita || null},
          notas = ${notas || null}
      WHERE solicitud_donacion_id = ${solicitud_id}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error updating donation request:", error)
    return NextResponse.json({ error: "Error al actualizar solicitud" }, { status: 500 })
  }
}
