import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Confirmar donación y generar unidad de sangre
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || !["staff", "admin"].includes(user.rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const {
      cita_id,
      donante_id,
      banco_id,
      tipo_producto_id,
      volumen_ml,
      presion_arterial_pre,
      presion_arterial_post,
      pulso_pre,
      pulso_post,
      reacciones_adversas,
      notas_donacion,
    } = body

    if (!donante_id || !banco_id) {
      return NextResponse.json(
        {
          error: "donante_id y banco_id son requeridos",
        },
        { status: 400 },
      )
    }

    // Verificar elegibilidad del donante
    const eligibilityResult = await query`
      SELECT * FROM verificar_elegibilidad_donante(${donante_id})
    `

    if (!eligibilityResult[0].elegible) {
      return NextResponse.json(
        {
          error: "Donante no elegible",
          razon: eligibilityResult[0].razon,
        },
        { status: 400 },
      )
    }

    // Obtener tipo de sangre del donante
    const donorResult = await query`
      SELECT tipo_sangre_id FROM donante WHERE donante_id = ${donante_id} LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { tipo_sangre_id } = donorResult[0]

    // Crear registro de donación
    const donationResult = await query`
      INSERT INTO donacion (
        donante_id,
        banco_id,
        tipo_producto_id,
        volumen_ml,
        presion_arterial_pre,
        presion_arterial_post,
        pulso_pre,
        pulso_post,
        reacciones_adversas,
        notas
      ) VALUES (
        ${donante_id},
        ${banco_id},
        ${tipo_producto_id || null},
        ${volumen_ml || 450},
        ${presion_arterial_pre || null},
        ${presion_arterial_post || null},
        ${pulso_pre || null},
        ${pulso_post || null},
        ${reacciones_adversas || false},
        ${notas_donacion || null}
      )
      RETURNING donacion_id, fecha_donacion
    `

    const { donacion_id, fecha_donacion } = donationResult[0]

    // Generar código único para la unidad de sangre
    const codigo_unidad = `UNI-${banco_id}-${Date.now()}-${donante_id}`

    // Calcular fecha de caducidad (35 días para sangre completa)
    const fecha_caducidad = new Date(fecha_donacion)
    fecha_caducidad.setDate(fecha_caducidad.getDate() + 35)

    // Obtener estatus "Disponible"
    const statusResult = await query`
      SELECT estatus_id FROM estatus WHERE nombre = 'Disponible' LIMIT 1
    `

    const estatus_id = statusResult.length > 0 ? statusResult[0].estatus_id : 1

    // Crear unidad de sangre
    const unitResult = await query`
      INSERT INTO unidad_sangre (
        codigo_unidad,
        donacion_id,
        banco_id,
        tipo_sangre_id,
        tipo_producto_id,
        volumen_ml,
        fecha_extraccion,
        fecha_caducidad,
        estatus_id
      ) VALUES (
        ${codigo_unidad},
        ${donacion_id},
        ${banco_id},
        ${tipo_sangre_id},
        ${tipo_producto_id || null},
        ${volumen_ml || 450},
        ${fecha_donacion},
        ${fecha_caducidad},
        ${estatus_id}
      )
      RETURNING unidad_id, codigo_unidad
    `

    // Actualizar información del donante
    const proxima_fecha_elegible = new Date(fecha_donacion)
    proxima_fecha_elegible.setMonth(proxima_fecha_elegible.getMonth() + 3)

    await query`
      UPDATE donante
      SET 
        fecha_ultima_donacion = ${fecha_donacion},
        proxima_fecha_elegible = ${proxima_fecha_elegible},
        total_donaciones = COALESCE(total_donaciones, 0) + 1,
        estado_donante = 'diferido_temporal',
        razon_diferimiento = 'Período de espera post-donación',
        fecha_diferimiento = ${fecha_donacion}
      WHERE donante_id = ${donante_id}
    `

    // Si hay cita asociada, marcarla como completada
    if (cita_id) {
      await query`
        UPDATE cita_donacion
        SET estado_cita = 'completada'
        WHERE cita_id = ${cita_id}
      `
    }

    return NextResponse.json({
      success: true,
      donacion_id,
      unidad_id: unitResult[0].unidad_id,
      codigo_unidad: unitResult[0].codigo_unidad,
      proxima_fecha_elegible,
      message: "Donación confirmada y unidad de sangre generada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error confirming donation:", error)
    return NextResponse.json({ error: "Error al confirmar donación" }, { status: 500 })
  }
}
