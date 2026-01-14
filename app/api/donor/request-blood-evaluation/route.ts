import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// POST - Request blood evaluation
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Blood evaluation request from user:", user.usuario_id)

    // Get donante record
    const donanteResult = await sql`
      SELECT d.donante_id, d.estatus_id, e.nombre as estatus_nombre
      FROM donante d
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    console.log("[v0] Donante query result:", donanteResult.rows)

    if (donanteResult.rows.length === 0) {
      return NextResponse.json({ error: "Perfil de donante no encontrado" }, { status: 404 })
    }

    const donante = donanteResult.rows[0]

    // Check if donante is in the correct status (evaluacion_sangre_pendiente)
    if (donante.estatus_nombre !== "evaluacion_sangre_pendiente") {
      return NextResponse.json(
        {
          error: "Debes ser aprobado como candidato primero antes de solicitar evaluación de sangre",
        },
        { status: 400 },
      )
    }

    // Check if there's already a pending blood evaluation request
    const existingRequest = await sql`
      SELECT solicitud_donacion_id
      FROM solicitud_donacion
      WHERE donante_id = ${donante.donante_id}
      AND estatus IN ('pendiente_evaluacion_sangre', 'evaluacion_sangre_agendada')
      LIMIT 1
    `

    if (existingRequest.rows.length > 0) {
      return NextResponse.json(
        {
          error: "Ya tienes una solicitud de evaluación de sangre pendiente",
        },
        { status: 400 },
      )
    }

    // Create blood evaluation request
    const result = await sql`
      INSERT INTO solicitud_donacion (
        donante_id,
        estatus,
        fecha_solicitud,
        fecha_actualizacion,
        notas
      ) VALUES (
        ${donante.donante_id},
        'pendiente_evaluacion_sangre',
        NOW(),
        NOW(),
        'Solicitud de evaluación de sangre'
      )
      RETURNING solicitud_donacion_id
    `

    console.log("[v0] Blood evaluation request created:", result.rows[0])

    return NextResponse.json({
      success: true,
      message: "Solicitud de evaluación de sangre enviada exitosamente",
      solicitud_id: result.rows[0].solicitud_donacion_id,
    })
  } catch (error) {
    console.error("[v0] Error creating blood evaluation request:", error)
    return NextResponse.json({ error: "Error al crear solicitud de evaluación de sangre" }, { status: 500 })
  }
}
