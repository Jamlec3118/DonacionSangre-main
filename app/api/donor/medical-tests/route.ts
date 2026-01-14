import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener pruebas médicas del candidato/donante
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante y candidato
    const donorResult = await query`
      SELECT d.donante_id, d.candidato_id, d.estado_donante
      FROM donante d
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { candidato_id, estado_donante } = donorResult[0]

    if (!candidato_id) {
      return NextResponse.json({ error: "No hay candidato asociado" }, { status: 404 })
    }

    // Obtener muestras del candidato
    const samples = await query`
      SELECT 
        m.muestra_id,
        m.fecha_extraccion,
        tm.nombre as tipo_muestra,
        e.nombre as estatus
      FROM muestras m
      LEFT JOIN tipo_muestra tm ON m.tipo_muestra_id = tm.tipo_muestra_id
      LEFT JOIN estatus e ON m.estatus_id = e.estatus_id
      WHERE m.candidato_id = ${candidato_id}
      ORDER BY m.fecha_extraccion DESC
    `

    // Obtener pruebas realizadas
    const tests = await query`
      SELECT 
        p.prueba_id,
        p.fecha_prueba,
        p.resultado,
        p.observaciones,
        tp.nombre as tipo_prueba,
        tp.es_obligatorio,
        tp.es_infecciosa,
        m.muestra_id
      FROM prueba p
      LEFT JOIN tipo_prueba tp ON p.tipo_prueba_id = tp.tipo_prueba_id
      LEFT JOIN muestras m ON p.muestra_id = m.muestra_id
      WHERE m.candidato_id = ${candidato_id}
      ORDER BY p.fecha_prueba DESC
    `

    // Obtener tipos de pruebas obligatorias
    const requiredTests = await query`
      SELECT tipo_prueba_id, nombre, es_infecciosa
      FROM tipo_prueba
      WHERE activo = true AND es_obligatorio = 'si'
    `

    // Verificar si todas las pruebas obligatorias están completas y negativas
    const completedTestTypes = new Set(tests.map((t) => t.tipo_prueba))
    const allRequiredCompleted = requiredTests.every((rt) => completedTestTypes.has(rt.nombre))

    const allTestsNegative = tests
      .filter((t) => requiredTests.some((rt) => rt.nombre === t.tipo_prueba))
      .every((t) => t.resultado === "negativo")

    const canBeQualified = allRequiredCompleted && allTestsNegative && estado_donante === "candidato"

    return NextResponse.json({
      samples,
      tests,
      requiredTests,
      summary: {
        total_tests: tests.length,
        required_tests: requiredTests.length,
        completed_required: tests.filter((t) => requiredTests.some((rt) => rt.nombre === t.tipo_prueba)).length,
        all_negative: allTestsNegative,
        can_be_qualified: canBeQualified,
        current_status: estado_donante,
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching medical tests:", error)
    return NextResponse.json({ error: "Error al obtener pruebas médicas" }, { status: 500 })
  }
}

// Registrar nueva muestra (para staff médico)
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { candidato_id, tipo_muestra_id } = body

    if (!candidato_id || !tipo_muestra_id) {
      return NextResponse.json(
        {
          error: "candidato_id y tipo_muestra_id son requeridos",
        },
        { status: 400 },
      )
    }

    // Obtener estatus "pendiente" o crear uno por defecto
    const statusResult = await query`
      SELECT estatus_id FROM estatus WHERE nombre = 'pendiente' LIMIT 1
    `

    const estatus_id = statusResult.length > 0 ? statusResult[0].estatus_id : 1

    const result = await query`
      INSERT INTO muestras (
        candidato_id,
        tipo_muestra_id,
        fecha_extraccion,
        estatus_id
      ) VALUES (
        ${candidato_id},
        ${tipo_muestra_id},
        CURRENT_TIMESTAMP,
        ${estatus_id}
      )
      RETURNING muestra_id
    `

    return NextResponse.json({
      success: true,
      muestra_id: result[0].muestra_id,
      message: "Muestra registrada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error creating sample:", error)
    return NextResponse.json({ error: "Error al registrar muestra" }, { status: 500 })
  }
}
