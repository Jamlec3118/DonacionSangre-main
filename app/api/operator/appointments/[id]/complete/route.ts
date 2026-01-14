import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession(request)
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const citaId = Number.parseInt(params.id)
    console.log("[v0] Completing donation appointment:", citaId)

    // 1) Buscar la cita aprobada (NO confiar en tipo_sangre_id aquí)
    const appointment = await sql`
      SELECT 
        sd.solicitud_donacion_id,
        sd.donante_id,
        sd.fecha_cita
      FROM solicitud_donacion sd
      WHERE sd.solicitud_donacion_id = ${citaId}
        AND LOWER(sd.estatus) = 'aprobada'
      LIMIT 1
    `

    if (appointment.length === 0) {
      return NextResponse.json({ error: "Cita no encontrada o no está aprobada" }, { status: 404 })
    }

    const { donante_id, fecha_cita } = appointment[0]

    // 2) Obtener tipo de sangre REAL desde donante -> candidato (FUENTE DE VERDAD)
    const tipoResult = await sql`
      SELECT c.tipo_sangre_id, ts.nombre as tipo_sangre
      FROM donante d
      JOIN candidato c ON d.candidato_id = c.candidato_id
      JOIN tipo_sangre ts ON ts.tipo_sangre_id = c.tipo_sangre_id
      WHERE d.donante_id = ${donante_id}
      LIMIT 1
    `
    if (tipoResult.length === 0 || !tipoResult[0]?.tipo_sangre_id) {
      return NextResponse.json(
        { error: "No se pudo determinar el tipo de sangre del donante" },
        { status: 400 },
      )
    }

    const tipo_sangre_id = tipoResult[0].tipo_sangre_id
    console.log("[v0] Donante:", donante_id, "Tipo sangre:", tipoResult[0].tipo_sangre, "ID:", tipo_sangre_id)

    // 3) Buscar estatus "Disponible"
    const estatusResult = await sql`
      SELECT estatus_id FROM estatus WHERE LOWER(nombre) = 'disponible' LIMIT 1
    `
    if (estatusResult.length === 0) {
      return NextResponse.json({ error: "No existe estatus 'Disponible' en tabla estatus" }, { status: 500 })
    }
    const estatus_id = estatusResult[0].estatus_id

    // 4) Tipo de producto: sangre completa (fallback a primero)
    const tipoProductoResult = await sql`
      SELECT tipo_producto_id FROM tipo_producto WHERE LOWER(nombre) LIKE '%completa%' LIMIT 1
    `
    const tipo_producto_id =
      tipoProductoResult[0]?.tipo_producto_id ??
      (await sql`SELECT tipo_producto_id FROM tipo_producto ORDER BY tipo_producto_id LIMIT 1`)[0]?.tipo_producto_id

    if (!tipo_producto_id) {
      return NextResponse.json({ error: "No existe ningún tipo_producto" }, { status: 500 })
    }

    // 5) Banco: primero
    const bancoResult = await sql`SELECT banco_id FROM banco ORDER BY banco_id LIMIT 1`
    const banco_id = bancoResult[0]?.banco_id
    if (!banco_id) return NextResponse.json({ error: "No existe ningún banco" }, { status: 500 })

    // 6) Crear donación
    const donacionResult = await sql`
      INSERT INTO donacion (donante_id, banco_id, fecha, resultado, observaciones)
      VALUES (${donante_id}, ${banco_id}, ${fecha_cita || new Date()}, 'exitosa', 'Donación completada desde cita')
      RETURNING donacion_id
    `
    const donacion_id = donacionResult[0]?.donacion_id

    // 7) Crear unidad de sangre (42 días)
    const fechaExtraccion = new Date(fecha_cita || new Date())
    const fechaCaducidad = new Date(fechaExtraccion)
    fechaCaducidad.setDate(fechaCaducidad.getDate() + 42)

    const unidadResult = await sql`
      INSERT INTO unidad_sangre (
        tipo_sangre_id,
        fecha_extraccion,
        fecha_caducidad,
        estatus_id,
        tipo_producto_id,
        fecha_usada
      ) VALUES (
        ${tipo_sangre_id},
        ${fechaExtraccion},
        ${fechaCaducidad},
        ${estatus_id},
        ${tipo_producto_id},
        NULL
      )
      RETURNING unidad_id
    `
    const unidad_id = unidadResult[0]?.unidad_id

    // 8) Marcar cita como completada
    await sql`
      UPDATE solicitud_donacion
      SET estatus = 'completada',
          fecha_actualizacion = NOW()
      WHERE solicitud_donacion_id = ${citaId}
    `

    console.log("[v0] Donation completed. donacion_id:", donacion_id, "unidad_id:", unidad_id)

    return NextResponse.json({
      success: true,
      donacion_id,
      unidad_id,
      tipo_sangre: tipoResult[0].tipo_sangre,
      tipo_sangre_id,
    })
  } catch (error) {
    console.error("[v0] Error completing appointment:", error)
    return NextResponse.json(
      { error: "Error al completar la cita", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}
