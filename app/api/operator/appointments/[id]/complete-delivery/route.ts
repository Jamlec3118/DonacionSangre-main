import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const solicitud_id = Number.parseInt(params.id)
    console.log("[v0] Completing blood delivery appointment:", solicitud_id)

    // 1) Traer datos de la solicitud + paciente
    const requestResult = await sql`
      SELECT 
        s.solicitud_id,
        s.paciente_id,
        s.cantidad_requerida,
        p.nombre as paciente_nombre,
        p.tipo_sangre_id
      FROM solicitud_sangre s
      JOIN paciente p ON s.paciente_id = p.paciente_id
      WHERE s.solicitud_id = ${solicitud_id}
    `

    if (requestResult.length === 0) {
      return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 })
    }

    const request_data = requestResult[0]
    console.log("[v0] Request data:", request_data)

    if (!request_data.tipo_sangre_id) {
      return NextResponse.json({ error: "El paciente no tiene tipo de sangre registrado" }, { status: 400 })
    }

    const cantidadRequerida = Number(request_data.cantidad_requerida || 0)
    if (!cantidadRequerida || cantidadRequerida <= 0) {
      return NextResponse.json({ error: "Cantidad requerida inválida" }, { status: 400 })
    }

    // 2) Buscar unidades DISPONIBLES REALES (estatus_id=9, no usada, no vencida)
    const availableUnits = await sql`
      SELECT unidad_id
      FROM unidad_sangre
      WHERE tipo_sangre_id = ${request_data.tipo_sangre_id}
        AND estatus_id = 9
        AND fecha_usada IS NULL
        AND fecha_caducidad > NOW()
      ORDER BY fecha_extraccion ASC
      LIMIT ${cantidadRequerida}
    `

    console.log("[v0] Available units found (real):", availableUnits.length)

    if (availableUnits.length < cantidadRequerida) {
      return NextResponse.json(
        {
          error: `No hay suficientes unidades disponibles. Se necesitan ${cantidadRequerida}, solo hay ${availableUnits.length}`,
        },
        { status: 400 },
      )
    }

    // 3) Obtener/crear estatus "usado"
    const usadoStatusResult = await sql`
      SELECT estatus_id FROM estatus WHERE LOWER(nombre) = 'usado' LIMIT 1
    `
    let usado_estatus_id = usadoStatusResult[0]?.estatus_id

    if (!usado_estatus_id) {
      const newStatusResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('usado')
        RETURNING estatus_id
      `
      usado_estatus_id = newStatusResult[0].estatus_id
    }

    // 4) Marcar unidades como usadas (y asignar al paciente)
    const updatedIds: number[] = []
    for (const unit of availableUnits) {
      await sql`
        UPDATE unidad_sangre
        SET estatus_id = ${usado_estatus_id},
            paciente_usado_id = ${request_data.paciente_id},
            fecha_usada = NOW()
        WHERE unidad_id = ${unit.unidad_id}
      `
      updatedIds.push(unit.unidad_id)
    }

    console.log("[v0] Units updated:", updatedIds)

    // 5) Obtener/crear estatus "completada"
    const completadaStatusResult = await sql`
      SELECT estatus_id FROM estatus WHERE LOWER(nombre) = 'completada' LIMIT 1
    `
    let completada_estatus_id = completadaStatusResult[0]?.estatus_id

    if (!completada_estatus_id) {
      const newStatusResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('Completada')
        RETURNING estatus_id
      `
      completada_estatus_id = newStatusResult[0].estatus_id
    }

    // 6) Marcar solicitud como completada
    await sql`
      UPDATE solicitud_sangre
      SET estatus_id = ${completada_estatus_id},
          fecha_actualizacion = NOW()
      WHERE solicitud_id = ${solicitud_id}
    `

    return NextResponse.json({
      success: true,
      message: `Entrega completada. ${updatedIds.length} unidades descontadas del inventario`,
      units_used: updatedIds.length,
      units_updated: updatedIds,
    })
  } catch (error) {
    console.error("[v0] Error completing delivery:", error)
    return NextResponse.json(
      {
        error: "Error al completar entrega",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

