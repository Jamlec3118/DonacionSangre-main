import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { query } from "@/lib/db"

// GET donor's applications
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donante_id from usuario_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${session.usuario_id}`

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donante_id = donorResult[0].donante_id

    const result = await query`
      SELECT 
        pd.postulacion_id,
        pd.estado,
        pd.fecha_postulacion,
        pd.fecha_actualizacion,
        pd.notas,
        ss.solicitud_id,
        ss.fecha_solicitud,
        ss.fecha_requerida,
        ss.nivel_urgencia,
        p.nombre as paciente_nombre,
        p.hospital,
        ts.nombre as tipo_sangre
      FROM postulacion_donante pd
      JOIN solicitud_sangre ss ON pd.solicitud_id = ss.solicitud_id
      JOIN paciente p ON ss.paciente_id = p.paciente_id
      JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      WHERE pd.donante_id = ${donante_id}
      ORDER BY pd.fecha_postulacion DESC`

    return NextResponse.json({ applications: result })
  } catch (error) {
    console.error("Error fetching applications:", error)
    return NextResponse.json({ error: "Error al obtener postulaciones" }, { status: 500 })
  }
}

// POST create new application
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { solicitud_id, notas } = await request.json()

    // Get donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${session.usuario_id}`

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donante_id = donorResult[0].donante_id

    // Check if already applied
    const existingResult = await query`
      SELECT postulacion_id FROM postulacion_donante 
      WHERE donante_id = ${donante_id} AND solicitud_id = ${solicitud_id}`

    if (existingResult.length > 0) {
      return NextResponse.json({ error: "Ya te has postulado a esta solicitud" }, { status: 400 })
    }

    // Create application
    const result = await query`
      INSERT INTO postulacion_donante (donante_id, solicitud_id, estado, notas)
      VALUES (${donante_id}, ${solicitud_id}, 'pendiente', ${notas || null})
      RETURNING postulacion_id`

    return NextResponse.json({
      success: true,
      postulacion_id: result[0].postulacion_id,
      message: "Postulación enviada exitosamente",
    })
  } catch (error) {
    console.error("Error creating application:", error)
    return NextResponse.json({ error: "Error al crear postulación" }, { status: 500 })
  }
}

// DELETE cancel application
export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const postulacion_id = searchParams.get("id")

    if (!postulacion_id) {
      return NextResponse.json({ error: "ID de postulación requerido" }, { status: 400 })
    }

    // Get donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${session.usuario_id}`

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donante_id = donorResult[0].donante_id

    // Update application status to cancelled
    await query`
      UPDATE postulacion_donante 
      SET estado = 'cancelada', fecha_actualizacion = CURRENT_TIMESTAMP
      WHERE postulacion_id = ${postulacion_id} AND donante_id = ${donante_id} AND estado = 'pendiente'`

    return NextResponse.json({ success: true, message: "Postulación cancelada" })
  } catch (error) {
    console.error("Error cancelling application:", error)
    return NextResponse.json({ error: "Error al cancelar postulación" }, { status: 500 })
  }
}
