import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { z } from "zod"

const updateRequestSchema = z.object({
  urgencia: z.enum(["Baja", "Media", "Alta", "Crítica"]).optional(),
  notas: z.string().optional(),
  requerimientosEspeciales: z.string().optional(),
})

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const bloodRequest = await sql`
      SELECT 
        s.solicitud_id,
        s.numero_solicitud,
        p.nombre as paciente_nombre,
        p.apellido as paciente_apellido,
        p.cedula as paciente_cedula,
        ts.nombre as tipo_sangre,
        s.cantidad,
        s.urgencia,
        s.indicacion_medica,
        s.fecha_solicitud,
        s.fecha_requerida,
        s.requerimientos_especiales,
        s.notas,
        e.nombre as estatus,
        'Solicitante' as solicitante
      FROM solicitud_sangre s
      JOIN paciente p ON s.paciente_id = p.paciente_id
      JOIN tipo_sangre ts ON s.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE s.solicitud_id = ${params.id}
    `

    if (bloodRequest.length === 0) {
      return NextResponse.json({ error: "Solicitud de sangre no encontrada" }, { status: 404 })
    }

    return NextResponse.json({
      request: bloodRequest[0],
    })
  } catch (error) {
    console.error("Error fetching blood request:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const validatedData = updateRequestSchema.parse(body)

    // Build update query dynamically
    const updateFields = []
    const values = []
    let paramIndex = 1

    for (const [key, value] of Object.entries(validatedData)) {
      if (value !== undefined) {
        const dbField = key.replace(/([A-Z])/g, "_$1").toLowerCase()
        updateFields.push(`${dbField} = $${paramIndex}`)
        values.push(value)
        paramIndex++
      }
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: "No hay campos para actualizar" }, { status: 400 })
    }

    updateFields.push(`fecha_actualizacion = CURRENT_TIMESTAMP`)
    values.push(params.id)

    const updateQuery = `
      UPDATE solicitud_sangre 
      SET ${updateFields.join(", ")}
      WHERE solicitud_id = $${paramIndex}
      RETURNING *
    `

    const updatedRequest = await sql.unsafe(updateQuery, values)

    if (updatedRequest.length === 0) {
      return NextResponse.json({ error: "Solicitud de sangre no encontrada" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Solicitud de sangre actualizada exitosamente",
      request: updatedRequest[0],
    })
  } catch (error) {
    console.error("Error updating blood request:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Datos inválidos", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    console.log("[v0] Attempting to cancel request:", params.id)

    // First check if the request exists and is cancellable
    const existingRequest = await sql`
      SELECT s.solicitud_id, e.nombre as estatus
      FROM solicitud_sangre s
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE s.solicitud_id = ${params.id}
    `

    if (existingRequest.length === 0) {
      return NextResponse.json({ error: "Solicitud de sangre no encontrada" }, { status: 404 })
    }

    const currentStatus = existingRequest[0].estatus
    if (currentStatus === "Cancelada") {
      return NextResponse.json({ error: "La solicitud ya está cancelada" }, { status: 400 })
    }

    if (currentStatus === "Entregada") {
      return NextResponse.json({ error: "No se puede cancelar una solicitud ya entregada" }, { status: 400 })
    }

    // Get the "Cancelada" status ID
    const cancelledStatus = await sql`
      SELECT estatus_id FROM estatus WHERE nombre = 'Cancelada'
    `

    if (cancelledStatus.length === 0) {
      return NextResponse.json({ error: "Estado 'Cancelada' no encontrado en el sistema" }, { status: 500 })
    }

    // Update the request status to cancelled
    const updatedRequest = await sql`
      UPDATE solicitud_sangre 
      SET estatus_id = ${cancelledStatus[0].estatus_id},
          fecha_actualizacion = CURRENT_TIMESTAMP
      WHERE solicitud_id = ${params.id}
      RETURNING *
    `

    console.log("[v0] Request cancelled successfully:", updatedRequest[0])

    return NextResponse.json({
      message: "Solicitud cancelada exitosamente",
      request: updatedRequest[0],
    })
  } catch (error) {
    console.error("[v0] Error cancelling blood request:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
