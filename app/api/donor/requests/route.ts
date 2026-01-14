import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const requests = await sql`
      SELECT 
        sd.solicitud_donacion_id as solicitud_id,
        sd.fecha_solicitud,
        sd.estatus,
        sd.fecha_cita,
        sd.notas
      FROM solicitud_donacion sd
      JOIN donante d ON sd.donante_id = d.donante_id
      WHERE d.usuario_id = ${session.usuario_id}
      ORDER BY sd.fecha_solicitud DESC
    `

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("[v0] Error fetching donation requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donante_id from usuario_id
    const donante = await sql`
      SELECT donante_id FROM donante WHERE usuario_id = ${session.usuario_id}
    `

    if (donante.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    // Create donation request
    const result = await sql`
      INSERT INTO solicitud_donacion (donante_id, fecha_solicitud, estatus)
      VALUES (${donante[0].donante_id}, NOW(), 'pendiente')
      RETURNING solicitud_donacion_id
    `

    return NextResponse.json({ success: true, solicitud_id: result[0].solicitud_donacion_id })
  } catch (error) {
    console.error("[v0] Error creating donation request:", error)
    return NextResponse.json({ error: "Error al crear solicitud" }, { status: 500 })
  }
}
