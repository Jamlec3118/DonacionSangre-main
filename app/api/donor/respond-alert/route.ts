import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { solicitud_id, notas } = body

    if (!solicitud_id) {
      return NextResponse.json({ error: "solicitud_id es requerido" }, { status: 400 })
    }

    console.log("[v0] Donor responding to alert:", { solicitud_id, usuario_id: session.usuario_id })

    // Get donor_id from usuario_id
    const donorResult = await sql`
      SELECT donante_id
      FROM donante
      WHERE usuario_id = ${session.usuario_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Perfil de donante no encontrado" }, { status: 404 })
    }

    const donante_id = donorResult[0].donante_id

    // Get estatus_id for "pendiente"
    const estatusResult = await sql`
      SELECT estatus_id
      FROM estatus
      WHERE LOWER(nombre) = 'pendiente'
      LIMIT 1
    `

    if (estatusResult.length === 0) {
      return NextResponse.json({ error: "Estatus 'pendiente' no encontrado" }, { status: 500 })
    }

    const estatus_id = estatusResult[0].estatus_id

    const notasValue = `Respuesta a solicitud #${solicitud_id}${notas ? ` - ${notas}` : ""}`
    console.log("[v0] Final notas value to save:", notasValue)

    // Create a donation request (solicitud_donacion)
    const result = await sql`
      INSERT INTO solicitud_donacion (
        donante_id,
        estatus,
        fecha_solicitud,
        notas
      ) VALUES (
        ${donante_id},
        'pendiente',
        CURRENT_TIMESTAMP,
        ${notasValue}
      )
      RETURNING solicitud_donacion_id, notas
    `

    console.log("[v0] Created donation request:", result[0].solicitud_donacion_id, "with notas:", result[0].notas)

    return NextResponse.json({
      success: true,
      solicitud_donacion_id: result[0].solicitud_donacion_id,
      message: "Tu respuesta ha sido enviada. El operador te contactará pronto.",
    })
  } catch (error) {
    console.error("[v0] Error responding to alert:", error)
    return NextResponse.json({ error: "Error al responder a la alerta" }, { status: 500 })
  }
}
