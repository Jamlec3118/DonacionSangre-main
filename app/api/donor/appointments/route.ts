import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener citas del donante
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${user.usuario_id} LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { donante_id } = donorResult[0]

    // Obtener citas
    const appointments = await query`
      SELECT 
        c.cita_id,
        c.fecha_hora,
        c.estado_cita,
        c.motivo_cancelacion,
        c.notas,
        c.fecha_creacion,
        b.nombre as banco_nombre,
        b.direccion as banco_direccion,
        b.provincia as banco_provincia,
        b.num_contacto as banco_telefono,
        tp.nombre as tipo_producto
      FROM cita_donacion c
      LEFT JOIN banco b ON c.banco_id = b.banco_id
      LEFT JOIN tipo_producto tp ON c.tipo_producto_id = tp.tipo_producto_id
      WHERE c.donante_id = ${donante_id}
      ORDER BY c.fecha_hora DESC
    `

    return NextResponse.json({ appointments })
  } catch (error) {
    console.error("[v0] Error fetching appointments:", error)
    return NextResponse.json({ error: "Error al obtener citas" }, { status: 500 })
  }
}

// Crear nueva cita
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante_id y verificar elegibilidad
    const donorResult = await query`
      SELECT donante_id, estado_donante, proxima_fecha_elegible
      FROM donante 
      WHERE usuario_id = ${user.usuario_id} 
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donor = donorResult[0]

    // Verificar elegibilidad
    const eligibilityResult = await query`
      SELECT * FROM verificar_elegibilidad_donante(${donor.donante_id})
    `

    if (!eligibilityResult[0].elegible) {
      return NextResponse.json(
        {
          error: "No elegible para agendar cita",
          razon: eligibilityResult[0].razon,
          proxima_fecha: eligibilityResult[0].proxima_fecha,
        },
        { status: 400 },
      )
    }

    const body = await request.json()
    const { banco_id, fecha_hora, tipo_producto_id, notas } = body

    if (!banco_id || !fecha_hora) {
      return NextResponse.json(
        {
          error: "banco_id y fecha_hora son requeridos",
        },
        { status: 400 },
      )
    }

    // Validar que la fecha sea futura
    const appointmentDate = new Date(fecha_hora)
    const now = new Date()

    if (appointmentDate <= now) {
      return NextResponse.json(
        {
          error: "La fecha de la cita debe ser futura",
        },
        { status: 400 },
      )
    }

    // Verificar que no haya otra cita activa en la misma fecha
    const existingAppointments = await query`
      SELECT cita_id 
      FROM cita_donacion
      WHERE donante_id = ${donor.donante_id}
        AND DATE(fecha_hora) = DATE(${fecha_hora}::timestamp)
        AND estado_cita IN ('programada', 'confirmada')
    `

    if (existingAppointments.length > 0) {
      return NextResponse.json(
        {
          error: "Ya tiene una cita programada para esta fecha",
        },
        { status: 400 },
      )
    }

    // Crear cita
    const result = await query`
      INSERT INTO cita_donacion (
        donante_id,
        banco_id,
        fecha_hora,
        tipo_producto_id,
        estado_cita,
        notas
      ) VALUES (
        ${donor.donante_id},
        ${banco_id},
        ${fecha_hora},
        ${tipo_producto_id || null},
        'programada',
        ${notas || null}
      )
      RETURNING cita_id, fecha_hora, estado_cita
    `

    return NextResponse.json({
      success: true,
      cita_id: result[0].cita_id,
      fecha_hora: result[0].fecha_hora,
      estado: result[0].estado_cita,
      message: "Cita agendada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error creating appointment:", error)
    return NextResponse.json({ error: "Error al crear cita" }, { status: 500 })
  }
}

// Actualizar cita (cancelar, confirmar, etc.)
export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { cita_id, estado_cita, motivo_cancelacion } = body

    if (!cita_id || !estado_cita) {
      return NextResponse.json(
        {
          error: "cita_id y estado_cita son requeridos",
        },
        { status: 400 },
      )
    }

    // Verificar que la cita pertenece al donante
    const donorResult = await query`
      SELECT d.donante_id
      FROM donante d
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { donante_id } = donorResult[0]

    const appointmentCheck = await query`
      SELECT cita_id, estado_cita
      FROM cita_donacion
      WHERE cita_id = ${cita_id} AND donante_id = ${donante_id}
    `

    if (appointmentCheck.length === 0) {
      return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 })
    }

    // Actualizar cita
    await query`
      UPDATE cita_donacion
      SET 
        estado_cita = ${estado_cita},
        motivo_cancelacion = ${motivo_cancelacion || null},
        fecha_actualizacion = CURRENT_TIMESTAMP
      WHERE cita_id = ${cita_id}
    `

    return NextResponse.json({
      success: true,
      message: "Cita actualizada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error updating appointment:", error)
    return NextResponse.json({ error: "Error al actualizar cita" }, { status: 500 })
  }
}
