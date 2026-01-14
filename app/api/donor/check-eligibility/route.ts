import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// POST - Verificar elegibilidad y calificar automáticamente si cumple requisitos
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const donorResult = await query`
      SELECT 
        d.donante_id,
        d.candidato_id,
        d.estatus_id,
        d.ultima_donacion,
        d.total_donaciones,
        e.nombre as estado,
        c.nombre as nombre_completo,
        ts.nombre as tipo_sangre
      FROM donante d
      LEFT JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({
        status: "perfil_incompleto",
        message: "Debes completar tu perfil antes de verificar elegibilidad",
        canDonate: false,
        requiresProfile: true,
      })
    }

    const donor = donorResult[0]

    // Si ya es donante_calificado, verificar cooldown
    if (donor.estado === "donante_calificado" || donor.estado === "calificado") {
      if (donor.ultima_donacion) {
        const lastDonation = new Date(donor.ultima_donacion)
        const today = new Date()
        const daysSince = Math.floor((today.getTime() - lastDonation.getTime()) / (1000 * 60 * 60 * 24))
        const daysUntilEligible = 90 - daysSince

        if (daysUntilEligible > 0) {
          const nextEligibleDate = new Date(lastDonation)
          nextEligibleDate.setDate(nextEligibleDate.getDate() + 90)

          return NextResponse.json({
            status: "diferido_temporal",
            message: `Debes esperar ${daysUntilEligible} días más para donar`,
            canDonate: false,
            nextEligibleDate: nextEligibleDate.toISOString(),
            daysRemaining: daysUntilEligible,
          })
        }
      }

      return NextResponse.json({
        status: "donante_calificado",
        message: "Estás calificado y elegible para donar",
        canDonate: true,
        tipo_sangre: donor.tipo_sangre,
        total_donaciones: donor.total_donaciones || 0,
      })
    }

    // Si es no_elegible, retornar mensaje permanente
    if (donor.estado === "no_elegible") {
      return NextResponse.json({
        status: "no_elegible",
        message: "No eres elegible para donar sangre",
        canDonate: false,
      })
    }

    // Si es candidato, verificar pruebas
    if (donor.estado === "candidato") {
      if (!donor.candidato_id) {
        return NextResponse.json({
          status: "candidato",
          message: "No hay información de candidato asociada",
          canDonate: false,
        })
      }

      // Verificar que todas las pruebas obligatorias estén completas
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

      // Obtener total de pruebas obligatorias
      const requiredTestsResult = await query`
        SELECT COUNT(*) as total
        FROM tipo_prueba
        WHERE activo = true AND es_obligatorio = 'si'
      `

      const totalRequired = Number.parseInt(requiredTestsResult[0].total)
      const completedTests = testsResult.length

      if (completedTests < totalRequired) {
        return NextResponse.json({
          status: "candidato",
          message: `Aún no calificado. Pruebas completadas: ${completedTests}/${totalRequired}`,
          canDonate: false,
          testsCompleted: completedTests,
          testsRequired: totalRequired,
        })
      }

      // Verificar si hay pruebas positivas
      const hasPositiveTest = testsResult.some((t) => t.resultado !== "negativo")

      if (hasPositiveTest) {
        // Marcar como no elegible
        const noElegibleStatus = await query`
          SELECT estatus_id FROM estatus WHERE nombre = 'no_elegible' LIMIT 1
        `

        if (noElegibleStatus.length > 0) {
          await query`
            UPDATE donante
            SET estatus_id = ${noElegibleStatus[0].estatus_id}
            WHERE donante_id = ${donor.donante_id}
          `
        }

        return NextResponse.json({
          status: "no_elegible",
          message: "No eres elegible para donar debido a los resultados de las pruebas",
          canDonate: false,
        })
      }

      // Todas las pruebas son negativas, calificar como donante
      const calificadoStatus = await query`
        SELECT estatus_id FROM estatus WHERE nombre IN ('donante_calificado', 'calificado') LIMIT 1
      `

      if (calificadoStatus.length > 0) {
        await query`
          UPDATE donante
          SET estatus_id = ${calificadoStatus[0].estatus_id}
          WHERE donante_id = ${donor.donante_id}
        `
      }

      return NextResponse.json({
        status: "donante_calificado",
        message: "¡Felicidades! Has sido calificado como donante",
        canDonate: true,
        tipo_sangre: donor.tipo_sangre,
        justQualified: true,
      })
    }

    // Estado diferido_temporal
    if (donor.estado === "diferido_temporal") {
      return NextResponse.json({
        status: "diferido_temporal",
        message: "Estás temporalmente diferido para donar",
        canDonate: false,
      })
    }

    return NextResponse.json({
      status: donor.estado,
      message: "Estado desconocido",
      canDonate: false,
    })
  } catch (error) {
    console.error("[v0] Error checking eligibility:", error)
    return NextResponse.json({ error: "Error al verificar elegibilidad" }, { status: 500 })
  }
}
