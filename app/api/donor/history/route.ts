import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { query } from "@/lib/db"

// GET donor's donation history
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${session.usuario_id}`

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donante_id = donorResult[0].donante_id

    const result = await query`
      SELECT 
        d.donacion_id,
        d.fecha,
        d.resultado,
        d.observaciones,
        b.nombre as banco_nombre,
        b.direccion as banco_direccion
      FROM donacion d
      LEFT JOIN banco b ON d.banco_id = b.banco_id
      WHERE d.donante_id = ${donante_id}
      ORDER BY d.fecha DESC`

    return NextResponse.json({ history: result })
  } catch (error) {
    console.error("Error fetching donation history:", error)
    return NextResponse.json({ error: "Error al obtener historial" }, { status: 500 })
  }
}
