import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener cuestionarios de salud del donante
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

    // Obtener cuestionarios
    const screenings = await query`
      SELECT 
        cuestionario_id,
        fecha_completado,
        peso_kg,
        presion_arterial,
        temperatura_celsius,
        pulso_bpm,
        hemoglobina_gdl,
        enfermedad_reciente,
        medicamentos_actuales,
        cirugias_recientes,
        tatuajes_recientes,
        viajes_recientes,
        embarazo_actual,
        detalles_salud,
        evaluado_por,
        aprobado,
        notas_evaluacion
      FROM cuestionario_salud
      WHERE donante_id = ${donante_id}
      ORDER BY fecha_completado DESC
    `

    return NextResponse.json({ screenings })
  } catch (error) {
    console.error("[v0] Error fetching health screenings:", error)
    return NextResponse.json({ error: "Error al obtener cuestionarios de salud" }, { status: 500 })
  }
}

// Crear nuevo cuestionario de salud
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const {
      peso_kg,
      presion_arterial,
      temperatura_celsius,
      pulso_bpm,
      hemoglobina_gdl,
      enfermedad_reciente,
      medicamentos_actuales,
      cirugias_recientes,
      tatuajes_recientes,
      viajes_recientes,
      embarazo_actual,
      detalles_salud,
    } = body

    // Validaciones básicas
    if (peso_kg < 50) {
      return NextResponse.json(
        {
          error: "Peso mínimo requerido: 50 kg",
        },
        { status: 400 },
      )
    }

    if (temperatura_celsius < 36.0 || temperatura_celsius > 37.5) {
      return NextResponse.json(
        {
          error: "Temperatura fuera del rango normal (36.0-37.5°C)",
        },
        { status: 400 },
      )
    }

    // Determinar si es aprobado automáticamente
    const hasRedFlags = enfermedad_reciente || cirugias_recientes || tatuajes_recientes || embarazo_actual

    const result = await query`
      INSERT INTO cuestionario_salud (
        donante_id,
        peso_kg,
        presion_arterial,
        temperatura_celsius,
        pulso_bpm,
        hemoglobina_gdl,
        enfermedad_reciente,
        medicamentos_actuales,
        cirugias_recientes,
        tatuajes_recientes,
        viajes_recientes,
        embarazo_actual,
        detalles_salud,
        aprobado
      ) VALUES (
        ${donante_id},
        ${peso_kg},
        ${presion_arterial},
        ${temperatura_celsius},
        ${pulso_bpm},
        ${hemoglobina_gdl || null},
        ${enfermedad_reciente},
        ${medicamentos_actuales},
        ${cirugias_recientes},
        ${tatuajes_recientes},
        ${viajes_recientes},
        ${embarazo_actual},
        ${JSON.stringify(detalles_salud || {})},
        ${!hasRedFlags}
      )
      RETURNING cuestionario_id, aprobado
    `

    const screening = result[0]

    // Si tiene banderas rojas, diferir temporalmente
    if (hasRedFlags) {
      await query`
        UPDATE donante
        SET 
          estado_donante = 'diferido_temporal',
          razon_diferimiento = 'Requiere evaluación médica adicional',
          fecha_diferimiento = CURRENT_DATE,
          proxima_fecha_elegible = CURRENT_DATE + INTERVAL '1 month'
        WHERE donante_id = ${donante_id}
      `
    }

    return NextResponse.json({
      success: true,
      cuestionario_id: screening.cuestionario_id,
      aprobado: screening.aprobado,
      message: screening.aprobado ? "Cuestionario aprobado" : "Requiere evaluación médica adicional",
    })
  } catch (error) {
    console.error("[v0] Error creating health screening:", error)
    return NextResponse.json({ error: "Error al crear cuestionario de salud" }, { status: 500 })
  }
}
