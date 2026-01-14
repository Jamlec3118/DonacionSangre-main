import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Calificar candidato como donante (transición Candidato → Donante Calificado)
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { donante_id } = body

    if (!donante_id) {
      return NextResponse.json(
        {
          error: "donante_id es requerido",
        },
        { status: 400 },
      )
    }

    // Verificar que el donante existe y es candidato
    const donorResult = await query`
      SELECT d.donante_id, d.candidato_id, d.estado_donante
      FROM donante d
      WHERE d.donante_id = ${donante_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donor = donorResult[0]

    if (donor.estado_donante !== "candidato") {
      return NextResponse.json(
        {
          error: `El donante ya tiene estado: ${donor.estado_donante}`,
        },
        { status: 400 },
      )
    }

    if (!donor.candidato_id) {
      return NextResponse.json(
        {
          error: "No hay candidato asociado",
        },
        { status: 400 },
      )
    }

    // Verificar que todas las pruebas obligatorias estén completas y negativas
    const testsResult = await query`
      SELECT 
        p.resultado,
        tp.nombre,
        tp.es_obligatorio
      FROM prueba p
      LEFT JOIN tipo_prueba tp ON p.tipo_prueba_id = tp.tipo_prueba_id
      LEFT JOIN muestras m ON p.muestra_id = m.muestra_id
      WHERE m.candidato_id = ${donor.candidato_id}
        AND tp.activo = true
        AND tp.es_obligatorio = 'si'
    `

    // Obtener todas las pruebas obligatorias
    const requiredTestsResult = await query`
      SELECT COUNT(*) as total
      FROM tipo_prueba
      WHERE activo = true AND es_obligatorio = 'si'
    `

    const totalRequired = Number.parseInt(requiredTestsResult[0].total)
    const completedTests = testsResult.length

    if (completedTests < totalRequired) {
      return NextResponse.json(
        {
          error: `Faltan pruebas obligatorias. Completadas: ${completedTests}/${totalRequired}`,
        },
        { status: 400 },
      )
    }

    // Verificar que todas sean negativas
    const hasPositiveTest = testsResult.some((t) => t.resultado !== "negativo")

    if (hasPositiveTest) {
      // Marcar como no elegible
      await query`
        UPDATE donante
        SET 
          estado_donante = 'no_elegible',
          razon_diferimiento = 'Pruebas médicas positivas'
        WHERE donante_id = ${donante_id}
      `

      return NextResponse.json({
        success: false,
        message: "El candidato no puede ser calificado debido a pruebas positivas",
        new_status: "no_elegible",
      })
    }

    // Calificar como donante
    await query`
      UPDATE donante
      SET 
        estado_donante = 'calificado',
        razon_diferimiento = NULL,
        fecha_diferimiento = NULL,
        proxima_fecha_elegible = CURRENT_DATE
      WHERE donante_id = ${donante_id}
    `

    return NextResponse.json({
      success: true,
      message: "Candidato calificado exitosamente como donante",
      new_status: "calificado",
    })
  } catch (error) {
    console.error("[v0] Error qualifying donor:", error)
    return NextResponse.json({ error: "Error al calificar donante" }, { status: 500 })
  }
}
